// src/components/Dashboard/widgets/KpiCard.jsx
import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const KpiCard = ({ 
  title, 
  value, 
  trend,           // e.g. +12 or -5
  icon: Icon,      // Now accepts Lucide icon component
  color = "emerald" 
}) => {
  
  const colorMap = {
    emerald: "text-emerald-400",
    blue: "text-blue-400",
    purple: "text-purple-400",
    amber: "text-amber-400",
    red: "text-red-400",
    white: "text-white"
  };

  const bgMap = {
    emerald: "bg-emerald-500/10",
    blue: "bg-blue-500/10",
    purple: "bg-purple-500/10",
    amber: "bg-amber-500/10",
    red: "bg-red-500/10"
  };

  const isPositive = trend && trend > 0;
  const isNegative = trend && trend < 0;

  return (
    <div className="p-6 transition-all bg-gray-900 border border-gray-800 group rounded-3xl hover:border-emerald-600 hover:shadow-xl hover:shadow-emerald-900/20">
      
      <div className="flex items-start justify-between">
        {/* Icon */}
        <div className={`p-4 rounded-2xl ${bgMap[color] || bgMap.emerald}`}>
          {Icon && <Icon size={28} className={colorMap[color] || colorMap.emerald} />}
        </div>

        {/* Trend Indicator */}
        {trend !== undefined && (
          <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all
            ${isPositive 
              ? 'bg-emerald-500/10 text-emerald-400' 
              : isNegative 
                ? 'bg-red-500/10 text-red-400' 
                : 'bg-gray-700 text-gray-400'
            }`}>
            {isPositive ? <TrendingUp size={16} /> : isNegative ? <TrendingDown size={16} /> : null}
            <span>{isPositive ? '+' : ''}{trend}%</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="mt-8">
        <p className="text-sm font-medium tracking-wide text-gray-400">{title}</p>
        <p className="mt-2 text-4xl font-bold tracking-tight text-white">
          {value}
        </p>
      </div>

      {/* Optional subtle bottom accent */}
      <div className="w-12 h-1 mt-6 transition-all rounded-full bg-gradient-to-r from-emerald-500 to-transparent opacity-60 group-hover:opacity-100" />
    </div>
  );
};

export default KpiCard;