import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/Home";
import Minds from "@/pages/Minds";
import InternalState from "@/pages/InternalState";
import Trades from "@/pages/Trades";
import MarketRoom from "@/pages/MarketRoom";
import Sources from "@/pages/Sources";
import TransparencyLog from "@/pages/TransparencyLog";
import LearningReview from "@/pages/LearningReview";
import Alerts from "@/pages/Alerts";
import Performance from "@/pages/Performance";
import OwnerControls from "@/pages/OwnerControls";
import Settings from "@/pages/Settings";
import Emergency from "@/pages/Emergency";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/minds" component={Minds} />
      <Route path="/internal-state" component={InternalState} />
      <Route path="/trades" component={Trades} />
      <Route path="/market" component={MarketRoom} />
      <Route path="/sources" component={Sources} />
      <Route path="/transparency" component={TransparencyLog} />
      <Route path="/learning" component={LearningReview} />
      <Route path="/alerts" component={Alerts} />
      <Route path="/performance" component={Performance} />
      <Route path="/controls" component={OwnerControls} />
      <Route path="/settings" component={Settings} />
      <Route path="/emergency" component={Emergency} />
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
