import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  LayoutDashboard, 
  CreditCard, 
  FileText, 
  Settings, 
  LogOut,
  Menu,
  Bell,
  Search,
  User as UserIcon,
  Activity,
  Users,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  X,
  Shield
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import GlobalSearch from "./GlobalSearch";
import NotificationBell from "./NotificationBell";

export default function Layout() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getNavItems = () => {
    const items = [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    ];

    if (user?.role === "super_admin") {
      items.push(
        { name: "Organizations", path: "/admin/organizations", icon: TrendingUp },
        { name: "Analytics", path: "/analytics", icon: Activity },
        { name: "Users", path: "/admin/users", icon: Users },
        { name: "Subscriptions", path: "/admin/subscriptions", icon: CreditCard },
        { name: "Invoices", path: "/invoices", icon: FileText },
        { name: "Audit Logs", path: "/admin/logs", icon: Shield },
        { name: "Settings", path: "/settings", icon: Settings }
      );
    } else if (user?.role === "admin") {
      items.push(
        { name: "Users", path: "/admin/users", icon: Users },
        { name: "Plans", path: "/admin/plans", icon: Settings },
        { name: "Subscriptions", path: "/admin/subscriptions", icon: CreditCard },
        { name: "Invoices", path: "/invoices", icon: FileText },
        { name: "Audit Logs", path: "/admin/logs", icon: Shield },
        { name: "Analytics", path: "/analytics", icon: Activity },
        { name: "Settings", path: "/settings", icon: Settings }
      );
    } else if (user?.role === "staff") {
      items.push(
        { name: "Users", path: "/admin/users", icon: Users },
        { name: "Support", path: "/staff/support", icon: Activity },
        { name: "Audit Logs", path: "/admin/logs", icon: Shield },
        { name: "Subscriptions", path: "/admin/subscriptions", icon: CreditCard },
        { name: "Invoices", path: "/invoices", icon: FileText }
      );
    } else if (user?.role === "customer") {
      items.push(
        { name: "Pricing", path: "/pricing", icon: TrendingUp },
        { name: "My Subscription", path: "/subscriptions", icon: CreditCard },
        { name: "Billing History", path: "/invoices", icon: FileText },
        { name: "Settings", path: "/settings", icon: Settings }
      );
    }

    return items;
  };

  const navItems = getNavItems();

  // Pre-auth or public pages can use simple layout with dark theme
  if (!isAuthenticated || location.pathname === "/" || location.pathname === "/login" || location.pathname === "/signup") {
    return (
      <div className="min-h-screen bg-[#0B1220] text-gray-100 flex flex-col font-sans">
        <header className="glass-header z-50 fixed top-0 w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  <span className="text-white font-bold text-lg leading-none">SB</span>
                </div>
                <span className="font-bold text-2xl text-white tracking-tight">SmartBill</span>
              </div>
              <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-300">
                <Link to="/" className="hover:text-indigo-400 transition-colors">Home</Link>
                <Link to="/pricing" className="hover:text-indigo-400 transition-colors">Pricing</Link>
                <div className="flex items-center space-x-4 border-l border-white/10 pl-8 ml-2">
                  <Link to="/login" className="hover:text-white transition-colors">Log in</Link>
                  <Link 
                    to="/signup" 
                    className="glow-btn text-white px-6 py-2.5 rounded-xl font-medium"
                  >
                    Get Started
                  </Link>
                </div>
              </nav>
              {/* Mobile Auth Links */}
              <div className="md:hidden flex items-center gap-4">
                <Link to="/login" className="text-sm font-bold text-gray-400">Log in</Link>
                <Link to="/signup" className="text-xs font-bold bg-indigo-500 px-3 py-2 rounded-lg">Sign Up</Link>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16">
          <Outlet />
        </main>
      </div>
    );
  }

  // Modern SaaS Layout for authenticated users
  return (
    <div className="min-h-screen bg-[#0B1220] text-gray-200 flex font-sans overflow-hidden">
      {/* Sidebar Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-[#0B1220]/80 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-[70] glass-panel flex flex-col transition-all duration-300 ease-in-out
        ${sidebarCompact ? "w-20" : "w-72"}
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        <div className={`h-20 flex items-center ${sidebarCompact ? "justify-center px-0" : "px-8"} border-b border-white/5 relative`}>
          <div className="flex items-center gap-3 group cursor-pointer overflow-hidden">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-all duration-300 shrink-0 ${sidebarCompact ? "mx-auto" : ""}`}>
              <span className="text-white font-bold text-lg leading-none">SB</span>
            </div>
            {!sidebarCompact && (
              <span className="font-bold text-2xl text-white tracking-tight group-hover:neon-text transition-all duration-300 whitespace-nowrap">SmartBill</span>
            )}
          </div>
          
          {/* Sidebar Toggle for Tablet/Desktop */}
          <button 
            onClick={() => setSidebarCompact(!sidebarCompact)}
            className="hidden lg:flex absolute -right-3 top-7 w-6 h-6 rounded-full bg-indigo-500 text-white items-center justify-center border-2 border-[#0B1220] shadow-lg hover:scale-110 transition-transform active:scale-95"
          >
            {sidebarCompact ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
          </button>
        </div>

        <div className={`py-6 flex-1 overflow-y-auto custom-scrollbar ${sidebarCompact ? "px-2" : "px-6"}`}>
          <div className="space-y-2">
            {!sidebarCompact && <p className="px-3 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-6 font-mono">Platform</p>}
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    group flex items-center rounded-xl text-sm font-bold transition-all duration-300 relative overflow-hidden
                    ${sidebarCompact ? "justify-center p-3" : "gap-4 px-4 py-3.5"}
                    ${isActive 
                      ? "text-white bg-indigo-500/10 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.2)]" 
                      : "text-gray-500 hover:text-gray-100 hover:bg-white/5"
                    }
                  `}
                >
                  {isActive && (
                    <motion.div 
                      layoutId="active-nav"
                      className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.8)]"
                    />
                  )}
                  <Icon className={`w-5 h-5 transition-colors duration-300 shrink-0 ${isActive ? "text-indigo-400" : "text-gray-500 group-hover:text-gray-300"}`} />
                  {!sidebarCompact && <span className="relative z-10 whitespace-nowrap">{item.name}</span>}
                </Link>
              );
            })}
          </div>
        </div>

        <div className={`p-6 border-t border-white/5 ${sidebarCompact ? "flex justify-center" : ""}`}>
          <button 
            onClick={handleLogout}
            className={`flex items-center transition-all duration-300 group rounded-xl text-sm font-bold
              ${sidebarCompact ? "p-3 bg-red-500/10 text-red-400 border border-red-500/20" : "gap-4 w-full px-4 py-3.5 text-gray-500 hover:text-white hover:bg-red-500/10 hover:shadow-[inset_0_0_0_1px_rgba(239,68,68,0.2)]"}
            `}
          >
            <LogOut className={`w-5 h-5 group-hover:text-red-400 transition-colors ${sidebarCompact ? "" : "text-gray-500"}`} />
            {!sidebarCompact && "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        {/* Top Header */}
        <header className="h-20 glass-header flex items-center justify-between px-4 lg:px-10 z-[50]">
          <div className="flex items-center gap-4 md:gap-6 flex-1 pr-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Desktop / Dashboard Search */}
            <div className="hidden md:block w-full">
              <GlobalSearch />
            </div>

            {/* Mobile Search Toggle */}
            <button 
              onClick={() => setIsMobileSearchOpen(true)}
              className="md:hidden p-2 text-gray-400 hover:text-white transition-colors"
            >
              <Search className="w-6 h-6" />
            </button>
          </div>

          <div className="flex items-center gap-3 md:gap-6 shrink-0">
            <NotificationBell />

            <div className="h-8 w-px bg-white/10 hidden sm:block"></div>

            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-white leading-none group-hover:text-indigo-400 transition-colors">{user?.name}</p>
                <p className="text-[10px] text-gray-500 mt-1.5 uppercase font-black tracking-widest leading-none">{user?.role}</p>
              </div>
              <div className="w-10 h-10 md:w-11 md:h-11 bg-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/30 group-hover:bg-indigo-500/30 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.3)] transition-all">
                <UserIcon className="w-5 h-5 md:w-6 md:h-6" />
              </div>
            </div>
          </div>

          {/* Mobile Fullscreen Search Overlay */}
          <AnimatePresence>
            {isMobileSearchOpen && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="fixed inset-0 z-[100] bg-[#0B1220] p-4 flex flex-col md:hidden"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex-1">
                    <GlobalSearch />
                  </div>
                  <button 
                    onClick={() => setIsMobileSearchOpen(false)}
                    className="p-3 text-gray-400 hover:text-white"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="px-2">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Quick Links</p>
                  <div className="grid grid-cols-2 gap-4">
                    {navItems.map((item) => (
                      <Link 
                        key={item.path} 
                        to={item.path} 
                        onClick={() => setIsMobileSearchOpen(false)}
                        className="p-4 rounded-xl glass-panel text-center flex flex-col items-center gap-2"
                      >
                        <item.icon className="w-6 h-6 text-indigo-400" />
                        <span className="text-xs font-bold text-white">{item.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-10 scroll-smooth custom-scrollbar">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-7xl mx-auto pb-20"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}

