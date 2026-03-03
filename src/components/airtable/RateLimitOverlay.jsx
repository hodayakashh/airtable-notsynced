import React from 'react';

export default function RateLimitOverlay({ countdown }) {
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (countdown / 30) * circumference;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 text-center max-w-sm">
        <div className="relative w-40 h-40 mx-auto mb-6">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="45"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="3"
            />
            <circle
              cx="80"
              cy="80"
              r="45"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-4xl font-bold text-gray-900">{countdown}</div>
          </div>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Cooling Down
        </h2>
        <p className="text-gray-600">
          Airtable is rate limiting us. Please wait {countdown} seconds...
        </p>
      </div>
    </div>
  );
}