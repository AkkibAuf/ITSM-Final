import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, LogOut, Ticket, PlusCircle, LayoutDashboard, Home, ChevronLeft, ChevronRight, Bell } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { NotificationPanel } from '../components/NotificationPanel';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { notifications, unreadCount } = useNotifications();

  // Filter notifications for the current user's team
  const teamNotifications = notifications.filter(notification => {
    if (!user) return false;
    
    const teamRoleMap: Record<string, string[]> = {
      'Network Team': ['networkadmin', 'networkemp'],
      'Application Support': ['itadmin', 'itemp'],
      'Hardware Team': ['itadmin', 'itemp'],
      'Security Team': ['itadmin', 'itemp'],
      'IT Support Team': ['itadmin', 'itemp'],
      'Database Team': ['itadmin', 'itemp'],
      'Software Team': ['itadmin', 'itemp'],
      'HR Team': ['hr'],
    };

    const allowedRoles = teamRoleMap[notification.assignedTeam] || [];
    return allowedRoles.includes(user.role) || user.role === 'admin';
  });

  // Calculate unread count for team notifications only
  const teamUnreadCount = teamNotifications.filter(n => !n.read).length;

  const crumbs = location.pathname.split('/').filter(Boolean);

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const handleLogoutConfirm = () => {
    logout();
    setShowLogoutConfirm(false);
  };

  const handleLogoutCancel = () => {
    setShowLogoutConfirm(false);
  };

  return (
    <div className="min-h-screen">
      <header className="backdrop-blur sticky top-0 z-40 bg-white/70 border-b border-gray-200">
        <div className="mx-auto max-w-[1600px] px-8 h-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setOpen(true)} aria-label="Open navigation">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-bold gradient-text">ITSM</h1>
            <nav aria-label="Breadcrumb" className="ml-4 text-sm text-gray-500 hidden sm:block">
              <span>Home</span>
              {crumbs.map((c, i) => (
                <span key={i}> / {c}</span>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {/* Notification Icon */}
            <button
              onClick={() => setNotificationPanelOpen(true)}
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {teamUnreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {teamUnreadCount > 9 ? '9+' : teamUnreadCount}
                </span>
              )}
            </button>
            
            {/* User Info */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 hidden sm:block">
                Welcome, {user?.name}
              </span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-slate-600 to-blue-600 flex items-center justify-center text-white text-sm font-medium">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className={`hidden md:block fixed left-0 top-12 h-[calc(100vh-3rem)] bg-white border-r border-gray-200 transition-all duration-300 z-30 ${
        sidebarCollapsed ? 'w-20' : 'w-[300px]'
      }`}>
        <div className="h-full flex flex-col p-4">
          <div className="mb-2">
            <button 
              className={`w-full flex items-center rounded-lg hover:bg-gray-100 transition-colors relative group ${
                sidebarCollapsed 
                  ? 'justify-center p-2' 
                  : 'gap-3 px-3 py-1.5'
              }`}
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <Menu className="h-4 w-4" />
              {sidebarCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  Toggle Sidebar
                </div>
              )}
            </button>
          </div>
          <div className="flex-1">
            <Nav collapsed={sidebarCollapsed} />
          </div>
          <div className="mt-auto">
            {sidebarCollapsed ? (
              <button 
                onClick={handleLogoutClick} 
                className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-gray-100 transition-colors text-red-600 relative group"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  Logout
                </div>
              </button>
            ) : (
              <button 
                onClick={handleLogoutClick} 
                className="w-full flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-red-600 relative group"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 20 }}
            className="absolute top-0 left-0 h-full w-72 bg-white border-r border-gray-200 p-4 flex flex-col"
          >
            <div className="flex-1">
              <Nav onNavigate={() => setOpen(false)} />
            </div>
            <div className="mt-auto">
              <button 
                onClick={() => {
                  handleLogoutClick();
                  setOpen(false);
                }} 
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Content */}
      <main className={`transition-all duration-300 ${
        sidebarCollapsed ? 'md:ml-20' : 'md:ml-[300px]'
      }`}>
        <div className="mx-auto max-w-[1600px] px-8 py-4">
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
            <motion.div variants={itemVariants} className="card p-4">
              <Outlet />
            </motion.div>
          </motion.div>
        </div>
      </main>

          {/* Notification Panel */}
          <NotificationPanel 
            isOpen={notificationPanelOpen} 
            onClose={() => setNotificationPanelOpen(false)} 
          />

          {/* Logout Confirmation Dialog */}
          <AnimatePresence>
            {showLogoutConfirm && (
              <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                      <LogOut className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Confirm Logout</h3>
                      <p className="text-sm text-gray-600">Are you sure you want to logout?</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-3 justify-end">
                    <button
                      onClick={handleLogoutCancel}
                      className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleLogoutConfirm}
                      className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      );
    }

function Nav({ onNavigate, collapsed }: { onNavigate?: () => void; collapsed?: boolean }) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const linkBase = collapsed 
    ? 'flex items-center justify-center p-2 rounded-lg hover:bg-gray-100 transition-colors relative group'
    : 'flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors relative group';
  const active = 'bg-gradient-to-r from-slate-100 to-blue-50 text-slate-700 border-l-4 border-blue-600';

  return (
    <nav className="space-y-4">
      <div>
        {!collapsed && <p className="px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Dashboard</p>}
        <div className="mt-2 space-y-1">
          <NavLink to="/dashboard" className={({ isActive }) => `${linkBase} ${isActive ? active : ''}`} onClick={onNavigate}>
            <Home className="h-4 w-4" />
            {!collapsed && <span>My Dashboard</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                My Dashboard
              </div>
            )}
          </NavLink>
        </div>
      </div>
      <div>
        {!collapsed && <p className="px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Tickets</p>}
        <div className="mt-2 space-y-1">
          <NavLink to="/tickets" end className={({ isActive }) => `${linkBase} ${isActive ? active : ''}`} onClick={onNavigate}>
            <Ticket className="h-4 w-4" />
            {!collapsed && <span>All Tickets</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                All Tickets
              </div>
            )}
          </NavLink>
          <NavLink to="/tickets/new" className={({ isActive }) => `${linkBase} ${isActive ? active : ''}`} onClick={onNavigate}>
            <PlusCircle className="h-4 w-4" />
            {!collapsed && <span>New Ticket</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                New Ticket
              </div>
            )}
          </NavLink>
        </div>
      </div>
      {user?.role === 'admin' && (
        <div>
          {!collapsed && <p className="px-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Administration</p>}
          <div className="mt-2 space-y-1">
            <NavLink to="/admin" className={({ isActive }) => `${linkBase} ${isActive ? active : ''}`} onClick={onNavigate}>
              <LayoutDashboard className="h-4 w-4" />
              {!collapsed && <span>Admin Dashboard</span>}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  Admin Dashboard
                </div>
              )}
            </NavLink>
          </div>
        </div>
      )}
    </nav>
  );
}


