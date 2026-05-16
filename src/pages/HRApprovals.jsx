// src/pages/HRApprovals.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Clock, CheckCircle, XCircle, UserCheck, Eye, Mail, Search, 
  Download, ArrowUpDown, Users, Calendar 
} from 'lucide-react';

const API_BASE = 'http://localhost:5001'; // ← Change to your backend port

const HRApprovals = () => {
  const { user, token } = useAuth();
  
  const [activeTab, setActiveTab] = useState('pending');
  const [pendingUsers, setPendingUsers] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingIds, setProcessingIds] = useState([]);

  // Modals
  const [selectedUserForApproval, setSelectedUserForApproval] = useState(null);
  const [selectedUserForAssignment, setSelectedUserForAssignment] = useState(null);
  
  const [assignmentData, setAssignmentData] = useState({
    staff_id: '',
    site_id: '',
    zone: '',
    county: '',
    shift_type: 'day',
    role_id: '',
    contract_start: '',
    contract_stop: '',
    is_renewal: false
  });

  const [isSubmittingAssignment, setIsSubmittingAssignment] = useState(false);

  const isAuthorized = ['hr', 'admin', 'director'].includes(user?.role?.toLowerCase());

  // Fetch Data
  const fetchPendingUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/hr/pending-users`, {
        headers: { 
          'Authorization': `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        },
      });
      const data = await res.json();
      setPendingUsers(data?.success ? data.data || [] : []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch pending users');
    }
  };

  const fetchApprovedUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/hr/approved-users`, {
        headers: { 
          'Authorization': `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        },
      });
      const data = await res.json();
      setApprovedUsers(data?.success ? data.data || [] : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    await Promise.all([fetchPendingUsers(), fetchApprovedUsers()]);
    setCurrentPage(1);
    setSelectedIds([]);
    setLoading(false);
  };

  useEffect(() => {
    if (token && isAuthorized) fetchAll();
  }, [token, isAuthorized]);

  // Search, Filter & Sort
  useEffect(() => {
    let users = activeTab === 'pending' ? pendingUsers : approvedUsers;

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      users = users.filter(u => 
        `${u.first_name || ''} ${u.surname || ''}`.toLowerCase().includes(term) ||
        (u.email || '').toLowerCase().includes(term) ||
        (u.role || '').toLowerCase().includes(term)
      );
    }

    users = [...users].sort((a, b) => {
      let valA, valB;
      if (sortField === 'name') {
        valA = `${a.first_name || ''} ${a.surname || ''}`.toLowerCase();
        valB = `${b.first_name || ''} ${b.surname || ''}`.toLowerCase();
      } else {
        valA = new Date(a.created_at || a.updatedAt || 0);
        valB = new Date(b.created_at || b.updatedAt || 0);
      }
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

    setFilteredUsers(users);
  }, [searchTerm, sortField, sortOrder, pendingUsers, approvedUsers, activeTab]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const currentUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage, 
    currentPage * itemsPerPage
  );

  // Selection Handlers
  const toggleSelect = (national_id) => {
    setSelectedIds(prev => 
      prev.includes(national_id) 
        ? prev.filter(id => id !== national_id) 
        : [...prev, national_id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === currentUsers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(currentUsers.map(u => u.national_id));
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedIds.length === 0) return alert("Please select at least one user");

    if (!window.confirm(`Are you sure you want to ${action} ${selectedIds.length} users?`)) return;

    setProcessingIds([...selectedIds]);

    try {
      const promises = selectedIds.map(national_id =>
        fetch(`${API_BASE}/api/hr/approve-user`, {
          method: 'POST',
          headers: { 
            'Authorization': `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          },
          body: JSON.stringify({ national_id, action })
        }).then(res => res.json())
      );

      const results = await Promise.all(promises);
      const successCount = results.filter(r => r.success).length;

      alert(`${successCount} user(s) ${action}d successfully!`);
      setSelectedIds([]);
      fetchAll();
    } catch (err) {
      alert("Bulk action failed. Please try again.");
    } finally {
      setProcessingIds([]);
    }
  };

  const exportToCSV = () => {
    const users = activeTab === 'pending' ? pendingUsers : approvedUsers;
    if (users.length === 0) return alert("No data to export");

    const headers = ['National ID', 'Full Name', 'Email', 'Phone', 'Role', 'Status', 'Date'];
    const rows = users.map(u => [
      u.national_id,
      `${u.first_name} ${u.surname}`,
      u.email,
      u.phone || '',
      u.role,
      activeTab === 'pending' ? 'Pending' : 'Approved',
      new Date(u.created_at || u.updatedAt).toLocaleDateString()
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${activeTab}_users_${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder(field === 'name' ? 'asc' : 'desc');
    }
  };

  const initiateApprovalWithAssignment = async (national_id) => {
    if (!window.confirm("Approve this user and proceed to assignment?")) return;

    setProcessingIds([national_id]);

    try {
      const res = await fetch(`${API_BASE}/api/hr/approve-user`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ national_id, action: 'approve' })
      });

      const result = await res.json();
      if (!result.success) {
        alert(result.message || "Approval failed");
        return;
      }

      const userToAssign = [...pendingUsers, ...approvedUsers].find(u => u.national_id === national_id);
      if (userToAssign) {
        setSelectedUserForAssignment(userToAssign);
        setAssignmentData({
          staff_id: '',
          site_id: '',
          zone: '',
          county: '',
          shift_type: 'day',
          role_id: '',
          contract_start: '',
          contract_stop: '',
          is_renewal: false
        });
      } else {
        alert("User approved successfully!");
      }
    } catch (err) {
      alert("Failed to approve user");
    } finally {
      setProcessingIds([]);
      fetchAll();
    }
  };

  const handleAssignmentChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAssignmentData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const submitAssignment = async () => {
    if (!selectedUserForAssignment) return;

    setIsSubmittingAssignment(true);

    try {
      const res = await fetch(`${API_BASE}/api/hr/complete-user-assignment`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          national_id: selectedUserForAssignment.national_id,
          ...assignmentData
        })
      });

      const result = await res.json();
      if (result.success) {
        alert("User fully onboarded successfully!");
        setSelectedUserForAssignment(null);
        fetchAll();
      } else {
        alert(result.message || "Assignment failed");
      }
    } catch (err) {
      alert("Failed to complete assignment");
    } finally {
      setIsSubmittingAssignment(false);
    }
  };

  const resendEmail = async (national_id) => {
    if (!window.confirm("Resend approval email?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/hr/resend-email`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ national_id })
      });

      const result = await res.json();
      alert(result.message || "Email resent");
    } catch (err) {
      alert("Failed to resend email");
    }
  };

  if (!isAuthorized) {
    return <div className="py-20 text-xl text-center text-red-600">Access Denied. HR Only.</div>;
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800">
      <div className="px-6 py-8 mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col justify-between mb-10 md:flex-row md:items-center">
          <div>
            <h1 className="flex items-center gap-3 text-4xl font-bold">
              <UserCheck className="w-10 h-10 text-emerald-700" />
              User Approvals
            </h1>
            <p className="mt-1 text-green-700">Manage new registrations and onboarding</p>
          </div>

          <div className="flex gap-3 mt-4 md:mt-0">
            <button onClick={fetchAll} className="flex items-center gap-2 px-6 py-3 bg-white border border-green-200 rounded-2xl hover:bg-green-50">
              <Clock size={20} /> Refresh
            </button>
            <button onClick={exportToCSV} className="flex items-center gap-2 px-6 py-3 text-white bg-emerald-700 rounded-2xl hover:bg-emerald-800">
              <Download size={20} /> Export CSV
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute text-green-600 left-4 top-4" size={20} />
          <input
            type="text"
            placeholder="Search by name, email or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full py-4 pl-12 pr-4 bg-white border border-green-100 rounded-2xl focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Tabs */}
        <div className="flex mb-8 border-b border-green-200">
          <button 
            onClick={() => { setActiveTab('pending'); setCurrentPage(1); setSelectedIds([]); }}
            className={`px-8 py-4 font-semibold border-b-4 transition-all ${activeTab === 'pending' ? 'border-emerald-700 text-emerald-700' : 'border-transparent text-green-600 hover:text-green-800'}`}
          >
            Pending ({pendingUsers.length})
          </button>
          <button 
            onClick={() => { setActiveTab('approved'); setCurrentPage(1); setSelectedIds([]); }}
            className={`px-8 py-4 font-semibold border-b-4 transition-all ${activeTab === 'approved' ? 'border-emerald-700 text-emerald-700' : 'border-transparent text-green-600 hover:text-green-800'}`}
          >
            Approved ({approvedUsers.length})
          </button>
        </div>

        {/* Bulk Actions */}
        {selectedIds.length > 0 && activeTab === 'pending' && (
          <div className="flex items-center justify-between p-5 mb-8 bg-white border border-emerald-200 rounded-2xl">
            <span className="font-medium">{selectedIds.length} selected</span>
            <div className="flex gap-3">
              <button onClick={() => handleBulkAction('approve')} className="px-6 py-2.5 bg-emerald-700 text-white rounded-xl hover:bg-emerald-800">Bulk Approve</button>
              <button onClick={() => handleBulkAction('reject')} className="px-6 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700">Bulk Reject</button>
              <button onClick={() => setSelectedIds([])} className="px-6 py-2.5 border border-green-200 rounded-xl">Cancel</button>
            </div>
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-32">
            <div className="w-12 h-12 border-4 rounded-full border-emerald-600 border-t-transparent animate-spin"></div>
          </div>
        ) : currentUsers.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl">
            <Users className="w-20 h-20 mx-auto mb-6 text-gray-300" />
            <h3 className="text-2xl font-medium text-gray-500">No users found</h3>
          </div>
        ) : (
          <div className="overflow-hidden bg-white border border-green-100 shadow-sm rounded-3xl">
            <table className="w-full">
              <thead className="bg-green-50">
                <tr>
                  <th className="w-12 px-6 py-5">
                    <input type="checkbox" checked={selectedIds.length === currentUsers.length && currentUsers.length > 0} onChange={toggleSelectAll} className="w-5 h-5 accent-emerald-700" />
                  </th>
                  <th className="px-6 py-5 font-semibold text-left cursor-pointer" onClick={() => toggleSort('name')}>
                    Full Name {sortField === 'name' && <ArrowUpDown className="inline ml-1" size={16} />}
                  </th>
                  <th className="px-6 py-5 font-semibold text-left">Email</th>
                  <th className="px-6 py-5 font-semibold text-left">Role</th>
                  <th className="px-6 py-5 font-semibold text-left">Applied On</th>
                  <th className="px-6 py-5 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-green-100">
              {currentUsers.map((u, index) => (
                <tr key={`${u.national_id}-${index}`} className="transition-colors hover:bg-green-50">
                    <td className="px-6 py-5">
                      <input type="checkbox" checked={selectedIds.includes(u.national_id)} onChange={() => toggleSelect(u.national_id)} className="w-5 h-5 accent-emerald-700" />
                    </td>
                    <td className="px-6 py-5 font-medium">{u.first_name} {u.surname}</td>
                    <td className="px-6 py-5 text-green-700">{u.email}</td>
                    <td className="px-6 py-5 capitalize">{u.role}</td>
                    <td className="px-6 py-5 text-green-600">
                      {new Date(u.created_at).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap justify-center gap-3">
                        <button onClick={() => setSelectedUserForApproval(u)} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-green-200 hover:border-emerald-400 rounded-2xl text-sm font-medium">
                          <Eye size={18} /> View
                        </button>

                        {activeTab === 'pending' && (
                          <button 
                            onClick={() => initiateApprovalWithAssignment(u.national_id)}
                            disabled={processingIds.includes(u.national_id)}
                            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl text-sm font-medium disabled:opacity-70"
                          >
                            <CheckCircle size={18} /> Approve & Assign
                          </button>
                        )}

                        {activeTab === 'approved' && (
                          <button onClick={() => resendEmail(u.national_id)} className="flex items-center gap-2 px-5 py-2.5 bg-white border border-green-200 hover:border-blue-400 rounded-2xl text-sm font-medium">
                            <Mail size={18} /> Resend Email
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-3 mt-10">
            <button onClick={() => setCurrentPage(p => Math.max(1, p-1))} disabled={currentPage === 1} className="px-6 py-3 bg-white border rounded-2xl disabled:opacity-50">Previous</button>
            <span className="px-8 py-3 bg-white border rounded-2xl">Page {currentPage} of {totalPages}</span>
            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p+1))} disabled={currentPage === totalPages} className="px-6 py-3 bg-white border rounded-2xl disabled:opacity-50">Next</button>
          </div>
        )}
      </div>

      {/* View Form Modal */}
      {selectedUserForApproval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full max-h-[90vh] overflow-auto">
            <h2 className="flex items-center gap-2 mb-6 text-2xl font-bold">
              <Eye className="text-emerald-700" /> Application Details
            </h2>
            <div className="space-y-6 text-sm">
              <div><p className="text-gray-500">Full Name</p><p className="text-lg font-medium">{selectedUserForApproval.first_name} {selectedUserForApproval.surname}</p></div>
              <div><p className="text-gray-500">Email</p><p>{selectedUserForApproval.email}</p></div>
              <div><p className="text-gray-500">Phone</p><p>{selectedUserForApproval.phone}</p></div>
              <div><p className="text-gray-500">National ID</p><p className="font-mono">{selectedUserForApproval.national_id}</p></div>
              <div><p className="text-gray-500">Role Requested</p><p className="font-medium capitalize">{selectedUserForApproval.role}</p></div>
            </div>

            <div className="flex gap-4 mt-10">
              <button onClick={() => initiateApprovalWithAssignment(selectedUserForApproval.national_id)} className="flex-1 py-4 font-medium text-white bg-emerald-700 rounded-2xl">Approve & Assign</button>
              <button onClick={() => setSelectedUserForApproval(null)} className="flex-1 py-4 font-medium bg-gray-200 rounded-2xl">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Assignment Modal */}
      {selectedUserForAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full max-h-[90vh] overflow-auto">
            <h2 className="mb-6 text-2xl font-bold">Complete Onboarding</h2>
            
            <div className="p-4 mb-6 bg-emerald-50 rounded-2xl">
              <p className="font-medium">{selectedUserForAssignment.first_name} {selectedUserForAssignment.surname}</p>
              <p className="text-sm text-gray-600">{selectedUserForAssignment.email}</p>
            </div>

            {/* Assignment Form Fields */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm mb-1.5">Staff ID</label>
                <input type="text" name="staff_id" value={assignmentData.staff_id} onChange={handleAssignmentChange} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" placeholder="STF-00123" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1.5">Zone</label>
                  <input type="text" name="zone" value={assignmentData.zone} onChange={handleAssignmentChange} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" />
                </div>
                <div>
                  <label className="block text-sm mb-1.5">County</label>
                  <input type="text" name="county" value={assignmentData.county} onChange={handleAssignmentChange} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-1.5">Shift Type</label>
                <select name="shift_type" value={assignmentData.shift_type} onChange={handleAssignmentChange} className="w-full px-4 py-3 border border-gray-300 rounded-2xl">
                  <option value="day">Day Shift</option>
                  <option value="night">Night Shift</option>
                </select>
              </div>

              <div className="pt-4 border-t">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1.5">Contract Start</label>
                    <input type="date" name="contract_start" value={assignmentData.contract_start} onChange={handleAssignmentChange} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" />
                  </div>
                  <div>
                    <label className="block text-sm mb-1.5">Contract End</label>
                    <input type="date" name="contract_stop" value={assignmentData.contract_stop} onChange={handleAssignmentChange} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-10">
              <button onClick={submitAssignment} disabled={isSubmittingAssignment} className="flex-1 py-4 font-medium text-white bg-emerald-700 rounded-2xl">
                {isSubmittingAssignment ? "Saving..." : "Complete Onboarding"}
              </button>
              <button onClick={() => setSelectedUserForAssignment(null)} className="flex-1 py-4 font-medium bg-gray-200 rounded-2xl">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRApprovals;