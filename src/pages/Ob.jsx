// src/pages/Ob.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import imageCompression from 'browser-image-compression';

const Ob = () => {
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [isActive, setIsActive] = useState(false);
  const [location, setLocation] = useState({ lat: null, lng: null });

  // Site Selection States
  const [allSites, setAllSites] = useState([]);
  const [regions, setRegions] = useState([]);
  const [counties, setCounties] = useState([]);
  const [filteredSites, setFilteredSites] = useState([]);

  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedCounty, setSelectedCounty] = useState('');
  const [selectedSite, setSelectedSite] = useState(null);

  const [loadingSites, setLoadingSites] = useState(true);
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  // 1. Shift Timer Logic
  useEffect(() => {
    const checkShift = () => {
      const now = new Date();
      const hour = now.getHours();
      const isShiftTime = hour === 6 || hour === 18;

      setIsActive(isShiftTime);

      if (isShiftTime) {
        const secondsLeft = (30 - now.getMinutes()) * 60 - now.getSeconds();
        setTimeLeft(Math.max(0, secondsLeft));
      } else {
        setTimeLeft(30 * 60);
      }
    };

    checkShift();
    const interval = setInterval(checkShift, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (timeLeft > 0 && isActive) {
      const timer = setInterval(() => {
        setTimeLeft((t) => Math.max(0, t - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft, isActive]);

  // 2. Auto Get Location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        () => toast.warning("Location access denied. Geofencing may fail.")
      );
    }
  }, []);

  // 3. Fetch Sites - Final Improved Version
useEffect(() => {
  const fetchSites = async () => {
    try {
      console.log("Fetching sites from /api/ob/sites...");

      const res = await fetch('/api/ob/sites', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log("Response Status:", res.status);
      console.log("Content-Type:", res.headers.get('content-type'));

      // === IMPORTANT: Read the raw response as text first ===
      const responseText = await res.text();
      console.log("Raw Response (first 400 chars):");
      console.log(responseText.substring(0, 400));

      // Now try to parse only if it's actually JSON
      if (!res.ok) {
        throw new Error(`HTTP Error! Status: ${res.status}`);
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseErr) {
        console.error("Failed to parse JSON. Response was not valid JSON.");
        throw new Error("Server did not return valid JSON. Check if backend is running.");
      }

      console.log("Sites received successfully:", data);

      if (!Array.isArray(data) || data.length === 0) {
        toast.warning("No sites found in the database");
        setAllSites([]);
        return;
      }

      setAllSites(data);

      const uniqueRegions = [...new Set(data.map((s) => s.region).filter(Boolean))].sort();
      setRegions(uniqueRegions);

    } catch (err) {
      console.error("Error fetching sites:", err);
      toast.error("Failed to load sites. Please check console for details.");
    } finally {
      setLoadingSites(false);
    }
  };

  if (token) {
    fetchSites();
  } else {
    console.warn("No token found in localStorage");
    setLoadingSites(false);
  }
}, [token]);

  // 4. Filter Counties when Region changes
  useEffect(() => {
    if (!selectedRegion || allSites.length === 0) {
      setCounties([]);
      setFilteredSites([]);
      return;
    }

    const filteredCounties = [
      ...new Set(
        allSites
          .filter((site) => site.region === selectedRegion)
          .map((site) => site.county)
      ),
    ].sort();

    setCounties(filteredCounties);
    setSelectedCounty('');
  }, [selectedRegion, allSites]);

  // 5. Filter Sites when County changes
  useEffect(() => {
    if (!selectedCounty || !selectedRegion) {
      setFilteredSites([]);
      setSelectedSite(null);
      return;
    }

    const result = allSites.filter(
      (site) => site.region === selectedRegion && site.county === selectedCounty
    );

    setFilteredSites(result);
    if (result.length === 1) {
      setSelectedSite(result[0]);
    } else {
      setSelectedSite(null);
    }
  }, [selectedCounty, selectedRegion, allSites]);

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 1.2,
        maxWidthOrHeight: 1024,
      });
      setImage(compressed);
    } catch (err) {
      toast.error("Image compression failed");
    }
  };

  const handleSubmit = async () => {
    if (!selectedSite) return toast.error("Please select a site");
    if (description.length < 50 || description.length > 100) {
      return toast.error("Description must be between 50 and 100 characters");
    }
    if (!image) return toast.error("Please upload a photo");

    setLoading(true);

    const formData = new FormData();
    formData.append('staff_id', user.staff_id || user.id);
    formData.append('site_id', selectedSite.site_id);
    formData.append('shift_type', new Date().getHours() < 12 ? 'Day' : 'Night');
    formData.append('latitude', location.lat);
    formData.append('longitude', location.lng);
    formData.append('description', description);
    formData.append('image', image);

    try {
      const res = await fetch('/api/ob/submit', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await res.json();

      if (res.ok) {
        toast.success("✅ OB Submitted Successfully!");
        setDescription('');
        setImage(null);
        setSelectedRegion('');
        setSelectedCounty('');
        setSelectedSite(null);
      } else {
        toast.error(result.message || "Submission failed");
      }
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("Network error - Please check your connection");
    } finally {
      setLoading(false);
    }
  };

  // Loading Spinner Component
  const LoadingSpinner = () => (
    <div className="flex items-center justify-center w-full gap-3 p-4 border-2 border-green-300 rounded-xl bg-gray-50">
      <div className="w-5 h-5 border-4 border-green-600 rounded-full border-t-transparent animate-spin"></div>
      <span className="font-medium text-gray-600">Loading sites...</span>
    </div>
  );

  return (
    <div className="max-w-3xl p-6 mx-auto">
      {/* Timer */}
      <div className="p-6 mb-8 text-center text-white bg-green-600 rounded-2xl">
        <p className="text-lg font-medium">Time Remaining to Report</p>
        <p className="mt-2 font-mono text-5xl font-bold">
          {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </p>
      </div>

      <div className="space-y-6 Color  bg-[#f6f8f7]  p-8 rounded-2xl shadow">
        {/* Site Selection with Beautiful Loading Spinner */}
        <div className="space-y-4 text-green-500">
          <div>
            <label className="block mb-1 text-sm font-medium">Region</label>
            {loadingSites ? (
              <LoadingSpinner />
            ) : (
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full p-4 border-2 border-green-500 rounded-xl focus:border-green-500"
                disabled={loadingSites}
              >
                <option value="">Select Region</option>
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium">County</label>
            {loadingSites ? (
              <LoadingSpinner />
            ) : (
              <select
                value={selectedCounty}
                onChange={(e) => setSelectedCounty(e.target.value)}
                disabled={!selectedRegion || loadingSites}
                className="w-full p-4 border-2 border-green-500 rounded-xl focus:border-green-500 disabled:bg-gray-100"
              >
                <option value="">Select County</option>
                {counties.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium">Site</label>
            {loadingSites ? (
              <LoadingSpinner />
            ) : (
              <select
                value={selectedSite?.site_id || ''}
                onChange={(e) => {
                  const site = allSites.find((s) => s.site_id === e.target.value);
                  setSelectedSite(site);
                }}
                disabled={!selectedCounty}
                className="w-full p-4 border-2 border-green-300 rounded-xl focus:border-green-500 disabled:bg-gray-100"
              >
                <option value="">Select Site</option>
                {filteredSites.map((site) => (
                  <option key={site.site_id} value={site.site_id}>
                    {site.site_name} ({site.site_id})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Observation */}
        <div>
          <label className="block mb-1 text-sm font-medium text-green-500">
            Observation / Report <span className="text-red-500">*</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write your report here (50 - 100 characters)"
            rows={4}
            maxLength={100}
            className="w-full p-4 border-2 border-green-300 rounded-xl focus:border-green-500"
          />
          <p className="mt-1 text-sm text-right text-gray-500">
            {description.length} / 100
          </p>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block mb-1 text-sm font-medium text-green-500">
            Upload Photo <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full p-4 border-2 border-green-300 rounded-xl"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || !selectedSite || description.length < 50 || !image || loadingSites}
          className="w-full py-4 text-lg font-bold text-white transition bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 rounded-xl"
        >
          {loading ? "Submitting..." : "Submit Occurrence Book"}
        </button>
      </div>
    </div>
  );
};

export default Ob;