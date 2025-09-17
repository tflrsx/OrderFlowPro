import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LoginForm } from "@/components/LoginForm";
import { AppSidebar } from "@/components/app-sidebar";
import { OrderEntryForm } from "@/components/OrderEntryForm";
import { TradingBlotter } from "@/components/TradingBlotter";
import { OperationsBlotter } from "@/components/OperationsBlotter";
import { AdminDashboard } from "@/components/AdminDashboard";
import NotFound from "@/pages/not-found";

type UserRole = "account_manager" | "trader" | "operations" | "admin";

interface User {
  username: string;
  role: UserRole;
}

function OrderManagementSystem({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [currentPage, setCurrentPage] = useState(() => {
    // Set default page based on user role
    switch (user.role) {
      case "account_manager": return "create-order";
      case "trader": return "trading-blotter";
      case "operations": return "operations-blotter";
      case "admin": return "admin-dashboard";
      default: return "dashboard";
    }
  });

  const renderPage = () => {
    switch (currentPage) {
      case "create-order":
        return (
          <div className="p-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold">Create Order</h1>
              <p className="text-muted-foreground">Enter order details for securities trading</p>
            </div>
            <OrderEntryForm onSubmit={(orderData) => console.log("Order submitted:", orderData)} />
          </div>
        );
      
      case "my-orders":
        return (
          <div className="p-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold">My Orders</h1>
              <p className="text-muted-foreground">View your order history and status</p>
            </div>
            <TradingBlotter username={user.username} />
          </div>
        );
      
      case "portfolios":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Client Portfolios</h1>
            <div className="text-center text-muted-foreground py-12">
              Client portfolio summaries will be displayed here
            </div>
          </div>
        );
      
      case "trading-blotter":
        return (
          <div className="p-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold">Trading Blotter</h1>
              <p className="text-muted-foreground">Manage and execute orders</p>
            </div>
            <TradingBlotter username={user.username} />
          </div>
        );
      
      case "order-book":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Order Book</h1>
            <div className="text-center text-muted-foreground py-12">
              Order book will be displayed here
            </div>
          </div>
        );
      
      case "executions":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Executions</h1>
            <div className="text-center text-muted-foreground py-12">
              Execution history will be displayed here
            </div>
          </div>
        );
      
      case "operations-blotter":
        return (
          <div className="p-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold">Operations Blotter</h1>
              <p className="text-muted-foreground">Enrich orders and manage trade booking</p>
            </div>
            <OperationsBlotter username={user.username} />
          </div>
        );
      
      case "trade-booking":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Trade Booking</h1>
            <div className="text-center text-muted-foreground py-12">
              Trade booking interface will be displayed here
            </div>
          </div>
        );
      
      case "fee-management":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Fee Management</h1>
            <div className="text-center text-muted-foreground py-12">
              Fee management tools will be displayed here
            </div>
          </div>
        );
      
      case "admin-dashboard":
        return (
          <div className="p-6">
            <AdminDashboard />
          </div>
        );
      
      case "user-management":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">User Management</h1>
            <div className="text-center text-muted-foreground py-12">
              User management interface will be displayed here
            </div>
          </div>
        );
      
      case "static-data":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Static Data Management</h1>
            <div className="text-center text-muted-foreground py-12">
              Static data management will be displayed here
            </div>
          </div>
        );
      
      case "audit-trail":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Audit Trail</h1>
            <div className="text-center text-muted-foreground py-12">
              Audit trail and change history will be displayed here
            </div>
          </div>
        );
      
      default:
        return <NotFound />;
    }
  };

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar 
          userRole={user.role}
          username={user.username}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="text-sm text-muted-foreground">
                Logged in as {user.username} ({user.role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())})
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button 
                onClick={onLogout}
                className="text-sm text-muted-foreground hover:text-foreground px-2 py-1 rounded hover:bg-muted transition-colors"
                data-testid="button-logout"
              >
                Logout
              </button>
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            {renderPage()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (username: string, role: UserRole) => {
    setUser({ username, role });
  };

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          {user ? (
            <OrderManagementSystem user={user} onLogout={handleLogout} />
          ) : (
            <LoginForm onLogin={handleLogin} />
          )}
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
