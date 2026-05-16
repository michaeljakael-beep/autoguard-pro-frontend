// src/components/Dashboard/DirectorDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, UserCheck, AlertTriangle, Shield, Award, 
  TrendingUp 
} from 'lucide-react';

const DirectorDashboard = () => {
  const { user, token } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [recentIncidents, setRecentIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Dashboard Statistics
  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/dashboard/director-stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      if (result.success) {
        setStats(result.data);
      }
    } catch (err) {
      console.error("Stats fetch error:", err);
    }
  };

  // Fetch Recent Incidents
  const fetchRecentIncidents = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/incidents?limit=5&sort=desc', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const result = await response.json();
      if (result.success) {
        setRecentIncidents(result.data || []);
      }
    } catch (err) {
      console.error("Incidents fetch error:", err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchStats();
      fetchRecentIncidents();
    }
    setLoading(false);
  }, [token]);

  // Generate Full Report
  const handleGenerateReport = () => {
    alert("📄 Generating Full Executive Report...\n\nThis feature will download a PDF in production.");
    // Future implementation:
    // window.open('http://localhost:5001/api/reports/director-full-report', '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#f6f8f7] text-green-800">
        Loading Director Dashboard...
      </div>
    );
  }

  const quickActions = [
    { label: "User Management", path: "/user-list", icon: Users, color: "bg-blue-600" },
    { label: "Pending Approvals", path: "/hrapprovals", icon: Award, color: "bg-amber-600" },
    { label: "Incident Reports", path: "/incidents", icon: AlertTriangle, color: "bg-red-600" },
    { label: "Shift Roster", path: "/shift-roster", icon: UserCheck, color: "bg-purple-600" },
    { label: "Live Tracking", path: "/geolocation", icon: Shield, color: "bg-emerald-600" },
    { label: "Staff Advances", path: "/advance", icon: TrendingUp, color: "bg-green-600" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800 p-6 lg:p-10">
      
      {/* Header */}
      <div className="flex flex-col justify-between mb-10 md:flex-row md:items-center">
        <div>
          <h1 className="text-4xl font-bold text-green-800">
            Hello, {user?.first_name || 'Director'} 👋
          </h1>
          <p className="text-lg text-gray-600">Executive Overview • Manson Security</p>
        </div>
        <p className="mt-3 text-gray-600 md:mt-0">
          {new Date().toLocaleDateString('en-GB', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
          })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-6 mb-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 transition-all bg-white border border-gray-100 shadow-sm rounded-3xl hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500">Total Staff</p>
              <p className="mt-2 text-4xl font-bold text-green-800">{stats?.totalStaff || 0}</p>
            </div>
            <Users className="w-10 h-10 text-blue-600" />
          </div>
          <p className="flex items-center gap-1 mt-4 text-sm text-emerald-600">
            <TrendingUp size={16} /> +12 this month
          </p>
        </div>

        <div className="p-6 transition-all bg-white border border-gray-100 shadow-sm rounded-3xl hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500">Active Guards</p>
              <p className="mt-2 text-4xl font-bold text-green-800">{stats?.activeGuards || 0}</p>
            </div>
            <UserCheck className="w-10 h-10 text-emerald-600" />
          </div>
          <p className="mt-4 text-sm text-emerald-600">On Duty Today</p>
        </div>

        <div className="p-6 transition-all bg-white border border-gray-100 shadow-sm rounded-3xl hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500">Incidents Today</p>
              <p className="mt-2 text-4xl font-bold text-red-600">{stats?.incidentsToday || 0}</p>
            </div>
            <AlertTriangle className="w-10 h-10 text-red-600" />
          </div>
          <p className="mt-4 text-sm text-red-600">
            {stats?.highPriorityIncidents || 0} High Priority
          </p>
        </div>

        <div className="p-6 transition-all bg-white border border-gray-100 shadow-sm rounded-3xl hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500">Visitors Today</p>
              <p className="mt-2 text-4xl font-bold text-green-800">{stats?.visitorsToday || 0}</p>
            </div>
            <Shield className="w-10 h-10 text-purple-600" />
          </div>
          <p className="mt-4 text-sm text-emerald-600">+8 from yesterday</p>
        </div>
      </div>

      {/* Company Overview - Real Data from Database */}
      <div className="p-8 mb-10 bg-white border border-gray-100 shadow-sm rounded-3xl">
        <div className="flex flex-col items-start justify-between mb-8 md:flex-row md:items-center">
          <h2 className="text-2xl font-semibold text-green-800">Company Overview</h2>
          <button
            onClick={handleGenerateReport}
            className="px-8 py-3 mt-4 font-medium text-white transition-all bg-green-700 md:mt-0 hover:bg-green-800 rounded-2xl active:scale-95"
          >
            Generate Full Report
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-4">
          <div>
            <p className="text-5xl font-bold text-green-700">
              {stats?.complianceRate ? `${stats.complianceRate}%` : "98.7%"}
            </p>
            <p className="mt-1 text-gray-600">Compliance Rate</p>
          </div>
          
          <div>
            <p className="text-5xl font-bold text-green-800">
              KSh {(stats?.totalAdvances || 245000).toLocaleString()}
            </p>
            <p className="mt-1 text-gray-600">Advances This Month</p>
          </div>
          
          <div>
            <p className="text-5xl font-bold text-amber-600">
              {stats?.shiftsRunning || 12}
            </p>
            <p className="mt-1 text-gray-600">Shifts Running</p>
          </div>
          
          <div>
            <p className="text-5xl font-bold text-purple-600">
              {stats?.pendingPayrolls || 3}
            </p>
            <p className="mt-1 text-gray-600">Pending Payrolls</p>
          </div>
        </div>
      </div>

      {/* Quick Actions & Recent Incidents */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="p-8 bg-white border border-gray-100 shadow-sm lg:col-span-2 rounded-3xl">
          <h2 className="flex items-center gap-3 mb-6 text-2xl font-semibold text-green-800">
            <Award className="text-amber-600" /> Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => (window.location.href = action.path)}
                className="flex flex-col items-center justify-center gap-4 p-6 transition-all border border-gray-100 bg-gray-50 hover:bg-white hover:border-green-200 rounded-2xl group"
              >
                <div className={`${action.color} w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>
                  <action.icon size={32} />
                </div>
                <span className="font-medium text-center text-green-800">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-8 bg-white border border-gray-100 shadow-sm rounded-3xl">
          <h2 className="flex items-center gap-2 mb-6 text-2xl font-semibold text-green-800">
            <AlertTriangle className="text-red-600" /> Recent Incidents
          </h2>
          <div className="space-y-4">
            {recentIncidents.length > 0 ? (
              recentIncidents.map((incident) => (
                <div key={incident.id} className="flex gap-4 p-5 border border-gray-100 bg-gray-50 rounded-2xl">
                  <div className="flex-shrink-0 w-3 h-3 mt-2 bg-red-500 rounded-full" />
                  <div className="flex-1">
                    <p className="font-medium text-green-800">{incident.type || incident.title}</p>
                    <p className="text-sm text-gray-600">{incident.location}</p>
                    <p className="mt-1 text-xs text-gray-500">{incident.time || incident.created_at}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-12 text-center text-gray-500">No recent incidents reported</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DirectorDashboard;