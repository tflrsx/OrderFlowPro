import { OrderEntryForm } from '../OrderEntryForm'
import { ThemeProvider } from '../ThemeProvider'
import { Toaster } from '@/components/ui/toaster'

export default function OrderEntryFormExample() {
  return (
    <ThemeProvider defaultTheme="light">
      <div className="p-6 max-w-7xl mx-auto">
        <OrderEntryForm onSubmit={(orderData) => console.log("Order submitted:", orderData)} />
      </div>
      <Toaster />
    </ThemeProvider>
  )
}