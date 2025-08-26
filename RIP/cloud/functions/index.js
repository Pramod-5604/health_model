const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({origin: true});

admin.initializeApp();

// Cloud function to process new health data
exports.processHealthData = functions.database
  .ref('/health_data/{timestamp}')
  .onCreate(async (snapshot, context) => {
    const healthData = snapshot.val();
    const timestamp = context.params.timestamp;

    try {
      // Log the new data
      console.log('New health data received:', healthData);

      // Store in Firestore for analysis
      await admin.firestore()
        .collection('health_records')
        .doc(timestamp)
        .set({
          ...healthData,
          processed_at: admin.firestore.FieldValue.serverTimestamp(),
          status: 'pending_analysis'
        });

      // Trigger ML analysis (in real implementation, this would call your ML service)
      await triggerMLAnalysis(healthData, timestamp);

      // Update status
      await admin.firestore()
        .collection('health_records')
        .doc(timestamp)
        .update({
          status: 'analysis_completed'
        });

      console.log('Health data processed successfully');
    } catch (error) {
      console.error('Error processing health data:', error);
      
      // Update status to error
      await admin.firestore()
        .collection('health_records')
        .doc(timestamp)
        .update({
          status: 'error',
          error_message: error.message
        });
    }
  });

// Cloud function to trigger ML analysis
async function triggerMLAnalysis(healthData, timestamp) {
  // In a real implementation, this would call your ML service
  // For now, we'll simulate the analysis
  
  const analysis = {
    timestamp: timestamp,
    health_score: calculateHealthScore(healthData),
    conditions: detectConditions(healthData),
    prescriptions: generatePrescriptions(healthData),
    alerts: generateAlerts(healthData),
    overall_status: 'good'
  };

  // Store analysis results
  await admin.firestore()
    .collection('analysis_results')
    .doc(timestamp)
    .set({
      ...analysis,
      analyzed_at: admin.firestore.FieldValue.serverTimestamp()
    });

  // Send notifications if critical alerts
  if (analysis.alerts.some(alert => alert.type === 'critical')) {
    await sendCriticalAlert(analysis);
  }
}

// Helper function to calculate health score
function calculateHealthScore(data) {
  let score = 100;
  
  // Deduct points for abnormal readings
  if (data.dht_temperature > 38) score -= 15;
  if (data.heart_rate > 100 || data.heart_rate < 60) score -= 10;
  if (data.spo2 < 95) score -= 20;
  if (data.dht_humidity > 80) score -= 5;
  
  return Math.max(0, score);
}

// Helper function to detect health conditions
function detectConditions(data) {
  const conditions = [];
  
  if (data.dht_temperature > 38) {
    conditions.push({
      condition: 'fever',
      severity: data.dht_temperature > 40 ? 'high' : 'moderate',
      value: data.dht_temperature
    });
  }
  
  if (data.heart_rate > 100) {
    conditions.push({
      condition: 'tachycardia',
      severity: 'moderate',
      value: data.heart_rate
    });
  }
  
  if (data.spo2 < 95) {
    conditions.push({
      condition: 'hypoxemia',
      severity: data.spo2 < 90 ? 'high' : 'moderate',
      value: data.spo2
    });
  }
  
  return conditions;
}

// Helper function to generate prescriptions
function generatePrescriptions(data) {
  const prescriptions = [];
  
  if (data.dht_temperature > 38) {
    prescriptions.push({
      drug_name: 'Paracetamol',
      condition: 'fever',
      dosage: '500-1000mg every 4-6 hours',
      severity: data.dht_temperature > 40 ? 'high' : 'moderate'
    });
  }
  
  return prescriptions;
}

// Helper function to generate alerts
function generateAlerts(data) {
  const alerts = [];
  
  if (data.dht_temperature > 40) {
    alerts.push({
      type: 'critical',
      message: `Critical: High temperature detected (${data.dht_temperature}°C)`,
      condition: 'fever'
    });
  } else if (data.dht_temperature > 38) {
    alerts.push({
      type: 'warning',
      message: `Warning: Elevated temperature (${data.dht_temperature}°C)`,
      condition: 'fever'
    });
  }
  
  if (data.spo2 < 90) {
    alerts.push({
      type: 'critical',
      message: `Critical: Low SpO2 detected (${data.spo2}%)`,
      condition: 'hypoxemia'
    });
  }
  
  return alerts;
}

// Helper function to send critical alerts
async function sendCriticalAlert(analysis) {
  // In a real implementation, this would send push notifications, emails, etc.
  console.log('Critical alert detected:', analysis.alerts);
  
  // Store alert in database
  await admin.firestore()
    .collection('alerts')
    .add({
      ...analysis,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      status: 'active'
    });
}

// HTTP function to get health data
exports.getHealthData = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      const snapshot = await admin.firestore()
        .collection('health_records')
        .orderBy('timestamp', 'desc')
        .limit(100)
        .get();

      const data = [];
      snapshot.forEach(doc => {
        data.push({
          id: doc.id,
          ...doc.data()
        });
      });

      res.json({ success: true, data });
    } catch (error) {
      console.error('Error fetching health data:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });
});

// HTTP function to get analysis results
exports.getAnalysisResults = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      const snapshot = await admin.firestore()
        .collection('analysis_results')
        .orderBy('analyzed_at', 'desc')
        .limit(50)
        .get();

      const data = [];
      snapshot.forEach(doc => {
        data.push({
          id: doc.id,
          ...doc.data()
        });
      });

      res.json({ success: true, data });
    } catch (error) {
      console.error('Error fetching analysis results:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  });
});
