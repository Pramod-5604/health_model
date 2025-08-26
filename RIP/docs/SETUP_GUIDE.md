# AI Health Monitoring System - Setup Guide

This guide will walk you through setting up the complete AI-based IoT health monitoring system with drug prescription and alerts.

## 🏗️ System Architecture

```
Sensors (DHT11, MAX30102, DS18B20, AD8232) 
    ↓
ESP32 (Data Collection)
    ↓
Firebase (Cloud Storage)
    ↓
ML Module (Analysis & Prescriptions)
    ↓
Web Interface (Dashboard & Alerts)
```

## 📋 Prerequisites

### Hardware Requirements
- ESP32 development board
- DHT11 temperature and humidity sensor
- MAX30102 heart rate and SpO2 sensor
- DS18B20 temperature sensor
- AD8232 ECG sensor
- Breadboard and jumper wires
- Power supply (USB or battery)

### Software Requirements
- Python 3.8+
- Node.js 16+
- Arduino IDE or PlatformIO
- Firebase account
- Git

## 🚀 Step-by-Step Setup

### 1. Hardware Setup

#### ESP32 Pin Connections
```
DHT11:
- VCC → 3.3V
- GND → GND
- DATA → GPIO 4

DS18B20:
- VCC → 3.3V
- GND → GND
- DATA → GPIO 5

MAX30102:
- VCC → 3.3V
- GND → GND
- SDA → GPIO 21
- SCL → GPIO 22

AD8232:
- VCC → 3.3V
- GND → GND
- LO+ → GPIO 25
- LO- → GPIO 26
- OUTPUT → GPIO 27
```

### 2. Firebase Setup

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project"
   - Enter project name: "ai-health-monitor"
   - Enable Google Analytics (optional)

2. **Enable Services**
   - Go to Authentication → Sign-in method
   - Enable Email/Password authentication
   - Go to Realtime Database
   - Create database in test mode
   - Go to Firestore Database
   - Create database in test mode

3. **Get Configuration**
   - Go to Project Settings
   - Copy the configuration object
   - Update the following files:
     - `hardware/esp32_firmware/health_monitor.ino`
     - `web_interface/src/firebase/config.js`
     - `cloud/firebase_config/firebase_config.js`

### 3. ESP32 Firmware Setup

1. **Install Required Libraries**
   ```bash
   # In Arduino IDE, go to Tools → Manage Libraries
   # Install the following libraries:
   - DHT sensor library
   - OneWire
   - DallasTemperature
   - Firebase ESP32 Client
   - ArduinoJson
   ```

2. **Configure WiFi and Firebase**
   - Open `hardware/esp32_firmware/health_monitor.ino`
   - Update WiFi credentials:
     ```cpp
     const char* ssid = "YOUR_WIFI_SSID";
     const char* password = "YOUR_WIFI_PASSWORD";
     ```
   - Update Firebase configuration:
     ```cpp
     #define API_KEY "YOUR_FIREBASE_API_KEY"
     #define DATABASE_URL "YOUR_FIREBASE_DATABASE_URL"
     ```

3. **Upload Firmware**
   - Connect ESP32 to computer
   - Select correct board and port in Arduino IDE
   - Click Upload

### 4. Machine Learning Module Setup

1. **Install Python Dependencies**
   ```bash
   cd ml_module
   pip install -r requirements.txt
   ```

2. **Train Models**
   ```bash
   cd training
   python train_models.py
   ```

3. **Verify Training**
   - Check `ml_module/models/trained/` directory
   - Verify that model files are created:
     - `health_monitor_anomaly_detector.pkl`
     - `health_monitor_classifier.pkl`
     - `preprocessor.pkl`
     - `metadata.json`

### 5. Web Interface Setup

1. **Install Dependencies**
   ```bash
   cd web_interface
   npm install
   ```

2. **Configure Firebase**
   - Update `src/firebase/config.js` with your Firebase credentials

3. **Start Development Server**
   ```bash
   npm start
   ```

4. **Build for Production**
   ```bash
   npm run build
   ```

### 6. Cloud Functions Setup

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Cloud Functions**
   ```bash
   cd cloud/cloud_functions
   firebase init functions
   ```

4. **Deploy Functions**
   ```bash
   firebase deploy --only functions
   ```

## 🔧 Configuration

### Sensor Calibration

1. **DHT11 Calibration**
   - Place sensor in known temperature environment
   - Adjust offset values in firmware if needed

2. **MAX30102 Calibration**
   - Ensure proper finger placement
   - Adjust LED brightness if needed

3. **DS18B20 Calibration**
   - Compare with reference thermometer
   - Adjust calibration values

### Alert Thresholds

