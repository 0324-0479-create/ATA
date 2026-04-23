"""
ATA ML microservice — Flask app exposing two ML endpoints over the
attendance database. Reads the same PostgreSQL DB used by the Node API.

Endpoints (intended to be reached via the Express API proxy at /api/ml/*):
  GET /anomalies  -> per-employee unusual time-in detection (IsolationForest)
  GET /forecast   -> next-week attendance forecast (linear regression on
                     weekly Present counts).

Auth is performed by the Express API server before proxying — this service
binds to localhost only and does not authenticate requests itself.
"""
from __future__ import annotations

import os
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Any

import numpy as np
import psycopg2
import psycopg2.extras
from flask import Flask, jsonify
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import LinearRegression

# Load .env from the project root if python-dotenv is available so that
# DATABASE_URL is picked up automatically when running locally.
try:
    from dotenv import load_dotenv

    load_dotenv(Path(__file__).resolve().parents[2] / ".env")
except ImportError:
    pass


app = Flask(__name__)


def get_conn():
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL is required")
    return psycopg2.connect(url)


def parse_cutoffs() -> tuple[str, str]:
    with get_conn() as conn, conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
        cur.execute("SELECT cutoff_start, cutoff_end FROM settings WHERE id = 1 LIMIT 1")
        row = cur.fetchone()
        if not row:
            return ("09:00", "17:00")
        return (row["cutoff_start"], row["cutoff_end"])


def to_minutes(ts: datetime) -> int:
    """Local-time minutes-since-midnight from a timestamptz."""
    return ts.hour * 60 + ts.minute


@app.get("/healthz")
def healthz():
    return jsonify({"ok": True, "service": "ml-service"})


@app.get("/anomalies")
def anomalies():
    """
    For each employee with >= 5 time-in samples, train an IsolationForest on
    minute-of-day values and surface the most anomalous recent records.
    """
    cutoff_start, _ = parse_cutoffs()

    with get_conn() as conn, conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
        cur.execute(
            """
            SELECT a.id, a.user_id, a.date, a.time_in,
                   u.first_name, u.last_name, u.email
              FROM attendance a
              JOIN users u ON u.id = a.user_id
             WHERE a.time_in IS NOT NULL
             ORDER BY a.user_id, a.date
            """
        )
        rows = cur.fetchall()

    by_user: dict[int, list[dict[str, Any]]] = {}
    for r in rows:
        by_user.setdefault(r["user_id"], []).append(dict(r))

    findings: list[dict[str, Any]] = []
    examined = 0
    flagged = 0
    cutoff_mins = int(cutoff_start[:2]) * 60 + int(cutoff_start[3:5])

    for uid, recs in by_user.items():
        if len(recs) < 5:
            continue
        examined += len(recs)
        X = np.array([[to_minutes(r["time_in"])] for r in recs], dtype=float)
        contamination = min(0.25, max(0.05, 2.0 / len(recs)))
        model = IsolationForest(
            n_estimators=100,
            contamination=contamination,
            random_state=42,
        )
        model.fit(X)
        scores = model.decision_function(X)  # higher = more normal
        preds = model.predict(X)              # -1 = anomaly
        mean_min = float(np.mean(X))

        for rec, score, pred in zip(recs, scores, preds):
            if pred == -1:
                flagged += 1
                tin: datetime = rec["time_in"]
                mins = to_minutes(tin)
                delta_vs_norm = mins - mean_min
                findings.append({
                    "userId": uid,
                    "name": f"{rec['first_name']} {rec['last_name']}",
                    "email": rec["email"],
                    "date": rec["date"].isoformat(),
                    "timeIn": tin.isoformat(),
                    "minuteOfDay": mins,
                    "userAvgMinute": round(mean_min, 1),
                    "deltaMinutes": round(delta_vs_norm, 1),
                    "wasLate": mins > cutoff_mins,
                    "anomalyScore": round(float(score), 4),
                })

    findings.sort(key=lambda f: f["anomalyScore"])  # most anomalous first
    findings = findings[:50]

    return jsonify({
        "model": "IsolationForest",
        "examinedRecords": examined,
        "flaggedCount": flagged,
        "cutoffStart": cutoff_start,
        "anomalies": findings,
    })


@app.get("/forecast")
def forecast():
    """
    Forecast next 4 weeks of total Present time-ins using linear regression
    over the last 12 weeks (or as many as exist) of weekly counts.
    """
    with get_conn() as conn, conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
        cur.execute(
            """
            SELECT date_trunc('week', a.date)::date AS wk,
                   COUNT(*) FILTER (WHERE a.time_in IS NOT NULL) AS present
              FROM attendance a
             GROUP BY 1
             ORDER BY 1
            """
        )
        rows = cur.fetchall()

    history = [
        {"weekStart": r["wk"].isoformat(), "present": int(r["present"])}
        for r in rows
    ]

    if not history:
        # Synthesize an empty-but-shaped response so the UI can render.
        today = date.today()
        monday = today - timedelta(days=today.weekday())
        upcoming = [
            {"weekStart": (monday + timedelta(weeks=i + 1)).isoformat(), "predictedPresent": 0}
            for i in range(4)
        ]
        return jsonify({
            "model": "LinearRegression",
            "history": [],
            "forecast": upcoming,
            "trend": "flat",
            "slopePerWeek": 0.0,
            "rSquared": 0.0,
        })

    recent = history[-12:]
    X = np.arange(len(recent), dtype=float).reshape(-1, 1)
    y = np.array([h["present"] for h in recent], dtype=float)

    if len(recent) >= 2:
        model = LinearRegression().fit(X, y)
        slope = float(model.coef_[0])
        r2 = float(model.score(X, y))
        future_X = np.arange(len(recent), len(recent) + 4, dtype=float).reshape(-1, 1)
        preds = model.predict(future_X)
    else:
        slope = 0.0
        r2 = 0.0
        preds = np.array([y[-1]] * 4)

    last_monday = date.fromisoformat(recent[-1]["weekStart"])
    upcoming = []
    for i, p in enumerate(preds):
        upcoming.append({
            "weekStart": (last_monday + timedelta(weeks=i + 1)).isoformat(),
            "predictedPresent": max(0, int(round(float(p)))),
        })

    if slope > 0.5:
        trend = "rising"
    elif slope < -0.5:
        trend = "falling"
    else:
        trend = "flat"

    return jsonify({
        "model": "LinearRegression",
        "history": history,
        "forecast": upcoming,
        "trend": trend,
        "slopePerWeek": round(slope, 3),
        "rSquared": round(r2, 3),
    })


if __name__ == "__main__":
    port = int(os.environ.get("ML_PORT", os.environ.get("PORT", "5000")))
    app.run(host="0.0.0.0", port=port, debug=False)
