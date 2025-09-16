import { OperationsBlotter } from '../OperationsBlotter'
import { ThemeProvider } from '../ThemeProvider'
import { Toaster } from '@/components/ui/toaster'

export default function OperationsBlotterExample() {
  return (
    <ThemeProvider defaultTheme="light">
      <div className="p-6">
        <OperationsBlotter username="mike.chen" />
      </div>
      <Toaster />
    </ThemeProvider>
  )
}