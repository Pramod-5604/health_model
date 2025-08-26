import React, { useState, useEffect } from 'react';
import { 
  FaPowerOff, 
  FaWifi, 
  FaThermometerHalf, 
  FaHeartbeat,
  FaMicrochip,
  FaCog,
  FaPlay,
  FaStop,
  FaSync,
  FaExclamationTriangle,
  FaCheckCircle
} from 'react-icons/fa';

const SensorControl = () => {
  const [sensors, setSensors] = useState({
    dht11: { status: 'active', temperature: 36.8, humidity: 45.2, lastUpdate: '2s ago' },
    ds18b20: { status: 'active', temperature: 36.9, lastUpdate: '2s ago' },
    max30102: { status: 'active', heartRate: 72, spo2: 98, lastUpdate: '2s ago' },
    ad8232: { status: 'active', ecgValue: 512, lastUpdate: '2s ago' }
  });

  const [systemStatus, setSystemStatus] = useState({
    wifi: 'connected',
    firebase: 'connected',
    recording: false,
    autoMode: true
  });

  const [logs, setLogs] = useState([
    { id: 1, type: 'info', message: 'System initialized successfully', timestamp: '10:30:15' },
    { id: 2, type: 'success', message: 'All sensors connected', timestamp: '10:30:16' },
    { id: 3, type: 'info', message: 'WiFi connection established', timestamp: '10:30:17' },
    { id: 4, type: 'success', message: 'Firebase connection ready', timestamp: '10:30:18' }
  ]);

  // Simulate sensor data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSensors(prev => ({
        dht11: {
          ...prev.dht11,
          temperature: prev.dht11.temperature + (Math.random() - 0.5) * 0.2,
          humidity: prev.dht11.humidity + (Math.random() - 0.5) * 2,
          lastUpdate: 'now'
        },
        ds18b20: {
          ...prev.ds18b20,
          temperature: prev.ds18b20.temperature + (Math.random() - 0.5) * 0.1,
          lastUpdate: 'now'
        },
        max30102: {
          ...prev.max30102,
          heartRate: Math.max(60, Math.min(100, prev.max30102.heartRate + (Math.random() - 0.5) * 4)),
          spo2: Math.max(95, Math.min(100, prev.max30102.spo2 + (Math.random() - 0.5) * 2)),
          lastUpdate: 'now'
        },
        ad8232: {
          ...prev.ad8232,
          ecgValue: prev.ad8232.ecgValue + (Math.random() - 0.5) * 20,
          lastUpdate: 'now'
        }
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const toggleSensor = (sensorName) => {
    setSensors(prev => ({
      ...prev,
      [sensorName]: {
        ...prev[sensorName],
        status: prev[sensorName].status === 'active' ? 'inactive' : 'active'
      }
    }));

    addLog('info', `${sensorName.toUpperCase()} sensor ${sensors[sensorName].status === 'active' ? 'deactivated' : 'activated'}`);
  };

  const toggleRecording = () => {
    setSystemStatus(prev => ({
      ...prev,
      recording: !prev.recording
    }));

    addLog(systemStatus.recording ? 'info' : 'success', 
           systemStatus.recording ? 'Recording stopped' : 'Recording started');
  };



  const calibrateSensors = () => {
    addLog('info', 'Calibrating all sensors...');
    
    // Simulate calibration process
    setTimeout(() => {
      addLog('success', 'Sensor calibration completed successfully');
    }, 2000);
  };

  const addLog = (type, message) => {
    const newLog = {
      id: Date.now(),
      type,
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setLogs(prev => [newLog, ...prev.slice(0, 9)]); // Keep last 10 logs
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600';
      case 'inactive': return 'text-red-600';
      case 'connected': return 'text-green-600';
      case 'disconnected': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };



  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">🎛️ Sensor Control Panel</h2>
        <div className="flex space-x-3">
          <button
            onClick={toggleRecording}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              systemStatus.recording
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {systemStatus.recording ? <FaStop className="inline mr-2" /> : <FaPlay className="inline mr-2" />}
            {systemStatus.recording ? 'Stop' : 'Start'} Recording
          </button>
          <button
            onClick={calibrateSensors}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
          >
            <FaSync className="inline mr-2" />
            Calibrate
          </button>
        </div>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className={`p-3 rounded-lg border-l-4 ${
          systemStatus.wifi === 'connected' ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
        }`}>
          <div className="flex items-center space-x-2">
            <FaWifi className={getStatusColor(systemStatus.wifi)} />
            <span className="font-semibold text-gray-700">WiFi</span>
          </div>
          <div className={`text-sm font-medium ${getStatusColor(systemStatus.wifi)}`}>
            {systemStatus.wifi}
          </div>
        </div>
        <div className={`p-3 rounded-lg border-l-4 ${
          systemStatus.firebase === 'connected' ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
        }`}>
          <div className="flex items-center space-x-2">
            <FaMicrochip className={getStatusColor(systemStatus.firebase)} />
            <span className="font-semibold text-gray-700">Firebase</span>
          </div>
          <div className={`text-sm font-medium ${getStatusColor(systemStatus.firebase)}`}>
            {systemStatus.firebase}
          </div>
        </div>
        <div className={`p-3 rounded-lg border-l-4 ${
          systemStatus.recording ? 'border-green-500 bg-green-50' : 'border-gray-500 bg-gray-50'
        }`}>
          <div className="flex items-center space-x-2">
            <FaPlay className={systemStatus.recording ? 'text-green-500' : 'text-gray-500'} />
            <span className="font-semibold text-gray-700">Recording</span>
          </div>
          <div className={`text-sm font-medium ${systemStatus.recording ? 'text-green-600' : 'text-gray-600'}`}>
            {systemStatus.recording ? 'Active' : 'Inactive'}
          </div>
        </div>
        <div className={`p-3 rounded-lg border-l-4 ${
          systemStatus.autoMode ? 'border-blue-500 bg-blue-50' : 'border-gray-500 bg-gray-50'
        }`}>
          <div className="flex items-center space-x-2">
            <FaCog className={systemStatus.autoMode ? 'text-blue-500' : 'text-gray-500'} />
            <span className="font-semibold text-gray-700">Auto Mode</span>
          </div>
          <div className={`text-sm font-medium ${systemStatus.autoMode ? 'text-blue-600' : 'text-gray-600'}`}>
            {systemStatus.autoMode ? 'Enabled' : 'Disabled'}
          </div>
        </div>
      </div>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* DHT11 Sensor */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaThermometerHalf className="text-blue-500 mr-2" />
              DHT11 (Temperature & Humidity)
            </h3>
            <button
              onClick={() => toggleSensor('dht11')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                sensors.dht11.status === 'active'
                  ? 'bg-red-100 text-red-700 hover:bg-red-200'
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
              }`}
            >
              {sensors.dht11.status === 'active' ? 'Disable' : 'Enable'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-2 bg-blue-50 rounded">
              <div className="text-xl font-bold text-blue-600">{sensors.dht11.temperature.toFixed(1)}°C</div>
              <div className="text-sm text-blue-600">Temperature</div>
            </div>
            <div className="text-center p-2 bg-green-50 rounded">
              <div className="text-xl font-bold text-green-600">{sensors.dht11.humidity.toFixed(1)}%</div>
              <div className="text-sm text-green-600">Humidity</div>
            </div>
          </div>
          <div className="mt-2 text-xs text-gray-500">Last update: {sensors.dht11.lastUpdate}</div>
        </div>

        {/* DS18B20 Sensor */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaThermometerHalf className="text-purple-500 mr-2" />
              DS18B20 (Precision Temp)
            </h3>
            <button
              onClick={() => toggleSensor('ds18b20')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                sensors.ds18b20.status === 'active'
                  ? 'bg-red-100 text-red-700 hover:bg-red-200'
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
              }`}
            >
              {sensors.ds18b20.status === 'active' ? 'Disable' : 'Enable'}
            </button>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded">
            <div className="text-2xl font-bold text-purple-600">{sensors.ds18b20.temperature.toFixed(2)}°C</div>
            <div className="text-sm text-purple-600">High Precision Temperature</div>
          </div>
          <div className="mt-2 text-xs text-gray-500">Last update: {sensors.ds18b20.lastUpdate}</div>
        </div>

        {/* MAX30102 Sensor */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaHeartbeat className="text-red-500 mr-2" />
              MAX30102 (Heart Rate & SpO2)
            </h3>
            <button
              onClick={() => toggleSensor('max30102')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                sensors.max30102.status === 'active'
                  ? 'bg-red-100 text-red-700 hover:bg-red-200'
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
              }`}
            >
              {sensors.max30102.status === 'active' ? 'Disable' : 'Enable'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-2 bg-red-50 rounded">
              <div className="text-xl font-bold text-red-600">{sensors.max30102.heartRate} BPM</div>
              <div className="text-sm text-red-600">Heart Rate</div>
            </div>
            <div className="text-center p-2 bg-green-50 rounded">
              <div className="text-xl font-bold text-green-600">{sensors.max30102.spo2}%</div>
              <div className="text-sm text-green-600">SpO2</div>
            </div>
          </div>
          <div className="mt-2 text-xs text-gray-500">Last update: {sensors.max30102.lastUpdate}</div>
        </div>

        {/* AD8232 Sensor */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaMicrochip className="text-indigo-500 mr-2" />
              AD8232 (ECG Monitor)
            </h3>
            <button
              onClick={() => toggleSensor('ad8232')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                sensors.ad8232.status === 'active'
                  ? 'bg-red-100 text-red-700 hover:bg-red-200'
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
              }`}
            >
              {sensors.ad8232.status === 'active' ? 'Disable' : 'Enable'}
            </button>
          </div>
          <div className="text-center p-3 bg-indigo-50 rounded">
            <div className="text-2xl font-bold text-indigo-600">{Math.round(sensors.ad8232.ecgValue)}</div>
            <div className="text-sm text-indigo-600">ECG Value</div>
          </div>
          <div className="mt-2 text-xs text-gray-500">Last update: {sensors.ad8232.lastUpdate}</div>
        </div>
      </div>

      {/* System Logs */}
      <div className="border rounded-lg p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">📋 System Logs</h3>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {logs.map(log => (
            <div key={log.id} className={`flex items-center justify-between p-2 rounded text-sm ${
              log.type === 'error' ? 'bg-red-50 text-red-700' :
              log.type === 'warning' ? 'bg-yellow-50 text-yellow-700' :
              log.type === 'success' ? 'bg-green-50 text-green-700' :
              'bg-blue-50 text-blue-700'
            }`}>
              <span>{log.message}</span>
              <span className="text-xs opacity-75">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SensorControl;
