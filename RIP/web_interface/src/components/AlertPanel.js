import React from 'react';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

const AlertPanel = ({ alerts }) => {
  const getAlertIcon = (type) => {
    switch (type) {
      case 'critical':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getAlertStyle = (type) => {
    switch (type) {
      case 'critical':
        return 'border-red-200 bg-red-50';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50';
      default:
        return 'border-blue-200 bg-blue-50';
    }
  };

  const getAlertTextColor = (type) => {
    switch (type) {
      case 'critical':
        return 'text-red-800';
      case 'warning':
        return 'text-yellow-800';
      default:
        return 'text-blue-800';
    }
  };

  if (!alerts || alerts.length === 0) {
    return (
      <div className="text-center py-8">
        <Info className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No alerts at this time</p>
        <p className="text-sm text-gray-400">All health parameters are within normal range</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-64 overflow-y-auto">
      {alerts.map((alert, index) => (
        <div
          key={index}
          className={`flex items-start p-3 rounded-lg border ${getAlertStyle(alert.type)}`}
        >
          <div className="flex-shrink-0 mt-0.5">
            {getAlertIcon(alert.type)}
          </div>
          <div className="ml-3 flex-1">
            <p className={`text-sm font-medium ${getAlertTextColor(alert.type)}`}>
              {alert.message}
            </p>
            {alert.condition && (
              <p className="text-xs text-gray-600 mt-1">
                Condition: {alert.condition}
              </p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              {new Date(alert.timestamp).toLocaleTimeString()}
            </p>
          </div>
          <div className="ml-2">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              alert.type === 'critical'
                ? 'bg-red-100 text-red-800'
                : alert.type === 'warning'
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-blue-100 text-blue-800'
            }`}>
              {alert.type}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertPanel;
