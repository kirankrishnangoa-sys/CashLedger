import { Bell, LogOut, Menu } from "lucide-react"
import { Button } from "./ui/button"
import { ThemeToggle } from "./ui/theme-toggle"
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet"
import { useAuth } from "@/contexts/AuthContext"
import { useNavigate } from "react-router-dom"
import { Navigation } from "./Navigation"
import { Card } from "./ui/card"

export function Header() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  
  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const handleHomeClick = () => {
    navigate("/")
  }

  return (
    <header className="fixed top-0 z-50 w-full border-b bg-white/80 backdrop-blur-sm shadow-sm">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-4">
          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <Card className="h-full bg-gradient-to-b from-blue-600 to-indigo-700 border-0 rounded-none">
                <div className="p-6">
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-white">CashLedger</h2>
                    <p className="text-blue-100 text-sm">Financial Tracker</p>
                  </div>
                  <Navigation />
                </div>
              </Card>
            </SheetContent>
          </Sheet>

          <div 
            className="text-xl font-bold cursor-pointer hover:text-blue-600 transition-colors" 
            onClick={handleHomeClick}
          >
            CashLedger
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}