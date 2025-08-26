"""
Data Processing Module for AI Health Monitoring System
Handles data preprocessing, feature engineering, and data validation
"""

import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.impute import SimpleImputer
import joblib
import logging
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class HealthDataProcessor:
    def __init__(self):
        self.scaler = StandardScaler()
        self.imputer = SimpleImputer(strategy='mean')
        self.feature_columns = [
            'dht_temperature', 'dht_humidity', 'ds18b20_temperature',
            'heart_rate', 'spo2', 'ecg_value'
        ]
        
    def load_data_from_firebase(self, firebase_data):
        """
        Load and preprocess data from Firebase
        """
        try:
            # Convert Firebase data to DataFrame
            df = pd.DataFrame(firebase_data)
            
            # Convert timestamp to datetime
            df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')
            df = df.sort_values('timestamp')
            
            logger.info(f"Loaded {len(df)} records from Firebase")
            return df
            
        except Exception as e:
            logger.error(f"Error loading data from Firebase: {e}")
            return None
    
    def clean_data(self, df):
        """
        Clean and validate sensor data
        """
        if df is None or df.empty:
            return None
            
        # Remove duplicates
        df = df.drop_duplicates()
        
        # Handle missing values
        df = self._handle_missing_values(df)
        
        # Remove outliers
        df = self._remove_outliers(df)
        
        # Validate sensor ranges
        df = self._validate_sensor_ranges(df)
        
        logger.info(f"Data cleaned: {len(df)} valid records")
        return df
    
    def _handle_missing_values(self, df):
        """
        Handle missing values in sensor data
        """
        # Fill missing values with forward fill, then backward fill
        df = df.fillna(method='ffill').fillna(method='bfill')
        
        # For remaining missing values, use mean imputation
        for col in self.feature_columns:
            if col in df.columns and df[col].isnull().any():
                df[col] = self.imputer.fit_transform(df[[col]])
        
        return df
    
    def _remove_outliers(self, df):
        """
        Remove outliers using IQR method
        """
        # Skip outlier removal if we have very few samples
        if len(df) < 5:
            logger.info("Skipping outlier removal for small dataset")
            return df
            
        for col in self.feature_columns:
            if col in df.columns:
                Q1 = df[col].quantile(0.25)
                Q3 = df[col].quantile(0.75)
                IQR = Q3 - Q1
                
                # Skip if IQR is 0 (all values are the same)
                if IQR == 0:
                    continue
                
                lower_bound = Q1 - 1.5 * IQR
                upper_bound = Q3 + 1.5 * IQR
                
                # Replace outliers with bounds
                df[col] = df[col].clip(lower=lower_bound, upper=upper_bound)
        
        return df
    
    def _validate_sensor_ranges(self, df):
        """
        Validate sensor readings are within expected ranges
        """
        # Temperature ranges (Celsius)
        if 'dht_temperature' in df.columns:
            df = df[(df['dht_temperature'] >= -40) & (df['dht_temperature'] <= 80)]
        
        if 'ds18b20_temperature' in df.columns:
            df = df[(df['ds18b20_temperature'] >= -55) & (df['ds18b20_temperature'] <= 125)]
        
        # Humidity range (0-100%)
        if 'dht_humidity' in df.columns:
            df = df[(df['dht_humidity'] >= 0) & (df['dht_humidity'] <= 100)]
        
        # Heart rate range (30-200 BPM)
        if 'heart_rate' in df.columns:
            df = df[(df['heart_rate'] >= 30) & (df['heart_rate'] <= 200)]
        
        # SpO2 range (70-100%)
        if 'spo2' in df.columns:
            df = df[(df['spo2'] >= 70) & (df['spo2'] <= 100)]
        
        # ECG value range (0-4095 for 12-bit ADC)
        if 'ecg_value' in df.columns:
            df = df[(df['ecg_value'] >= 0) & (df['ecg_value'] <= 4095)]
        
        return df
    
    def engineer_features(self, df):
        """
        Create additional features for better ML performance
        """
        if df is None or df.empty:
            return None
            
        # Time-based features
        df['hour'] = df['timestamp'].dt.hour
        df['day_of_week'] = df['timestamp'].dt.dayofweek
        df['month'] = df['timestamp'].dt.month
        
        # Rolling statistics (only for datasets with enough samples)
        if len(df) >= 5:
            for col in self.feature_columns:
                if col in df.columns:
                    # Rolling mean (5-minute window)
                    df[f'{col}_rolling_mean'] = df[col].rolling(window=min(5, len(df)), min_periods=1).mean()
                    
                    # Rolling std (5-minute window)
                    df[f'{col}_rolling_std'] = df[col].rolling(window=min(5, len(df)), min_periods=1).std()
                    
                    # Rate of change
                    df[f'{col}_rate_of_change'] = df[col].diff()
        else:
            # For small datasets, use simple statistics
            for col in self.feature_columns:
                if col in df.columns:
                    df[f'{col}_rolling_mean'] = df[col].mean()
                    df[f'{col}_rolling_std'] = df[col].std() if len(df) > 1 else 0
                    df[f'{col}_rate_of_change'] = 0  # No change for single point
        
        # Temperature difference
        if 'dht_temperature' in df.columns and 'ds18b20_temperature' in df.columns:
            df['temperature_diff'] = df['dht_temperature'] - df['ds18b20_temperature']
        
        # Heart rate variability (simplified)
        if 'heart_rate' in df.columns:
            if len(df) >= 10:
                df['hrv'] = df['heart_rate'].rolling(window=10, min_periods=1).std()
            else:
                df['hrv'] = df['heart_rate'].std() if len(df) > 1 else 0
        
        # Health status indicators
        df = self._create_health_indicators(df)
        
        logger.info("Feature engineering completed")
        return df
    
    def _create_health_indicators(self, df):
        """
        Create binary health status indicators
        """
        # High temperature indicator
        if 'dht_temperature' in df.columns:
            df['high_temp_alert'] = (df['dht_temperature'] > 38).astype(int)
        
        # Low SpO2 indicator
        if 'spo2' in df.columns:
            df['low_spo2_alert'] = (df['spo2'] < 95).astype(int)
        
        # Abnormal heart rate indicator
        if 'heart_rate' in df.columns:
            df['abnormal_hr_alert'] = ((df['heart_rate'] < 60) | (df['heart_rate'] > 100)).astype(int)
        
        # High humidity indicator
        if 'dht_humidity' in df.columns:
            df['high_humidity_alert'] = (df['dht_humidity'] > 80).astype(int)
        
        return df
    
    def prepare_ml_data(self, df):
        """
        Prepare data for machine learning models
        """
        if df is None or df.empty:
            return None, None
            
        # Select features for ML
        feature_cols = [col for col in df.columns if col not in ['timestamp', 'device_id']]
        
        # Remove any remaining NaN values
        df_clean = df[feature_cols].dropna()
        
        if df_clean.empty:
            logger.warning("No valid data after cleaning")
            return None, None
        
        # Scale features
        X = self.scaler.fit_transform(df_clean)
        
        # Create labels for anomaly detection (simplified)
        y = self._create_anomaly_labels(df_clean)
        
        logger.info(f"ML data prepared: {X.shape[0]} samples, {X.shape[1]} features")
        return X, y
    
    def _create_anomaly_labels(self, df):
        """
        Create labels for anomaly detection based on health indicators
        """
        # Combine all alert indicators
        alert_cols = [col for col in df.columns if 'alert' in col]
        
        if alert_cols:
            # If any alert is active, mark as anomaly
            y = (df[alert_cols].sum(axis=1) > 0).astype(int)
        else:
            # Default: no anomalies
            y = np.zeros(len(df))
        
        return y
    
    def save_preprocessor(self, filepath):
        """
        Save the preprocessor for later use
        """
        preprocessor_data = {
            'scaler': self.scaler,
            'imputer': self.imputer,
            'feature_columns': self.feature_columns
        }
        joblib.dump(preprocessor_data, filepath)
        logger.info(f"Preprocessor saved to {filepath}")
    
    def load_preprocessor(self, filepath):
        """
        Load a saved preprocessor
        """
        try:
            preprocessor_data = joblib.load(filepath)
            self.scaler = preprocessor_data['scaler']
            self.imputer = preprocessor_data['imputer']
            self.feature_columns = preprocessor_data['feature_columns']
            logger.info(f"Preprocessor loaded from {filepath}")
        except Exception as e:
            logger.error(f"Error loading preprocessor: {e}")
    
    def process_realtime_data(self, sensor_data):
        """
        Process real-time sensor data for immediate analysis
        """
        # Convert single record to DataFrame
        df = pd.DataFrame([sensor_data])
        
        # Convert timestamp to datetime if it's a number
        if 'timestamp' in df.columns and pd.api.types.is_numeric_dtype(df['timestamp']):
            df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')
        
        # Clean data
        df = self.clean_data(df)
        
        if df is None or df.empty:
            return None
        
        # Engineer features
        df = self.engineer_features(df)
        
        # Prepare for ML
        X, _ = self.prepare_ml_data(df)
        
        return X[0] if X is not None else None

# Example usage
if __name__ == "__main__":
    # Initialize processor
    processor = HealthDataProcessor()
    
    # Example sensor data
    sample_data = {
        'dht_temperature': 36.5,
        'dht_humidity': 65.0,
        'ds18b20_temperature': 36.7,
        'heart_rate': 75,
        'spo2': 98,
        'ecg_value': 2048,
        'timestamp': datetime.now(),  # Use datetime object directly
        'device_id': 'ESP32_HEALTH_MONITOR_001'
    }
    
    # Process real-time data
    processed_data = processor.process_realtime_data(sample_data)
    print(f"Processed data shape: {processed_data.shape if processed_data is not None else 'None'}")
