// src/components/Layout.jsx
import React from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, Shield, Users, MapPin, Clock, DollarSign, 
  UserCheck, Badge, LogIn, Globe, ArchiveRestore, 
  UserCircle, Clipboard, AlertCircle, MessageCircle,
  Clock10, TowerControl, Settings, Coins, TicketCheck, 
  UserPlus, Crown 
} from 'lucide-react';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const role = user?.role?.toLowerCase() || '';

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: Shield },
    { label: 'ReportPage', path: '/ReportPage', icon: Clipboard },
    { label: 'User Management', path: '/user-list', icon: Users, show: ['director', 'admin'].includes(role) },
    { label: 'Visitor Badges', path: '/visitor-badges', icon: Badge, show: ['receptionist', 'admin', 'director'].includes(role) },
    { label: 'Incident Management', path: '/incidentManagement', icon: AlertCircle, show: ['director'].includes(role) },
    { label: 'Supervisor Patrol', path: '/supervisor-patrol', icon: TowerControl, show: ['supervisor'].includes(role) },
    { label: 'Clients', path: '/Clients', icon: Users, show: ['general_manager', 'director', 'admin'].includes(role) },
    { label: 'Pending Approvals', path: '/hrapprovals', icon: UserPlus, show: ['hr', 'admin', 'director'].includes(role) },
    { label: 'OB Dashboard', path: '/ob', icon: Globe, show: ['director', 'supervisor'].includes(role) },
    { label: 'Submit OB Report', path: '/Ob', icon: Globe, show: ['guard'].includes(role) },
    { label: 'Staff Advances', path: '/advance', icon: DollarSign },
    { label: 'Shift Management', path: '/shift-roster', icon: Clock, show: ['guard', 'supervisor', 'hr', 'receptionist', 'general_manager'].includes(role) },
    { label: 'Live Tracking', path: '/geolocation', icon: MapPin },
    { label: 'Admin Applications', path: '/admin-applications', icon: Users, show: ['admin', 'director', 'hr'].includes(role) },
    { label: 'Guard Clock-In', path: '/guardclock', icon: Clock10, show: ['guard', 'director'].includes(role) },
    { label: 'Daily Activity Report', path: '/daily-activity-report', icon: ArchiveRestore },
    { label: 'Badge Generation', path: '/badge-generation', icon: Badge, show: role === 'receptionist' },
    { label: 'Register', path: '/guard-register', icon: Badge, show: role === 'hr' },
    { label: 'Guard Patrol', path: '/GuardPatrol', icon: UserCheck, show: ['guard', 'hr'].includes(role) },
    { label: 'Signup', path: '/signup', icon: TicketCheck, show: ['admin', 'director', 'hr'].includes(role) },
    { label: 'Visitor Check-in', path: '/visitor-checkin', icon: LogIn, show: role === 'receptionist' },
    { label: 'Incidents', path: '/incidents', icon: AlertCircle },
    { label: 'Support', path: '/support', icon: MessageCircle },
    { label: 'Profile', path: '/profile', icon: UserCircle },
    { label: 'Settings', path: '/Settings', icon: Settings },
    { label: 'Auto Master Payroll', path: '/AutoMasterPayroll', icon: Coins, show: role === 'director' },
    { label: 'Admin Tickets', path: '/admin-tickets', icon: Users, show: ['director', 'admin'].includes(role) },
  ].filter(item => item.show !== false);

  const isActive = (path) => location.pathname === path;

  // Improved Logout Handler
  const handleLogout = async () => {
    try {
      await logout();                    // Clear auth context
      localStorage.removeItem('token');  // Extra cleanup
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Always redirect to landing page
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f6f8f7]">
      {/* Sidebar */}
      <div className="fixed z-50 flex flex-col h-screen bg-white border-r border-green-100 shadow-sm w-72">
        
        {/* Logo Header */}
        <div className="flex items-center gap-3 p-6 border-b border-green-100">
          <div className="p-3 bg-green-100 rounded-2xl">
            <Shield className="text-green-700 w-9 h-9" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-green-900">Manson Security</h1>
            <p className="-mt-1 text-xs text-green-600">Management System</p>
          </div>
        </div>

        {/* User Info */}
        <div className="p-6 border-b border-green-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center bg-green-100 w-11 h-11 rounded-2xl">
              <UserCircle className="w-6 h-6 text-green-700" />
            </div>
            <div>
              <p className="font-semibold text-green-900">
                {user?.first_name || user?.surname 
                  ? `${user?.first_name || ''} ${user?.surname || ''}`.trim() 
                  : 'Staff Member'}
              </p>
              <p className="text-sm text-green-600 capitalize">{role}</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl text-left text-sm font-medium transition-all
                  ${active 
                    ? 'bg-green-700 text-white shadow-md' 
                    : 'text-green-700 hover:bg-green-50'
                  }`}
              >
                <Icon size={20} className={active ? "text-white" : ""} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Logout Button */}
        <div className="p-4 mt-auto border-t border-green-100">
          <button
            onClick={handleLogout}
            className="flex items-center w-full gap-3 px-5 py-4 font-medium text-red-600 transition-all rounded-2xl hover:bg-red-50 active:bg-red-100"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 ml-72">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;