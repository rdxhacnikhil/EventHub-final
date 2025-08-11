import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, CreditCard, Download, Eye, Ticket, TrendingUp } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabase';
import QRCode from 'react-qr-code';
import DashboardLayout from '../components/Layout/DashboardLayout';

const MyBookingsPage: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      if (!user) return;
      setLoading(true);
      const { data, error } = await supabase
        .from('tickets')
        .select('*')
        .eq('userid', user.id);
      if (!error && data) {
        setTickets(data);
        console.log('My Bookings - User tickets:', data);
        // Calculate total spent by user
        const totalSpent = data.reduce((sum, ticket) => sum + (ticket.totalamount || 0), 0);
        console.log('Total amount spent by user:', totalSpent);
      }
      setLoading(false);
    };
    fetchTickets();
  }, [user]);

  // Calculate total amount spent - handle both field names
  const totalSpent = tickets.reduce((sum, ticket) => {
    const amount = ticket.totalamount || ticket.totalAmount || 0;
    console.log(`Ticket ${ticket.id}: amount = ${amount}`);
    return sum + amount;
  }, 0);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
            <p className="text-gray-600">Track your event tickets and payment history</p>
          </div>
          
          {tickets.length > 0 && (
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white min-w-[200px]">
              <div className="flex items-center space-x-3 mb-2">
                <TrendingUp className="w-5 h-5" />
                <span className="text-blue-100 font-medium">Total Spent</span>
              </div>
              <div className="text-2xl font-bold">₹{totalSpent.toLocaleString()}</div>
              <div className="text-blue-100 text-sm">{tickets.length} bookings</div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading your bookings...</p>
            </div>
          </div>
        ) : tickets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="bg-gray-50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
              <Ticket className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No bookings yet</h2>
            <p className="text-gray-600 mb-6">Start exploring events and book your first ticket!</p>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors">
              Browse Events
            </button>
          </motion.div>
        ) : (
          <div className="grid gap-6">
            {tickets.map((ticket, index) => (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
              >
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Left Section - Event Details */}
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-2">
                            {ticket.eventtitle}
                          </h3>
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CreditCard className="w-3 h-3 mr-1" />
                            Payment Confirmed
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">
                            ₹{(ticket.totalamount || ticket.totalAmount || 0).toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">{ticket.quantity} tickets</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center space-x-3 text-gray-600">
                          <Calendar className="w-4 h-4 text-blue-500" />
                          <div>
                            <div className="text-sm font-medium">Event Date</div>
                            <div className="text-sm">{ticket.eventdate || 'TBD'}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3 text-gray-600">
                          <Clock className="w-4 h-4 text-green-500" />
                          <div>
                            <div className="text-sm font-medium">Booked On</div>
                            <div className="text-sm">
                              {new Date(ticket.created_at || ticket.id).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3 text-gray-600">
                          <Ticket className="w-4 h-4 text-purple-500" />
                          <div>
                            <div className="text-sm font-medium">Booking ID</div>
                            <div className="text-sm font-mono">{ticket.id.slice(0, 8)}...</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3 text-gray-600">
                          <MapPin className="w-4 h-4 text-red-500" />
                          <div>
                            <div className="text-sm font-medium">Quantity</div>
                            <div className="text-sm">{ticket.quantity} tickets</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Section - QR Code */}
                    <div className="lg:w-48 flex flex-col items-center justify-center bg-gray-50 rounded-xl p-6">
                      <div className="bg-white p-3 rounded-xl shadow-sm mb-4">
                        <QRCode value={ticket.ticketCode || ticket.id} size={120} />
                      </div>
                      <p className="text-xs text-gray-500 text-center mb-4">
                        Show this QR code at venue entrance
                      </p>
                      <div className="flex space-x-2 w-full">
                        <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-xs font-medium transition-colors flex items-center justify-center space-x-1">
                          <Download className="w-3 h-3" />
                          <span>Download</span>
                        </button>
                        <button className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-3 rounded-lg text-xs font-medium transition-colors flex items-center justify-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyBookingsPage;
