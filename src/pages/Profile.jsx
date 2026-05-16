// src/pages/Profile.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../config/api';
import { 
  User, Lock, Save, AlertCircle, CheckCircle, IdCard, Camera, Edit2 
} from 'lucide-react';

export default function Profile() {
  const { user: authUser, token, loading: authLoading } = useAuth();

  const [profileData, setProfileData] = useState(null);
  
  const [formData, setFormData] = useState({
    first_name: '',
    surname: '',
    phone: '',
    email: '',
    old_password: '',
    new_password: '',
    confirm_new_password: '',
  });

  const [profileImage, setProfileImage] = useState(null);     // Selected File
  const [previewUrl, setPreviewUrl] = useState('');           // Local Preview
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Fetch profile
  const fetchProfile = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await profileApi.getProfile(token);
      const userData = response?.user || response?.data || response || authUser;

      setProfileData(userData);

      // Set current profile picture
      if (userData?.profilePicture) {
        const imageUrl = userData.profilePicture.startsWith('http') 
          ? userData.profilePicture 
          : `${import.meta.env.VITE_API_URL || 'http://localhost:5001'}${userData.profilePicture}`;
        setPreviewUrl(imageUrl);
      } else {
        setPreviewUrl('');
      }

      setFormData({
        first_name: userData?.first_name || authUser?.first_name || '',
        surname: userData?.surname || authUser?.surname || '',
        phone: userData?.phone || authUser?.phone || '',
        email: userData?.email || authUser?.email || '',
        old_password: '',
        new_password: '',
        confirm_new_password: '',
      });
    } catch (err) {
      console.error("Fetch profile failed:", err);
      if (authUser) {
        setProfileData(authUser);
        setFormData({
          first_name: authUser.first_name || '',
          surname: authUser.surname || '',
          phone: authUser.phone || '',
          email: authUser.email || '',
          old_password: '',
          new_password: '',
          confirm_new_password: '',
        });
      } else {
        setErrorMsg('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setErrorMsg("Image size should not exceed 5MB");
        return;
      }
      setProfileImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    if (formData.new_password && formData.new_password !== formData.confirm_new_password) {
      setErrorMsg('New passwords do not match');
      setSaving(false);
      return;
    }

    try {
      const payload = new FormData();

      payload.append('first_name', formData.first_name.trim());
      payload.append('surname', formData.surname.trim());
      payload.append('phone', formData.phone || '');
      payload.append('email', formData.email.trim());

      if (profileImage) {
        payload.append('profilePicture', profileImage);
      }

      if (formData.new_password?.trim()) {
        payload.append('old_password', formData.old_password);
        payload.append('new_password', formData.new_password);
      }

      await profileApi.updateProfile(payload, token);

      setSuccessMsg('Profile updated successfully!');
      setIsEditing(false);
      setProfileImage(null); // Clear selected file

      await fetchProfile(); // Refresh data
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#f6f8f7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-green-700 rounded-full border-t-transparent animate-spin"></div>
          <p className="font-medium text-green-800">Loading your profile...</p>
        </div>
      </div>
    );
  }

  const currentProfile = profileData || authUser || {};

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800 pb-12">
      <div className="max-w-4xl px-6 pt-8 mx-auto">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 mb-10 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-white shadow-sm rounded-2xl">
              <User className="text-green-700 w-9 h-9" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-green-900">My Profile</h1>
              <p className="text-green-700">Manage your personal information and security</p>
            </div>
          </div>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-6 py-3.5 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-2xl transition active:scale-[0.985]"
            >
              <Edit2 size={18} />
              Edit Profile
            </button>
          )}
        </div>

        {/* Messages */}
        {successMsg && (
          <div className="flex items-center gap-3 p-5 mb-8 text-green-800 border border-green-200 bg-green-50 rounded-2xl">
            <CheckCircle className="flex-shrink-0 w-6 h-6" />
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-3 p-5 mb-8 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
            <AlertCircle className="flex-shrink-0 w-6 h-6" />
            {errorMsg}
          </div>
        )}

        {/* Main Content */}
        <div className="p-8 bg-white border border-green-100 shadow-sm rounded-3xl md:p-10">
          <form onSubmit={handleSubmit} className="space-y-12">

            {/* Profile Picture */}
            <div className="flex flex-col items-center">
              <div className="relative group">
                <div className="overflow-hidden bg-green-100 border-4 border-white shadow-xl w-36 h-36 rounded-3xl">
                  <img 
                    src={previewUrl || '/default-avatar.png'} 
                    alt="Profile" 
                    className="object-cover w-full h-full"
                    onError={(e) => { e.target.src = '/default-avatar.png'; }}
                  />
                </div>
                
                {isEditing && (
                  <label className="absolute bottom-3 right-3 bg-white hover:bg-green-50 p-3.5 rounded-2xl shadow-lg cursor-pointer transition-all active:scale-95">
                    <Camera className="w-6 h-6 text-green-700" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageChange}
                      className="hidden" 
                    />
                  </label>
                )}
              </div>
              {isEditing && (
                <p className="mt-4 text-sm text-green-600">Click the camera icon to change photo</p>
              )}
            </div>

            {/* Personal Information */}
            <section>
              <h2 className="flex items-center gap-3 mb-6 text-2xl font-semibold text-green-900">
                <User size={26} /> Personal Information
              </h2>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="block mb-2 text-sm font-semibold text-green-700">First Name</label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-5 py-4 bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600 disabled:bg-gray-50 disabled:text-green-700"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-semibold text-green-700">Surname</label>
                  <input
                    type="text"
                    name="surname"
                    value={formData.surname}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-5 py-4 bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600 disabled:bg-gray-50 disabled:text-green-700"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-semibold text-green-700">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone || ''}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-5 py-4 bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600 disabled:bg-gray-50 disabled:text-green-700"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-semibold text-green-700">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-5 py-4 bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600 disabled:bg-gray-50 disabled:text-green-700"
                  />
                </div>
              </div>
            </section>

            {/* Account Details */}
            <section className="p-8 bg-[#f8faf9] rounded-3xl border border-green-100">
              <h3 className="flex items-center gap-3 mb-6 text-xl font-semibold text-green-900">
                <IdCard size={24} /> Account Details
              </h3>
              <div className="grid grid-cols-1 text-sm md:grid-cols-2 gap-x-12 gap-y-6">
                <div>
                  <span className="text-green-600">Staff ID</span>
                  <p className="mt-1 font-medium text-green-800">{currentProfile.staff_id || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-green-600">National ID</span>
                  <p className="mt-1 font-medium text-green-800">{currentProfile.national_id || '—'}</p>
                </div>
                <div>
                  <span className="text-green-600">Role</span>
                  <p className="mt-1 font-medium text-green-800 capitalize">
                    {currentProfile.role || currentProfile.role_name || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-green-600">Status</span>
                  <p className="mt-1 font-medium text-green-700">
                    {(currentProfile.status === 'approved' || currentProfile.is_active) ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>
            </section>

            {/* Change Password */}
            {isEditing && (
              <section>
                <h2 className="flex items-center gap-3 mb-6 text-2xl font-semibold text-green-900">
                  <Lock size={26} /> Change Password (Optional)
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div>
                    <label className="block mb-2 text-sm font-semibold text-green-700">Current Password</label>
                    <input
                      type="password"
                      name="old_password"
                      value={formData.old_password}
                      onChange={handleChange}
                      className="w-full px-5 py-4 bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-semibold text-green-700">New Password</label>
                    <input
                      type="password"
                      name="new_password"
                      value={formData.new_password}
                      onChange={handleChange}
                      className="w-full px-5 py-4 bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-semibold text-green-700">Confirm New Password</label>
                    <input
                      type="password"
                      name="confirm_new_password"
                      value={formData.confirm_new_password}
                      onChange={handleChange}
                      className="w-full px-5 py-4 bg-white border border-green-200 rounded-2xl focus:outline-none focus:border-green-600"
                    />
                  </div>
                </div>
              </section>
            )}

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex justify-end gap-4 pt-6 border-t border-green-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setProfileImage(null);
                    fetchProfile();
                  }}
                  className="px-8 py-4 font-medium text-green-700 transition border border-green-200 hover:bg-green-50 rounded-2xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-10 py-4 bg-green-700 hover:bg-green-800 text-white font-semibold rounded-2xl flex items-center gap-2 transition disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.985]"
                >
                  <Save size={20} />
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}