import React, { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ECGChart = () => {
  const [ecgData, setEcgData] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const chartRef = useRef(null);

  // Generate realistic ECG-like data
  const generateECGData = () => {
    const data = [];
    const baseValue = 512;
    const timePoints = 100;
    
    for (let i = 0; i < timePoints; i++) {
      let value = baseValue;
      
      // Add P wave
      if (i > 20 && i < 30) {
        value += Math.sin((i - 20) * Math.PI / 10) * 20;
      }
      
      // Add QRS complex
      if (i > 40 && i < 60) {
        if (i === 45) value -= 100; // Q wave
        if (i === 50) value += 200; // R wave
        if (i === 55) value -= 80;  // S wave
      }
      
      // Add T wave
      if (i > 70 && i < 85) {
        value += Math.sin((i - 70) * Math.PI / 15) * 30;
      }
      
      // Add some noise
      value += (Math.random() - 0.5) * 10;
      
      data.push(value);
    }
    
    return data;
  };

  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setEcgData(prev => {
          const newData = [...prev];
          if (newData.length > 100) {
            newData.shift();
          }
          newData.push(generateECGData()[Math.floor(Math.random() * 100)]);
          return newData;
        });
      }, 100);

      return () => clearInterval(interval);
    }
  }, [isRecording]);

  const chartData = {
    labels: ecgData.map((_, index) => index),
    datasets: [
      {
        label: 'ECG Signal',
        data: ecgData,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: 'rgb(59, 130, 246)',
        pointHoverBorderColor: 'white',
        pointHoverBorderWidth: 2,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: true,
        text: 'Real-time ECG Monitoring',
        color: '#1f2937',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            return `ECG: ${context.parsed.y.toFixed(1)}`;
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Time (ms)',
          color: '#6b7280'
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          color: '#6b7280',
          maxTicksLimit: 10
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Amplitude (mV)',
          color: '#6b7280'
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        ticks: {
          color: '#6b7280'
        },
        suggestedMin: 400,
        suggestedMax: 600
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    },
    animation: {
      duration: 0
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      setEcgData(generateECGData());
    }
  };

  const clearData = () => {
    setEcgData([]);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">📈 ECG Real-time Monitoring</h2>
        <div className="flex space-x-3">
          <button
            onClick={toggleRecording}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isRecording ? '⏹️ Stop Recording' : '▶️ Start Recording'}
          </button>
          <button
            onClick={clearData}
            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors"
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      {/* ECG Chart */}
      <div className="h-80 mb-4">
        <Line ref={chartRef} data={chartData} options={chartOptions} />
      </div>

      {/* ECG Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">
            {ecgData.length > 0 ? Math.round(ecgData[ecgData.length - 1]) : 0}
          </div>
          <div className="text-sm text-blue-600">Current Value</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">
            {ecgData.length > 0 ? Math.round(Math.max(...ecgData)) : 0}
          </div>
          <div className="text-sm text-green-600">Peak Value</div>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-purple-600">
            {ecgData.length > 0 ? Math.round(Math.min(...ecgData)) : 0}
          </div>
          <div className="text-sm text-purple-600">Min Value</div>
        </div>
        <div className="bg-orange-50 p-3 rounded-lg text-center">
          <div className="text-2xl font-bold text-orange-600">
            {ecgData.length}
          </div>
          <div className="text-sm text-orange-600">Data Points</div>
        </div>
      </div>

      {/* ECG Status */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-gray-700 font-medium">Recording Status:</span>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
            isRecording 
              ? 'bg-red-100 text-red-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {isRecording ? '🔴 Recording' : '⚪ Stopped'}
          </span>
        </div>
        <div className="text-sm text-gray-500 mt-1">
          {isRecording 
            ? 'Real-time ECG data is being collected and displayed'
            : 'Click "Start Recording" to begin ECG monitoring'
          }
        </div>
      </div>
    </div>
  );
};

export default ECGChart;
