"""
Health Analyzer Module for AI Health Monitoring System
Uses machine learning models to detect abnormalities and generate prescriptions
"""

import numpy as np
import pandas as pd
import joblib
import logging
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.svm import OneClassSVM
from sklearn.neural_network import MLPClassifier
import tensorflow as tf
from tensorflow import keras
import json
from datetime import datetime
import warnings
from pathlib import Path
warnings.filterwarnings('ignore')

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class HealthAnalyzer:
    def __init__(self):
        self.anomaly_detector = None
        self.classifier = None
        self.prescription_model = None
        self.alert_thresholds = {
            'temperature_high': 38.0,
            'temperature_low': 35.0,
            'heart_rate_high': 100,
            'heart_rate_low': 60,
            'spo2_low': 95,
            'humidity_high': 80
        }
        
        # Auto-load trained models if they exist
        try:
            models_dir = Path(__file__).parent / "trained"
            if models_dir.exists():
                self.load_models(str(models_dir / "health_monitor"))
                logger.info("Trained models loaded successfully")
        except Exception as e:
            logger.warning(f"Could not auto-load models: {e}")
        
        # Drug database (simplified)
        self.drug_database = {
            'fever': {
                'paracetamol': {
                    'dosage': '500-1000mg every 4-6 hours',
                    'max_daily': '4000mg',
                    'contraindications': ['liver_disease', 'alcoholism']
                },
                'ibuprofen': {
                    'dosage': '200-400mg every 4-6 hours',
                    'max_daily': '1200mg',
                    'contraindications': ['stomach_ulcer', 'kidney_disease']
                }
            },
            'hypertension': {
                'amlodipine': {
                    'dosage': '5-10mg once daily',
                    'max_daily': '10mg',
                    'contraindications': ['severe_aortic_stenosis']
                }
            },
            'diabetes': {
                'metformin': {
                    'dosage': '500-1000mg twice daily',
                    'max_daily': '2550mg',
                    'contraindications': ['kidney_disease', 'heart_failure']
                }
            },
            'respiratory': {
                'albuterol': {
                    'dosage': '2 puffs every 4-6 hours',
                    'max_daily': '8 puffs',
                    'contraindications': ['severe_heart_disease']
                }
            }
        }
        
    def train_anomaly_detector(self, X_train):
        """
        Train anomaly detection model
        """
        try:
            # Use Isolation Forest for anomaly detection
            self.anomaly_detector = IsolationForest(
                contamination=0.1,
                random_state=42,
                n_estimators=100
            )
            
            self.anomaly_detector.fit(X_train)
            logger.info("Anomaly detector trained successfully")
            
        except Exception as e:
            logger.error(f"Error training anomaly detector: {e}")
    
    def train_classifier(self, X_train, y_train):
        """
        Train classification model for health conditions
        """
        try:
            # Use Random Forest for classification
            self.classifier = RandomForestClassifier(
                n_estimators=100,
                random_state=42,
                class_weight='balanced'
            )
            
            self.classifier.fit(X_train, y_train)
            logger.info("Classifier trained successfully")
            
        except Exception as e:
            logger.error(f"Error training classifier: {e}")
    
    def detect_anomalies(self, sensor_data):
        """
        Detect anomalies in sensor data
        """
        if self.anomaly_detector is None:
            logger.warning("Anomaly detector not loaded")
            return {'anomaly_detected': False, 'anomaly_score': 0.0}
        
        try:
            # Reshape data for prediction
            if len(sensor_data.shape) == 1:
                sensor_data = sensor_data.reshape(1, -1)
            
            # Predict anomalies (-1 for anomaly, 1 for normal)
            predictions = self.anomaly_detector.predict(sensor_data)
            scores = self.anomaly_detector.decision_function(sensor_data)
            
            # Convert to anomaly probability
            anomaly_prob = 1 - (scores + 0.5)  # Convert to 0-1 range
            
            is_anomaly = predictions[0] == -1
            confidence = abs(scores[0])
            
            return {
                'anomaly_detected': is_anomaly,
                'anomaly_score': confidence,
                'anomaly_probability': anomaly_prob[0]
            }
            
        except Exception as e:
            logger.error(f"Error detecting anomalies: {e}")
            return {'anomaly_detected': False, 'confidence': 0.0}
    
    def analyze_health_conditions(self, sensor_data):
        """
        Analyze health conditions based on sensor data
        """
        conditions = []
        
        # Extract sensor values
        temp = sensor_data.get('dht_temperature', 0)
        hr = sensor_data.get('heart_rate', 0)
        spo2 = sensor_data.get('spo2', 0)
        humidity = sensor_data.get('dht_humidity', 0)
        
        # Check for fever
        if temp > self.alert_thresholds['temperature_high']:
            conditions.append({
                'condition': 'fever',
                'severity': 'high' if temp > 40 else 'moderate',
                'value': temp,
                'threshold': self.alert_thresholds['temperature_high']
            })
        
        # Check for hypothermia
        if temp < self.alert_thresholds['temperature_low']:
            conditions.append({
                'condition': 'hypothermia',
                'severity': 'high' if temp < 32 else 'moderate',
                'value': temp,
                'threshold': self.alert_thresholds['temperature_low']
            })
        
        # Check for tachycardia
        if hr > self.alert_thresholds['heart_rate_high']:
            conditions.append({
                'condition': 'tachycardia',
                'severity': 'high' if hr > 120 else 'moderate',
                'value': hr,
                'threshold': self.alert_thresholds['heart_rate_high']
            })
        
        # Check for bradycardia
        if hr < self.alert_thresholds['heart_rate_low']:
            conditions.append({
                'condition': 'bradycardia',
                'severity': 'high' if hr < 40 else 'moderate',
                'value': hr,
                'threshold': self.alert_thresholds['heart_rate_low']
            })
        
        # Check for low SpO2
        if spo2 < self.alert_thresholds['spo2_low']:
            conditions.append({
                'condition': 'hypoxemia',
                'severity': 'high' if spo2 < 90 else 'moderate',
                'value': spo2,
                'threshold': self.alert_thresholds['spo2_low']
            })
        
        # Check for high humidity (environmental)
        if humidity > self.alert_thresholds['humidity_high']:
            conditions.append({
                'condition': 'high_humidity',
                'severity': 'moderate',
                'value': humidity,
                'threshold': self.alert_thresholds['humidity_high']
            })
        
        return conditions
    
    def generate_prescription(self, conditions, patient_info=None):
        """
        Generate drug prescriptions based on detected conditions
        """
        prescriptions = []
        
        for condition in conditions:
            condition_name = condition['condition']
            severity = condition['severity']
            
            if condition_name in self.drug_database:
                for drug_name, drug_info in self.drug_database[condition_name].items():
                    prescription = {
                        'drug_name': drug_name,
                        'condition': condition_name,
                        'dosage': drug_info['dosage'],
                        'max_daily': drug_info['max_daily'],
                        'severity': severity,
                        'prescribed_at': datetime.now().isoformat(),
                        'warnings': drug_info['contraindications'],
                        'instructions': self._generate_instructions(condition_name, drug_name, severity)
                    }
                    prescriptions.append(prescription)
        
        return prescriptions
    
    def _generate_instructions(self, condition, drug, severity):
        """
        Generate specific instructions for drug administration
        """
        instructions = {
            'fever': {
                'paracetamol': f"Take {drug} for fever relief. Monitor temperature every 4 hours.",
                'ibuprofen': f"Take {drug} for fever and pain relief. Take with food to avoid stomach upset."
            },
            'tachycardia': {
                'amlodipine': f"Take {drug} to control heart rate. Monitor blood pressure regularly."
            },
            'hypoxemia': {
                'albuterol': f"Use {drug} inhaler for breathing difficulties. Seek immediate medical attention if symptoms worsen."
            }
        }
        
        return instructions.get(condition, {}).get(drug, f"Take {drug} as prescribed for {condition}.")
    
    def generate_alerts(self, sensor_data, conditions):
        """
        Generate alerts based on sensor data and conditions
        """
        alerts = []
        
        # Check for critical conditions
        for condition in conditions:
            if condition['severity'] == 'high':
                alert = {
                    'type': 'critical',
                    'message': f"CRITICAL: {condition['condition'].upper()} detected! Value: {condition['value']}",
                    'condition': condition,
                    'timestamp': datetime.now().isoformat(),
                    'requires_immediate_attention': True
                }
                alerts.append(alert)
            elif condition['severity'] == 'moderate':
                alert = {
                    'type': 'warning',
                    'message': f"Warning: {condition['condition']} detected. Value: {condition['value']}",
                    'condition': condition,
                    'timestamp': datetime.now().isoformat(),
                    'requires_immediate_attention': False
                }
                alerts.append(alert)
        
        return alerts
    
    def analyze_complete_health(self, sensor_data):
        """
        Complete health analysis including anomaly detection, condition analysis, and prescriptions
        """
        try:
            # Detect anomalies
            anomaly_result = self.detect_anomalies(sensor_data)
            
            # Analyze health conditions
            conditions = self.analyze_health_conditions(sensor_data)
            
            # Generate prescriptions
            prescriptions = self.generate_prescription(conditions)
            
            # Generate alerts
            alerts = self.generate_alerts(sensor_data, conditions)
            
            # Overall health score
            health_score = self._calculate_health_score(sensor_data, conditions)
            
            analysis_result = {
                'timestamp': datetime.now().isoformat(),
                'health_score': health_score,
                'anomaly_detection': anomaly_result,
                'conditions': conditions,
                'prescriptions': prescriptions,
                'alerts': alerts,
                'overall_status': self._determine_overall_status(health_score, conditions, alerts)
            }
            
            logger.info(f"Health analysis completed. Health score: {health_score}")
            return analysis_result
            
        except Exception as e:
            logger.error(f"Error in complete health analysis: {e}")
            return {
                'timestamp': datetime.now().isoformat(),
                'error': str(e),
                'overall_status': 'error'
            }
    
    def _calculate_health_score(self, sensor_data, conditions):
        """
        Calculate overall health score (0-100)
        """
        base_score = 100
        
        # Deduct points for each condition
        for condition in conditions:
            if condition['severity'] == 'high':
                base_score -= 20
            elif condition['severity'] == 'moderate':
                base_score -= 10
        
        # Bonus points for good readings
        if sensor_data.get('spo2', 0) >= 98:
            base_score += 5
        if 60 <= sensor_data.get('heart_rate', 0) <= 100:
            base_score += 5
        if 36 <= sensor_data.get('dht_temperature', 0) <= 37.5:
            base_score += 5
        
        return max(0, min(100, base_score))
    
    def _determine_overall_status(self, health_score, conditions, alerts):
        """
        Determine overall health status
        """
        if health_score >= 80 and not any(alert['type'] == 'critical' for alert in alerts):
            return 'excellent'
        elif health_score >= 60:
            return 'good'
        elif health_score >= 40:
            return 'fair'
        else:
            return 'poor'
    
    def save_models(self, filepath_prefix):
        """
        Save trained models
        """
        try:
            if self.anomaly_detector:
                joblib.dump(self.anomaly_detector, f"{filepath_prefix}_anomaly_detector.pkl")
            
            if self.classifier:
                joblib.dump(self.classifier, f"{filepath_prefix}_classifier.pkl")
            
            logger.info("Models saved successfully")
            
        except Exception as e:
            logger.error(f"Error saving models: {e}")
    
    def load_models(self, filepath_prefix):
        """
        Load trained models
        """
        try:
            anomaly_path = f"{filepath_prefix}_anomaly_detector.pkl"
            classifier_path = f"{filepath_prefix}_classifier.pkl"
            
            # Check if files exist before loading
            if Path(anomaly_path).exists():
                self.anomaly_detector = joblib.load(anomaly_path)
                logger.info(f"Anomaly detector loaded from {anomaly_path}")
            
            if Path(classifier_path).exists():
                self.classifier = joblib.load(classifier_path)
                logger.info(f"Classifier loaded from {classifier_path}")
            
            if self.anomaly_detector or self.classifier:
                logger.info("Models loaded successfully")
            else:
                logger.warning("No models were loaded")
            
        except Exception as e:
            logger.error(f"Error loading models: {e}")
            # Set models to None if loading fails
            self.anomaly_detector = None
            self.classifier = None
    
    def get_model_status(self):
        """
        Get the status of loaded models
        """
        return {
            'anomaly_detector_loaded': self.anomaly_detector is not None,
            'classifier_loaded': self.classifier is not None,
            'models_ready': self.anomaly_detector is not None and self.classifier is not None
        }

# Example usage
if __name__ == "__main__":
    # Initialize analyzer
    analyzer = HealthAnalyzer()
    
    # Example sensor data
    sample_data = {
        'dht_temperature': 39.5,
        'dht_humidity': 70.0,
        'ds18b20_temperature': 39.7,
        'heart_rate': 110,
        'spo2': 92,
        'ecg_value': 2048
    }
    
    # Analyze health
    result = analyzer.analyze_complete_health(sample_data)
    print(json.dumps(result, indent=2))
