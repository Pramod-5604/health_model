// Firebase Configuration Test Script
// Tests the Firebase connection and basic functionality
// Run with: node test_firebase.js

// Import the Firebase configuration
const { initializeApp } = require('firebase/app');
const { getAuth, signInAnonymously } = require('firebase/auth');
const { getDatabase, ref, set, get } = require('firebase/database');
const { getFirestore, doc, setDoc, getDoc } = require('firebase/firestore');

// Firebase configuration (replace with your actual values)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id",
  measurementId: "your-measurement-id",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);
const firestore = getFirestore(app);

console.log("🚀 Firebase Configuration Test Starting...");

// Test 1: Check if Firebase is initialized
async function testFirebaseInitialization() {
  try {
    console.log("✅ Firebase app initialized successfully");
    console.log("📱 App name:", app.name);
    console.log("🔑 Config loaded:", !!firebaseConfig.apiKey);
    return true;
  } catch (error) {
    console.error("❌ Firebase initialization failed:", error);
    return false;
  }
}

// Test 2: Test Realtime Database
async function testRealtimeDatabase() {
  try {
    console.log("\n📊 Testing Realtime Database...");
    
    // Try to write a test value
    const testRef = ref(database, 'test/connection');
    await set(testRef, {
      timestamp: Date.now(),
      message: 'Firebase connection test successful',
      status: 'connected'
    });
    
    console.log("✅ Realtime Database write successful");
    
    // Try to read the test value
    const snapshot = await get(testRef);
    if (snapshot.exists()) {
      console.log("✅ Realtime Database read successful");
      console.log("📄 Data:", snapshot.val());
    }
    
    return true;
  } catch (error) {
    console.error("❌ Realtime Database test failed:", error);
    return false;
  }
}

// Test 3: Test Firestore
async function testFirestore() {
  try {
    console.log("\n📚 Testing Firestore...");
    
    // Try to write a test document
    const testDoc = doc(firestore, 'test', 'connection');
    await setDoc(testDoc, {
      timestamp: Date.now(),
      message: 'Firestore connection test successful',
      status: 'connected'
    });
    
    console.log("✅ Firestore write successful");
    
    // Try to read the test document
    const docSnap = await getDoc(testDoc);
    if (docSnap.exists()) {
      console.log("✅ Firestore read successful");
      console.log("📄 Data:", docSnap.data());
    }
    
    return true;
  } catch (error) {
    console.error("❌ Firestore test failed:", error);
    return false;
  }
}

// Test 4: Test Authentication
async function testAuthentication() {
  try {
    console.log("\n🔐 Testing Authentication...");
    
    // Try anonymous sign-in
    const userCredential = await signInAnonymously(auth);
    const user = userCredential.user;
    
    console.log("✅ Anonymous authentication successful");
    console.log("👤 User ID:", user.uid);
    console.log("🔑 Is anonymous:", user.isAnonymous);
    
    return true;
  } catch (error) {
    console.error("❌ Authentication test failed:", error);
    return false;
  }
}

// Main test function
async function runAllTests() {
  console.log("🧪 Running Firebase Configuration Tests...\n");
  
  const tests = [
    { name: "Firebase Initialization", func: testFirebaseInitialization },
    { name: "Realtime Database", func: testRealtimeDatabase },
    { name: "Firestore", func: testFirestore },
    { name: "Authentication", func: testAuthentication }
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const test of tests) {
    try {
      const result = await test.func();
      if (result) {
        passed++;
      } else {
        failed++;
      }
    } catch (error) {
      console.error(`❌ ${test.name} test crashed:`, error);
      failed++;
    }
  }
  
  console.log("\n" + "=".repeat(50));
  console.log("📊 TEST RESULTS SUMMARY");
  console.log("=".repeat(50));
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  
  if (failed === 0) {
    console.log("\n🎉 ALL TESTS PASSED! Firebase is working correctly.");
  } else {
    console.log("\n⚠️ Some tests failed. Check your Firebase configuration.");
  }
}

// Run the tests
runAllTests().catch(console.error);
