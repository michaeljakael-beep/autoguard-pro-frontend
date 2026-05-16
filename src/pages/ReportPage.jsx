// src/pages/AdminReports.jsx
import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  Users, 
  Clock, 
  DollarSign, 
  AlertTriangle, 
  FileText, 
  BarChart3, 
  Filter,
  BadgeCheck 
} from 'lucide-react';

import AdvancedPrintMenu from '../components/AdvancedPrintMenu';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001',
});

const AdminReports = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Filters
  const [advanceFilters, setAdvanceFilters] = useState({ status: '', search: '' });
  const [incidentFilters, setIncidentFilters] = useState({ status: '', search: '' });
  const [obFilters, setObFilters] = useState({ search: '' });
  const [attendanceFilters, setAttendanceFilters] = useState({ status: '', search: '' });
  const [visitorsFilters, setVisitorsFilters] = useState({ search: '' });

  // Print Refs
  const printRef = useRef(null);
  const overviewRef = useRef(null);

  const printRefs = {
    currentTab: printRef,
    overview: overviewRef,
  };

  // Queries
  const { data: summary } = useQuery({
    queryKey: ['reports-summary'],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const res = await api.get('/reports/summary', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.data || res.data;
    },
  });

  const { data: advancesData = [], isLoading: advancesLoading } = useQuery({
    queryKey: ['advances', advanceFilters],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams(advanceFilters);
      const res = await api.get(`/advances?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.data || res.data || [];
    },
    enabled: activeTab === 'advances',
  });

  const { data: incidentsData = [], isLoading: incidentsLoading } = useQuery({
    queryKey: ['incidents', incidentFilters],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams(incidentFilters);
      const res = await api.get(`/incidents?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.data || res.data || [];
    },
    enabled: activeTab === 'incidents',
  });

  const { data: obData = [], isLoading: obLoading } = useQuery({
    queryKey: ['ob-reports', obFilters],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams(obFilters);
      const res = await api.get(`/ob/reports?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.data || res.data || [];
    },
    enabled: activeTab === 'patrols',
  });

  const { data: attendanceData = [], isLoading: attendanceLoading } = useQuery({
    queryKey: ['attendance', attendanceFilters],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams(attendanceFilters);
      const res = await api.get(`/attendance?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.data || res.data || [];
    },
    enabled: activeTab === 'attendance',
  });

  const { data: visitorsData = [], isLoading: visitorsLoading } = useQuery({
    queryKey: ['visitors', visitorsFilters],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams(visitorsFilters);
      const res = await api.get(`/visitors?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.data || res.data || [];
    },
    enabled: activeTab === 'visitors',
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'advances', label: 'Staff Advances', icon: DollarSign },
    { id: 'patrols', label: 'Patrol & OB Reports', icon: FileText },
    { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'visitors', label: 'Visitors', icon: BadgeCheck },
  ];

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800 pb-12">
      <div className="px-6 pt-8 mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex items-start justify-between mb-10">
          <div>
            <h1 className="text-4xl font-bold text-green-900">Reports Center</h1>
            <p className="mt-1 text-green-700">Real-time insights and analytics</p>
          </div>
          
          <AdvancedPrintMenu 
            activeTab={activeTab} 
            printRefs={printRefs}
            title="Reports Center"
          />
        </div>

        {/* Tabs */}
        <div className="mb-8 border-b border-green-200">
          <div className="flex gap-8 pb-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-semibold text-sm whitespace-nowrap border-b-2 transition-all -mb-px
                    ${activeTab === tab.id 
                      ? 'border-green-700 text-green-800' 
                      : 'border-transparent text-green-600 hover:text-green-800'}`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Printable Content */}
        <div ref={printRef}>
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div ref={overviewRef}>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Active Staff" value={summary?.totalStaff || 0} icon={Users} color="green" />
                <StatCard title="Today's Attendance" value={summary?.todayAttendance || 0} icon={Clock} color="green" />
                <StatCard title="Pending Advances" value={summary?.pendingAdvances || 0} icon={DollarSign} color="amber" />
                <StatCard title="Open Incidents" value={summary?.openIncidents || 0} icon={AlertTriangle} color="red" />
              </div>
            </div>
          )}

          {/* STAFF ADVANCES TAB */}
          {activeTab === 'advances' && (
            <DataTableCard title="Staff Advances">
              <FilterBar>
                <select value={advanceFilters.status} onChange={(e) => setAdvanceFilters(p => ({ ...p, status: e.target.value }))} className="px-5 py-3 border border-green-200 rounded-2xl focus:border-green-600">
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <input type="text" placeholder="Search staff..." value={advanceFilters.search} onChange={(e) => setAdvanceFilters(p => ({ ...p, search: e.target.value }))} className="flex-1 px-5 py-3 border border-green-200 rounded-2xl focus:border-green-600" />
              </FilterBar>
              <TableContent data={advancesData} isLoading={advancesLoading}>
                <thead className="bg-green-50">
                  <tr>
                    <th className="p-5 text-left">Staff ID</th>
                    <th className="p-5 text-left">Amount</th>
                    <th className="p-5 text-left">Month</th>
                    <th className="p-5 text-left">Status</th>
                    <th className="p-5 text-left">Submitted By</th>
                    <th className="p-5 text-left">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-100">
                  {advancesData.map((adv) => (
                    <tr key={adv.staff_id || adv.id} className="transition hover:bg-green-50">
                      <td className="p-5 font-mono">{adv.staff_id}</td>
                      <td className="p-5 font-semibold">KSh {Number(adv.amount).toLocaleString()}</td>
                      <td className="p-5">{`${adv.advance_month}/${adv.advance_year}`}</td>
                      <td className="p-5"><StatusBadge status={adv.status} /></td>
                      <td className="p-5">{adv.submittedBy || 'N/A'}</td>
                      <td className="p-5 text-sm text-green-600">{adv.submittedAt ? new Date(adv.submittedAt).toLocaleDateString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </TableContent>
            </DataTableCard>
          )}

          {/* PATROL & OB REPORTS TAB */}
          {activeTab === 'patrols' && (
            <DataTableCard title="Patrol & OB Reports">
              <FilterBar>
                <input type="text" placeholder="Search description or staff..." value={obFilters.search} onChange={(e) => setObFilters(p => ({ ...p, search: e.target.value }))} className="flex-1 px-5 py-3 border border-green-200 rounded-2xl focus:border-green-600" />
              </FilterBar>
              <TableContent data={obData} isLoading={obLoading}>
                <thead className="bg-green-50">
                  <tr>
                    <th className="p-5 text-left">Report Type</th>
                    <th className="p-5 text-left">Staff</th>
                    <th className="p-5 text-left">Site</th>
                    <th className="p-5 text-left">Description</th>
                    <th className="p-5 text-left">Date & Time</th>
                    <th className="p-5 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-100">
                  {obData.map((report, index) => (
                    <tr key={index} className="transition hover:bg-green-50">
                      <td className="p-5 font-medium text-green-800">{report.reportType || 'OB Report'}</td>
                      <td className="p-5">{report.generatedBy || 'N/A'}</td>
                      <td className="p-5">{report.site_name || report.site_id || 'N/A'}</td>
                      <td className="max-w-md p-5 truncate">{report.title || report.description || report.notes || 'No description'}</td>
                      <td className="p-5 text-sm text-green-600">{new Date(report.created_at || report.report_time).toLocaleString()}</td>
                      <td className="p-5"><span className="px-4 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">{report.status || 'Submitted'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </TableContent>
            </DataTableCard>
          )}

          {/* INCIDENTS TAB */}
          {activeTab === 'incidents' && (
            <DataTableCard title="Incidents">
              <FilterBar>
                <select value={incidentFilters.status} onChange={(e) => setIncidentFilters(p => ({ ...p, status: e.target.value }))} className="px-5 py-3 border border-green-200 rounded-2xl focus:border-green-600">
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="resolved">Resolved</option>
                </select>
                <input type="text" placeholder="Search by title, location or staff..." value={incidentFilters.search} onChange={(e) => setIncidentFilters(p => ({ ...p, search: e.target.value }))} className="flex-1 px-5 py-3 border border-green-200 rounded-2xl focus:border-green-600" />
              </FilterBar>
              <TableContent data={incidentsData} isLoading={incidentsLoading}>
                <thead className="bg-green-50">
                  <tr>
                    <th className="p-5 text-left">ID</th>
                    <th className="p-5 text-left">Title</th>
                    <th className="p-5 text-left">Type</th>
                    <th className="p-5 text-left">Location</th>
                    <th className="p-5 text-left">Reported By</th>
                    <th className="p-5 text-left">Incident Date</th>
                    <th className="p-5 text-left">Reported At</th>
                    <th className="p-5 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-100">
                  {incidentsData.map((incident) => (
                    <tr key={incident.id} className="transition hover:bg-green-50">
                      <td className="p-5 font-mono text-green-700">#{incident.id}</td>
                      <td className="p-5 font-medium text-green-800">{incident.title || 'Untitled Incident'}</td>
                      <td className="p-5">
                        <span className="px-3 py-1 text-xs font-medium text-green-700 capitalize bg-green-100 rounded-full">
                          {incident.incidentType || incident.incident_type || 'Security'}
                        </span>
                      </td>
                      <td className="p-5">{incident.location || '—'}</td>
                      <td className="p-5">{incident.reported_by || incident.staff_id || 'N/A'}</td>
                      <td className="p-5 text-sm">{incident.incidentDate ? new Date(incident.incidentDate).toLocaleDateString() : '—'}</td>
                      <td className="p-5 text-sm text-green-600">{incident.created_at ? new Date(incident.created_at).toLocaleString() : '—'}</td>
                      <td className="p-5"><StatusBadge status={incident.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </TableContent>
            </DataTableCard>
          )}

          {/* ATTENDANCE TAB */}
          {activeTab === 'attendance' && <AttendanceTab data={attendanceData} filters={attendanceFilters} setFilters={setAttendanceFilters} isLoading={attendanceLoading} />}

          {/* VISITORS TAB */}
          {activeTab === 'visitors' && <VisitorsTab data={visitorsData} filters={visitorsFilters} setFilters={setVisitorsFilters} isLoading={visitorsLoading} />}
        </div>
      </div>
    </div>
  );
};

/* ====================== REUSABLE COMPONENTS ====================== */

const StatCard = ({ title, value, icon: Icon, color = "green" }) => (
  <div className="p-8 transition-all bg-white border border-green-100 shadow-sm rounded-3xl hover:shadow-md">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-green-600">{title}</p>
        <p className="mt-4 text-5xl font-bold text-green-900">{value}</p>
      </div>
      <div className={`w-16 h-16 rounded-3xl flex items-center justify-center ${
        color === 'green' ? 'bg-green-100 text-green-700' :
        color === 'amber' ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'
      }`}>
        <Icon className="w-9 h-9" />
      </div>
    </div>
  </div>
);

const DataTableCard = ({ title, children }) => (
  <div className="overflow-hidden bg-white border border-green-100 shadow-sm rounded-3xl">
    {children}
  </div>
);

const FilterBar = ({ children }) => (
  <div className="flex flex-wrap items-center gap-4 p-6 border-b">
    <Filter className="w-5 h-5 text-green-600" />
    {children}
  </div>
);

const TableContent = ({ data, isLoading, children }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      {children}
    </table>
    {!isLoading && data.length === 0 && (
      <div className="p-12 text-center text-green-600">No records found.</div>
    )}
  </div>
);

const StatusBadge = ({ status, type = "default" }) => {
  const base = "px-4 py-1 rounded-full text-xs font-medium";

  if (type === "attendance") {
    if (status === 'present') return <span className={`${base} bg-green-100 text-green-700`}>PRESENT</span>;
    if (status === 'late') return <span className={`${base} bg-amber-100 text-amber-700`}>LATE</span>;
    if (status === 'absent') return <span className={`${base} bg-red-100 text-red-700`}>ABSENT</span>;
    if (status === 'leave') return <span className={`${base} bg-purple-100 text-purple-700`}>LEAVE</span>;
  }

  if (type === "visitor") {
    const st = (status || '').toLowerCase();
    return st.includes('out') || st === 'completed' 
      ? <span className={`${base} bg-green-100 text-green-700`}>CHECKED OUT</span>
      : <span className={`${base} bg-blue-100 text-blue-700`}>CHECKED IN</span>;
  }

  const colorMap = {
    approved: 'bg-green-100 text-green-700',
    resolved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    reviewed: 'bg-blue-100 text-blue-700',
  };

  return (
    <span className={`${base} ${colorMap[status] || 'bg-amber-100 text-amber-700'}`}>
      {status?.toUpperCase() || 'PENDING'}
    </span>
  );
};

const AttendanceTab = ({ data, filters, setFilters, isLoading }) => (
  <DataTableCard title="Staff Attendance">
    <FilterBar>
      <select value={filters.status} onChange={(e) => setFilters(p => ({ ...p, status: e.target.value }))} className="px-5 py-3 border border-green-200 rounded-2xl focus:border-green-600">
        <option value="">All Status</option>
        <option value="present">Present</option>
        <option value="absent">Absent</option>
        <option value="late">Late</option>
        <option value="leave">Leave</option>
      </select>
      <input type="text" placeholder="Search by Staff ID..." value={filters.search} onChange={(e) => setFilters(p => ({ ...p, search: e.target.value }))} className="flex-1 px-5 py-3 border border-green-200 rounded-2xl focus:border-green-600" />
    </FilterBar>
    <TableContent data={data} isLoading={isLoading}>
      <thead className="bg-green-50">
        <tr>
          <th className="p-5 text-left">Staff ID</th>
          <th className="p-5 text-left">Date</th>
          <th className="p-5 text-left">Status</th>
          <th className="p-5 text-left">Check In</th>
          <th className="p-5 text-left">Check Out</th>
          <th className="p-5 text-left">Duration</th>
          <th className="p-5 text-left">Notes</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-green-100">
        {data.map((record, index) => (
          <tr key={index} className="transition hover:bg-green-50">
            <td className="p-5 font-mono font-medium">{record.staff_id}</td>
            <td className="p-5">{new Date(record.date).toLocaleDateString()}</td>
            <td className="p-5"><StatusBadge status={record.status} type="attendance" /></td>
            <td className="p-5 text-sm text-green-600">{record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
            <td className="p-5 text-sm text-green-600">{record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
            <td className="p-5 text-sm font-medium">{record.duration || '—'}</td>
            <td className="max-w-xs p-5 text-sm text-green-600 truncate">{record.notes || '—'}</td>
          </tr>
        ))}
      </tbody>
    </TableContent>
  </DataTableCard>
);

const VisitorsTab = ({ data, filters, setFilters, isLoading }) => (
  <DataTableCard title="Visitors Log">
    <FilterBar>
      <input type="text" placeholder="Search visitor name, purpose or host..." value={filters.search} onChange={(e) => setFilters(p => ({ ...p, search: e.target.value }))} className="flex-1 px-5 py-3 border border-green-200 rounded-2xl focus:border-green-600" />
    </FilterBar>
    <TableContent data={data} isLoading={isLoading}>
      <thead className="bg-green-50">
        <tr>
          <th className="p-5 text-left">Visitor Name</th>
          <th className="p-5 text-left">Purpose</th>
          <th className="p-5 text-left">Host Office</th>
          <th className="p-5 text-left">Check In</th>
          <th className="p-5 text-left">Check Out</th>
          <th className="p-5 text-left">Status</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-green-100">
        {data.map((visitor, index) => (
          <tr key={index} className="transition hover:bg-green-50">
            <td className="p-5 font-medium">{visitor.name}</td>
            <td className="p-5">{visitor.purpose || '—'}</td>
            <td className="p-5">{visitor.visitedStaff || visitor.host_office || '—'}</td>
            <td className="p-5 text-sm text-green-600">{visitor.checkIn ? new Date(visitor.checkIn).toLocaleString() : '—'}</td>
            <td className="p-5 text-sm text-green-600">{visitor.checkOut ? new Date(visitor.checkOut).toLocaleString() : 'Still Inside'}</td>
            <td className="p-5"><StatusBadge status={visitor.status} type="visitor" /></td>
          </tr>
        ))}
      </tbody>
    </TableContent>
  </DataTableCard>
);

export default AdminReports;