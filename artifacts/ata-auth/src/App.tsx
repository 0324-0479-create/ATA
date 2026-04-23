import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Employees from "@/pages/employees";
import Attendance from "@/pages/attendance";
import MyAttendance from "@/pages/my-attendance";
import Settings from "@/pages/settings";
import MLInsights from "@/pages/ml-insights";
import { AuthProvider } from "@/lib/auth";
import { RequireAuth } from "@/components/RequireAuth";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: false },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        <RequireAuth>
          <Dashboard />
        </RequireAuth>
      </Route>
      <Route path="/employees">
        <RequireAuth adminOnly>
          <Employees />
        </RequireAuth>
      </Route>
      <Route path="/attendance">
        <RequireAuth adminOnly>
          <Attendance />
        </RequireAuth>
      </Route>
      <Route path="/ml-insights">
        <RequireAuth adminOnly>
          <MLInsights />
        </RequireAuth>
      </Route>
      <Route path="/settings">
        <RequireAuth adminOnly>
          <Settings />
        </RequireAuth>
      </Route>
      <Route path="/my-attendance">
        <RequireAuth>
          <MyAttendance />
        </RequireAuth>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
    
  );
}

export default App;

function test() {
  console.log(import.meta.env.VITE_API_URL);
}
