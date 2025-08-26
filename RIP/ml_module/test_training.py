#!/usr/bin/env python3
"""
Comprehensive test script for train_models.py
Tests various scenarios and edge cases
"""

import sys
import os
import numpy as np
import pandas as pd
from datetime import datetime
import tempfile
import shutil

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from training.train_models import ModelTrainer
from data_processing.data_processor import HealthDataProcessor
from models.health_analyzer import HealthAnalyzer

def test_model_trainer_initialization():
    """Test ModelTrainer initialization"""
    print("🧪 Testing ModelTrainer initialization...")
    try:
        trainer = ModelTrainer()
        assert trainer.processor is not None
        assert trainer.analyzer is not None
        assert os.path.exists(trainer.models_dir)
        print("✅ ModelTrainer initialization - PASSED")
        return True
    except Exception as e:
        print(f"❌ ModelTrainer initialization - FAILED: {e}")
        return False

def test_synthetic_data_generation():
    """Test synthetic data generation"""
    print("\n🧪 Testing synthetic data generation...")
    try:
        trainer = ModelTrainer()
        
        # Test with small dataset
        df_small = trainer.generate_synthetic_data(100)
        assert df_small is not None
        assert len(df_small) > 0
        assert 'timestamp' in df_small.columns
        assert 'dht_temperature' in df_small.columns
        
        # Test with different sizes
        df_medium = trainer.generate_synthetic_data(1000)
        assert len(df_medium) > len(df_small)
        
        print("✅ Synthetic data generation - PASSED")
        return True
    except Exception as e:
        print(f"❌ Synthetic data generation - FAILED: {e}")
        return False

def test_data_preparation():
    """Test data preparation pipeline"""
    print("\n🧪 Testing data preparation...")
    try:
        trainer = ModelTrainer()
        df = trainer.generate_synthetic_data(500)
        
        X_train, X_test, y_train, y_test = trainer.prepare_training_data(df)
        
        assert X_train is not None
        assert X_test is not None
        assert y_train is not None
        assert y_test is not None
        assert len(X_train) > len(X_test)  # Training set should be larger
        assert X_train.shape[1] == X_test.shape[1]  # Same number of features
        
        print("✅ Data preparation - PASSED")
        return True
    except Exception as e:
        print(f"❌ Data preparation - FAILED: {e}")
        return False

def test_model_training():
    """Test model training"""
    print("\n🧪 Testing model training...")
    try:
        trainer = ModelTrainer()
        df = trainer.generate_synthetic_data(500)
        X_train, X_test, y_train, y_test = trainer.prepare_training_data(df)
        
        # Train models
        trainer.train_models(X_train, y_train)
        
        # Check if models are trained
        assert trainer.analyzer.anomaly_detector is not None
        assert trainer.analyzer.classifier is not None
        
        print("✅ Model training - PASSED")
        return True
    except Exception as e:
        print(f"❌ Model training - FAILED: {e}")
        return False

def test_model_evaluation():
    """Test model evaluation"""
    print("\n🧪 Testing model evaluation...")
    try:
        trainer = ModelTrainer()
        df = trainer.generate_synthetic_data(500)
        X_train, X_test, y_train, y_test = trainer.prepare_training_data(df)
        trainer.train_models(X_train, y_train)
        
        # Evaluate models
        results = trainer.evaluate_models(X_test, y_test)
        
        assert 'anomaly_detector' in results
        assert 'classifier' in results
        assert 'accuracy' in results['anomaly_detector']
        assert 'precision' in results['anomaly_detector']
        
        print("✅ Model evaluation - PASSED")
        return True
    except Exception as e:
        print(f"❌ Model evaluation - FAILED: {e}")
        return False

def test_edge_cases():
    """Test edge cases"""
    print("\n🧪 Testing edge cases...")
    try:
        trainer = ModelTrainer()
        
        # Test with very small dataset
        df_tiny = trainer.generate_synthetic_data(10)
        assert df_tiny is not None
        
        # Test with empty data handling
        empty_df = pd.DataFrame()
        result = trainer.prepare_training_data(empty_df)
        assert result[0] is None  # Should return None for empty data
        
        print("✅ Edge cases - PASSED")
        return True
    except Exception as e:
        print(f"❌ Edge cases - FAILED: {e}")
        return False

def test_file_operations():
    """Test file saving and loading operations"""
    print("\n🧪 Testing file operations...")
    try:
        # Create temporary directory
        temp_dir = tempfile.mkdtemp()
        
        try:
            trainer = ModelTrainer()
            trainer.models_dir = temp_dir
            
            df = trainer.generate_synthetic_data(200)
            X_train, X_test, y_train, y_test = trainer.prepare_training_data(df)
            trainer.train_models(X_train, y_train)
            results = trainer.evaluate_models(X_test, y_test)
            
            # Test saving
            trainer.save_models_and_metadata(results)
            trainer.create_training_report(results, X_train, X_test)
            
            # Check if files are created
            assert os.path.exists(os.path.join(temp_dir, 'metadata.json'))
            assert os.path.exists(os.path.join(temp_dir, 'training_report.txt'))
            assert os.path.exists(os.path.join(temp_dir, 'preprocessor.pkl'))
            
            print("✅ File operations - PASSED")
            return True
            
        finally:
            # Clean up
            shutil.rmtree(temp_dir)
            
    except Exception as e:
        print(f"❌ File operations - FAILED: {e}")
        return False

def test_full_pipeline():
    """Test the complete training pipeline"""
    print("\n🧪 Testing full training pipeline...")
    try:
        trainer = ModelTrainer()
        success = trainer.run_training_pipeline()
        assert success == True
        
        print("✅ Full pipeline - PASSED")
        return True
    except Exception as e:
        print(f"❌ Full pipeline - FAILED: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Starting comprehensive tests for train_models.py")
    print("=" * 60)
    
    tests = [
        test_model_trainer_initialization,
        test_synthetic_data_generation,
        test_data_preparation,
        test_model_training,
        test_model_evaluation,
        test_edge_cases,
        test_file_operations,
        test_full_pipeline
    ]
    
    passed = 0
    failed = 0
    
    for test in tests:
        if test():
            passed += 1
        else:
            failed += 1
    
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {passed} PASSED, {failed} FAILED")
    
    if failed == 0:
        print("🎉 All tests PASSED! train_models.py is working correctly.")
        return True
    else:
        print("⚠️  Some tests FAILED. Please review the issues above.")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
