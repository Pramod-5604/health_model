import React from 'react';

const SensorCard = ({ title, value, unit, icon: Icon, color, status }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'warning':
        return 'border-yellow-400 bg-yellow-50';
      case 'critical':
        return 'border-red-400 bg-red-50';
      default:
        return 'border-gray-200 bg-white';
    }
  };

  const getIconColor = () => {
    switch (color) {
      case 'red':
        return 'text-red-500';
      case 'pink':
        return 'text-pink-500';
      case 'green':
        return 'text-green-500';
      case 'blue':
        return 'text-blue-500';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusIndicator = () => {
    switch (status) {
      case 'warning':
        return 'bg-yellow-400';
      case 'critical':
        return 'bg-red-400';
      default:
        return 'bg-green-400';
    }
  };

  return (
    <div className={`relative p-6 rounded-lg border-2 ${getStatusColor()} transition-all duration-200 hover:shadow-lg`}>
      {/* Status indicator */}
      <div className={`absolute top-4 right-4 w-3 h-3 rounded-full ${getStatusIndicator()}`}></div>
      
      {/* Icon */}
      <div className="flex items-center justify-between mb-4">
        <div className={`p-2 rounded-lg bg-gray-100 ${getIconColor()}`}>
          <Icon size={24} />
        </div>
      </div>
      
      {/* Title */}
      <h3 className="text-sm font-medium text-gray-600 mb-2">{title}</h3>
      
      {/* Value */}
      <div className="flex items-baseline">
        <span className="text-3xl font-bold text-gray-900">
          {typeof value === 'number' ? value.toFixed(1) : value}
        </span>
        <span className="ml-1 text-lg text-gray-500">{unit}</span>
      </div>
      
      {/* Status text */}
      <div className="mt-2">
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
          status === 'warning' 
            ? 'bg-yellow-100 text-yellow-800' 
            : status === 'critical'
            ? 'bg-red-100 text-red-800'
            : 'bg-green-100 text-green-800'
        }`}>
          {status === 'warning' ? 'Warning' : status === 'critical' ? 'Critical' : 'Normal'}
        </span>
      </div>
    </div>
  );
};

export default SensorCard;
