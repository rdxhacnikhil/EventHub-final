import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Ticket, Download, Share2 } from 'lucide-react';
import QRCode from 'react-qr-code';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { supabase } from '../services/supabase';

const TicketDetailsPage: React.FC = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTicket = async () => {
      if (!ticketId) return;
      
      const { data, error } = await supabase
        .from('tickets')
        .select('*, event:eventid (*)')
        .eq('id', ticketId)
        .single();
        
      if (!error && data) {
        setTicket(data);
      }
      setLoading(false);
    };
    
    fetchTicket();
  }, [ticketId]);

  const handleDownload = () => {
    // Implementation for downloading ticket as PDF
    console.log('Download ticket');
  };

  const handleShare = () => {
    // Implementation for sharing ticket
    console.log('Share ticket');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="text-gray-500">Loading ticket details...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!ticket) {
    return (
      <DashboardLayout>
        <div className="text-center py-16">
          <Ticket className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Ticket Not Found</h2>
          <p className="text-gray-600 mb-6">The ticket you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/my-bookings')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            Back to Bookings
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold mb-2">{ticket.eventtitle}</h1>
                <div className="flex items-center space-x-4 text-blue-100">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{ticket.eventdate || 'Date TBD'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{ticket.event?.location || 'Location TBD'}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-blue-100">Ticket ID</div>
                <div className="font-mono font-bold">{ticket.id}</div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Ticket Info */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">Ticket Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantity:</span>
                    <span className="font-medium">{ticket.quantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Amount:</span>
                    <span className="font-bold text-green-600">₹{ticket.totalamount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Status:</span>
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      Completed
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Booking Date:</span>
                    <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-3">
                <button
                  onClick={handleDownload}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
                <button
                  onClick={handleShare}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Right Column - QR Code */}
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-4">Entry QR Code</h3>
              <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg">
                <QRCode value={ticket.ticketCode || ticket.id} size={200} />
              </div>
              <p className="text-sm text-gray-500 mt-3">
                Show this QR code at the event entrance
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default TicketDetailsPage;