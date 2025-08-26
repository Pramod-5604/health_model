"""
Training Script for AI Health Monitoring System
Trains machine learning models for anomaly detection and health condition classification
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import numpy as np
import pandas as pd
import joblib
import logging
from datetime import datetime, timedelta
import json
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns

from data_processing.data_processor import HealthDataProcessor
from models.health_analyzer import HealthAnalyzer

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ModelTrainer:
    def __init__(self):
        self.processor = HealthDataProcessor()
        self.analyzer = HealthAnalyzer()
        self.models_dir = os.path.join(os.path.dirname(__file__), '..', 'models', 'trained')
        
        # Create models directory if it doesn't exist
        os.makedirs(self.models_dir, exist_ok=True)
    
    def generate_synthetic_data(self, num_samples=10000):
        """
        Generate synthetic health data for training
        """
        logger.info(f"Generating {num_samples} synthetic health records...")
        
        np.random.seed(42)
        
        # Generate timestamps
        start_time = datetime.now() - timedelta(days=30)
        timestamps = [start_time + timedelta(minutes=i*5) for i in range(num_samples)]
        
        # Generate normal health data
        normal_data = {
            'dht_temperature': np.random.normal(36.8, 0.5, num_samples),
            'dht_humidity': np.random.normal(60, 10, num_samples),
            'ds18b20_temperature': np.random.normal(36.9, 0.3, num_samples),
            'heart_rate': np.random.normal(75, 10, num_samples),
            'spo2': np.random.normal(98, 1, num_samples),
            'ecg_value': np.random.normal(2048, 200, num_samples),
            'timestamp': timestamps,  # Use datetime objects directly
            'device_id': ['ESP32_HEALTH_MONITOR_001'] * num_samples
        }
        
        # Add some anomalies
        anomaly_indices = np.random.choice(num_samples, size=int(num_samples * 0.1), replace=False)
        
        # Fever cases
        fever_indices = anomaly_indices[:len(anomaly_indices)//4]
        normal_data['dht_temperature'][fever_indices] = np.random.normal(39.5, 0.5, len(fever_indices))
        normal_data['ds18b20_temperature'][fever_indices] = np.random.normal(39.7, 0.3, len(fever_indices))
        
        # High heart rate cases
        hr_indices = anomaly_indices[len(anomaly_indices)//4:len(anomaly_indices)//2]
        normal_data['heart_rate'][hr_indices] = np.random.normal(120, 15, len(hr_indices))
        
        # Low SpO2 cases
        spo2_indices = anomaly_indices[len(anomaly_indices)//2:3*len(anomaly_indices)//4]
        normal_data['spo2'][spo2_indices] = np.random.normal(92, 2, len(spo2_indices))
        
        # High humidity cases
        humidity_indices = anomaly_indices[3*len(anomaly_indices)//4:]
        normal_data['dht_humidity'][humidity_indices] = np.random.normal(85, 5, len(humidity_indices))
        
        # Create DataFrame
        df = pd.DataFrame(normal_data)
        
        # Add feature engineering
        df = self.processor.engineer_features(df)
        
        logger.info(f"Synthetic data generated with {len(anomaly_indices)} anomalies")
        return df
    
    def prepare_training_data(self, df):
        """
        Prepare data for training
        """
        logger.info("Preparing training data...")
        
        # Clean data
        df_clean = self.processor.clean_data(df)
        
        if df_clean is None or df_clean.empty:
            logger.error("No valid data after cleaning")
            return None, None, None
        
        # Prepare ML data
        X, y = self.processor.prepare_ml_data(df_clean)
        
        if X is None or y is None:
            logger.error("Failed to prepare ML data")
            return None, None, None
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        logger.info(f"Training set: {X_train.shape[0]} samples")
        logger.info(f"Test set: {X_test.shape[0]} samples")
        logger.info(f"Feature count: {X_train.shape[1]}")
        
        return X_train, X_test, y_train, y_test
    
    def train_models(self, X_train, y_train):
        """
        Train all models
        """
        logger.info("Training models...")
        
        # Train anomaly detector
        self.analyzer.train_anomaly_detector(X_train)
        
        # Train classifier
        self.analyzer.train_classifier(X_train, y_train)
        
        logger.info("All models trained successfully")
    
    def evaluate_models(self, X_test, y_test):
        """
        Evaluate model performance
        """
        logger.info("Evaluating models...")
        
        results = {}
        
        # Evaluate anomaly detector
        anomaly_predictions = self.analyzer.anomaly_detector.predict(X_test)
        anomaly_scores = self.analyzer.anomaly_detector.decision_function(X_test)
        
        # Convert anomaly predictions to binary (0 for normal, 1 for anomaly)
        anomaly_binary = (anomaly_predictions == -1).astype(int)
        
        # Calculate metrics
        from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
        
        results['anomaly_detector'] = {
            'accuracy': accuracy_score(y_test, anomaly_binary),
            'precision': precision_score(y_test, anomaly_binary, zero_division=0),
            'recall': recall_score(y_test, anomaly_binary, zero_division=0),
            'f1_score': f1_score(y_test, anomaly_binary, zero_division=0)
        }
        
        # Evaluate classifier
        if self.analyzer.classifier:
            classifier_predictions = self.analyzer.classifier.predict(X_test)
            
            results['classifier'] = {
                'accuracy': accuracy_score(y_test, classifier_predictions),
                'precision': precision_score(y_test, classifier_predictions, zero_division=0),
                'recall': recall_score(y_test, classifier_predictions, zero_division=0),
                'f1_score': f1_score(y_test, classifier_predictions, zero_division=0)
            }
        
        # Print results
        for model_name, metrics in results.items():
            logger.info(f"\n{model_name.upper()} Results:")
            for metric, value in metrics.items():
                logger.info(f"  {metric}: {value:.4f}")
        
        return results
    
    def save_models_and_metadata(self, results):
        """
        Save trained models and metadata
        """
        logger.info("Saving models and metadata...")
        
        # Save models
        model_prefix = os.path.join(self.models_dir, 'health_monitor')
        self.analyzer.save_models(model_prefix)
        
        # Save preprocessor
        preprocessor_path = os.path.join(self.models_dir, 'preprocessor.pkl')
        self.processor.save_preprocessor(preprocessor_path)
        
        # Save metadata
        metadata = {
            'training_date': datetime.now().isoformat(),
            'model_versions': {
                'anomaly_detector': '1.0.0',
                'classifier': '1.0.0',
                'preprocessor': '1.0.0'
            },
            'performance_metrics': results,
            'feature_count': len(self.processor.feature_columns),
            'training_samples': 'synthetic_data'
        }
        
        metadata_path = os.path.join(self.models_dir, 'metadata.json')
        with open(metadata_path, 'w') as f:
            json.dump(metadata, f, indent=2)
        
        logger.info(f"Models and metadata saved to {self.models_dir}")
    
    def create_training_report(self, results, X_train, X_test):
        """
        Create a comprehensive training report
        """
        report_path = os.path.join(self.models_dir, 'training_report.txt')
        
        with open(report_path, 'w') as f:
            f.write("AI Health Monitoring System - Training Report\n")
            f.write("=" * 50 + "\n\n")
            f.write(f"Training Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n")
            
            f.write("Dataset Information:\n")
            f.write(f"  Training samples: {X_train.shape[0]}\n")
            f.write(f"  Test samples: {X_test.shape[0]}\n")
            f.write(f"  Features: {X_train.shape[1]}\n\n")
            
            f.write("Model Performance:\n")
            for model_name, metrics in results.items():
                f.write(f"\n{model_name.upper()}:\n")
                for metric, value in metrics.items():
                    f.write(f"  {metric}: {value:.4f}\n")
            
            f.write("\nFeature Engineering:\n")
            f.write(f"  Base features: {', '.join(self.processor.feature_columns)}\n")
            f.write("  Additional features: rolling statistics, time-based features, health indicators\n")
        
        logger.info(f"Training report saved to {report_path}")
    
    def run_training_pipeline(self):
        """
        Run the complete training pipeline
        """
        logger.info("Starting training pipeline...")
        
        try:
            # Generate synthetic data
            df = self.generate_synthetic_data()
            
            # Prepare training data
            X_train, X_test, y_train, y_test = self.prepare_training_data(df)
            
            if X_train is None:
                logger.error("Failed to prepare training data")
                return False
            
            # Train models
            self.train_models(X_train, y_train)
            
            # Evaluate models
            results = self.evaluate_models(X_test, y_test)
            
            # Save models and metadata
            self.save_models_and_metadata(results)
            
            # Create training report
            self.create_training_report(results, X_train, X_test)
            
            logger.info("Training pipeline completed successfully!")
            return True
            
        except Exception as e:
            logger.error(f"Error in training pipeline: {e}")
            return False

def main():
    """
    Main function to run training
    """
    trainer = ModelTrainer()
    
    success = trainer.run_training_pipeline()
    
    if success:
        print("\n✅ Training completed successfully!")
        print(f"Models saved to: {trainer.models_dir}")
    else:
        print("\n❌ Training failed!")
        sys.exit(1)

if __name__ == "__main__":
    main()
