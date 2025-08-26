import React from 'react';
import { Pill, Clock, AlertTriangle } from 'lucide-react';

const PrescriptionCard = ({ prescription }) => {
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'border-red-200 bg-red-50';
      case 'moderate':
        return 'border-yellow-200 bg-yellow-50';
      default:
        return 'border-green-200 bg-green-50';
    }
  };

  const getSeverityTextColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'text-red-800';
      case 'moderate':
        return 'text-yellow-800';
      default:
        return 'text-green-800';
    }
  };

  return (
    <div className={`p-4 rounded-lg border ${getSeverityColor(prescription.severity)}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Pill className="h-5 w-5 text-blue-600" />
          <h4 className="font-semibold text-gray-900">{prescription.drug_name}</h4>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityTextColor(prescription.severity)} bg-white`}>
          {prescription.severity}
        </span>
      </div>

      {/* Condition */}
      <div className="mb-3">
        <p className="text-sm text-gray-600">
          <span className="font-medium">Condition:</span> {prescription.condition}
        </p>
      </div>

      {/* Dosage */}
      <div className="mb-3">
        <p className="text-sm text-gray-600">
          <span className="font-medium">Dosage:</span> {prescription.dosage}
        </p>
      </div>

      {/* Prescribed Time */}
      <div className="flex items-center space-x-2 text-xs text-gray-500 mb-3">
        <Clock className="h-4 w-4" />
        <span>
          Prescribed: {new Date(prescription.prescribed_at).toLocaleString()}
        </span>
      </div>

      {/* Warnings */}
      {prescription.warnings && prescription.warnings.length > 0 && (
        <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-yellow-800 mb-1">Warnings:</p>
              <ul className="text-xs text-yellow-700 space-y-1">
                {prescription.warnings.map((warning, index) => (
                  <li key={index}>• {warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      {prescription.instructions && (
        <div className="mt-3">
          <p className="text-xs text-gray-600">
            <span className="font-medium">Instructions:</span> {prescription.instructions}
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-3 pt-2 border-t border-gray-200">
        <p className="text-xs text-gray-500 italic">
          This is an AI-generated prescription. Please consult with a healthcare professional before taking any medication.
        </p>
      </div>
    </div>
  );
};

export default PrescriptionCard;
