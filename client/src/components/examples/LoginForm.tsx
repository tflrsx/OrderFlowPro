import { LoginForm } from '../LoginForm'
import { ThemeProvider } from '../ThemeProvider'

export default function LoginFormExample() {
  return (
    <ThemeProvider defaultTheme="light">
      <LoginForm onLogin={(username, role) => console.log(`Logged in: ${username} as ${role}`)} />
    </ThemeProvider>
  )
}