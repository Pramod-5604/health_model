import React, { useState, useEffect } from 'react';
import { ref, onValue, off } from 'firebase/database';
import { realtimeDb } from '../firebase/config';
import { toast } from 'react-hot-toast';
import { 
  Activity, 
  Thermometer, 
  Droplets, 
  Heart, 
  AlertTriangle,
  TrendingUp,
  Clock,
  User
} from 'lucide-react';

// Components
import SensorCard from './SensorCard';
import HealthChart from './HealthChart';
import AlertPanel from './AlertPanel';
import PrescriptionCard from './PrescriptionCard';
import HealthScore from './HealthScore';

const Dashboard = () => {
  const [healthData, setHealthData] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    // Listen to real-time health data
    const healthDataRef = ref(realtimeDb, 'health_data');
    
    onValue(healthDataRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Get the latest data
        const latestKey = Object.keys(data).pop();
        const latestData = data[latestKey];
        
        setHealthData(latestData);
        
        // Simulate AI analysis (in real implementation, this would come from ML module)
        const analysis = simulateAIAnalysis(latestData);
        setAnalysisResult(analysis);
        
        // Update chart data
        updateChartData(data);
        
        setLoading(false);
        
        // Show alerts if any
        if (analysis.alerts && analysis.alerts.length > 0) {
          analysis.alerts.forEach(alert => {
            if (alert.type === 'critical') {
              toast.error(alert.message, { duration: 5000 });
            } else {
              toast.warning(alert.message, { duration: 3000 });
            }
          });
        }
      }
    });

    return () => {
      off(healthDataRef);
    };
  }, []);

  const simulateAIAnalysis = (data) => {
    // Simulate AI analysis results
    const conditions = [];
    const alerts = [];
    
    // Check for fever
    if (data.dht_temperature > 38) {
      conditions.push({
        condition: 'fever',
        severity: data.dht_temperature > 40 ? 'high' : 'moderate',
        value: data.dht_temperature
      });
      
      alerts.push({
        type: data.dht_temperature > 40 ? 'critical' : 'warning',
        message: `Temperature alert: ${data.dht_temperature}°C`,
        condition: 'fever'
      });
    }
    
    // Check for abnormal heart rate
    if (data.heart_rate > 100 || data.heart_rate < 60) {
      conditions.push({
        condition: data.heart_rate > 100 ? 'tachycardia' : 'bradycardia',
        severity: 'moderate',
        value: data.heart_rate
      });
      
      alerts.push({
        type: 'warning',
        message: `Heart rate alert: ${data.heart_rate} BPM`,
        condition: 'heart_rate'
      });
    }
    
    // Check for low SpO2
    if (data.spo2 < 95) {
      conditions.push({
        condition: 'hypoxemia',
        severity: data.spo2 < 90 ? 'high' : 'moderate',
        value: data.spo2
      });
      
      alerts.push({
        type: data.spo2 < 90 ? 'critical' : 'warning',
        message: `SpO2 alert: ${data.spo2}%`,
        condition: 'spo2'
      });
    }
    
    // Generate prescriptions
    const prescriptions = conditions.map(condition => ({
      drug_name: getPrescriptionForCondition(condition.condition),
      condition: condition.condition,
      dosage: getDosageForCondition(condition.condition),
      severity: condition.severity,
      prescribed_at: new Date().toISOString()
    }));
    
    // Calculate health score
    const healthScore = calculateHealthScore(data, conditions);
    
    return {
      health_score: healthScore,
      conditions: conditions,
      prescriptions: prescriptions,
      alerts: alerts,
      overall_status: getOverallStatus(healthScore, alerts)
    };
  };

  const getPrescriptionForCondition = (condition) => {
    const prescriptions = {
      'fever': 'Paracetamol',
      'tachycardia': 'Amlodipine',
      'bradycardia': 'Atropine',
      'hypoxemia': 'Albuterol'
    };
    return prescriptions[condition] || 'Consult doctor';
  };

  const getDosageForCondition = (condition) => {
    const dosages = {
      'fever': '500-1000mg every 4-6 hours',
      'tachycardia': '5-10mg once daily',
      'bradycardia': '0.5-1mg as needed',
      'hypoxemia': '2 puffs every 4-6 hours'
    };
    return dosages[condition] || 'As prescribed';
  };

  const calculateHealthScore = (data, conditions) => {
    let score = 100;
    
    // Deduct points for conditions
    conditions.forEach(condition => {
      if (condition.severity === 'high') score -= 20;
      else if (condition.severity === 'moderate') score -= 10;
    });
    
    // Bonus points for good readings
    if (data.spo2 >= 98) score += 5;
    if (data.heart_rate >= 60 && data.heart_rate <= 100) score += 5;
    if (data.dht_temperature >= 36 && data.dht_temperature <= 37.5) score += 5;
    
    return Math.max(0, Math.min(100, score));
  };

  const getOverallStatus = (score, alerts) => {
    if (score >= 80 && !alerts.some(a => a.type === 'critical')) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'fair';
    return 'poor';
  };

  const updateChartData = (data) => {
    const chartDataArray = Object.entries(data).map(([key, value]) => ({
      timestamp: new Date(value.timestamp).toLocaleTimeString(),
      temperature: value.dht_temperature,
      heartRate: value.heart_rate,
      spo2: value.spo2,
      humidity: value.dht_humidity
    }));
    
    setChartData(chartDataArray.slice(-20)); // Last 20 readings
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Health Dashboard</h1>
          <p className="text-gray-600">Real-time health monitoring and AI analysis</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Clock size={16} />
            <span>Last updated: {healthData ? new Date(healthData.timestamp).toLocaleTimeString() : 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* Health Score */}
      {analysisResult && (
        <HealthScore 
          score={analysisResult.health_score} 
          status={analysisResult.overall_status} 
        />
      )}

      {/* Sensor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SensorCard
          title="Temperature"
          value={healthData?.dht_temperature || 0}
          unit="°C"
          icon={Thermometer}
          color="red"
          status={healthData?.dht_temperature > 38 ? 'warning' : 'normal'}
        />
        <SensorCard
          title="Heart Rate"
          value={healthData?.heart_rate || 0}
          unit="BPM"
          icon={Heart}
          color="pink"
          status={
            healthData?.heart_rate > 100 || healthData?.heart_rate < 60 
              ? 'warning' 
              : 'normal'
          }
        />
        <SensorCard
          title="SpO2"
          value={healthData?.spo2 || 0}
          unit="%"
          icon={Activity}
          color="green"
          status={healthData?.spo2 < 95 ? 'warning' : 'normal'}
        />
        <SensorCard
          title="Humidity"
          value={healthData?.dht_humidity || 0}
          unit="%"
          icon={Droplets}
          color="blue"
          status={healthData?.dht_humidity > 80 ? 'warning' : 'normal'}
        />
      </div>

      {/* Charts and Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Health Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Trends</h3>
          <HealthChart data={chartData} />
        </div>

        {/* Alerts Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alerts & Notifications</h3>
          <AlertPanel alerts={analysisResult?.alerts || []} />
        </div>
      </div>

      {/* Prescriptions */}
      {analysisResult?.prescriptions && analysisResult.prescriptions.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Prescriptions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analysisResult.prescriptions.map((prescription, index) => (
              <PrescriptionCard key={index} prescription={prescription} />
            ))}
          </div>
        </div>
      )}

      {/* Health Conditions */}
      {analysisResult?.conditions && analysisResult.conditions.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Detected Conditions</h3>
          <div className="space-y-3">
            {analysisResult.conditions.map((condition, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <AlertTriangle 
                    size={20} 
                    className={condition.severity === 'high' ? 'text-red-500' : 'text-yellow-500'} 
                  />
                  <div>
                    <p className="font-medium text-gray-900 capitalize">{condition.condition}</p>
                    <p className="text-sm text-gray-600">Value: {condition.value}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  condition.severity === 'high' 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {condition.severity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
