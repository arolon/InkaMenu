import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import MenuPage from "@/pages/Menu";
import ReservationPage from "@/pages/Reservation";
import StaffDashboardPage from "@/pages/StaffDashboard";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={MenuPage} />
      <Route path="/reserve" component={ReservationPage} />
      <Route path="/reservations" component={ReservationPage} />
      <Route path="/staff" component={StaffDashboardPage} />
      <Route path="/dashboard" component={StaffDashboardPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
