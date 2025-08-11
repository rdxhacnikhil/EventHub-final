import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { QrCode, CheckCircle, XCircle } from 'lucide-react';
import DashboardLayout from '../components/Layout/DashboardLayout';

const ScanQRCodePage: React.FC = () => {
  const [scanResult, setScanResult] = useState<string>('');
  const [isValidTicket, setIsValidTicket] = useState<boolean | null>(null);

  const handleScan = (ticketId: string) => {
    setScanResult(ticketId);
    // Mock validation - in real app, validate against database
    setIsValidTicket(Math.random() > 0.3); // 70% chance of valid ticket
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm p-8"
        >
          <div className="text-center mb-8">
            <QrCode className="w-16 h-16 mx-auto mb-4 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">QR Code Scanner</h1>
            <p className="text-gray-600">Scan ticket QR codes to validate entry</p>
          </div>

          <div className="space-y-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <p className="text-gray-500 mb-4">Camera scanner would be integrated here</p>
              <button
                onClick={() => handleScan('DEMO-TICKET-123')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Demo Scan
              </button>
            </div>

            {scanResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-6 rounded-lg border-2 ${
                  isValidTicket 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-center space-x-3 mb-4">
                  {isValidTicket ? (
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  ) : (
                    <XCircle className="w-8 h-8 text-red-600" />
                  )}
                  <div>
                    <h3 className={`font-bold text-lg ${
                      isValidTicket ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {isValidTicket ? 'Valid Ticket' : 'Invalid Ticket'}
                    </h3>
                    <p className="text-sm text-gray-600">Ticket ID: {scanResult}</p>
                  </div>
                </div>
                
                {isValidTicket ? (
                  <div className="text-sm text-green-700">
                    <p>✓ Ticket verified successfully</p>
                    <p>✓ Entry allowed</p>
                  </div>
                ) : (
                  <div className="text-sm text-red-700">
                    <p>✗ Ticket not found or expired</p>
                    <p>✗ Entry denied</p>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default ScanQRCodePage;