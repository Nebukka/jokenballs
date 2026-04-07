import React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./contexts/AuthContext";
import { CrashGameProvider } from "./contexts/CrashGameContext";
import { CurrencyProvider } from "./contexts/CurrencyContext";
import { useNotifications } from "./hooks/use-notifications";
import NotFound from "@/pages/not-found";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Limbo from "./pages/Limbo";
import Cases from "./pages/Cases";
import Battles from "./pages/Battles";
import Crash from "./pages/Crash";
import Mines from "./pages/Mines";
import Tower from "./pages/Cross";

const queryClient = new QueryClient();

function NotificationPoller() {
  useNotifications();
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/cases" component={Cases} />
      <Route path="/battles" component={Battles} />
      <Route path="/crash" component={Crash} />
      <Route path="/limbo" component={Limbo} />
      <Route path="/mines" component={Mines} />
      <Route path="/tower" component={Tower} />
      <Route path="/profile" component={Profile} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CurrencyProvider>
          <CrashGameProvider>
            <TooltipProvider>
              <NotificationPoller />
              <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
                <Router />
              </WouterRouter>
              <Toaster />
            </TooltipProvider>
          </CrashGameProvider>
        </CurrencyProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
