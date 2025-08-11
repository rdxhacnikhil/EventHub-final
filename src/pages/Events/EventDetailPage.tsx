import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Users,
  IndianRupee,
  Share2,
  Heart,
  ArrowLeft,
  User,
  Star,
  CheckCircle,
  Phone,
} from 'lucide-react';
import { RootState } from '../../store';
import { setEvents } from '../../store/slices/eventSlice';
import { addTicket } from '../../store/slices/ticketSlice';
import { supabase } from '../../services/supabase';
import PaymentModal from '../../components/Payment/PaymentModal';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

// Simple Header Component for public pages
const SimpleHeader: React.FC = () => {
  const { user, signOut } = useAuth();
  const [showProfile, setShowProfile] = useState(false);

  const handleLogout = async () => {
    await signOut();
    setShowProfile(false);
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-800">EventHub</span>
          </Link>
          <div className="flex items-center space-x-4">
            <Link
              to="/events"
              className="text-gray-600 hover:text-gray-800 font-medium"
            >
              Browse Events
            </Link>
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowProfile(!showProfile)}
                  className="flex items-center space-x-2 p-2 hover:bg-gray-100 rounded-lg"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="hidden md:block font-medium text-gray-700">
                    {user?.name}
                  </span>
                </button>

                {showProfile && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-4 border-b">
                      <p className="font-semibold text-gray-800">{user?.name}</p>
                      <p className="text-sm text-gray-500">{user?.email}</p>
                    </div>
                    <div className="py-2">
                      <Link
                        to="/dashboard"
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50 text-gray-700"
                        onClick={() => setShowProfile(false)}
                      >
                        <User className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-50 text-red-600 w-full text-left"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-gray-800 font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const { events } = useSelector((state: RootState) => state.events);
  const { user } = useAuth();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const loadEvents = async () => {
      if (events.length === 0) {
        try {
          const { data: eventsData } = await supabase.from('events').select('*');
          if (eventsData) {
            dispatch(setEvents(eventsData));
          }
        } catch (error) {
          console.error('Error loading events:', error);
        }
      }
    };
    
    loadEvents();

    // Listen for payment success messages from external app
    const handlePaymentMessage = (event: MessageEvent) => {
      if (event.origin !== 'http://localhost:3000') return; // Security check
      
      if (event.data.type === 'PAYMENT_SUCCESS') {
        const { paymentData } = event.data;
        handleTicketPurchase({
          eventId: paymentData.eventId,
          quantity: 1,
          amount: paymentData.amount,
          paymentId: paymentData.paymentId,
          paymentMethod: 'UPI'
        });
        toast.success('Payment completed successfully!');
      } else if (event.data.type === 'PAYMENT_FAILED') {
        toast.error('Payment failed. Please try again.');
      }
    };

    window.addEventListener('message', handlePaymentMessage);
    
    return () => {
      window.removeEventListener('message', handlePaymentMessage);
    };
  }, [dispatch, events.length]);

  const event = events.find(e => e.id === id);

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SimpleHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900">Event not found</h2>
            <p className="text-gray-600 mt-2">The event you're looking for doesn't exist.</p>
            <Link
              to="/events"
              className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formattedDate = format(new Date(event.date), 'MMM dd, yyyy');
  const availableTickets = event.capacity - event.ticketssold;
  const soldPercentage = (event.ticketssold / event.capacity) * 100;

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Event link copied to clipboard!');
  };

  const handleTicketPurchase = async (paymentData: any) => {
    try {
      console.log('Payment data received:', paymentData);
      
      const newTicket = {
        eventid: event.id,
        eventtitle: event.title,
        userid: user?.id,
        username: user?.name || 'Guest',
        useremail: user?.email || '',
        quantity: paymentData.quantity || 1,
        totalamount: paymentData.totalAmount || paymentData.amount || event.price,
      };

      console.log('Inserting ticket:', newTicket);

      const { error } = await supabase.from('tickets').insert(newTicket);
      
      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      dispatch(addTicket(newTicket as any));
      toast.success('Ticket purchased successfully!');
      setShowPaymentModal(false);
    } catch (error: any) {
      console.error('Error purchasing ticket:', error);
      toast.error(error.message || 'Failed to purchase ticket');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <SimpleHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <Link
          to="/"
          className="inline-flex items-center text-gray-600 hover:text-gray-800 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        {/* Event Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
        >
          <div className="relative">
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-80 md:h-96 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
            
            <div className="absolute top-6 right-6 flex space-x-3">
              <button
                onClick={() => setIsLiked(!isLiked)}
                className={`p-3 rounded-full backdrop-blur-md ${
                  isLiked ? 'bg-red-500 text-white' : 'bg-white/20 text-white'
                } hover:scale-110 transition-all duration-300 shadow-lg`}
              >
                <Heart className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={handleShare}
                className="p-3 bg-white/20 backdrop-blur-md text-white rounded-full hover:scale-110 transition-all duration-300 shadow-lg"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
            
            <div className="absolute bottom-6 left-6 flex items-center space-x-4">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-md ${
                event.status === 'upcoming' ? 'bg-green-500/20 text-green-100 border border-green-400/30' :
                event.status === 'ongoing' ? 'bg-blue-500/20 text-blue-100 border border-blue-400/30' :
                event.status === 'completed' ? 'bg-gray-500/20 text-gray-100 border border-gray-400/30' :
                'bg-red-500/20 text-red-100 border border-red-400/30'
              }`}>
                {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
              </span>
              <div className="flex items-center text-white">
                <Star className="w-5 h-5 fill-current text-yellow-400" />
                <span className="ml-1 font-semibold">4.8</span>
                <span className="ml-1 text-gray-300">(128 reviews)</span>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-8">
              <div className="flex-1 max-w-4xl">
                <div className="flex items-center space-x-3 mb-6">
                  <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    {event.category}
                  </span>
                  <span className="text-gray-500">•</span>
                  <span className="text-gray-600 font-medium">
                    {event.organizername}
                  </span>
                </div>

                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                  {event.title}
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{formattedDate}</p>
                      <p className="text-gray-600">{event.time}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <MapPin className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{event.location}</p>
                      <p className="text-gray-600">View on map</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Users className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{event.ticketssold} attending</p>
                      <p className="text-gray-600">{availableTickets} spots left</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <User className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{event.organizername}</p>
                      <p className="text-gray-600">Event Organizer</p>
                    </div>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    About this event
                  </h3>
                  <div className="prose prose-lg max-w-none">
                    <p className="text-gray-700 leading-relaxed text-lg">
                      {event.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Enhanced Ticket Purchase Card */}
              <div className="w-full xl:w-96">
                <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-8 sticky top-24">
                  <div className="text-center mb-6">
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-6 mb-6">
                      <div className="flex items-center justify-center mb-2">
                        <IndianRupee className="w-8 h-8" />
                        <span className="text-4xl font-bold">₹{event.price.toLocaleString()}</span>
                      </div>
                      <p className="text-blue-100">per ticket</p>
                    </div>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-gray-600">Available Tickets</span>
                        <span className="font-bold text-green-600">{availableTickets}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500" 
                          style={{ width: `${soldPercentage}%` }}
                        ></div>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>{event.ticketssold} sold</span>
                        <span>{availableTickets} remaining</span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <button
                        onClick={() => user ? setShowPaymentModal(true) : toast.error('Please login to purchase tickets')}
                        disabled={availableTickets === 0 || event.status !== 'upcoming'}
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg disabled:hover:scale-100 flex items-center justify-center"
                      >
                        {availableTickets === 0 ? (
                          <>
                            <Users className="w-5 h-5 mr-2" />
                            Sold Out
                          </>
                        ) : event.status !== 'upcoming' ? (
                          'Event Not Available'
                        ) : (
                          <>
                            <IndianRupee className="w-5 h-5 mr-2" />
                            Book Now - ₹{event.price.toLocaleString()}
                          </>
                        )}
                      </button>
                      
                      <div className="flex space-x-2">
                        <button className="flex-1 border-2 border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center">
                          <Heart className="w-4 h-4 mr-2" />
                          Save
                        </button>
                        <button 
                          onClick={handleShare}
                          className="flex-1 border-2 border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center"
                        >
                          <Share2 className="w-4 h-4 mr-2" />
                          Share
                        </button>
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-200">
                      <div className="flex items-center text-green-700 mb-2">
                        <CheckCircle className="w-5 h-5 mr-2" />
                        <span className="font-semibold">Secure Booking</span>
                      </div>
                      <ul className="text-sm text-green-600 space-y-1">
                        <li>• Instant confirmation</li>
                        <li>• 100% secure payment</li>
                        <li>• Easy cancellation policy</li>
                        <li>• Customer support 24/7</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Detailed Information Tables */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Event Information Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Event Details
              </h3>
            </div>
            <div className="p-4">
              <table className="w-full">
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Event Name</td>
                    <td className="py-3 text-sm text-gray-900">{event.title}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Category</td>
                    <td className="py-3 text-sm text-gray-900">{event.category}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Date & Time</td>
                    <td className="py-3 text-sm text-gray-900">{formattedDate}, {event.time}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Status</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        event.status === 'upcoming' ? 'bg-green-100 text-green-800' :
                        event.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                        event.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Organizer</td>
                    <td className="py-3 text-sm text-gray-900">{event.organizername}</td>
                  </tr>
                  <tr>
                    <td className="py-3 text-sm font-medium text-gray-600">Description</td>
                    <td className="py-3 text-sm text-gray-900">{event.description}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Ticket Information Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-green-600 p-4">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <IndianRupee className="w-5 h-5 mr-2" />
                Ticket Information
              </h3>
            </div>
            <div className="p-4">
              <table className="w-full">
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Ticket Price</td>
                    <td className="py-3 text-sm font-semibold text-green-600">₹{event.price.toLocaleString()}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Total Capacity</td>
                    <td className="py-3 text-sm text-gray-900">{event.capacity}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Tickets Sold</td>
                    <td className="py-3 text-sm text-gray-900">{event.ticketssold}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Available</td>
                    <td className="py-3 text-sm text-gray-900">{availableTickets}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Booking Progress</td>
                    <td className="py-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${soldPercentage}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500 mt-1">{soldPercentage.toFixed(1)}% sold</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-sm font-medium text-gray-600">Booking Status</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        availableTickets > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {availableTickets > 0 ? 'Available' : 'Sold Out'}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Venue Information Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                Venue Details
              </h3>
            </div>
            <div className="p-4">
              <table className="w-full">
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Location</td>
                    <td className="py-3 text-sm text-gray-900">{event.location}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Event Date</td>
                    <td className="py-3 text-sm text-gray-900">{formattedDate}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Event Time</td>
                    <td className="py-3 text-sm text-gray-900">{event.time}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Duration</td>
                    <td className="py-3 text-sm text-gray-900">3-4 Hours</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="py-3 text-sm font-medium text-gray-600">Contact</td>
                    <td className="py-3 text-sm text-blue-600">
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 mr-1" />
                        <span>Contact Organizer</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 text-sm font-medium text-gray-600">Accessibility</td>
                    <td className="py-3 text-sm text-gray-900">Wheelchair Accessible</td>
                  </tr>
                </tbody>
              </table>
              <div className="mt-4 pt-4 border-t border-gray-100">
                <button className="w-full bg-purple-100 hover:bg-purple-200 text-purple-700 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center">
                  <MapPin className="w-4 h-4 mr-2" />
                  View on Map
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Similar Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Similar Events
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events
              .filter(e => e.id !== event.id && e.category === event.category)
              .slice(0, 3)
              .map(similarEvent => (
                <div key={similarEvent.id} className="border rounded-lg p-4">
                  <img
                    src={similarEvent.image}
                    alt={similarEvent.title}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                  />
                  <h3 className="font-semibold text-gray-800 mb-2">
                    {similarEvent.title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-green-600 font-semibold">
                      ₹{similarEvent.price.toLocaleString()}
                    </span>
                    <Link
                      to={`/events/${similarEvent.id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        </motion.div>
      </div>

      {/* Payment Modal */}
      {user && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          event={event}
          onSuccess={handleTicketPurchase}
        />
      )}
    </div>
  );
};

export default EventDetailPage;
