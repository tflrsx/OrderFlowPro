import { ThemeProvider } from '../ThemeProvider'
import { Button } from '@/components/ui/button'

export default function ThemeProviderExample() {
  return (
    <ThemeProvider defaultTheme="light">
      <div className="p-4">
        <Button>Theme Provider Working</Button>
      </div>
    </ThemeProvider>
  )
}