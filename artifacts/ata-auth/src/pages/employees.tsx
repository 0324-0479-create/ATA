import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";
import {
  getListEmployeesQueryKey,
  useCreateEmployee,
  useDeleteEmployee,
  useListEmployees,
  useUpdateEmployee,
  type Employee,
} from "@workspace/api-client-react";
import { Field, PasswordField } from "@/components/Field";
import { PageHeader } from "@/components/PageHeader";
import { useAuth, validators } from "@/lib/auth";
import { formatDate } from "@/lib/format";

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: "admin" | "employee";
};

const EMPTY: FormValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  role: "employee",
};

export default function Employees() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);

  const list = useListEmployees(search ? { search } : undefined);
  const employees = list.data?.employees ?? [];

  const refetch = () =>
    qc.invalidateQueries({ queryKey: getListEmployeesQueryKey() });

  const del = useDeleteEmployee({
    mutation: { onSuccess: () => refetch() },
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };
  const openEdit = (e: Employee) => {
    setEditing(e);
    setShowForm(true);
  };

  return (
    <div>
      <PageHeader
        title="Employees"
        subtitle="Add, update, or remove members of your workforce."
        actions={
          <button onClick={openCreate} className="ata-btn-primary">
            <Plus size={16} /> New Employee
          </button>
        }
      />

      <div className="ata-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center gap-3">
          <Users size={18} className="text-[hsl(210_95%_75%)]" />
          <h2 className="font-semibold">Workforce</h2>
          <div className="ml-auto relative w-full max-w-xs">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="ata-input pl-9 py-2 text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-white/5">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.isLoading && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center">
                    <Loader2 className="inline animate-spin text-muted-foreground" />
                  </td>
                </tr>
              )}
              {!list.isLoading && employees.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-muted-foreground"
                  >
                    No employees found.
                  </td>
                </tr>
              )}
              {employees.map((e) => (
                <tr
                  key={e.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[hsl(210_90%_62%_/_0.18)] border border-[hsl(210_90%_62%_/_0.35)] grid place-items-center text-xs font-semibold text-[hsl(210_95%_85%)]">
                        {e.firstName[0]}
                        {e.lastName[0]}
                      </div>
                      <span>
                        {e.firstName} {e.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{e.email}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] uppercase tracking-wider border ${
                        e.role === "admin"
                          ? "bg-[hsl(280_70%_60%_/_0.18)] text-[hsl(280_85%_85%)] border-[hsl(280_70%_60%_/_0.4)]"
                          : "bg-white/5 text-muted-foreground border-white/10"
                      }`}
                    >
                      {e.role === "admin" && <UserCog size={11} />}
                      {e.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {formatDate(e.createdAt.split("T")[0])}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => openEdit(e)}
                        className="p-2 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground"
                        aria-label="Edit"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (e.id === user?.id) return;
                          if (
                            confirm(
                              `Delete ${e.firstName} ${e.lastName}? This cannot be undone.`,
                            )
                          ) {
                            del.mutate({ id: e.id });
                          }
                        }}
                        disabled={e.id === user?.id}
                        className="p-2 rounded-md hover:bg-[hsl(0_75%_60%_/_0.18)] text-muted-foreground hover:text-[hsl(0_85%_82%)] disabled:opacity-30"
                        aria-label="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <EmployeeFormModal
          initial={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            refetch();
          }}
        />
      )}
    </div>
  );
}

function EmployeeFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: Employee | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const editing = !!initial;
  const [values, setValues] = useState<FormValues>(
    initial
      ? {
          firstName: initial.firstName,
          lastName: initial.lastName,
          email: initial.email,
          password: "",
          role: initial.role,
        }
      : EMPTY,
  );
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues | "form", string>>>({});

  const create = useCreateEmployee({
    mutation: {
      onSuccess: () => onSaved(),
      onError: (err: unknown) =>
        setErrors({ form: extractMessage(err, "Could not create employee.") }),
    },
  });
  const update = useUpdateEmployee({
    mutation: {
      onSuccess: () => onSaved(),
      onError: (err: unknown) =>
        setErrors({ form: extractMessage(err, "Could not update employee.") }),
    },
  });
  const submitting = create.isPending || update.isPending;

  function validate(): typeof errors {
    const next: typeof errors = {};
    const fn = validators.nameOnlyLetters(values.firstName);
    if (fn) next.firstName = fn;
    const ln = validators.nameOnlyLetters(values.lastName);
    if (ln) next.lastName = ln;
    const em = validators.email(values.email);
    if (em) next.email = em;
    if (!editing) {
      // password required on create only
      if (!values.password) next.password = "Password is required.";
      else if (values.password.length < 8)
        next.password = "Password must be at least 8 characters.";
    } else if (values.password && values.password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    }
    return next;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) return;

    if (editing && initial) {
      const patch: Partial<FormValues> = {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        role: values.role,
      };
      if (values.password) patch.password = values.password;
      update.mutate({ id: initial.id, data: patch });
    } else {
      create.mutate({
        data: {
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          email: values.email.trim(),
          password: values.password,
          role: values.role,
        },
      });
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="ata-card rounded-2xl w-full max-w-lg p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold mb-1">
          {editing ? "Edit Employee" : "Add Employee"}
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          {editing
            ? "Update the employee's details. Leave password blank to keep it unchanged."
            : "Create a new account. The employee can sign in with the credentials below."}
        </p>

        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="First Name"
              value={values.firstName}
              onChange={(e) => setValues((p) => ({ ...p, firstName: e.target.value }))}
              error={errors.firstName}
            />
            <Field
              label="Last Name"
              value={values.lastName}
              onChange={(e) => setValues((p) => ({ ...p, lastName: e.target.value }))}
              error={errors.lastName}
            />
          </div>
          <Field
            label="Email"
            type="email"
            value={values.email}
            onChange={(e) => setValues((p) => ({ ...p, email: e.target.value }))}
            error={errors.email}
          />
          <PasswordField
            label={editing ? "New Password (optional)" : "Password"}
            value={values.password}
            onChange={(e) => setValues((p) => ({ ...p, password: e.target.value }))}
            error={errors.password}
            hint={
              editing
                ? "Leave blank to keep the existing password."
                : "At least 8 characters with letters, numbers, and a symbol."
            }
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium uppercase tracking-wider text-[hsl(210_45%_78%)]">
              Role
            </label>
            <select
              value={values.role}
              onChange={(e) =>
                setValues((p) => ({
                  ...p,
                  role: e.target.value as "admin" | "employee",
                }))
              }
              className="ata-input"
            >
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {errors.form && (
            <div className="rounded-lg border border-[hsl(0_75%_60%_/_0.4)] bg-[hsl(0_75%_30%_/_0.2)] text-[hsl(0_90%_85%)] text-sm px-4 py-2.5">
              {errors.form}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm border border-white/10 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="ata-btn-primary"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {editing ? "Save Changes" : "Create Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function extractMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  return fallback;
}
