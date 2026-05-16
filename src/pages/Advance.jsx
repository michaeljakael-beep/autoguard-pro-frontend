// src/pages/Advance.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import io from 'socket.io-client';

const api = axios.create({
  baseURL: 'http://localhost:5001/api',
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || localStorage.getItem('authToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

const socket = io('http://localhost:5001', {
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

const Advance = () => {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const userRole = user?.role?.toLowerCase() || '';
  const currentUserId = user?.staff_id;

  // Window State
  const [isInitiated, setIsInitiated] = useState(false);
  const [initiationDate, setInitiationDate] = useState(null);
  const [initiatedMonth, setInitiatedMonth] = useState(null);
  const [initiatedYear, setInitiatedYear] = useState(null);
  const [initiatedBy, setInitiatedBy] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [isExpired, setIsExpired] = useState(false);

  // Data
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [hasApplied, setHasApplied] = useState(false);

  // UI States
  const [loading, setLoading] = useState(false);
  const [initiateLoading, setInitiateLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // HR Initiation
  const [initMonth, setInitMonth] = useState(new Date().getMonth() + 1);
  const [initYear, setInitYear] = useState(new Date().getFullYear());

  const formRoles = ['guard', 'supervisor', 'receptionist', 'accountant', 'hr', 'director'];

  const [formData, setFormData] = useState({
    staffID: user?.staff_id || '',
    phone: user?.phone || '',
    amount: '',
    siteID: 'SITE-001',
  });

  // Auth Guard
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f6f8f7]">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-4 border-4 rounded-full border-green-600 border-t-transparent animate-spin"></div>
          <p className="text-green-800">Loading advance system...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f6f8f7]">
        <div className="text-center">
          <p className="mb-6 text-2xl text-green-800">Please log in to access this page</p>
          <button onClick={() => navigate('/login')} className="px-8 py-3 bg-green-700 hover:bg-green-800 text-white rounded-2xl transition">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!formRoles.includes(userRole)) {
    return <div className="min-h-screen bg-[#f6f8f7] flex items-center justify-center text-2xl font-semibold text-red-600">Access Denied</div>;
  }

  // Filtered Applications
  useEffect(() => {
    let filtered = [...applications];
    if (selectedMonth !== 'all') {
      filtered = filtered.filter(app => {
        const date = new Date(app.submittedAt || app.applicationDate);
        return date.getMonth() + 1 === parseInt(selectedMonth);
      });
    }
    filtered.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    setFilteredApplications(filtered);
  }, [applications, selectedMonth]);

  const totalAmount = filteredApplications.reduce((sum, app) => sum + parseFloat(app.amount || 0), 0);

  // Socket & Initial Load
  useEffect(() => {
    const saved = localStorage.getItem('advanceSystem');
    if (saved) {
      const data = JSON.parse(saved);
      setIsInitiated(true);
      setInitiationDate(data.initiationDate);
      setInitiatedMonth(data.month);
      setInitiatedYear(data.year);
      setInitiatedBy(data.initiatedBy);
    }

    if (userRole === 'director') fetchAdvances();
    else checkUserApplication();

    const handleWindowInitiated = (data) => {
      setIsInitiated(true);
      setInitiationDate(data.initiationDate);
      setInitiatedMonth(data.month);
      setInitiatedYear(data.year);
      setInitiatedBy(data.initiatedBy);
      setHasApplied(false);
      localStorage.setItem('advanceSystem', JSON.stringify(data));
    };

    const handleWindowClosed = () => resetWindowState();
    const handleNewApplication = (newApp) => {
      if (userRole === 'director') setApplications(prev => [newApp, ...prev]);
      if (newApp.staff_id === currentUserId) setHasApplied(true);
    };
    const handleApproved = () => { if (userRole === 'director') fetchAdvances(); };

    socket.on('advance-window-initiated', handleWindowInitiated);
    socket.on('advance-window-closed', handleWindowClosed);
    socket.on('new-advance-application', handleNewApplication);
    socket.on('advance-approved', handleApproved);

    return () => socket.off();
  }, [userRole, currentUserId]);

  const resetWindowState = () => {
    setIsInitiated(false);
    setInitiationDate(null);
    setInitiatedMonth(null);
    setInitiatedYear(null);
    setInitiatedBy(null);
    setHasApplied(false);
    setIsExpired(false);
    setTimeLeft('');
    localStorage.removeItem('advanceSystem');
  };

  // Timer
  useEffect(() => {
    if (!isInitiated || !initiationDate) return;
    const interval = setInterval(() => {
      const now = new Date();
      const end = new Date(initiationDate);
      end.setDate(end.getDate() + 2);
      const diff = end - now;
      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft('Expired');
        return clearInterval(interval);
      }
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft(`${hours}h ${minutes}m left`);
    }, 60000);
    return () => clearInterval(interval);
  }, [isInitiated, initiationDate]);

  const fetchAdvances = async () => {
    setFetching(true);
    try {
      const res = await api.get('/advances');
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const checkUserApplication = async () => {
    if (!currentUserId) return;
    try {
      const res = await api.get(`/advances/user/${currentUserId}`);
      setHasApplied(res.data?.hasApplied || false);
    } catch (err) {
      console.error(err);
    }
  };

  // ==================== HANDLERS ====================
  const handleInitiate = async () => {
    setInitiateLoading(true);
    setErrorMessage('');

    try {
      const res = await api.post('/advances/initiate-window', {
        month: initMonth,
        year: initYear,
        initiatedBy: `${user?.first_name || ''} ${user?.surname || ''}`.trim() || 'HR',
      });

      if (res.data.success) {
        // Socket will handle state update
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(err.response?.data?.message || 'Failed to initiate advance window');
    } finally {
      setInitiateLoading(false);
    }
  };

  const handleCloseWindow = async () => {
    if (!window.confirm("Close the current advance window?")) return;

    try {
      const res = await api.post('/advances/close-window');
      if (res.data.success) {
        resetWindowState();
      }
    } catch (err) {
      alert('Failed to close window');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (hasApplied) return;

    setLoading(true);
    setErrorMessage('');

    if (!formData.amount || !formData.phone) {
      setErrorMessage('Amount and phone number are required');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        staff_id: currentUserId,
        staffID: formData.staffID,
        phone: formData.phone,
        amount: parseFloat(formData.amount),
        siteID: formData.siteID,
        submittedBy: `${user?.first_name || ''} ${user?.surname || ''}`.trim(),
        advance_month: initiatedMonth,
        advance_year: initiatedYear,
      };

      const res = await api.post('/advances', payload);

      if (res.data.success) {
        setHasApplied(true);
        setErrorMessage('');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterUser = () => {
    const staffID = prompt("Enter Staff ID:");
    const phone = prompt("Enter Phone Number:");
    const name = prompt("Enter Full Name:");

    if (!staffID || !phone || !name) return alert("All fields are required!");
    alert(`✅ User Registered:\nStaff ID: ${staffID}\nName: ${name}\nPhone: ${phone}`);
  };
  // ==================== PROFESSIONAL PRINT FUNCTION ====================
  const handlePrintApproved = () => {
    const approvedApps = applications.filter(app => app.status === 'approved');
    if (approvedApps.length === 0) {
      alert("No approved applications to print.");
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Approved Staff Advances - Manson Security</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 30px; color: #1f2937; }
            .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 4px solid #166534; padding-bottom: 15px; margin-bottom: 20px; }
            .logo { height: 80px; }
            .title { font-size: 28px; font-weight: bold; color: #166534; text-align: center; margin: 10px 0; }
            table { width: 100%; border-collapse: collapse; margin: 25px 0; }
            th, td { border: 1px solid #166534; padding: 12px; text-align: left; }
            th { background-color: #f0fdf4; color: #166534; }
            .total { font-size: 22px; font-weight: bold; text-align: right; color: #166534; margin: 20px 0; }
            .footer { margin-top: 60px; display: flex; justify-content: space-between; }
            .stamp-box { width: 220px; height: 140px; border: 2px dashed #166534; text-align: center; padding-top: 40px; font-weight: bold; }
            .watermark {
              position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-35deg);
              font-size: 80px; color: rgba(22, 101, 52, 0.08); font-weight: bold; pointer-events: none;
              white-space: nowrap; z-index: -1;
            }
            .page-number { text-align: center; margin-top: 30px; color: #666; }
          </style>
        </head>
        <body>
          <div class="watermark">MANSON SECURITY</div>
          
          <div class="header">
            <img src="/logo.png" alt="Manson Security Logo" class="logo" onerror="this.style.display='none';this.nextElementSibling.style.display='block';">
            <div style="text-align:center;">
              <h1 class="title">STAFF ADVANCE REQUEST SYSTEM</h1>
              <p style="margin:0; color:#166534;">Approved Advances Report</p>
            </div>
            <div style="text-align:right; font-size:14px;">
              Date: ${new Date().toLocaleDateString('en-GB')}
            </div>
          </div>

          <div class="total">
            TOTAL APPROVED: KES ${approvedApps.reduce((sum, app) => sum + parseFloat(app.amount || 0), 0).toLocaleString()}
          </div>

          <table>
            <thead>
              <tr>
                <th>Staff ID</th>
                <th>Name</th>
                <th>Amount (KES)</th>
                <th>Phone</th>
                <th>Submitted</th>
                <th>Approved By</th>
              </tr>
            </thead>
            <tbody>
              ${approvedApps.map((app, index) => `
                <tr>
                  <td>${app.staffID}</td>
                  <td>${app.submittedBy || 'N/A'}</td>
                  <td>${parseFloat(app.amount).toLocaleString()}</td>
                  <td>${app.phone}</td>
                  <td>${new Date(app.submittedAt).toLocaleDateString('en-GB')}</td>
                  <td>${app.approvedBy || 'Director'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <div class="stamp-box">OFFICIAL STAMP</div>
            <div class="stamp-box">AUTHORIZED SIGNATURE</div>
          </div>

          <div class="page-number">MSSL 01 / ${approvedApps.length} | Generated on ${new Date().toLocaleString()}</div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 600);
  };
  // ==================== RENDER ====================
return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800 pb-12">
      <div className="max-w-5xl mx-auto px-6 pt-10">
        <div className="flex items-center justify-between mb-10">
          <h1 className="text-4xl font-bold tracking-tight">STAFF ADVANCE REQUEST SYSTEM</h1>
          <button onClick={() => navigate('/dashboard')} className="px-8 py-3 bg-green-700 hover:bg-green-800 text-white rounded-2xl transition font-medium">
            ← Back to Dashboard
          </button>
        </div>

        {/* HR Controls */}
        {userRole === 'hr' && (
          <div className="mb-10 p-8 bg-white rounded-3xl shadow border border-gray-200">
            {!isInitiated ? (
              <div className="space-y-6">
                <h3 className="text-2xl font-semibold">Initiate Advance Window</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block mb-2 font-medium text-gray-700">Month</label>
                    <select
                      value={initMonth}
                      onChange={(e) => setInitMonth(parseInt(e.target.value))}
                      className="w-full p-4 bg-gray-50 border border-gray-300 rounded-2xl focus:border-green-600 focus:ring-green-500"
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {new Date(0, i).toLocaleString('default', { month: 'long' })}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-2 font-medium text-gray-700">Year</label>
                    <select
                      value={initYear}
                      onChange={(e) => setInitYear(parseInt(e.target.value))}
                      className="w-full p-4 bg-gray-50 border border-gray-300 rounded-2xl focus:border-green-600"
                    >
                      {[new Date().getFullYear() - 1, new Date().getFullYear(), new Date().getFullYear() + 1].map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={handleInitiate}
                      disabled={initiateLoading}
                      className="w-full py-6 text-xl font-semibold bg-green-600 hover:bg-green-700 text-white rounded-2xl disabled:opacity-70 transition"
                    >
                      {initiateLoading ? 'Initiating...' : 'INITIATE ADVANCE WINDOW'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={handleCloseWindow}
                className="w-full py-6 text-xl font-semibold bg-red-600 hover:bg-red-700 text-white rounded-2xl transition"
              >
                STOP / CLOSE ADVANCE WINDOW
              </button>
            )}

            <button
              onClick={handleRegisterUser}
              className="mt-6 w-full py-4 text-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition"
            >
              Register New User
            </button>
          </div>
        )}

        {/* Window Status */}
        {isInitiated && (
          <div className="flex items-center gap-4 p-6 mb-8 bg-emerald-900/10 border border-emerald-700 rounded-3xl">
            <span className="text-3xl">✅</span>
            <div>
              <p className="text-lg font-semibold">
                Advance window is <strong>OPEN</strong> for{' '}
                <strong>
                  {new Date(initiatedYear, initiatedMonth - 1).toLocaleString('default', { month: 'long' })} {initiatedYear}
                </strong>
              </p>
              <p className="text-emerald-700 mt-1">{timeLeft || 'Expires in 2 days'}</p>
            </div>
          </div>
        )}

        {/* Staff Application Form */}
        {isInitiated && !isExpired && userRole !== 'director' && !hasApplied && (
          <form onSubmit={handleSubmit} className="p-10 bg-green-700 text-white rounded-3xl">
            <h2 className="mb-8 text-3xl font-semibold">Submit Your Advance Request</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm opacity-90">Staff ID</label>
                <input type="text" value={formData.staffID} className="w-full p-4 bg-green-800 rounded-2xl" readOnly />
              </div>
              <div>
                <label className="block mb-2 text-sm opacity-90">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-4 bg-green-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-300"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 text-sm opacity-90">Amount (KES)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full p-4 bg-green-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-green-300"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 text-sm opacity-90">Site ID</label>
                <input type="text" value={formData.siteID} className="w-full p-4 bg-green-800 rounded-2xl" readOnly />
              </div>
            </div>

            {errorMessage && <p className="mt-4 text-red-400 font-medium">{errorMessage}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 mt-10 text-xl font-semibold bg-green-100 hover:bg-white text-green-800 rounded-2xl disabled:opacity-70 transition"
            >
              {loading ? 'Submitting...' : 'Submit Advance Request (One time only)'}
            </button>
          </form>
        )}

        {hasApplied && (
          <div className="p-12 text-center bg-emerald-900/10 border border-emerald-700 rounded-3xl">
            <p className="mb-4 text-4xl">✅</p>
            <p className="text-2xl font-semibold mb-2">Application Submitted</p>
            <p className="text-green-700">You cannot submit another request until HR opens a new window.</p>
          </div>
        )}

{/* Director View with Print Button */}
        {userRole === 'director' && (
          <div className="bg-white rounded-3xl shadow p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <h2 className="text-3xl font-semibold">Advance Applications</h2>
              <div className="flex items-center gap-4">
                <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="px-5 py-3 bg-gray-100 border border-gray-300 rounded-2xl focus:border-green-600">
                  <option value="all">All Months</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                  ))}
                </select>
                <button onClick={handlePrintApproved} className="px-8 py-3 font-semibold bg-green-700 hover:bg-green-800 text-white rounded-2xl transition flex items-center gap-2">
                  🖨️ Print Approved
                </button>
              </div>
            </div>

            <div className="mb-8 text-right">
              <p className="text-sm text-gray-600">TOTAL REQUESTED</p>
              <p className="text-4xl font-bold text-green-700">KES {totalAmount.toLocaleString()}</p>
            </div>

            {fetching ? (
              <p className="py-20 text-center">Loading applications...</p>
            ) : filteredApplications.length === 0 ? (
              <p className="py-20 text-center text-gray-500">No applications found</p>
            ) : (
              <div className="space-y-6">
                {filteredApplications.map(app => (
                  <AdvanceCard key={app.id || app.staff_id} app={app} fetchAdvances={fetchAdvances} user={user} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// AdvanceCard Component (unchanged)
const AdvanceCard = ({ app, fetchAdvances, user }) => {
  const canvasRef = React.useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#166534';
    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.stroke();
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleApprove = async () => {
    const signature = canvasRef.current.toDataURL('image/png');
    try {
      await api.put(`/advances/${app.staff_id}/approve`, {
        approvedBy: `${user?.first_name} ${user?.surname}`,
        signature,
      });
      alert('✅ Approved successfully!');
      fetchAdvances();
    } catch (err) {
      console.error(err);
      alert('Failed to approve');
    }
  };

  const handleReject = async () => {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;
    try {
      await api.put(`/advances/${app.staff_id}/reject`, {
        rejectedBy: `${user?.first_name} ${user?.surname}`,
        reason,
      });
      alert('❌ Application Rejected');
      fetchAdvances();
    } catch (err) {
      console.error(err);
      alert('Failed to reject');
    }
  };

  return (
    <div className="p-6 bg-white border border-gray-200 rounded-3xl shadow-sm">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p><strong>Staff ID:</strong> {app.staffID}</p>
          <p><strong>Amount:</strong> KES {parseFloat(app.amount).toLocaleString()}</p>
          <p><strong>Phone:</strong> {app.phone}</p>
          <p><strong>Submitted:</strong> {new Date(app.submittedAt).toLocaleDateString('en-GB')}</p>
        </div>
        <span
          className={`px-5 py-2 rounded-full text-sm font-semibold ${
            app.status === 'approved'
              ? 'bg-green-100 text-green-700'
              : app.status === 'rejected'
              ? 'bg-red-100 text-red-700'
              : 'bg-amber-100 text-amber-700'
          }`}
        >
          {app.status?.toUpperCase() || 'PENDING'}
        </span>
      </div>

      {app.status === 'pending' && (
        <div className="pt-6 mt-6 border-t border-gray-200">
          <p className="mb-4 font-medium text-gray-700">Director Signature</p>
          <canvas
            ref={canvasRef}
            width="500"
            height="160"
            className="w-full bg-white border-2 border-gray-300 rounded-2xl cursor-crosshair"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={() => setIsDrawing(false)}
            onMouseLeave={() => setIsDrawing(false)}
          />
          <div className="flex gap-4 mt-4">
            <button onClick={clearSignature} className="px-6 py-3 border border-gray-300 rounded-2xl hover:bg-gray-100">
              Clear Signature
            </button>
            <button
              onClick={handleApprove}
              className="px-8 py-3 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-2xl"
            >
              Approve + Sign
            </button>
            <button
              onClick={handleReject}
              className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-2xl"
            >
              Reject
            </button>
          </div>
        </div>
      )}

      {app.status === 'approved' && (
        <p className="mt-4 font-medium text-green-700">✓ Approved by {app.approvedBy}</p>
      )}
      {app.status === 'rejected' && <p className="mt-4 font-medium text-red-700">✗ Rejected</p>}
    </div>
  );
};

export default Advance;