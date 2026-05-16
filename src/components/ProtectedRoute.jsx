// src/components/ProtectedRoute.jsx - Updated Version
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = () => {
  const { token, user, loading } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-950">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-4 border-4 rounded-full border-emerald-600 animate-spin border-t-transparent"></div>
          <p className="text-lg text-emerald-300">Verifying your session...</p>
        </div>
      </div>
    );
  }

  // If no token or no user → redirect to appropriate login
  if (!token || !user) {
    console.warn('ProtectedRoute: User not authenticated - redirecting to login');

    return (
      <Navigate
        to="/staff-login"           // Default fallback (you can change this)
        replace
        state={{ from: location }}  // Save attempted location for redirect after login
      />
    );
  }

  // Optional: Role-based access control (you can expand this later)
  {/*const allowedRoles = ['guard', 'supervisor', 'admin', 'hr', 'director', 'client', 'accountant', 'receptionist', 'general_manager', 'operational_manager'];
  const userRole = user?.role?.toLowerCase();

  if (userRole && !allowedRoles.includes(userRole)) {
    console.warn(`ProtectedRoute: Unauthorized role - ${userRole}`);
    return <Navigate to="/message" replace />;
  }*/}

  // Success - user is authenticated
  console.log('✅ ProtectedRoute: Access granted', {
    national_id: user?.national_id || 'N/A',
    staff_id: user?.staff_id || 'N/A',
    role: user?.role || '—',
    full_name: `${user?.first_name || ''} ${user?.surname || ''}`.trim() || '—',
  });

  return <Outlet />;
};

export default ProtectedRoute;