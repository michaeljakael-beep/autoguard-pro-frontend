// ShiftRoster.jsx
import React, { useState, useEffect } from 'react';

const ShiftRoster = () => {
  const [sites, setSites] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterShiftType, setFilterShiftType] = useState('all');

  const [editingShift, setEditingShift] = useState(null);
  const [selectedShiftForDrop, setSelectedShiftForDrop] = useState(null);

  const [formData, setFormData] = useState({
    siteId: '',
    shiftType: 'dayshift',
    date: '',
    startTime: '06:30',
    endTime: '18:30',
    status: 'Scheduled'
  });

  const [dropReason, setDropReason] = useState('');
  const [dropDescription, setDropDescription] = useState('');

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        console.warn("No token found - Please login again");
        return;
      }

      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };

      const [sitesRes, shiftsRes] = await Promise.all([
        fetch('http://localhost:5001/api/sites', { headers }),
        fetch('http://localhost:5001/api/shifts', { headers })
      ]);

      if (sitesRes.ok) setSites(await sitesRes.json());
      if (shiftsRes.ok) setShifts(await shiftsRes.json());
    } catch (error) {
      console.warn("Backend not connected - Using demo data", error);
      setSites([
        { site_id: 1, site_name: "Test Client Site", site_code: "SITE-001" },
        { site_id: 2, site_name: "Main Factory", site_code: "MF-2025" },
        { site_id: 3, site_name: "Warehouse A", site_code: "WH-A01" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      siteId: '',
      shiftType: 'dayshift',
      date: '',
      startTime: '06:30',
      endTime: '18:30',
      status: 'Scheduled'
    });
    setEditingShift(null);
  };

  // ==================== CREATE SHIFT ====================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.siteId || !formData.date) {
      alert("Please select a Site and Date");
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login again");
      return;
    }

    try {
      if (editingShift) {
        alert("Edit functionality coming soon...");
        resetForm();
        return;
      }

      const payload = {
        site_id: parseInt(formData.siteId),
        shift_date: formData.date,
        start_time: formData.startTime,
        end_time: formData.endTime,
        shift_type: formData.shiftType,
        status: formData.status
      };

      const response = await fetch('http://localhost:5001/api/shifts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Shift created successfully! ✅");
        resetForm();
        await fetchData(); // Refresh list
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(`Error: ${errorData.message || 'Failed to create shift'}`);
      }
    } catch (error) {
      console.error("Error creating shift:", error);
      alert("Failed to connect to server.");
    }
  };

  // ==================== FIXED COUNTDOWN ====================
  const getTimeRemaining = (shift) => {
    if (shift.status !== 'Ongoing') return '—';

    try {
      const dateStr = shift.shift_date || shift.date;
      const timeStr = shift.end_time || shift.endTime || '18:30:00';

      if (!dateStr) return '—';

      // Proper datetime format
      const endDateTime = new Date(`${dateStr}T${timeStr}`);
      const now = new Date();
      const diff = endDateTime - now;

      if (diff <= 0) return "Shift Ended";

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      return `${hours}h ${minutes}m left`;
    } catch (e) {
      return "Invalid Time";
    }
  };

  // Drop Staff Handler
  const handleDropGuard = async () => {
    if (!selectedShiftForDrop || !dropReason) {
      alert("Please select a reason");
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:5001/api/shifts/${selectedShiftForDrop.shift_id}/drop`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          reason: dropReason,
          description: dropDescription || null
        })
      });

      if (response.ok) {
        alert("Staff dropped successfully");
        setSelectedShiftForDrop(null);
        setDropReason('');
        setDropDescription('');
        await fetchData();
      } else {
        alert("Failed to drop staff");
      }
    } catch (error) {
      console.error(error);
      alert("Error dropping staff");
    }
  };

  const handleEdit = (shift) => {
    setEditingShift(shift);
    setFormData({
      siteId: shift.site_id?.toString() || '',
      shiftType: shift.shift_type || shift.shiftType || 'dayshift',
      date: shift.shift_date || shift.date || '',
      startTime: shift.start_time || shift.startTime || '06:30',
      endTime: shift.end_time || shift.endTime || '18:30',
      status: shift.status || 'Scheduled'
    });
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this shift?")) {
      setShifts(prev => prev.filter(s => s.shift_id !== id && s.id !== id));
    }
  };

  const filteredShifts = shifts
    .filter(shift => {
      const siteName = (shift.site_name || shift.siteName || '').toLowerCase();
      const matchesSearch = siteName.includes(searchTerm.toLowerCase()) || 
                           (shift.shift_date || shift.date || '').includes(searchTerm);
      const matchesType = filterShiftType === 'all' || 
                         (shift.shift_type || shift.shiftType) === filterShiftType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => new Date(b.shift_date || b.date) - new Date(a.shift_date || a.date));

  if (loading) {
    return <div className="min-h-screen bg-[#f6f8f7] flex items-center justify-center text-green-800 text-xl">Loading Shift Roster...</div>;
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="text-4xl">📅</div>
            <h1 className="text-4xl font-bold">Shift Roster</h1>
          </div>
        </div>

        {/* Create New Shift Form */}
        <div className="bg-white rounded-2xl shadow border border-green-100 p-8 mb-10">
          <h2 className="text-2xl font-bold mb-6">
            {editingShift ? "Edit Shift" : "Create New Shift"}
          </h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">SITE</label>
              <select name="siteId" value={formData.siteId} onChange={handleChange} className="w-full border border-green-200 rounded-xl px-4 py-3 focus:border-green-600 bg-white" required>
                <option value="">Select Site</option>
                {sites.map(site => (
                  <option key={site.site_id} value={site.site_id}>
                    {site.site_name} {site.site_code ? `(${site.site_code})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">SHIFT TYPE</label>
              <select name="shiftType" value={formData.shiftType} onChange={handleChange} className="w-full border border-green-200 rounded-xl px-4 py-3 focus:border-green-600 bg-white">
                <option value="dayshift">Dayshift</option>
                <option value="nightshift">Nightshift</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">DATE</label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full border border-green-200 rounded-xl px-4 py-3 focus:border-green-600 bg-white" required />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">START TIME</label>
              <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} className="w-full border border-green-200 rounded-xl px-4 py-3 focus:border-green-600 bg-white" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">END TIME</label>
              <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} className="w-full border border-green-200 rounded-xl px-4 py-3 focus:border-green-600 bg-white" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">STATUS</label>
              <select name="status" value={formData.status} onChange={handleChange} className="w-full border border-green-200 rounded-xl px-4 py-3 focus:border-green-600 bg-white">
                <option value="Scheduled">Scheduled</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-4 mt-4">
              <button type="submit" className="flex-1 bg-green-700 hover:bg-green-800 text-white py-4 rounded-xl font-semibold text-lg transition-colors">
                {editingShift ? "Update Shift" : "Create Shift"}
              </button>
              {editingShift && (
                <button type="button" onClick={resetForm} className="px-10 py-4 border border-green-300 hover:bg-green-50 rounded-xl font-semibold">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Shift Roster Table */}
        <div className="bg-white rounded-2xl shadow border border-green-100 p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-2xl font-bold">Shift Roster ({filteredShifts.length})</h2>
            <div className="flex gap-3 w-full md:w-auto">
              <input type="text" placeholder="Search site or date..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 md:w-80 border border-green-200 rounded-xl px-4 py-2 focus:border-green-600 focus:outline-none" />
              <select value={filterShiftType} onChange={(e) => setFilterShiftType(e.target.value)} className="border border-green-200 rounded-xl px-4 py-2 focus:border-green-600 focus:outline-none">
                <option value="all">All Shifts</option>
                <option value="dayshift">Dayshift</option>
                <option value="nightshift">Nightshift</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-green-200">
                  <th className="text-left py-4 px-4 font-semibold">DATE</th>
                  <th className="text-left py-4 px-4 font-semibold">SITE</th>
                  <th className="text-center py-4 px-4 font-semibold">SHIFT TYPE</th>
                  <th className="text-center py-4 px-4 font-semibold">TIME</th>
                  <th className="text-center py-4 px-4 font-semibold">COUNTDOWN</th>
                  <th className="text-center py-4 px-4 font-semibold">ASSIGNED GUARDS</th>
                  <th className="text-center py-4 px-4 font-semibold">STATUS</th>
                  <th className="text-center py-4 px-4 font-semibold">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredShifts.length === 0 ? (
                  <tr><td colSpan="8" className="text-center py-12 text-gray-500">No shifts found</td></tr>
                ) : (
                  filteredShifts.map((shift) => (
                    <tr key={shift.shift_id || shift.id} className="border-b border-green-100 hover:bg-green-50">
                      <td className="py-4 px-4 font-medium">{shift.shift_date || shift.date}</td>
                      <td className="py-4 px-4">{shift.site_name || shift.siteName || 'Unknown Site'}</td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-block px-4 py-1 rounded-full text-sm font-medium ${(shift.shift_type || shift.shiftType) === 'dayshift' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                          {(shift.shift_type || shift.shiftType || '').toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center font-mono">
                        {(shift.start_time || shift.startTime)} - {(shift.end_time || shift.endTime)}
                      </td>
                      <td className="py-4 px-4 text-center font-medium text-orange-600">
                        {getTimeRemaining(shift)}
                      </td>
                      <td className="py-4 px-4 text-center font-bold text-green-700">
                        {shift.assigned_count || 0} Guards
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className="inline-block px-4 py-1 rounded-full text-sm bg-green-100 text-green-700">
                          {shift.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center space-x-4">
                        <button onClick={() => handleEdit(shift)} className="text-green-600 hover:text-green-700 font-medium">Edit</button>
                        <button onClick={() => setSelectedShiftForDrop(shift)} className="text-red-600 hover:text-red-700 font-medium">Drop Staff</button>
                        <button onClick={() => handleDelete(shift.shift_id || shift.id)} className="text-red-600 hover:text-red-700 font-medium">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Drop Staff Modal */}
        {selectedShiftForDrop && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 w-full max-w-md">
              <h3 className="text-2xl font-bold mb-6">Drop Staff from Shift</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Reason</label>
                <select value={dropReason} onChange={(e) => setDropReason(e.target.value)} className="w-full border border-green-200 rounded-xl px-4 py-3">
                  <option value="">Select Reason</option>
                  <option value="off">Guard is on his off</option>
                  <option value="leave">Leave</option>
                  <option value="break">Office Break</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {dropReason === 'other' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea value={dropDescription} onChange={(e) => setDropDescription(e.target.value)} className="w-full border border-green-200 rounded-xl px-4 py-3" rows="3" placeholder="Explain the reason..." />
                </div>
              )}

              <div className="flex gap-4 mt-6">
                <button onClick={() => { setSelectedShiftForDrop(null); setDropReason(''); setDropDescription(''); }} className="flex-1 py-4 border border-gray-300 rounded-xl font-semibold">Cancel</button>
                <button onClick={handleDropGuard} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-semibold">Drop Staff</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShiftRoster;