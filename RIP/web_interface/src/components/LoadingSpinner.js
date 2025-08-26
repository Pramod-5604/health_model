import React from 'react';
import { Activity } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Activity className="h-6 w-6 text-blue-600 animate-pulse" />
          <h2 className="text-xl font-semibold text-gray-900">AI Health Monitor</h2>
        </div>
        <p className="text-gray-600">Loading your health dashboard...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
