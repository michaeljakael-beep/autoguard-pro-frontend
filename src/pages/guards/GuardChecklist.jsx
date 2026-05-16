// GuardChecklist.jsx
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = 'http://localhost:5001/api/patrol';

const GuardChecklist = () => {
  const { patrolId } = useParams();
  const navigate = useNavigate();

  const [checklist, setChecklist] = useState({
    uniform: false,
    id_card: false,
    torch: false,
    radio: false,
    gate_locked: false,
    visitors_log: false,
    incident_report: '',
    remarks: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setChecklist(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/patrols/${patrolId}/checklist`, checklist);
      setSubmitted(true);
      setTimeout(() => navigate('/supervisor-patrol'), 1800);
    } catch (err) {
      console.error(err);
      alert('Failed to submit checklist');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-green-800 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="p-8 bg-white border border-green-100 shadow-lg rounded-3xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-green-800">Guard Daily Checklist</h1>
            <p className="mt-2 text-green-700">
              Patrol ID: <span className="font-semibold">{patrolId}</span>
            </p>
          </div>

          {submitted ? (
            <div className="py-20 text-center">
              <div className="mb-6 text-7xl">✅</div>
              <h2 className="text-2xl font-semibold text-green-700">Checklist Submitted Successfully!</h2>
            </div>
          ) : (
            <>
              <div className="mb-10 space-y-4">
                {[
                  { name: 'uniform', label: 'Proper Uniform Worn' },
                  { name: 'id_card', label: 'ID Card Visible' },
                  { name: 'torch', label: 'Torch / Flashlight Available' },
                  { name: 'radio', label: 'Radio / Communication Device' },
                  { name: 'gate_locked', label: 'All Gates Secured' },
                  { name: 'visitors_log', label: 'Visitors Log Updated' },
                ].map(item => (
                  <label key={item.name} className="flex items-center gap-4 p-5 border border-green-100 cursor-pointer rounded-2xl hover:bg-green-50">
                    <input
                      type="checkbox"
                      name={item.name}
                      checked={checklist[item.name]}
                      onChange={handleChange}
                      className="w-6 h-6 accent-green-700"
                    />
                    <span className="text-lg">{item.label}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block mb-2 text-sm font-medium text-green-700">Incident Report</label>
                  <textarea
                    name="incident_report"
                    value={checklist.incident_report}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-3 border border-green-200 rounded-2xl focus:ring-green-600"
                    placeholder="No incidents reported..."
                  />
                </div>

                <div>
                  <label className="block mb-2 text-sm font-medium text-green-700">General Remarks</label>
                  <textarea
                    name="remarks"
                    value={checklist.remarks}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-4 py-3 border border-green-200 rounded-2xl focus:ring-green-600"
                    placeholder="Everything was in order..."
                  />
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full py-5 mt-10 text-xl font-bold text-white transition bg-green-700 hover:bg-green-800 rounded-2xl disabled:opacity-70"
              >
                {loading ? 'Submitting...' : 'Submit Guard Checklist'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuardChecklist;