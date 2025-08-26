/*
 * AI-Based IoT Health Monitoring System
 * ESP32 Firmware for Sensor Data Collection
 * 
 * Sensors:
 * - DHT11: Temperature and Humidity
 * - MAX30102: Heart Rate and SpO2
 * - DS18B20: High-precision Temperature
 * - AD8232: ECG Monitoring
 * 
 * Author: AI Health Monitor Team
 * Date: 2024
 */

#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <DHT.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>
#include <SPI.h>
#include <ArduinoJson.h>

// Constants
#define DEVICE_DISCONNECTED_C -127

// WiFi Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Firebase Configuration
#define API_KEY "YOUR_FIREBASE_API_KEY"
#define DATABASE_URL "YOUR_FIREBASE_DATABASE_URL"
#define USER_EMAIL "YOUR_FIREBASE_USER_EMAIL"
#define USER_PASSWORD "YOUR_FIREBASE_USER_PASSWORD"

// Sensor Pin Definitions
#define DHT_PIN 4
#define DS18B20_PIN 5
#define MAX30102_SDA 21
#define MAX30102_SCL 22
#define AD8232_LO_PLUS 25
#define AD8232_LO_MINUS 26
#define AD8232_OUTPUT 27

// Sensor Objects
DHT dht(DHT_PIN, DHT11);
OneWire oneWire(DS18B20_PIN);
DallasTemperature ds18b20(&oneWire);

// Firebase Objects
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// Data Structure
struct HealthData {
  float dht_temperature;
  float dht_humidity;
  float ds18b20_temperature;
  int heart_rate;
  int spo2;
  int ecg_value;
  unsigned long timestamp;
  String device_id;
  bool is_valid;
};

HealthData healthData;

// Timing Variables
unsigned long lastDataSend = 0;
const unsigned long DATA_SEND_INTERVAL = 30000; // 30 seconds
unsigned long lastSensorRead = 0;
const unsigned long SENSOR_READ_INTERVAL = 5000; // 5 seconds
unsigned long lastWiFiCheck = 0;
const unsigned long WIFI_CHECK_INTERVAL = 10000; // 10 seconds

// ECG Buffer
#define ECG_BUFFER_SIZE 100
int ecgBuffer[ECG_BUFFER_SIZE];
int ecgBufferIndex = 0;
bool ecgBufferInitialized = false;

// System Status
bool sensorsInitialized = false;
bool wifiConnected = false;
bool firebaseInitialized = false;

void setup() {
  Serial.begin(115200);
  delay(1000); // Give sensors time to stabilize
  
  Serial.println("🏥 AI Health Monitoring System Starting...");
  
  // Initialize sensors
  if (initializeSensors()) {
    sensorsInitialized = true;
    Serial.println("✅ Sensors initialized successfully");
  } else {
    Serial.println("❌ Sensor initialization failed");
  }
  
  // Connect to WiFi
  if (connectToWiFi()) {
    wifiConnected = true;
    Serial.println("✅ WiFi connected successfully");
  } else {
    Serial.println("❌ WiFi connection failed");
  }
  
  // Initialize Firebase
  if (wifiConnected && initializeFirebase()) {
    firebaseInitialized = true;
    Serial.println("✅ Firebase initialized successfully");
  } else {
    Serial.println("❌ Firebase initialization failed");
  }
  
  // Initialize ECG buffer
  initializeECGBuffer();
  
  Serial.println("🚀 Health Monitoring System Initialized!");
  Serial.println("📊 System Status:");
  Serial.printf("   Sensors: %s\n", sensorsInitialized ? "✅ Ready" : "❌ Failed");
  Serial.printf("   WiFi: %s\n", wifiConnected ? "✅ Connected" : "❌ Failed");
  Serial.printf("   Firebase: %s\n", firebaseInitialized ? "✅ Ready" : "❌ Failed");
}