Update thresholds in `ml_module/models/health_analyzer.py`:

```python
self.alert_thresholds = {
    'temperature_high': 38.0,    # Fever threshold
    'temperature_low': 35.0,     # Hypothermia threshold
    'heart_rate_high': 100,      # Tachycardia threshold
    'heart_rate_low': 60,        # Bradycardia threshold
    'spo2_low': 95,             # Hypoxemia threshold
    'humidity_high': 80          # High humidity threshold
}
```

### Drug Database

Update the drug database in `ml_module/models/health_analyzer.py`:

```python
self.drug_database = {
    'fever': {
        'paracetamol': {
            'dosage': '500-1000mg every 4-6 hours',
            'max_daily': '4000mg',
            'contraindications': ['liver_disease', 'alcoholism']
        }
    }
    # Add more conditions and drugs
}
```

## 🧪 Testing

### 1. Hardware Testing

1. **Sensor Testing**
   ```bash
   # Monitor serial output from ESP32
   # Verify sensor readings are within expected ranges
   ```

2. **Data Transmission Testing**
   - Check Firebase Realtime Database
   - Verify data is being sent every 30 seconds

### 2. ML Module Testing

1. **Model Testing**
   ```bash
   cd ml_module
   python -c "
   from models.health_analyzer import HealthAnalyzer
   analyzer = HealthAnalyzer()
   # Test with sample data
   "
   ```

2. **Data Processing Testing**
   ```bash
   cd ml_module
   python -c "
   from data_processing.data_processor import HealthDataProcessor
   processor = HealthDataProcessor()
   # Test data processing
   "
   ```

### 3. Web Interface Testing

1. **Authentication Testing**
   - Test user registration
   - Test user login
   - Test logout functionality

2. **Dashboard Testing**
   - Verify real-time data display
   - Test chart functionality
   - Verify alert system

## 🚨 Troubleshooting

### Common Issues

1. **ESP32 Not Connecting to WiFi**
   - Check WiFi credentials
   - Verify signal strength
   - Check power supply

2. **Sensors Not Reading**
   - Check wiring connections
   - Verify sensor power supply
   - Check sensor libraries

3. **Firebase Connection Issues**
   - Verify API key and database URL
   - Check internet connection
   - Verify Firebase rules

4. **ML Models Not Training**
   - Check Python dependencies
   - Verify dataset format
   - Check available memory

5. **Web Interface Not Loading**
   - Check Firebase configuration
   - Verify npm dependencies
   - Check browser console for errors

### Debug Mode

Enable debug logging in ESP32 firmware:

```cpp
#define DEBUG_MODE true

if (DEBUG_MODE) {
    Serial.println("Debug: " + message);
}
```

## 📊 Monitoring

### System Health Checks

1. **ESP32 Status**
   - Monitor serial output
   - Check WiFi connection status
   - Verify sensor readings

2. **Firebase Status**
   - Monitor Realtime Database
   - Check Firestore collections
   - Verify cloud functions

3. **ML Model Performance**
   - Monitor prediction accuracy
   - Check model training logs
   - Verify data processing

### Performance Metrics

- Data collection frequency: 30 seconds
- ML analysis latency: < 5 seconds
- Web interface response time: < 2 seconds
- Alert notification time: < 10 seconds

## 🔒 Security Considerations

1. **Firebase Security Rules**
   ```javascript
   // Realtime Database Rules
   {
     "rules": {
       "health_data": {
         ".read": "auth != null",
         ".write": "auth != null"
       }
     }
   }
   ```

2. **API Key Protection**
   - Never commit API keys to version control
   - Use environment variables
   - Rotate keys regularly

3. **Data Privacy**
   - Implement data encryption
   - Follow HIPAA guidelines if applicable
   - Regular security audits

## 📈 Scaling

### Performance Optimization

1. **Data Storage**
   - Implement data archiving
   - Use data compression
   - Optimize database queries

2. **ML Model Optimization**
   - Model quantization
   - Batch processing
   - Caching predictions

3. **Web Interface Optimization**
   - Code splitting
   - Lazy loading
   - CDN usage

## 🆘 Support

For additional support:

1. Check the troubleshooting section
2. Review Firebase documentation
3. Check ESP32 documentation
4. Review React documentation
5. Create an issue in the repository

## 📝 Maintenance

### Regular Tasks

1. **Weekly**
   - Check system logs
   - Verify sensor calibration
   - Update dependencies

2. **Monthly**
   - Retrain ML models
   - Update drug database
   - Security audit

3. **Quarterly**
   - Hardware inspection
   - Performance review
   - Feature updates

---

**Note**: This system is for educational and research purposes. For medical use, consult healthcare professionals and ensure compliance with relevant regulations.
