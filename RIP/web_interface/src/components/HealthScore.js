import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const HealthScore = ({ score, status }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent':
        return 'bg-green-100 text-green-800';
      case 'good':
        return 'bg-blue-100 text-blue-800';
      case 'fair':
        return 'bg-yellow-100 text-yellow-800';
      case 'poor':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'excellent':
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'good':
        return <TrendingUp className="h-5 w-5 text-blue-600" />;
      case 'fair':
        return <Minus className="h-5 w-5 text-yellow-600" />;
      case 'poor':
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      default:
        return <Minus className="h-5 w-5 text-gray-600" />;
    }
  };

  const getScoreMessage = (score) => {
    if (score >= 80) return 'Excellent health status';
    if (score >= 60) return 'Good health status';
    if (score >= 40) return 'Fair health status';
    return 'Poor health status - medical attention recommended';
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {getStatusIcon(status)}
            <h3 className="text-lg font-semibold text-gray-900">Health Score</h3>
          </div>
        </div>
        <div className="text-right">
          <span className={`text-3xl font-bold ${getScoreColor(score)}`}>
            {score}
          </span>
          <span className="text-lg text-gray-500 ml-1">/100</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Health Level</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              score >= 80 ? 'bg-green-500' :
              score >= 60 ? 'bg-blue-500' :
              score >= 40 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${score}%` }}
          ></div>
        </div>
      </div>

      {/* Status Message */}
      <div className="mt-4">
        <p className="text-sm text-gray-600">{getScoreMessage(score)}</p>
      </div>

      {/* Health Indicators */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">
            {score >= 80 ? '🟢' : score >= 60 ? '🔵' : score >= 40 ? '🟡' : '🔴'}
          </div>
          <p className="text-xs text-gray-500 mt-1">Overall</p>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">
            {status === 'excellent' ? '🟢' : status === 'good' ? '🔵' : status === 'fair' ? '🟡' : '🔴'}
          </div>
          <p className="text-xs text-gray-500 mt-1">Status</p>
        </div>
      </div>
    </div>
  );
};

export default HealthScore;
