import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type InputHTMLAttributes } from "react";

type FieldProps = {
  label: string;
  error?: string | null;
  hint?: string;
} & InputHTMLAttributes<HTMLInputElement>;

/** Reusable labeled input with inline error display. */
export function Field({ label, error, hint, className, ...props }: FieldProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-medium uppercase tracking-wider text-[hsl(210_45%_78%)]"
      >
        {label}
      </label>
      <input
        id={id}
        {...props}
        className={`ata-input ${error ? "ata-invalid" : ""} ${className ?? ""}`}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      />
      {error ? (
        <p
          id={`${id}-error`}
          className="text-xs text-[hsl(0_85%_72%)] mt-0.5"
          role="alert"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground mt-0.5">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type PasswordProps = Omit<FieldProps, "type">;

/** Password field with a show/hide toggle. */
export function PasswordField({
  label,
  error,
  hint,
  className,
  ...props
}: PasswordProps) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-medium uppercase tracking-wider text-[hsl(210_45%_78%)]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          {...props}
          type={show ? "text" : "password"}
          className={`ata-input pr-12 ${error ? "ata-invalid" : ""} ${className ?? ""}`}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          className="text-xs text-[hsl(0_85%_72%)] mt-0.5"
          role="alert"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground mt-0.5">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
