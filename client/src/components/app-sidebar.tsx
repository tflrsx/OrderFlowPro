import { Building2, FileText, TrendingUp, Users, Settings, PlusCircle, BarChart3, DollarSign, Calendar } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ThemeToggle } from "./ThemeToggle"

type UserRole = "account_manager" | "trader" | "operations" | "admin"

interface AppSidebarProps {
  userRole: UserRole
  username: string
  currentPage: string
  onPageChange: (page: string) => void
}

// Menu items for each role
const roleMenuItems = {
  account_manager: [
    { title: "Create Order", page: "create-order", icon: PlusCircle },
    { title: "My Orders", page: "my-orders", icon: FileText },
    { title: "Client Portfolios", page: "portfolios", icon: BarChart3 },
  ],
  trader: [
    { title: "Trading Blotter", page: "trading-blotter", icon: TrendingUp },
    { title: "Order Book", page: "order-book", icon: FileText },
    { title: "Executions", page: "executions", icon: DollarSign },
  ],
  operations: [
    { title: "Operations Blotter", page: "operations-blotter", icon: BarChart3 },
    { title: "Trade Booking", page: "trade-booking", icon: Calendar },
    { title: "Fee Management", page: "fee-management", icon: DollarSign },
  ],
  admin: [
    { title: "Admin Dashboard", page: "admin-dashboard", icon: Settings },
    { title: "User Management", page: "user-management", icon: Users },
    { title: "Static Data", page: "static-data", icon: Building2 },
    { title: "Audit Trail", page: "audit-trail", icon: FileText },
  ]
}

export function AppSidebar({ userRole, username, currentPage, onPageChange }: AppSidebarProps) {
  const menuItems = roleMenuItems[userRole]
  const roleLabels = {
    account_manager: "Account Manager",
    trader: "Trader", 
    operations: "Operations",
    admin: "Admin"
  }

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center space-x-2">
          <TrendingUp className="h-6 w-6 text-primary" />
          <span className="font-semibold text-sidebar-foreground">OMS</span>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{roleLabels[userRole]}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.page}>
                  <SidebarMenuButton 
                    isActive={currentPage === item.page}
                    onClick={() => {
                      console.log(`Navigating to: ${item.page}`)
                      onPageChange(item.page)
                    }}
                    data-testid={`nav-${item.page}`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {username.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-sidebar-foreground truncate">{username}</span>
          </div>
          <ThemeToggle />
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}