/**
 * ML proxy routes — forwards admin-only requests to the local Python
 * Flask microservice. Auth is enforced here (admin only); the Flask
 * service binds to localhost so it isn't reachable from outside.
 */
import { Router, type IRouter } from "express";
import { requireAdmin } from "../lib/session";

const ML_BASE = process.env.ML_SERVICE_URL ?? "http://127.0.0.1:5000";

const router: IRouter = Router();

async function proxy(path: string) {
  const r = await fetch(`${ML_BASE}${path}`);
  const text = await r.text();
  return { status: r.status, text, contentType: r.headers.get("content-type") };
}

router.get("/anomalies", requireAdmin, async (_req, res) => {
  try {
    const r = await proxy("/anomalies");
    res
      .status(r.status)
      .type(r.contentType ?? "application/json")
      .send(r.text);
  } catch (err) {
    res
      .status(503)
      .json({ message: "ML service unavailable", detail: (err as Error).message });
  }
});

router.get("/forecast", requireAdmin, async (_req, res) => {
  try {
    const r = await proxy("/forecast");
    res
      .status(r.status)
      .type(r.contentType ?? "application/json")
      .send(r.text);
  } catch (err) {
    res
      .status(503)
      .json({ message: "ML service unavailable", detail: (err as Error).message });
  }
});

export default router;
