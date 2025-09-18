import { Outlet } from "react-router-dom"
import { Header } from "./Header"
import { Footer } from "./Footer"
import { Navigation } from "./Navigation"
import { Card } from "./ui/card"

export function Layout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Header />
      <div className="flex h-[calc(100vh-4rem)] pt-16">
        {/* Sidebar Navigation */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col">
          <Card className="m-4 h-full bg-gradient-to-b from-blue-600 to-indigo-700 border-0 shadow-xl">
            <div className="p-6">
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white">CashLedger</h2>
                <p className="text-blue-100 text-sm">Financial Tracker</p>
              </div>
              <Navigation />
            </div>
          </Card>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
      <Footer />
    </div>
  )
}