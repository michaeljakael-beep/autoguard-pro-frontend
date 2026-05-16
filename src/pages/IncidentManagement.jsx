// src/pages/IncidentManagement.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, Eye, CheckCircle, XCircle, Calendar, MapPin, User } from 'lucide-react';
import axios from 'axios';

const IncidentManagement = () => {
  const { user, token } = useAuth();
  
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

  const fetchAllIncidents = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(`${API_BASE}/incidents`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIncidents(response.data.data || response.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Failed to load incidents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchAllIncidents();
  }, [token]);

  const updateStatus = async (id, newStatus) => {
    if (updatingId) return;
    
    setUpdatingId(id);
    try {
      await axios.patch(`${API_BASE}/incidents/${id}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`Incident marked as ${newStatus}`);
      fetchAllIncidents(); // Refresh list
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const closeModal = () => setSelectedIncident(null);

  if (loading && incidents.length === 0) {
    return (
      <div className="min-h-screen bg-[#f6f8f7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-green-800">Loading incidents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800">
      <div className="mx-auto max-w-7xl px-6 py-8 md:px-10 md:py-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <div className="p-3 bg-white rounded-2xl shadow-sm">
            <AlertTriangle className="w-10 h-10 text-amber-600" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-green-800">Incident Management</h1>
            <p className="text-green-700 mt-1">Monitor and resolve reported incidents</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-8">
            {error}
          </div>
        )}

        {/* Table Card */}
        <div className="bg-white rounded-3xl border border-green-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-green-50">
              <tr>
                <th className="px-6 py-5 text-left font-semibold">Title</th>
                <th className="px-6 py-5 text-left font-semibold">Reported By</th>
                <th className="px-6 py-5 text-left font-semibold">Location</th>
                <th className="px-6 py-5 text-left font-semibold">Date</th>
                <th className="px-6 py-5 text-left font-semibold">Status</th>
                <th className="px-6 py-5 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-100">
              {incidents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <AlertTriangle className="w-16 h-16 mx-auto text-green-300 mb-4" />
                    <p className="text-xl text-green-700">No incidents reported yet</p>
                  </td>
                </tr>
              ) : (
                incidents.map((incident) => (
                  <tr 
                    key={incident.id || incident._id} 
                    className="hover:bg-green-50/70 transition-colors"
                  >
                    <td className="px-6 py-5 font-medium">{incident.title}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <User size={18} className="text-green-600" />
                        {incident.reported_by_name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-green-700">
                      <div className="flex items-center gap-2">
                        <MapPin size={18} className="text-green-600" />
                        {incident.location}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-green-700">
                      <div className="flex items-center gap-2">
                        <Calendar size={18} className="text-green-600" />
                        {new Date(incident.incident_date).toLocaleDateString('en-GB')}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-medium capitalize ${
                        incident.status === 'resolved' 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : incident.status === 'rejected' 
                          ? 'bg-red-100 text-red-700' 
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {incident.status || 'pending'}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <div className="flex items-center justify-center gap-4">
                        <button 
                          onClick={() => setSelectedIncident(incident)}
                          className="p-2.5 hover:bg-green-100 rounded-xl transition-colors text-green-700 hover:text-green-800"
                          title="View Details"
                        >
                          <Eye size={22} />
                        </button>

                        <button 
                          onClick={() => updateStatus(incident.id || incident._id, 'resolved')}
                          disabled={updatingId === (incident.id || incident._id)}
                          className="p-2.5 hover:bg-emerald-100 rounded-xl transition-colors text-emerald-700 hover:text-emerald-800 disabled:opacity-50"
                          title="Mark as Resolved"
                        >
                          <CheckCircle size={22} />
                        </button>

                        <button 
                          onClick={() => updateStatus(incident.id || incident._id, 'rejected')}
                          disabled={updatingId === (incident.id || incident._id)}
                          className="p-2.5 hover:bg-red-100 rounded-xl transition-colors text-red-700 hover:text-red-800 disabled:opacity-50"
                          title="Reject"
                        >
                          <XCircle size={22} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Incident Detail Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-green-100">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold text-green-800">{selectedIncident.title}</h2>
                  <p className="text-green-600 mt-1">
                    Reported on {new Date(selectedIncident.incident_date).toLocaleDateString('en-GB')}
                  </p>
                </div>
                <button 
                  onClick={closeModal}
                  className="text-3xl text-green-400 hover:text-green-600 leading-none"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-8 space-y-6 text-green-800">
              <div>
                <p className="text-green-600 text-sm mb-1">DESCRIPTION</p>
                <p className="leading-relaxed">{selectedIncident.description || 'No description provided.'}</p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-green-600 text-sm mb-1">REPORTED BY</p>
                  <p className="font-medium">{selectedIncident.reported_by_name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-green-600 text-sm mb-1">LOCATION</p>
                  <p className="font-medium">{selectedIncident.location}</p>
                </div>
              </div>

              {selectedIncident.status && (
                <div>
                  <p className="text-green-600 text-sm mb-1">CURRENT STATUS</p>
                  <span className={`inline-block px-5 py-2 rounded-2xl text-sm font-medium capitalize ${
                    selectedIncident.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' :
                    selectedIncident.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {selectedIncident.status}
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-green-100 flex gap-3 bg-green-50">
              <button 
                onClick={() => {
                  updateStatus(selectedIncident.id || selectedIncident._id, 'resolved');
                  closeModal();
                }}
                className="flex-1 py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-medium transition-all"
              >
                Mark as Resolved
              </button>
              <button 
                onClick={() => {
                  updateStatus(selectedIncident.id || selectedIncident._id, 'rejected');
                  closeModal();
                }}
                className="flex-1 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-medium transition-all"
              >
                Reject Incident
              </button>
              <button 
                onClick={closeModal}
                className="flex-1 py-3.5 border border-green-200 hover:bg-white rounded-2xl font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentManagement;