import { AppSidebar } from '../app-sidebar'
import { ThemeProvider } from '../ThemeProvider'
import { SidebarProvider } from '@/components/ui/sidebar'

export default function AppSidebarExample() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  }

  return (
    <ThemeProvider defaultTheme="light">
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-96 w-full">
          <AppSidebar 
            userRole="trader"
            username="john.smith"
            currentPage="trading-blotter"
            onPageChange={(page) => console.log(`Page changed to: ${page}`)}
          />
        </div>
      </SidebarProvider>
    </ThemeProvider>
  )
}