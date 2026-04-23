import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { Loader2, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { Field, PasswordField } from "@/components/Field";
import { useAuth, validators } from "@/lib/auth";

type Errors = Partial<Record<"email" | "password" | "form", string>>;

export default function Login() {
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): Errors {
    const next: Errors = {};
    const emailErr = validators.email(email);
    if (emailErr) next.email = emailErr;
    const pwErr = validators.password(password);
    if (pwErr) next.password = pwErr;
    return next;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSubmitting(true);
    const result = await login({ email, password });
    setSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }
    navigate("/dashboard");
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your ATA workspace to continue."
      footer={
        <p>
          Don&apos;t have an account?{" "}
          <Link href="/register" className="ata-link font-medium">
            Create one
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <Field
          label="Email or Username"
          type="email"
          autoComplete="email"
          placeholder="you@ata-agency.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
          }}
          error={errors.email}
        />

        <PasswordField
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password)
              setErrors((p) => ({ ...p, password: undefined }));
          }}
          error={errors.password}
        />

        <div className="flex items-center justify-between text-sm -mt-1">
          <label className="inline-flex items-center gap-2 text-muted-foreground select-none cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-white/20 bg-white/5 accent-[hsl(210_90%_62%)]"
            />
            Remember me
          </label>
          <a href="#" className="ata-link font-medium" onClick={(e) => e.preventDefault()}>
            Forgot password?
          </a>
        </div>

        {errors.form && (
          <div className="rounded-lg border border-[hsl(0_75%_60%_/_0.4)] bg-[hsl(0_75%_30%_/_0.2)] text-[hsl(0_90%_85%)] text-sm px-4 py-2.5">
            {errors.form}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="ata-btn-primary mt-2 w-full"
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              <ShieldCheck size={16} />
              Sign in
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
