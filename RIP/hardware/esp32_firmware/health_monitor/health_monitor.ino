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

// WiFi Configuration
const char* ssid = "A j";
const char* password = "123456789aj";

// Firebase Configuration
#define API_KEY "AIzaSyA43rWaEew4_3K1Ns4-kdD3xwtpoq1AkqQ"
#define DATABASE_URL "https://health-monitering-96f3c-default-rtdb.firebaseio.com/"
#define USER_EMAIL "gaganaj45@gmail.com"
#define USER_PASSWORD "gaganaj454545"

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
};

HealthData healthData;

// Timing Variables
unsigned long lastDataSend = 0;
const unsigned long DATA_SEND_INTERVAL = 30000; // 30 seconds
unsigned long lastSensorRead = 0;
const unsigned long SENSOR_READ_INTERVAL = 5000; // 5 seconds

// ECG Buffer
#define ECG_BUFFER_SIZE 100
int ecgBuffer[ECG_BUFFER_SIZE];
int ecgBufferIndex = 0;

void setup() {
  Serial.begin(115200);
  
  // Initialize sensors
  initializeSensors();
  
  // Connect to WiFi
  connectToWiFi();
  
  // Initialize Firebase
  initializeFirebase();
  
  Serial.println("Health Monitoring System Initialized!");
}

void loop() {
  unsigned long currentTime = millis();
  
  // Read sensors every 5 seconds
  if (currentTime - lastSensorRead >= SENSOR_READ_INTERVAL) {
    readAllSensors();
    lastSensorRead = currentTime;
  }
  
  // Send data to Firebase every 30 seconds
  if (currentTime - lastDataSend >= DATA_SEND_INTERVAL) {
    sendDataToFirebase();
    lastDataSend = currentTime;
  }
  
  // Handle ECG data continuously
  readECGData();
  
  delay(100); // Small delay to prevent watchdog reset
}

void initializeSensors() {
  // Initialize DHT11
  dht.begin();
  
  // Initialize DS18B20
  ds18b20.begin();
  
  // Initialize MAX30102
  Wire.begin(MAX30102_SDA, MAX30102_SCL);
  initializeMAX30102();
  
  // Initialize AD8232 ECG pins
  pinMode(AD8232_LO_PLUS, INPUT);
  pinMode(AD8232_LO_MINUS, INPUT);
  pinMode(AD8232_OUTPUT, INPUT);
  
  Serial.println("All sensors initialized");
}

void initializeMAX30102() {
  // MAX30102 initialization code
  // This would include I2C communication to configure the sensor
  // For now, we'll use a placeholder
  Serial.println("MAX30102 initialized");
}

void connectToWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println();
  Serial.println("WiFi connected!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}

void initializeFirebase() {
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;
  
  auth.user.email = USER_EMAIL;
  auth.user.password = USER_PASSWORD;
  
  Firebase.reconnectWiFi(true);
  Firebase.begin(&config, &auth);
  
  Serial.println("Firebase initialized");
}

void readAllSensors() {
  // Read DHT11
  healthData.dht_temperature = dht.readTemperature();
  healthData.dht_humidity = dht.readHumidity();
  
  // Read DS18B20
  ds18b20.requestTemperatures();
  healthData.ds18b20_temperature = ds18b20.getTempCByIndex(0);
  
  // Read MAX30102 (simulated for now)
  healthData.heart_rate = readHeartRate();
  healthData.spo2 = readSpO2();
  
  // Set timestamp and device ID
  healthData.timestamp = millis();
  healthData.device_id = "ESP32_HEALTH_MONITOR_001";
  
  // Print sensor readings
  printSensorReadings();
}

int readHeartRate() {
  // Simulated heart rate reading
  // In real implementation, this would read from MAX30102
  return random(60, 100);
}

int readSpO2() {
  // Simulated SpO2 reading
  // In real implementation, this would read from MAX30102
  return random(95, 100);
}

void readECGData() {
  // Check if leads are connected
  if (digitalRead(AD8232_LO_PLUS) == 1 || digitalRead(AD8232_LO_MINUS) == 1) {
    // Leads not connected
    return;
  }
  
  // Read ECG value
  int ecgValue = analogRead(AD8232_OUTPUT);
  
  // Store in buffer
  ecgBuffer[ecgBufferIndex] = ecgValue;
  ecgBufferIndex = (ecgBufferIndex + 1) % ECG_BUFFER_SIZE;
  
  // Calculate average ECG value
  int sum = 0;
  for (int i = 0; i < ECG_BUFFER_SIZE; i++) {
    sum += ecgBuffer[i];
  }
  healthData.ecg_value = sum / ECG_BUFFER_SIZE;
}

void printSensorReadings() {
  Serial.println("=== Sensor Readings ===");
  Serial.print("DHT Temperature: ");
  Serial.print(healthData.dht_temperature);
  Serial.println(" °C");
  
  Serial.print("DHT Humidity: ");
  Serial.print(healthData.dht_humidity);
  Serial.println(" %");
  
  Serial.print("DS18B20 Temperature: ");
  Serial.print(healthData.ds18b20_temperature);
  Serial.println(" °C");
  
  Serial.print("Heart Rate: ");
  Serial.print(healthData.heart_rate);
  Serial.println(" BPM");
  
  Serial.print("SpO2: ");
  Serial.print(healthData.spo2);
  Serial.println(" %");
  
  Serial.print("ECG Value: ");
  Serial.println(healthData.ecg_value);
  Serial.println("======================");
}

void sendDataToFirebase() {
  if (Firebase.ready()) {
    // Create JSON document
    StaticJsonDocument<512> doc;
    
    doc["dht_temperature"] = healthData.dht_temperature;
    doc["dht_humidity"] = healthData.dht_humidity;
    doc["ds18b20_temperature"] = healthData.ds18b20_temperature;
    doc["heart_rate"] = healthData.heart_rate;
    doc["spo2"] = healthData.spo2;
    doc["ecg_value"] = healthData.ecg_value;
    doc["timestamp"] = healthData.timestamp;
    doc["device_id"] = healthData.device_id;
    
    // Convert to string
    String jsonString;
    serializeJson(doc, jsonString);
    
    // Send to Firebase
    String path = "/health_data/" + String(healthData.timestamp);
    
    if (Firebase.RTDB.setJSON(&fbdo, path.c_str(), &doc)) {
      Serial.println("Data sent to Firebase successfully");
    } else {
      Serial.print("Failed to send data: ");
      Serial.println(fbdo.errorReason());
    }
  } else {
    Serial.println("Firebase not ready");
  }
}

// WiFi reconnection function
void checkWiFiConnection() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi connection lost. Reconnecting...");
    connectToWiFi();
  }
}
