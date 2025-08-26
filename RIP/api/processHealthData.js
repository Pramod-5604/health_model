const { admin } = require('./_firebaseAdmin');

function calculateHealthScore(data) {
  let score = 100;
  if (data.dht_temperature > 38) score -= 15;
  if (data.heart_rate > 100 || data.heart_rate < 60) score -= 10;
  if (data.spo2 < 95) score -= 20;
  if (data.dht_humidity > 80) score -= 5;
  return Math.max(0, score);
}

function detectConditions(data) {
  const conditions = [];
  if (data.dht_temperature > 38) {
    conditions.push({
      condition: 'fever',
      severity: data.dht_temperature > 40 ? 'high' : 'moderate',
      value: data.dht_temperature,
    });
  }
  if (data.heart_rate > 100) {
    conditions.push({ condition: 'tachycardia', severity: 'moderate', value: data.heart_rate });
  }
  if (data.spo2 < 95) {
    conditions.push({
      condition: 'hypoxemia',
      severity: data.spo2 < 90 ? 'high' : 'moderate',
      value: data.spo2,
    });
  }
  return conditions;
}

function generatePrescriptions(data) {
  const prescriptions = [];
  if (data.dht_temperature > 38) {
    prescriptions.push({
      drug_name: 'Paracetamol',
      condition: 'fever',
      dosage: '500-1000mg every 4-6 hours',
      severity: data.dht_temperature > 40 ? 'high' : 'moderate',
    });
  }
  return prescriptions;
}

function generateAlerts(data) {
  const alerts = [];
  if (data.dht_temperature > 40) {
    alerts.push({
      type: 'critical',
      message: `Critical: High temperature detected (${data.dht_temperature}°C)`,
      condition: 'fever',
    });
  } else if (data.dht_temperature > 38) {
    alerts.push({
      type: 'warning',
      message: `Warning: Elevated temperature (${data.dht_temperature}°C)`,
      condition: 'fever',
    });
  }
  if (data.spo2 < 90) {
    alerts.push({
      type: 'critical',
      message: `Critical: Low SpO2 detected (${data.spo2}%)`,
      condition: 'hypoxemia',
    });
  }
  return alerts;
}

async function sendCriticalAlert(analysis) {
  await admin.firestore().collection('alerts').add({
    ...analysis,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    status: 'active',
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    const { healthData, timestamp } = req.body;
    if (!healthData || !timestamp) {
      return res.status(400).json({ success: false, error: 'healthData and timestamp are required' });
    }

    await admin.firestore().collection('health_records').doc(timestamp).set({
      ...healthData,
      processed_at: admin.firestore.FieldValue.serverTimestamp(),
      status: 'pending_analysis',
    });

    const analysis = {
      timestamp,
      health_score: calculateHealthScore(healthData),
      conditions: detectConditions(healthData),
      prescriptions: generatePrescriptions(healthData),
      alerts: generateAlerts(healthData),
      overall_status: 'good',
    };

    await admin.firestore().collection('analysis_results').doc(timestamp).set({
      ...analysis,
      analyzed_at: admin.firestore.FieldValue.serverTimestamp(),
    });

    if (analysis.alerts.some(a => a.type === 'critical')) {
      await sendCriticalAlert(analysis);
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('processHealthData error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