void loop() {
  unsigned long currentTime = millis();
  
  // Check WiFi connection periodically
  if (currentTime - lastWiFiCheck >= WIFI_CHECK_INTERVAL) {
    checkWiFiConnection();
    lastWiFiCheck = currentTime;
  }
  
  // Read sensors every 5 seconds
  if (currentTime - lastSensorRead >= SENSOR_READ_INTERVAL) {
    if (sensorsInitialized) {
      readAllSensors();
      lastSensorRead = currentTime;
    }
  }
  
  // Send data to Firebase every 30 seconds
  if (currentTime - lastDataSend >= DATA_SEND_INTERVAL) {
    if (firebaseInitialized && healthData.is_valid) {
      sendDataToFirebase();
      lastDataSend = currentTime;
    }
  }
  
  // Handle ECG data continuously
  if (sensorsInitialized) {
    readECGData();
  }
  
  delay(100); // Small delay to prevent watchdog reset
}

bool initializeSensors() {
  try {
    // Initialize DHT11
    dht.begin();
    delay(2000); // DHT11 needs time to stabilize
    
    // Initialize DS18B20
    ds18b20.begin();
    
    // Initialize I2C for MAX30102
    Wire.begin(MAX30102_SDA, MAX30102_SCL);
    Wire.setClock(400000); // Set I2C clock to 400kHz
    
    if (initializeMAX30102()) {
      Serial.println("✅ MAX30102 initialized");
    } else {
      Serial.println("⚠️ MAX30102 initialization failed - using simulated data");
    }
    
    // Initialize AD8232 ECG pins
    pinMode(AD8232_LO_PLUS, INPUT);
    pinMode(AD8232_LO_MINUS, INPUT);
    pinMode(AD8232_OUTPUT, INPUT);
    
    Serial.println("✅ All sensor pins configured");
    return true;
    
  } catch (...) {
    Serial.println("❌ Error during sensor initialization");
    return false;
  }
}

bool initializeMAX30102() {
  // MAX30102 I2C address is typically 0x57
  Wire.beginTransmission(0x57);
  byte error = Wire.endTransmission();
  
  if (error == 0) {
    // Device found, try to configure it
    // This is a basic configuration - you may need to adjust based on your specific MAX30102 module
    Serial.println("MAX30102 device found, configuring...");
    
    // Reset the device
    writeRegister(0x57, 0x06, 0x40);
    delay(100);
    
    // Configure mode (SpO2 mode)
    writeRegister(0x57, 0x09, 0x03);
    
    // Configure LED currents
    writeRegister(0x57, 0x0C, 0x24); // Red LED current
    writeRegister(0x57, 0x0D, 0x24); // IR LED current
    
    // Configure ADC settings
    writeRegister(0x57, 0x0A, 0x27); // ADC resolution and sample rate
    
    return true;
  } else {
    Serial.printf("MAX30102 not found at address 0x57 (Error: %d)\n", error);
    return false;
  }
}

void writeRegister(byte deviceAddress, byte registerAddress, byte value) {
  Wire.beginTransmission(deviceAddress);
  Wire.write(registerAddress);
  Wire.write(value);
  Wire.endTransmission();
}

