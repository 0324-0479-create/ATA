import { useAuth } from "@/lib/auth";
import AdminDashboard from "./admin-dashboard";
import EmployeeDashboard from "./employee-dashboard";

export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === "admin" ? <AdminDashboard /> : <EmployeeDashboard />;
}
