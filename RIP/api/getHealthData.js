const { admin } = require('./_firebaseAdmin');

module.exports = async (req, res) => {
  try {
    const snapshot = await admin.firestore()
      .collection('health_records')
      .orderBy('timestamp', 'desc')
      .limit(100)
      .get();

    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data });
  } catch (error) {
    console.error('getHealthData error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
