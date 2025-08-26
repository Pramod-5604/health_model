const { admin } = require('./_firebaseAdmin');

module.exports = async (req, res) => {
  try {
    const snapshot = await admin.firestore()
      .collection('analysis_results')
      .orderBy('analyzed_at', 'desc')
      .limit(50)
      .get();

    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data });
  } catch (error) {
    console.error('getAnalysisResults error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
