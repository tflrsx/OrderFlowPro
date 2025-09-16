import { TradingBlotter } from '../TradingBlotter'
import { ThemeProvider } from '../ThemeProvider'
import { Toaster } from '@/components/ui/toaster'

export default function TradingBlotterExample() {
  return (
    <ThemeProvider defaultTheme="light">
      <div className="p-6">
        <TradingBlotter username="john.smith" />
      </div>
      <Toaster />
    </ThemeProvider>
  )
}