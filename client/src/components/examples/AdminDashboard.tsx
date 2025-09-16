import { AdminDashboard } from '../AdminDashboard'
import { ThemeProvider } from '../ThemeProvider'
import { Toaster } from '@/components/ui/toaster'

export default function AdminDashboardExample() {
  return (
    <ThemeProvider defaultTheme="light">
      <div className="p-6">
        <AdminDashboard />
      </div>
      <Toaster />
    </ThemeProvider>
  )
}