// src/pages/Signup.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    surname: '',
    email: '',
    phone: '',
    idNumber: '',
    dob: '',
    role: 'guard',
    password: '',
    confirmPassword: '',
    gender: '',
    description: '',
    clientLocation: '',
    guardsDayShift: '',
    guardsNightShift: '',

    // New Fields
    schoolLevel: '',
    nativeLanguage: '',
    residenceCounty: '',
    homeCounty: '',
    howDidYouKnow: '',
    socialMedia: '',
    refereeFirstName: '',
    refereeLastName: '',
    refereeIdNumber: '',
    refereePhone: '',
    relationship: '',
    maritalStatus: '',
    spouseFirstName: '',
    spouseLastName: '',
    spousePhone: '',
    whyManson: '',
    clientFirstName: '',
    clientLastName: '',
    clientNationalId: '',
    clientPhone: '',
    clientCounty: '',
  });

  const [files, setFiles] = useState({
    idFront: null,
    idBack: null,
    spouseId: null,
    supportDocs: [],
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [submitError, setSubmitError] = useState('');

  const MAX_DESCRIPTION_LENGTH = 500;

  const counties = [
    "Nairobi", "Kiambu", "Machakos", "Kajiado", "Nakuru", "Mombasa",
    "Kisumu", "Eldoret", "Nyeri", "Meru", "Kakamega", "Bungoma", "Uasin Gishu"
  ];

  const schoolLevels = ["Primary", "Secondary", "Diploma", "Degree", "Masters", "Other"];
  const relationships = ["Father", "Mother", "Brother", "Sister", "Uncle", "Aunt", "Friend", "Other"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'description' && value.length > MAX_DESCRIPTION_LENGTH) return;

    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    if (name === 'supportDocs') {
      setFiles(prev => ({ ...prev, supportDocs: Array.from(selectedFiles) }));
    } else {
      setFiles(prev => ({ ...prev, [name]: selectedFiles[0] }));
    }
  };

  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    setFormData(prev => ({
      ...prev,
      role: newRole,
      clientLocation: '',
      guardsDayShift: '',
      guardsNightShift: '',
      clientFirstName: '',
      clientLastName: '',
      clientNationalId: '',
      clientPhone: '',
      clientCounty: '',
    }));
  };

  const calculateAge = (dob) => {
    if (!dob) return 0;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validateForm = () => {
  const newErrors = {};

  // Basic fields
  if (!formData.firstName?.trim()) newErrors.firstName = 'First name is required';
  if (!formData.surname?.trim()) newErrors.surname = 'Surname is required';
  if (!formData.email?.trim()) newErrors.email = 'Email is required';
  else if (!isValidEmail(formData.email)) newErrors.email = 'Please enter a valid email';

  if (!formData.phone?.trim()) newErrors.phone = 'Phone number is required';
  if (!formData.idNumber?.trim()) newErrors.idNumber = 'National ID is required';

  if (!formData.dob) {
    newErrors.dob = 'Date of Birth is required';
  } else {
    const age = calculateAge(formData.dob);
    if (age < 18) newErrors.dob = 'You must be at least 18 years old';
    if (age > 60) newErrors.dob = 'Maximum age allowed is 60 years';
  }

  if (!formData.gender) newErrors.gender = 'Gender is required';
  if (!formData.password || formData.password.length < 6) {
    newErrors.password = 'Password must be at least 6 characters';
  }
  if (formData.password !== formData.confirmPassword) {
    newErrors.confirmPassword = 'Passwords do not match';
  }

  if (!formData.description || formData.description.trim().length < 15) {
    newErrors.description = 'Please provide a meaningful description (min 15 characters)';
  }

  if (!formData.howDidYouKnow) newErrors.howDidYouKnow = 'This field is required';
  if (formData.howDidYouKnow === 'social' && !formData.socialMedia) {
    newErrors.socialMedia = 'Please select a platform';
  }
  if (formData.howDidYouKnow === 'referred') {
    if (!formData.refereeFirstName?.trim()) newErrors.refereeFirstName = 'Referee first name required';
    if (!formData.refereeLastName?.trim()) newErrors.refereeLastName = 'Referee last name required';
    if (!formData.refereeIdNumber?.trim()) newErrors.refereeIdNumber = 'Referee ID required';
    if (!formData.refereePhone?.trim()) newErrors.refereePhone = 'Referee phone required';
    if (!formData.relationship) newErrors.relationship = 'Relationship is required';
  }

  if (!formData.whyManson || formData.whyManson.trim().length < 20) {
    newErrors.whyManson = 'Please explain why you want to join Manson (min 20 characters)';
  }

  // Non-Client Fields (Guard, Supervisor, etc.)
  if (formData.role !== 'client') {
    if (!formData.schoolLevel) newErrors.schoolLevel = 'School level is required';
    if (!formData.nativeLanguage?.trim()) newErrors.nativeLanguage = 'Native language is required';
    if (!formData.residenceCounty) newErrors.residenceCounty = 'Residence county is required';
    if (!formData.homeCounty) newErrors.homeCounty = 'Home county is required';
    if (!formData.maritalStatus) newErrors.maritalStatus = 'Marital status is required';

    if (formData.maritalStatus === 'married') {
      if (!formData.spouseFirstName?.trim()) newErrors.spouseFirstName = 'Spouse first name required';
      if (!formData.spouseLastName?.trim()) newErrors.spouseLastName = 'Spouse last name required';
      if (!formData.spousePhone?.trim()) newErrors.spousePhone = 'Spouse phone required';
    }

    // File validation
    if (!files.idFront) newErrors.idFront = 'National ID front is required';
    if (!files.idBack) newErrors.idBack = 'National ID back is required';
  }

  // Client-specific
  if (formData.role === 'client') {
    if (!formData.clientFirstName?.trim()) newErrors.clientFirstName = 'Client first name required';
    if (!formData.clientLastName?.trim()) newErrors.clientLastName = 'Client last name required';
    if (!formData.clientNationalId?.trim()) newErrors.clientNationalId = 'Client National ID required';
    if (!formData.clientPhone?.trim()) newErrors.clientPhone = 'Client phone required';
    if (!formData.clientLocation?.trim()) newErrors.clientLocation = 'Client location required';
    if (!formData.clientCounty) newErrors.clientCounty = 'County is required';
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

const handleSubmit = async (e) => {
  e.preventDefault();
  setSubmitError('');
  setSuccessMessage('');

  if (!validateForm()) {
    console.warn("❌ Validation errors:", errors);
    return;
  }

  setIsSubmitting(true);

  const payload = new FormData();

  // Append all text fields
  Object.keys(formData).forEach(key => {
    const value = formData[key];
    if (value !== null && value !== undefined && value !== '') {
      payload.append(key, value);
    }
  });

  // Append files
  if (files.idFront) payload.append('idFront', files.idFront);
  if (files.idBack) payload.append('idBack', files.idBack);
  if (files.spouseId) payload.append('spouseId', files.spouseId);

  files.supportDocs.forEach(doc => {
    payload.append('supportDocs', doc);
  });

  // Debug: See exactly what is being sent
  console.log("🚀 Sending FormData:");
  for (let [key, value] of payload.entries()) {
    if (value instanceof File) {
      console.log(`→ ${key}: ${value.name} (${value.size} bytes)`);
    } else {
      console.log(`→ ${key}: ${value}`);
    }
  }

  try {
    const response = await fetch('http://localhost:5001/api/auth/signup', {
      method: 'POST',
      body: payload,
    });

    const result = await response.json().catch(() => ({}));

    if (response.ok && result.success) {
      setSuccessMessage(result.message || 'Registration submitted successfully!');
      setTimeout(() => navigate('/staff-login'), 2500);
    } else {
      console.error("Backend Error:", result);
      setSubmitError(result.message || `Error ${response.status}: Check server logs`);
    }
  } catch (error) {
    console.error('Network error:', error);
    setSubmitError('Cannot connect to server. Is backend running on port 5001?');
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="p-10 bg-white border border-gray-100 shadow-sm rounded-3xl">

          {/* Header */}
          <div className="mb-10 text-center">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-green-100 rounded-2xl">
                <UserPlus className="w-12 h-12 text-green-700" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-green-800">Create New Account</h1>
            <p className="mt-2 text-green-600">Join the Manson Security Team</p>
          </div>

          {/* Messages */}
          {successMessage && (
            <div className="flex items-center gap-3 p-5 mb-8 text-green-700 border border-green-200 bg-green-50 rounded-2xl">
              <CheckCircle className="w-6 h-6" />
              {successMessage}
            </div>
          )}

          {submitError && (
            <div className="flex items-center gap-3 p-5 mb-8 text-red-700 border border-red-200 bg-red-50 rounded-2xl">
              <AlertCircle className="w-6 h-6" />
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Names */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">First Name <span className="text-red-500">*</span></label>
                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.firstName ? 'border-red-500' : 'border-gray-200'}`} placeholder="John" />
                {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>}
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Surname <span className="text-red-500">*</span></label>
                <input type="text" name="surname" value={formData.surname} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.surname ? 'border-red-500' : 'border-gray-200'}`} placeholder="Doe" />
                {errors.surname && <p className="mt-1 text-sm text-red-600">{errors.surname}</p>}
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Email Address <span className="text-red-500">*</span></label>
                <input type="email" name="email" value={formData.email} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.email ? 'border-red-500' : 'border-gray-200'}`} placeholder="you@example.com" />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Phone Number <span className="text-red-500">*</span></label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.phone ? 'border-red-500' : 'border-gray-200'}`} placeholder="+254 712 345 678" />
                {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone}</p>}
              </div>
            </div>

            {/* ID & DOB */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">National ID <span className="text-red-500">*</span></label>
                <input type="text" name="idNumber" value={formData.idNumber} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.idNumber ? 'border-red-500' : 'border-gray-200'}`} placeholder="12345678" />
                {errors.idNumber && <p className="mt-1 text-sm text-red-600">{errors.idNumber}</p>}
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Date of Birth <span className="text-red-500">*</span></label>
                <input type="date" name="dob" value={formData.dob} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.dob ? 'border-red-500' : 'border-gray-200'}`} />
                {errors.dob && <p className="mt-1 text-sm text-red-600">{errors.dob}</p>}
              </div>
            </div>

            {/* Gender & Role */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Gender <span className="text-red-500">*</span></label>
                <select name="gender" value={formData.gender} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.gender ? 'border-red-500' : 'border-gray-200'}`}>
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender}</p>}
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Role <span className="text-red-500">*</span></label>
                <select name="role" value={formData.role} onChange={handleRoleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.role ? 'border-red-500' : 'border-gray-200'}`}>
                  <option value="guard">Guard</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="client">Client</option>
                  <option value="staff">Staff</option>
                  <option value="hr">HR</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Password <span className="text-red-500">*</span></label>
                <input type="password" name="password" value={formData.password} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.password ? 'border-red-500' : 'border-gray-200'}`} placeholder="Create password" />
                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Confirm Password <span className="text-red-500">*</span></label>
                <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.confirmPassword ? 'border-red-500' : 'border-gray-200'}`} placeholder="Confirm password" />
                {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
              </div>
            </div>

            {/* Description */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-green-700">Description <span className="text-red-500">*</span></label>
                <span className="text-xs text-gray-500">{formData.description.length} / {MAX_DESCRIPTION_LENGTH}</span>
              </div>
              <textarea name="description" value={formData.description} onChange={handleChange} rows={5}
                className={`w-full px-5 py-4 border rounded-2xl focus:border-green-300 ${errors.description ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="Briefly describe your experience, skills..." />
              {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
            </div>

            {/* How did you know about Manson */}
            <div>
              <label className="block mb-2 text-sm font-medium text-green-700">
                How did you know about Manson Security? <span className="text-red-500">*</span>
              </label>
              <select name="howDidYouKnow" value={formData.howDidYouKnow} onChange={handleChange}
                className={`w-full px-5 py-4 border rounded-2xl ${errors.howDidYouKnow ? 'border-red-500' : 'border-gray-200'}`}>
                <option value="">Select Option</option>
                <option value="social">Social Media</option>
                <option value="referred">Referred by Someone</option>
              </select>
              {errors.howDidYouKnow && <p className="mt-1 text-sm text-red-600">{errors.howDidYouKnow}</p>}
            </div>

            {formData.howDidYouKnow === 'social' && (
              <div>
                <label className="block mb-2 text-sm font-medium text-green-700">Social Media Platform</label>
                <select name="socialMedia" value={formData.socialMedia} onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-2xl ${errors.socialMedia ? 'border-red-500' : 'border-gray-200'}`}>
                  <option value="">Select Platform</option>
                  <option value="Facebook">Facebook</option>
                  <option value="X">X (Twitter)</option>
                  <option value="Instagram">Instagram</option>
                  <option value="LinkedIn">LinkedIn</option>
                </select>
              </div>
            )}

            {formData.howDidYouKnow === 'referred' && (
              <div className="p-6 space-y-6 border bg-amber-50 border-amber-100 rounded-3xl">
                <h3 className="font-semibold text-amber-800">Referee Information</h3>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <input type="text" name="refereeFirstName" placeholder="Referee First Name" value={formData.refereeFirstName} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                  <input type="text" name="refereeLastName" placeholder="Referee Last Name" value={formData.refereeLastName} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                  <input type="text" name="refereeIdNumber" placeholder="Referee National ID" value={formData.refereeIdNumber} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                  <input type="tel" name="refereePhone" placeholder="Referee Phone" value={formData.refereePhone} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                  <div className="md:col-span-2">
                    <select name="relationship" value={formData.relationship} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl">
                      <option value="">Relationship with Referee</option>
                      {relationships.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Why Manson */}
            <div>
              <label className="block mb-2 text-sm font-medium text-green-700">
                Why do you want to join Manson Security? <span className="text-red-500">*</span>
              </label>
              <textarea name="whyManson" value={formData.whyManson} onChange={handleChange} rows={4}
                className={`w-full px-5 py-4 border rounded-2xl ${errors.whyManson ? 'border-red-500' : 'border-gray-200'}`}
                placeholder="Explain your motivation and why you are a good fit..." />
              {errors.whyManson && <p className="mt-1 text-sm text-red-600">{errors.whyManson}</p>}
            </div>

            {/* NON-CLIENT FIELDS */}
            {formData.role !== 'client' && (
              <>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 text-sm font-medium text-green-700">School Level <span className="text-red-500">*</span></label>
                    <select name="schoolLevel" value={formData.schoolLevel} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl">
                      <option value="">Select Level</option>
                      {schoolLevels.map(level => <option key={level} value={level}>{level}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-green-700">Native Language <span className="text-red-500">*</span></label>
                    <input type="text" name="nativeLanguage" value={formData.nativeLanguage} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 text-sm font-medium text-green-700">Residence County <span className="text-red-500">*</span></label>
                    <select name="residenceCounty" value={formData.residenceCounty} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl">
                      <option value="">Select County</option>
                      {counties.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-medium text-green-700">Home County <span className="text-red-500">*</span></label>
                    <select name="homeCounty" value={formData.homeCounty} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl">
                      <option value="">Select County</option>
                      {counties.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-green-700">Marital Status <span className="text-red-500">*</span></label>
                  <select name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl">
                    <option value="">Select Status</option>
                    <option value="single">Single</option>
                    <option value="married">Married</option>
                    <option value="student">Student</option>
                    <option value="prefer_not_say">Prefer not to say</option>
                  </select>
                </div>

                {formData.maritalStatus === 'married' && (
                  <div className="p-6 space-y-6 border border-green-100 bg-green-50 rounded-3xl">
                    <h3 className="font-semibold text-green-800">Spouse Information</h3>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <input type="text" name="spouseFirstName" placeholder="Spouse First Name" value={formData.spouseFirstName} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                      <input type="text" name="spouseLastName" placeholder="Spouse Last Name" value={formData.spouseLastName} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                      <input type="tel" name="spousePhone" placeholder="Spouse Phone Number" value={formData.spousePhone} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                    </div>
                  </div>
                )}

                {/* National ID Upload */}
                <div className="space-y-6">
                  <h3 className="font-semibold text-green-800">National ID Upload (Front & Back) <span className="text-red-500">*</span></h3>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label className="block mb-2 text-sm font-medium">ID Front</label>
                      <label className="block p-6 text-center border-2 border-gray-300 border-dashed cursor-pointer hover:border-green-400 rounded-2xl">
                        {files.idFront ? (
                          <p className="font-medium text-green-600">{files.idFront.name}</p>
                        ) : (
                          <p className="text-gray-500">Choose File (Front)</p>
                        )}
                        <input type="file" name="idFront" accept="image/*" onChange={handleFileChange} className="hidden" />
                      </label>
                      {errors.idFront && <p className="mt-1 text-sm text-red-600">{errors.idFront}</p>}
                    </div>

                    <div>
                      <label className="block mb-2 text-sm font-medium">ID Back</label>
                      <label className="block p-6 text-center border-2 border-gray-300 border-dashed cursor-pointer hover:border-green-400 rounded-2xl">
                        {files.idBack ? (
                          <p className="font-medium text-green-600">{files.idBack.name}</p>
                        ) : (
                          <p className="text-gray-500">Choose File (Back)</p>
                        )}
                        <input type="file" name="idBack" accept="image/*" onChange={handleFileChange} className="hidden" />
                      </label>
                      {errors.idBack && <p className="mt-1 text-sm text-red-600">{errors.idBack}</p>}
                    </div>
                  </div>
                </div>

                {/* Support Documents */}
                <div>
                  <label className="block mb-2 text-sm font-medium text-green-700">Support Documents (CV, KCPE, KCSE, etc.)</label>
                  <input type="file" name="supportDocs" multiple onChange={handleFileChange} className="mt-1" />
                  <p className="text-xs text-gray-500">You can upload multiple files</p>
                </div>
              </>
            )}

            {/* CLIENT SPECIFIC FIELDS */}
            {formData.role === 'client' && (
              <div className="p-8 space-y-6 border border-green-100 bg-green-50 rounded-3xl">
                <h3 className="text-lg font-semibold text-green-800">Client Contact Information</h3>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <input type="text" name="clientFirstName" placeholder="Client First Name" value={formData.clientFirstName} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                  <input type="text" name="clientLastName" placeholder="Client Last Name" value={formData.clientLastName} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                  <input type="text" name="clientNationalId" placeholder="Client National ID" value={formData.clientNationalId} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                  <input type="tel" name="clientPhone" placeholder="Client Phone Number" value={formData.clientPhone} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl" />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-green-700">Location <span className="text-red-500">*</span></label>
                  <input type="text" name="clientLocation" value={formData.clientLocation} onChange={handleChange}
                    className="w-full px-5 py-4 border rounded-2xl" placeholder="Nairobi CBD, Industrial Area, etc." />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-green-700">County <span className="text-red-500">*</span></label>
                  <select name="clientCounty" value={formData.clientCounty} onChange={handleChange} className="w-full px-5 py-4 border rounded-2xl">
                    <option value="">Select County</option>
                    {counties.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center w-full gap-3 py-5 text-lg font-semibold text-white transition bg-green-700 hover:bg-green-800 rounded-2xl disabled:bg-gray-400"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Submitting Application...
                </>
              ) : (
                'Submit Registration'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;