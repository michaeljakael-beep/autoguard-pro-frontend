// src/components/Dashboard/ClientDashboard.jsx
import React from 'react';
import KpiCard from './widgets/KpiCard';

const ClientDashboard = ({ user }) => {
  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <h1 className="mb-2 text-3xl font-bold">Client Portal</h1>
      <p className="mb-8 text-gray-600">Service Overview • Reports • Support</p>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <KpiCard title="Active Contract" value="Westgate Mall" icon="📍" />
        <KpiCard title="Guards Deployed" value="28" icon="🛡️" color="blue" />
        <KpiCard title="Service Score" value="94%" icon="⭐" color="green" />
      </div>

      <div className="p-6 mt-8 bg-white shadow-sm rounded-2xl">
        <h3 className="mb-4 font-semibold">Recent Incidents</h3>
        <p className="text-gray-500">No major incidents reported this month</p>
      </div>

      <button className="px-8 py-4 mt-8 text-white bg-blue-600 rounded-xl hover:bg-blue-700">
        Submit Support Ticket
      </button>
    </div>
  );
};

export default ClientDashboard;