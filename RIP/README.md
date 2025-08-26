# AI-Based IoT Health Monitoring System

A comprehensive health monitoring system that collects data from multiple sensors, stores it in Firebase, uses machine learning for abnormality detection, and provides drug prescriptions through a web interface.

## 🏗️ Project Structure

```
RIP/
├── hardware/                 # ESP32 firmware and sensor code
│   ├── esp32_firmware/      # Main ESP32 code
│   └── sensor_libraries/    # Sensor-specific libraries
├── cloud/                   # Firebase configuration and cloud functions
│   ├── firebase_config/     # Firebase setup
│   └── cloud_functions/     # Serverless functions
├── ml_module/              # Machine learning components
│   ├── data_processing/    # Data preprocessing
│   ├── models/            # Trained ML models
│   └── training/          # Model training scripts
├── web_interface/         # React-based web application
│   ├── src/              # React components
│   ├── public/           # Static assets
│   └── package.json      # Dependencies
├── datasets/             # Training datasets
└── docs/                # Documentation
```

## 🎯 Features

### Hardware Components
- **DHT11**: Temperature and humidity monitoring
- **MAX30102**: Heart rate and SpO2 monitoring
- **DS18B20**: High-precision temperature sensor
- **AD8232**: ECG monitoring
- **ESP32**: Data collection and transmission hub

### AI/ML Features
- Real-time health data analysis
- Abnormality detection using machine learning
- Automated drug prescription recommendations
- Alert system for critical health conditions

### Web Interface
- Real-time dashboard with sensor readings
- Historical data visualization
- Drug prescription display
- Alert notifications
- User authentication

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- Arduino IDE or PlatformIO
- Firebase account
- ESP32 development board
- Required sensors

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd RIP
   ```

2. **Setup Hardware**
   ```bash
   cd hardware/esp32_firmware
   # Upload firmware to ESP32
   ```

3. **Setup Firebase**
   ```bash
   cd cloud/firebase_config
   npm install
   firebase login
   firebase init
   ```

4. **Setup ML Module**
   ```bash
   cd ml_module
   pip install -r requirements.txt
   python train_models.py
   ```

5. **Setup Web Interface**
   ```bash
   cd web_interface
   npm install
   npm start
   ```

## 📊 Data Flow

1. **Sensors** → **ESP32** → **Firebase** → **ML Module** → **Web Interface**
2. Real-time data collection and processing
3. Automated abnormality detection
4. Drug prescription generation
5. Alert notifications

## 🔧 Configuration

### Firebase Setup
- Create a Firebase project
- Enable Firestore database
- Configure authentication
- Set up cloud functions

### Sensor Configuration
- Configure WiFi credentials in ESP32
- Set sensor pins and calibration values
- Adjust sampling rates

### ML Model Configuration
- Set threshold values for abnormality detection
- Configure model parameters
- Set up training data paths

## 📈 Monitoring Dashboard

The web interface provides:
- Real-time sensor readings
- Historical data charts
- Health status indicators
- Drug prescription recommendations
- Alert history

## 🚨 Alert System

The system generates alerts for:
- Abnormal heart rate
- Low SpO2 levels
- High temperature
- Irregular ECG patterns
- Critical health conditions

## 💊 Drug Prescription System

AI-powered prescription system that:
- Analyzes health data patterns
- Recommends appropriate medications
- Provides dosage information
- Warns about drug interactions

## 🔒 Security

- Firebase authentication
- Encrypted data transmission
- Secure API endpoints
- User role management

## 📝 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation in `/docs`

## 🔄 Updates

- Regular firmware updates for ESP32
- ML model retraining with new data
- Web interface improvements
- New sensor support additions
