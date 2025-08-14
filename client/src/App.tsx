import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Properties from "@/pages/properties";
import Agriculture from "@/pages/agriculture";
import Employees from "@/pages/employees";
import Livestock from "@/pages/livestock";
import Manufacturing from "@/pages/manufacturing";
import Commercial from "@/pages/commercial";
import Financial from "@/pages/financial";
import Supplies from "@/pages/supplies";
import Machinery from "@/pages/machinery";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import NotFound from "@/pages/not-found";

function AuthenticatedApp() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMobileMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex h-[calc(100vh-4rem)]">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 overflow-y-auto lg:ml-0">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/properties" component={Properties} />
              <Route path="/agriculture" component={Agriculture} />
              <Route path="/employees" component={Employees} />
              <Route path="/livestock" component={Livestock} />
              <Route path="/manufacturing" component={Manufacturing} />
              <Route path="/commercial" component={Commercial} />
              <Route path="/financial" component={Financial} />
              <Route path="/supplies" component={Supplies} />
              <Route path="/machinery" component={Machinery} />
              <Route component={NotFound} />
            </Switch>
          </div>
        </main>
      </div>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-sky-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-seedling text-white text-2xl"></i>
          </div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="*" component={Login} />
      ) : (
        <Route path="*" component={AuthenticatedApp} />
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
