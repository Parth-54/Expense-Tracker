// src/components/Sidebar.jsx
import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowUpCircle,
  ArrowDownCircle,
  User as UserIcon,
  HelpCircle,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const menuItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/income', label: 'Income', icon: ArrowUpCircle },
  { to: '/expenses', label: 'Expenses', icon: ArrowDownCircle },
  { to: '/profile', label: 'Profile', icon: UserIcon },
];

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials = user?.name ? user.name.charAt(0).toUpperCase() : '?';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const widthClass = collapsed ? 'lg:w-20' : 'lg:w-64';

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col pt-3 fixed top-16 bottom-0 left-0 z-30 ${widthClass} transition-all duration-300`}
      >
        <div className="relative bg-white border-r border-gray-200 shadow-md h-full flex flex-col">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="absolute -right-3 top-12 z-20 w-6 h-6 bg-white border border-gray-300 rounded-full flex items-center justify-center text-gray-500 hover:text-teal-600 hover:border-teal-400 hover:bg-teal-50 transition-all"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>

          <div className={`p-4 border-b border-gray-100 ${collapsed ? 'px-3' : 'px-6'}`}>
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 flex-shrink-0 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center text-white font-bold text-xl">
                {initials}
              </span>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="font-bold text-gray-800 truncate">{user?.name}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>
              )}
            </div>
          </div>

          <nav className="space-y-1 px-2 mt-3 flex-1">
            {menuItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 py-3 rounded-xl font-medium transition-all duration-200 ${
                    collapsed ? 'justify-center px-0 mx-2' : 'px-4'
                  } ${isActive ? 'text-teal-600 bg-teal-50' : 'text-gray-600 hover:text-teal-700 hover:bg-gray-50'}`
                }
              >
                <Icon className="w-5 h-5" />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </nav>

          <div className={`border-t border-gray-100 p-4 ${collapsed ? 'px-3' : 'px-6'}`}>
            <button
              className={`flex items-center gap-3 py-2 rounded-xl font-medium text-gray-600 hover:text-teal-700 hover:bg-gray-50 w-full ${collapsed ? 'justify-center' : ''}`}
            >
              <HelpCircle className="w-5 h-5" />
              {!collapsed && <span>Support</span>}
            </button>
            <button
              onClick={handleLogout}
              className={`flex items-center gap-3 py-2 rounded-xl font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 w-full mt-1 ${collapsed ? 'justify-center' : ''}`}
            >
              <LogOut className="w-5 h-5" />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-cyan-500 to-teal-600 text-white rounded-full flex items-center justify-center shadow-xl"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-4/5 max-w-sm bg-white shadow-2xl rounded-r-2xl overflow-hidden flex flex-col">
            <div className="p-6 flex justify-between items-center border-b border-gray-100">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center text-white font-bold text-xl">
                  {initials}
                </span>
                <div>
                  <p className="font-bold text-gray-800">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-2 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-1 flex-1 overflow-y-auto">
              {menuItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-4 px-6 py-4 font-medium ${
                      isActive ? 'text-teal-600 bg-teal-50' : 'text-gray-600 hover:bg-gray-50'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-gray-100 p-6">
              <button className="flex items-center gap-4 py-2 font-medium text-gray-600 hover:text-teal-700 w-full">
                <HelpCircle className="w-5 h-5" /> Support
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-4 py-2 font-medium text-gray-600 hover:text-red-600 w-full"
              >
                <LogOut className="w-5 h-5" /> Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