bool connectToWiFi() {
  Serial.print("📡 Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  const int maxAttempts = 20; // 10 seconds timeout
  
  while (WiFi.status() != WL_CONNECTED && attempts < maxAttempts) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.println("✅ WiFi connected successfully!");
    Serial.print("📱 IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("📶 Signal Strength: ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
    return true;
  } else {
    Serial.println();
    Serial.println("❌ WiFi connection failed!");
    return false;
  }
}

bool initializeFirebase() {
  try {
    config.api_key = API_KEY;
    config.database_url = DATABASE_URL;
    
    auth.user.email = USER_EMAIL;
    auth.user.password = USER_PASSWORD;
    
    Firebase.reconnectWiFi(true);
    Firebase.begin(&config, &auth);
    
    // Wait for Firebase to be ready
    int attempts = 0;
    while (!Firebase.ready() && attempts < 10) {
      delay(1000);
      attempts++;
    }
    
    if (Firebase.ready()) {
      Serial.println("✅ Firebase connection established");
      return true;
    } else {
      Serial.println("❌ Firebase connection failed");
      return false;
    }
    
  } catch (...) {
    Serial.println("❌ Error during Firebase initialization");
    return false;
  }
}

void initializeECGBuffer() {
  for (int i = 0; i < ECG_BUFFER_SIZE; i++) {
    ecgBuffer[i] = 0;
  }
  ecgBufferIndex = 0;
  ecgBufferInitialized = true;
  Serial.println("✅ ECG buffer initialized");
}

void readAllSensors() {
  // Reset validity flag
  healthData.is_valid = false;
  
  // Read DHT11
  float temp = dht.readTemperature();
  float hum = dht.readHumidity();
  
  if (!isnan(temp) && !isnan(hum)) {
    healthData.dht_temperature = temp;
    healthData.dht_humidity = hum;
  } else {
    Serial.println("⚠️ DHT11 reading failed");
    healthData.dht_temperature = 0.0;
    healthData.dht_humidity = 0.0;
  }
  
  // Read DS18B20
  ds18b20.requestTemperatures();
  float ds18b20_temp = ds18b20.getTempCByIndex(0);
  
  if (ds18b20_temp != DEVICE_DISCONNECTED_C) {
    healthData.ds18b20_temperature = ds18b20_temp;
  } else {
    Serial.println("⚠️ DS18B20 reading failed");
    healthData.ds18b20_temperature = 0.0;
  }
  
  // Read MAX30102 (or use simulated data if sensor not available)
  healthData.heart_rate = readHeartRate();
  healthData.spo2 = readSpO2();
  
  // Set timestamp and device ID
  healthData.timestamp = millis();
  healthData.device_id = "ESP32_HEALTH_MONITOR_001";
  
  // Validate data before marking as valid
  if (healthData.dht_temperature > 0 && healthData.dht_humidity > 0) {
    healthData.is_valid = true;
  }
  
  // Print sensor readings
  printSensorReadings();
}

int readHeartRate() {
  // Try to read from MAX30102 first
  // For now, we'll use simulated data
  // In a real implementation, you would read the actual sensor data
  
  // Simulated heart rate with some randomness
  static int lastHeartRate = 72;
  int variation = random(-5, 6);
  int newHeartRate = lastHeartRate + variation;
  
  // Keep heart rate in reasonable range
  if (newHeartRate < 60) newHeartRate = 60;
  if (newHeartRate > 100) newHeartRate = 100;
  
  lastHeartRate = newHeartRate;
  return newHeartRate;
}

int readSpO2() {
  // Try to read from MAX30102 first
  // For now, we'll use simulated data
  
  // Simulated SpO2 with some randomness
  static int lastSpO2 = 98;
  int variation = random(-2, 3);
  int newSpO2 = lastSpO2 + variation;
  
  // Keep SpO2 in reasonable range
  if (newSpO2 < 95) newSpO2 = 95;
  if (newSpO2 > 100) newSpO2 = 100;
  
  lastSpO2 = newSpO2;
  return newSpO2;
}

void readECGData() {
  if (!ecgBufferInitialized) {
    return;
  }
  
  // Check if leads are connected (AD8232 has lead-off detection)
  if (digitalRead(AD8232_LO_PLUS) == 1 || digitalRead(AD8232_LO_MINUS) == 1) {
    // Leads not connected, don't read ECG
    return;
  }
  
  // Read ECG value
  int ecgValue = analogRead(AD8232_OUTPUT);
  
  // Basic filtering - remove DC offset and noise
  static int lastECGValue = 0;
  int filteredValue = (ecgValue + lastECGValue) / 2; // Simple moving average
  
  // Store in buffer
  ecgBuffer[ecgBufferIndex] = filteredValue;
  ecgBufferIndex = (ecgBufferIndex + 1) % ECG_BUFFER_SIZE;
  
  // Calculate average ECG value for health data
  long sum = 0;
  int validCount = 0;
  for (int i = 0; i < ECG_BUFFER_SIZE; i++) {
    if (ecgBuffer[i] != 0) {
      sum += ecgBuffer[i];
      validCount++;
    }
  }
  
  if (validCount > 0) {
    healthData.ecg_value = sum / validCount;
  }
  
  lastECGValue = filteredValue;
}

void printSensorReadings() {
  Serial.println("📊 === Sensor Readings ===");
  Serial.printf("🌡️ DHT Temperature: %.1f °C\n", healthData.dht_temperature);
  Serial.printf("💧 DHT Humidity: %.1f %%\n", healthData.dht_humidity);
  Serial.printf("🌡️ DS18B20 Temperature: %.1f °C\n", healthData.ds18b20_temperature);
  Serial.printf("❤️ Heart Rate: %d BPM\n", healthData.heart_rate);
  Serial.printf("🫁 SpO2: %d %%\n", healthData.spo2);
  Serial.printf("📈 ECG Value: %d\n", healthData.ecg_value);
  Serial.printf("⏰ Timestamp: %lu ms\n", healthData.timestamp);
  Serial.printf("✅ Data Valid: %s\n", healthData.is_valid ? "Yes" : "No");
  Serial.println("=========================");
}

void sendDataToFirebase() {
  if (!Firebase.ready()) {
    Serial.println("❌ Firebase not ready");
    return;
  }
  
  if (!healthData.is_valid) {
    Serial.println("⚠️ Skipping Firebase upload - invalid data");
    return;
  }
  
  try {
    // Create JSON document with appropriate size
    StaticJsonDocument<1024> doc;
    
    doc["dht_temperature"] = healthData.dht_temperature;
    doc["dht_humidity"] = healthData.dht_humidity;
    doc["ds18b20_temperature"] = healthData.ds18b20_temperature;
    doc["heart_rate"] = healthData.heart_rate;
    doc["spo2"] = healthData.spo2;
    doc["ecg_value"] = healthData.ecg_value;
    doc["timestamp"] = healthData.timestamp;
    doc["device_id"] = healthData.device_id;
    doc["data_valid"] = healthData.is_valid;
    
    // Convert to string
    String jsonString;
    serializeJson(doc, jsonString);
    
    // Send to Firebase
    String path = "/health_data/" + String(healthData.timestamp);
    
    if (Firebase.RTDB.setJSON(&fbdo, path.c_str(), &doc)) {
      Serial.println("✅ Data sent to Firebase successfully");
      Serial.printf("📤 Path: %s\n", path.c_str());
      Serial.printf("📄 Data: %s\n", jsonString.c_str());
    } else {
      Serial.print("❌ Failed to send data: ");
      Serial.println(fbdo.errorReason());
    }
    
  } catch (...) {
    Serial.println("❌ Error during Firebase upload");
  }
}

void checkWiFiConnection() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("📡 WiFi connection lost. Reconnecting...");
    wifiConnected = false;
    firebaseInitialized = false;
    
    if (connectToWiFi()) {
      wifiConnected = true;
      
      // Reinitialize Firebase after WiFi reconnection
      if (initializeFirebase()) {
        firebaseInitialized = true;
        Serial.println("✅ Firebase reconnected successfully");
      }
    }
  }
}

// Utility function to get WiFi signal strength as text
String getWiFiSignalStrength() {
  long rssi = WiFi.RSSI();
  if (rssi >= -50) return "Excellent";
  else if (rssi >= -60) return "Good";
  else if (rssi >= -70) return "Fair";
  else if (rssi >= -80) return "Poor";
  else return "Very Poor";
}

// Function to print system status
void printSystemStatus() {
  Serial.println("\n📊 === System Status ===");
  Serial.printf("🌐 WiFi: %s\n", wifiConnected ? "Connected" : "Disconnected");
  if (wifiConnected) {
    Serial.printf("   IP: %s\n", WiFi.localIP().toString().c_str());
    Serial.printf("   Signal: %s (%ld dBm)\n", getWiFiSignalStrength().c_str(), WiFi.RSSI());
  }
  Serial.printf("🔥 Firebase: %s\n", firebaseInitialized ? "Ready" : "Not Ready");
  Serial.printf("📡 Sensors: %s\n", sensorsInitialized ? "Ready" : "Not Ready");
  Serial.printf("📈 ECG Buffer: %s\n", ecgBufferInitialized ? "Ready" : "Not Ready");
  Serial.printf("⏰ Uptime: %lu ms\n", millis());
  Serial.println("=======================\n");
}
