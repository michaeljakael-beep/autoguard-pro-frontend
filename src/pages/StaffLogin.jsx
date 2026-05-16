// src/pages/StaffLogin.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Loader2, AlertCircle, ArrowLeft, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ChangePasswordModal from '../components/ChangePasswordModal';
import ForgotPasswordModal from '../components/ForgotPasswordModal';

const StaffLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login({
        email: email.trim().toLowerCase(),
        password: password.trim(),
      });

      const user = data?.user;
      const role = (user?.role || user?.role_name || '').toLowerCase().trim();

      // Restrict access - Allow all roles EXCEPT Admin, Director, and Client
      const forbiddenRoles = ['admin', 'director', 'client'];

      if (forbiddenRoles.includes(role)) {
        setError('This portal is not for Admin, Director or Client accounts. Please use the appropriate login.');
        setLoading(false);
        return;
      }

      if (data.mustChangePassword) {
        setCurrentUser(user);
        setShowChangePasswordModal(true);
        return;
      }

      // Redirect based on role
      if (role.includes('guard')) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true }); // Or '/message' if you prefer
      }

    } catch (err) {
      console.error('Staff Login error:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Invalid email or password';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChangeSuccess = () => {
    setShowChangePasswordModal(false);
    navigate('/dashboard', { replace: true });
  };

  const handleForgotPassword = () => {
    if (!email.trim()) {
      setError('Please enter your email address first');
      return;
    }
    setShowForgotModal(true);
  };

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800">
      {/* Top Header */}
      <div className="bg-white border-b border-green-100">
        <div className="max-w-6xl px-6 py-6 mx-auto">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-2xl">
              <Users className="w-10 h-10 text-green-700" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-green-900">
                MANSON SECURITY
              </h1>
              <p className="text-sm text-green-600">Surveillance & Guard Management System</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl px-6 py-16 mx-auto">
        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <div className="p-10 bg-white border border-green-100 shadow-xl rounded-3xl">
              {/* Header */}
              <div className="mb-10 text-center">
                <div className="flex items-center justify-center w-20 h-20 mx-auto mb-5 bg-green-100 rounded-3xl">
                  <Users className="text-green-700 w-11 h-11" />
                </div>
                <h2 className="text-3xl font-bold text-green-900">Staff Login</h2>
                <p className="mt-2 text-green-600">
                  Supervisor • HR • Manager • Accountant • Receptionist • Driver
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex gap-3 p-5 mb-8 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
                  <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-7">
                <div>
                  <label className="block mb-2 text-sm font-semibold text-green-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-5 py-4 transition bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600"
                    placeholder="staff@mansonsurv.co.ke"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-semibold text-green-700">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-5 py-4 transition bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-green-700 hover:bg-green-800 disabled:bg-green-400 text-white font-semibold text-lg rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.985]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <LogIn className="w-6 h-6" />
                      Sign In to Staff Portal
                    </>
                  )}
                </button>
              </form>

              {/* Footer Links */}
              <div className="mt-8 space-y-4 text-center">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="font-medium text-green-700 transition hover:text-green-800"
                >
                  Forgot Password?
                </button>

                <button
                  onClick={() => navigate('/')}
                  className="flex items-center justify-center gap-2 mx-auto font-medium text-green-600 transition hover:text-green-800"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Home
                </button>
              </div>
            </div>

            {/* Security Note */}
            <p className="mt-6 text-sm text-center text-green-600">
              🔒 Secure Login • Staff Portal
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
        user={currentUser}
        onSuccess={handlePasswordChangeSuccess}
      />

      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
      />
    </div>
  );
};

export default StaffLogin;