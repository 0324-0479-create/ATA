import { useMemo, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { Loader2, UserPlus } from "lucide-react";
import { AuthShell } from "@/components/AuthShell";
import { Field, PasswordField } from "@/components/Field";
import { StrengthMeter } from "@/components/StrengthMeter";
import { passwordStrength, useAuth, validators } from "@/lib/auth";

type FormFields = "firstName" | "lastName" | "email" | "password" | "confirm";
type Errors = Partial<Record<FormFields | "form", string>>;

export default function Register() {
  const { register } = useAuth();
  const [, navigate] = useLocation();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => passwordStrength(password), [password]);

  function validate(): Errors {
    const next: Errors = {};
    const fn = validators.nameOnlyLetters(firstName);
    if (fn) next.firstName = fn;
    const ln = validators.nameOnlyLetters(lastName);
    if (ln) next.lastName = ln;
    const em = validators.email(email);
    if (em) next.email = em;
    const pw = validators.password(password);
    if (pw) next.password = pw;
    else if (strength.level === "weak")
      next.password = "Password is too weak — make it at least medium strength.";
    const cf = validators.confirm(password, confirm);
    if (cf) next.confirm = cf;
    return next;
  }

  function clearErr(key: FormFields) {
    setErrors((p) => ({ ...p, [key]: undefined, form: undefined }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    setSubmitting(true);
    const result = await register({ firstName, lastName, email, password });
    setSubmitting(false);

    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }
    navigate("/dashboard");
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join the ATA workspace in less than a minute."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="ata-link font-medium">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            label="First Name"
            placeholder="Jane"
            autoComplete="given-name"
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value);
              if (errors.firstName) clearErr("firstName");
            }}
            error={errors.firstName}
          />
          <Field
            label="Last Name"
            placeholder="Doe"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => {
              setLastName(e.target.value);
              if (errors.lastName) clearErr("lastName");
            }}
            error={errors.lastName}
          />
        </div>

        <Field
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@ata-agency.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) clearErr("email");
          }}
          error={errors.email}
        />

        <div>
          <PasswordField
            label="Password"
            autoComplete="new-password"
            placeholder="Choose a strong password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) clearErr("password");
            }}
            error={errors.password}
          />
          <StrengthMeter password={password} />
        </div>

        <PasswordField
          label="Confirm Password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value);
            if (errors.confirm) clearErr("confirm");
          }}
          error={errors.confirm}
        />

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
              Creating account…
            </>
          ) : (
            <>
              <UserPlus size={16} />
              Create account
            </>
          )}
        </button>

        <p className="text-[11px] text-muted-foreground text-center mt-1">
          By creating an account you agree to ATA&apos;s acceptable-use policy.
        </p>
      </form>
    </AuthShell>
  );
}
