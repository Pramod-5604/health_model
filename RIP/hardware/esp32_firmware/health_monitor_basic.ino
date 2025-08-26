/*
 * AI-Based IoT Health Monitoring System - BASIC VERSION
 * Simplified version without Firebase for Arduino Uno testing
 * 
 * Sensors:
 * - DHT11: Temperature and Humidity
 * - DS18B20: High-precision Temperature
 * 
 * Author: AI Health Monitor Team
 * Date: 2024
 */

#include <DHT.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Wire.h>

// Constants
#define DEVICE_DISCONNECTED_C -127

// Sensor Pin Definitions
#define DHT_PIN 4
#define DS18B20_PIN 5

// Sensor Objects
DHT dht(DHT_PIN, DHT11);
OneWire oneWire(DS18B20_PIN);
DallasTemperature ds18b20(&oneWire);

// Data Structure
struct HealthData {
  float dht_temperature;
  float dht_humidity;
  float ds18b20_temperature;
  int heart_rate;
  int spo2;
  unsigned long timestamp;
  bool is_valid;
};

HealthData healthData;

// Timing Variables
unsigned long lastSensorRead = 0;
const unsigned long SENSOR_READ_INTERVAL = 5000; // 5 seconds

void setup() {
  Serial.begin(9600); // Arduino Uno uses 9600 baud
  
  Serial.println("🏥 AI Health Monitoring System - BASIC VERSION");
  Serial.println("📱 Arduino Uno Compatible");
  
  // Initialize sensors
  if (initializeSensors()) {
    Serial.println("✅ Sensors initialized successfully");
  } else {
    Serial.println("❌ Sensor initialization failed");
  }
  
  Serial.println("🚀 System Ready! Check Serial Monitor");
}

void loop() {
  unsigned long currentTime = millis();
  
  // Read sensors every 5 seconds
  if (currentTime - lastSensorRead >= SENSOR_READ_INTERVAL) {
    readAllSensors();
    lastSensorRead = currentTime;
  }
  
  delay(100); // Small delay
}

bool initializeSensors() {
  try {
    // Initialize DHT11
    dht.begin();
    delay(2000); // DHT11 needs time to stabilize
    
    // Initialize DS18B20
    ds18b20.begin();
    
    Serial.println("✅ All sensor pins configured");
    return true;
    
  } catch (...) {
    Serial.println("❌ Error during sensor initialization");
    return false;
  }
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
  
  // Simulated heart rate and SpO2
  healthData.heart_rate = random(60, 100);
  healthData.spo2 = random(95, 100);
  
  // Set timestamp
  healthData.timestamp = millis();
  
  // Validate data before marking as valid
  if (healthData.dht_temperature > 0 && healthData.dht_humidity > 0) {
    healthData.is_valid = true;
  }
  
  // Print sensor readings
  printSensorReadings();
}

void printSensorReadings() {
  Serial.println("📊 === Sensor Readings ===");
  Serial.print("🌡️ DHT Temperature: ");
  Serial.print(healthData.dht_temperature);
  Serial.println(" °C");
  
  Serial.print("💧 DHT Humidity: ");
  Serial.print(healthData.dht_humidity);
  Serial.println(" %");
  
  Serial.print("🌡️ DS18B20 Temperature: ");
  Serial.print(healthData.ds18b20_temperature);
  Serial.println(" °C");
  
  Serial.print("❤️ Heart Rate: ");
  Serial.print(healthData.heart_rate);
  Serial.println(" BPM");
  
  Serial.print("🫁 SpO2: ");
  Serial.print(healthData.spo2);
  Serial.println(" %");
  
  Serial.print("⏰ Timestamp: ");
  Serial.print(healthData.timestamp);
  Serial.println(" ms");
  
  Serial.print("✅ Data Valid: ");
  Serial.println(healthData.is_valid ? "Yes" : "No");
  Serial.println("=========================");
}
