import React, { useState, useEffect } from 'react';
import { 
  FaHeartbeat, 
  FaThermometerHalf, 
  FaTint, 
  FaChartLine,
  FaWifi,
  FaFire,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
  FaUserMd
} from 'react-icons/fa';

const HealthDashboard = () => {
  const [healthData, setHealthData] = useState({
    temperature: 36.8,
    humidity: 45.2,
    heartRate: 72,
    spo2: 98,
    ecgValue: 512,
    timestamp: new Date().toLocaleString(),
    deviceStatus: 'online',
    wifiStrength: 'excellent'
  });

  const [alerts] = useState([
    { id: 1, type: 'info', message: 'System monitoring active', time: '2 min ago' },
    { id: 2, type: 'success', message: 'All sensors operational', time: '5 min ago' }
  ]);

  const [mlAnalysis] = useState({
    anomalyDetected: false,
    healthScore: 95,
    riskLevel: 'low',
    recommendations: [
      'Continue monitoring',
      'Maintain current lifestyle',
      'Next check in 24 hours'
    ]
  });

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setHealthData(prev => ({
        ...prev,
        temperature: prev.temperature + (Math.random() - 0.5) * 0.2,
        humidity: prev.humidity + (Math.random() - 0.5) * 2,
        heartRate: Math.max(60, Math.min(100, prev.heartRate + (Math.random() - 0.5) * 4)),
        spo2: Math.max(95, Math.min(100, prev.spo2 + (Math.random() - 0.5) * 2)),
        timestamp: new Date().toLocaleString()
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'error': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getWifiIcon = (strength) => {
    switch (strength) {
      case 'excellent': return '📶';
      case 'good': return '📶';
      case 'fair': return '📶';
      case 'poor': return '📶';
      default: return '📶';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          🏥 AI Health Monitoring Dashboard
        </h1>
        <p className="text-gray-600 text-lg">
          Real-time health monitoring with AI-powered analysis
        </p>
      </div>

      {/* Status Bar */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${getStatusColor(healthData.deviceStatus)}`}>
              <FaCheckCircle className="text-xl" />
              <span className="font-semibold">Device Status: {healthData.deviceStatus}</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-600">
              <FaWifi className="text-xl" />
              <span className="font-semibold">WiFi: {getWifiIcon(healthData.wifiStrength)} {healthData.wifiStrength}</span>
            </div>
            <div className="flex items-center space-x-2 text-purple-600">
              <FaFire className="text-xl" />
              <span className="font-semibold">Firebase: Connected</span>
            </div>
          </div>
          <div className="text-gray-500">
            <FaClock className="inline mr-2" />
            Last Update: {healthData.timestamp}
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Vital Signs */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <FaHeartbeat className="text-red-500 mr-3" />
            Vital Signs
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <FaHeartbeat className="text-red-500 text-xl" />
                <span className="font-semibold text-gray-700">Heart Rate</span>
              </div>
              <span className="text-2xl font-bold text-red-600">{Math.round(healthData.heartRate)} BPM</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <FaThermometerHalf className="text-blue-500 text-xl" />
                <span className="font-semibold text-gray-700">Temperature</span>
              </div>
              <span className="text-2xl font-bold text-blue-600">{healthData.temperature.toFixed(1)}°C</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <FaTint className="text-green-500 text-xl" />
                <span className="font-semibold text-gray-700">SpO2</span>
              </div>
              <span className="text-2xl font-bold text-green-600">{healthData.spo2}%</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <FaTint className="text-purple-500 text-xl" />
                <span className="font-semibold text-gray-700">Humidity</span>
              </div>
              <span className="text-2xl font-bold text-purple-600">{healthData.humidity.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* AI Analysis */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <FaUserMd className="text-indigo-500 mr-3" />
            AI Analysis
          </h2>
          <div className="space-y-4">
            <div className="text-center p-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg text-white">
              <div className="text-4xl font-bold mb-2">{mlAnalysis.healthScore}</div>
              <div className="text-lg">Health Score</div>
            </div>
            <div className={`p-3 rounded-lg ${mlAnalysis.anomalyDetected ? 'bg-red-50' : 'bg-green-50'}`}>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700">Anomaly Detection</span>
                {mlAnalysis.anomalyDetected ? (
                  <FaExclamationTriangle className="text-red-500" />
                ) : (
                  <FaCheckCircle className="text-green-500" />
                )}
              </div>
              <div className={`text-sm font-medium ${mlAnalysis.anomalyDetected ? 'text-red-600' : 'text-green-600'}`}>
                {mlAnalysis.anomalyDetected ? 'Anomaly Detected' : 'Normal'}
              </div>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <div className="font-semibold text-gray-700 mb-2">Risk Level</div>
              <div className="text-yellow-600 font-medium capitalize">{mlAnalysis.riskLevel}</div>
            </div>
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <FaChartLine className="text-green-500 mr-3" />
            System Status
          </h2>
          <div className="space-y-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700">ESP32 Firmware</span>
                <FaCheckCircle className="text-green-500" />
              </div>
              <div className="text-sm text-green-600">Running</div>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700">ML Module</span>
                <FaCheckCircle className="text-green-500" />
              </div>
              <div className="text-sm text-green-600">Active</div>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700">Firebase</span>
                <FaCheckCircle className="text-green-500" />
              </div>
              <div className="text-sm text-green-600">Connected</div>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700">ECG Buffer</span>
                <span className="text-blue-600">512 samples</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts and Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">🚨 System Alerts</h2>
          <div className="space-y-3">
            {alerts.map(alert => (
              <div key={alert.id} className={`p-3 rounded-lg ${
                alert.type === 'error' ? 'bg-red-50 border-l-4 border-red-500' :
                alert.type === 'warning' ? 'bg-yellow-50 border-l-4 border-yellow-500' :
                alert.type === 'success' ? 'bg-green-50 border-l-4 border-green-500' :
                'bg-blue-50 border-l-4 border-blue-500'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-700">{alert.message}</span>
                  <span className="text-sm text-gray-500">{alert.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">💡 AI Recommendations</h2>
          <div className="space-y-3">
            {mlAnalysis.recommendations.map((rec, index) => (
              <div key={index} className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-l-4 border-blue-500">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-gray-700">{rec}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-gray-500">
        <p>AI Health Monitoring System v1.0 | Real-time monitoring and analysis</p>
      </div>
    </div>
  );
};

export default HealthDashboard;
