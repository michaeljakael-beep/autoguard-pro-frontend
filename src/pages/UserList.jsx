// src/pages/UserList.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, RefreshCw, ChevronLeft, ChevronRight, User } from 'lucide-react';
import axios from 'axios';

const UserList = () => {
  const { user, token } = useAuth();
  const currentRole = user?.role?.toLowerCase() || 'supervisor';

  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;

  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({
    first_name: '',
    surname: '',
    email: '',
    role: 'guard',
    site_id: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

  // ==================== FETCH USERS ====================
  const fetchUsers = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    try {
      setError('');
      const response = await axios.get(`${API_BASE}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const usersData = response.data?.data || response.data || [];

      const transformedUsers = usersData.map((u, index) => {
        // === ULTRA ROBUST UNIQUE KEY ===
        const uniqueKey = 
          u.id || 
          u.staff_id || 
          u._id || 
          u.email || 
          u.national_id || 
          `${u.first_name || ''}-${u.surname || ''}-${index}-${Date.now()}`;

        const name = `${u.first_name || u.firstName || ''} ${u.surname || ''}`.trim() || 
                    u.name || 
                    u.fullName || 
                    'Unnamed User';

        return {
          ...u,
          _key: String(uniqueKey),
          name,
          role: (u.role || u.role_name || 'staff').toLowerCase(),
          siteId: u.site_id || u.default_site_id || u.siteId || '—',
          shiftStart: u.shift_start || '—',
          shiftEnd: u.shift_end || '—',
          accountStatus: u.is_active === 1 || u.status === 'active' ? 'active' : 'inactive',
        };
      });

      setUsers(transformedUsers);
      console.log('✅ Users loaded successfully:', transformedUsers.length);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError(err.response?.data?.message || 'Failed to load users.');
      setUsers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  // ==================== FILTERING & PAGINATION ====================
  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * usersPerPage,
    currentPage * usersPerPage
  );

  // ==================== HANDLERS ====================
  const handleToggleStatus = async (id) => {
    if (!id) return alert("User ID is missing");
    try {
      await axios.patch(`${API_BASE}/users/${id}/toggle-status`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchUsers(true);
    } catch (err) {
      alert(`Failed to toggle status: ${err.response?.data?.message || err.message || 'Route not found'}`);
    }
  };

  const handleDropUser = async (id) => {
    if (currentRole !== 'director') return;
    if (!id) return alert("User ID is missing");
    if (!window.confirm("Are you sure you want to permanently drop this user?")) return;

    try {
      await axios.delete(`${API_BASE}/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await fetchUsers(true);
    } catch (err) {
      alert(`Failed to drop user: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (currentRole !== 'director') return;

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE}/users`, newUser, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAddModal(false);
      resetNewUserForm();
      await fetchUsers(true);
      alert('User added successfully!');
    } catch (err) {
      alert(`Failed to add user: ${err.response?.data?.message || err.message || 'Route not found'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const resetNewUserForm = () => {
    setNewUser({
      first_name: '',
      surname: '',
      email: '',
      role: 'guard',
      site_id: '',
    });
  };

  const getStatusBadge = (user) => {
    return user.accountStatus === 'inactive' ? (
      <span className="px-4 py-1.5 text-xs font-medium text-red-700 bg-red-100 rounded-full">Inactive</span>
    ) : (
      <span className="px-4 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-100 rounded-full">On Duty</span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f8f7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto border-4 rounded-full border-emerald-600 border-t-transparent animate-spin"></div>
          <p className="mt-4 text-green-800">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800">
      <div className="px-6 py-8 mx-auto max-w-7xl md:px-10">
        <div className="flex flex-col justify-between gap-6 mb-10 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-3 text-4xl font-bold text-green-800">
              <User className="w-10 h-10 text-emerald-700" />
              User Management
              {currentRole === 'director' && <span className="text-xl font-normal text-green-600">(Director View)</span>}
            </h1>
            <p className="mt-1 text-green-700">Total users: {users.length}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => fetchUsers(true)}
              disabled={refreshing}
              className="flex items-center gap-2 px-6 py-3 font-medium transition-all bg-white border border-green-200 hover:border-emerald-300 rounded-2xl"
            >
              <RefreshCw size={20} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>

            {currentRole === 'director' && (
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-6 py-3 font-medium text-white transition-all bg-emerald-700 hover:bg-emerald-800 rounded-2xl"
              >
                <Plus size={22} />
                Add New User
              </button>
            )}
          </div>
        </div>

        {error && <div className="px-6 py-4 mb-8 text-red-700 border border-red-200 bg-red-50 rounded-2xl">{error}</div>}

        <div className="mb-8">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full max-w-md px-5 py-4 bg-white border border-green-100 outline-none rounded-2xl focus:border-emerald-500"
          />
        </div>

        <div className="overflow-hidden bg-white border border-green-100 shadow-sm rounded-3xl">
          <table className="min-w-full">
            <thead className="bg-green-50">
              <tr>
                <th className="px-6 py-5 font-semibold text-left">Name</th>
                {currentRole !== 'supervisor' && <th className="px-6 py-5 font-semibold text-left">Role</th>}
                <th className="px-6 py-5 font-semibold text-left">Site ID</th>
                <th className="px-6 py-5 font-semibold text-left">Shift Start</th>
                <th className="px-6 py-5 font-semibold text-left">Shift End</th>
                {currentRole !== 'supervisor' && <th className="px-6 py-5 font-semibold text-left">Status</th>}
                {currentRole === 'director' && <th className="px-6 py-5 font-semibold text-center">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-green-100">
              {paginatedUsers.map((u) => (
                <tr key={u._key} className="transition-colors hover:bg-green-50/70">
                  <td className="px-6 py-5 font-medium">{u.name}</td>
                  {currentRole !== 'supervisor' && <td className="px-6 py-5 capitalize">{u.role}</td>}
                  <td className="px-6 py-5">{u.siteId}</td>
                  <td className="px-6 py-5">{u.shiftStart}</td>
                  <td className="px-6 py-5">{u.shiftEnd}</td>
                  {currentRole !== 'supervisor' && <td className="px-6 py-5">{getStatusBadge(u)}</td>}
                  {currentRole === 'director' && (
                    <td className="px-6 py-5 space-x-3 text-center">
                      <button onClick={() => handleToggleStatus(u.staff_id || u.id)} className="px-5 py-2 text-sm font-medium bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-2xl">
                        Toggle Status
                      </button>
                      <button onClick={() => handleDropUser(u.staff_id || u.id)} className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium bg-red-100 hover:bg-red-200 text-red-700 rounded-2xl">
                        <Trash2 size={18} /> Drop
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center text-green-600">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination - same as before */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-2 mt-8">
            <p className="text-sm text-green-700">
              Showing {(currentPage - 1) * usersPerPage + 1} to {Math.min(currentPage * usersPerPage, filteredUsers.length)} of {filteredUsers.length} users
            </p>
            <div className="flex items-center gap-3">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-3 bg-white border border-green-200 rounded-2xl hover:bg-green-50 disabled:opacity-50">
                <ChevronLeft size={20} />
              </button>
              <span className="px-6 py-3 font-medium bg-white border border-green-100 rounded-2xl">Page {currentPage} of {totalPages}</span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-3 bg-white border border-green-200 rounded-2xl hover:bg-green-50 disabled:opacity-50">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="w-full max-w-lg bg-white rounded-3xl">
            <div className="p-8">
              <h2 className="mb-6 text-2xl font-bold text-green-800">Add New User</h2>
              <form onSubmit={handleAddUser} className="space-y-5">
                <input type="text" placeholder="First Name" value={newUser.first_name} onChange={(e) => setNewUser({...newUser, first_name: e.target.value})} required className="w-full px-5 py-3 border border-green-200 rounded-2xl" />
                <input type="text" placeholder="Surname" value={newUser.surname} onChange={(e) => setNewUser({...newUser, surname: e.target.value})} required className="w-full px-5 py-3 border border-green-200 rounded-2xl" />
                <input type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} required className="w-full px-5 py-3 border border-green-200 rounded-2xl" />
                
                <div className="flex gap-4">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 border border-green-200 rounded-2xl">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 py-3 text-white bg-emerald-700 rounded-2xl">
                    {submitting ? 'Adding...' : 'Add User'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;