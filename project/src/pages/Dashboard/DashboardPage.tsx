import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Users,
  IndianRupee,
  Ticket,
  Plus,
} from 'lucide-react';
import { RootState } from '../../store';
import { setEvents } from '../../store/slices/eventSlice';
import { setTickets } from '../../store/slices/ticketSlice';
import { supabase } from '../../services/supabase';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import StatsCard from '../../components/Dashboard/StatsCard';
import EventsChart from '../../components/Dashboard/EventsChart';
import CategoryChart from '../../components/Dashboard/CategoryChart';

const DashboardPage: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { events } = useSelector((state: RootState) => state.events);
  const { tickets } = useSelector((state: RootState) => state.tickets);
  const [totalEarnings, setTotalEarnings] = React.useState(0);

  useEffect(() => {
    // Load data from Supabase
    const loadData = async () => {
      try {
        // Fetch events
        const { data: eventsData } = await supabase.from('events').select('*');
        console.log('Fetched events:', eventsData);
        if (eventsData) {
          dispatch(setEvents(eventsData));
        }

        // Fetch tickets for current user only (for user-specific data)
        const { data: ticketsData } = await supabase
          .from('tickets')
          .select('*')
          .eq('userid', user?.id);
        console.log('Fetched user tickets:', ticketsData);
        if (ticketsData) {
          dispatch(setTickets(ticketsData));
        }

        // Fetch ALL tickets to calculate total platform earnings
        const { data: allTicketsData } = await supabase
          .from('tickets')
          .select('*');
        console.log('Fetched all tickets for platform earnings:', allTicketsData);
        if (allTicketsData) {
          // Calculate total platform earnings from ALL successful payments
          const totalPlatformEarnings = allTicketsData
            .filter(ticket => ticket.status === 'confirmed') // Only successful payments
            .reduce((sum, ticket) => {
              const amount = ticket.totalamount || ticket.totalAmount || 0;
              console.log(`Platform - Ticket ${ticket.id}: amount = ${amount}`);
              return sum + amount;
            }, 0);
          setTotalEarnings(totalPlatformEarnings);
          console.log('Total Platform Earnings from all successful payments:', totalPlatformEarnings);
          console.log('All successful tickets:', allTicketsData.filter(ticket => ticket.status === 'confirmed'));
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };
    loadData();
  }, [dispatch]);

  // const userEvents = events.filter(event => event.organizerid === user?.id);
  const recentEvents = events.slice(0, 3);
  
  // Calculate top performing events based on actual ticket sales and revenue
  const [topPerformingEvents, setTopPerformingEvents] = React.useState<any[]>([]);

  React.useEffect(() => {
    const calculateTopEvents = async () => {
      if (events.length === 0) return;
      
      try {
        // Get ticket sales data for all events
        const { data: allTicketsData } = await supabase
          .from('tickets')
          .select('*');
        
        if (allTicketsData) {
          // Group tickets by event and calculate performance
          const eventPerformance = events.map(event => {
            const eventTickets = allTicketsData.filter(ticket => 
              ticket.eventid === event.id && ticket.status === 'confirmed'
            );
            
            const totalTicketsSold = eventTickets.reduce((sum, ticket) => sum + (ticket.quantity || 0), 0);
            const totalRevenue = eventTickets.reduce((sum, ticket) => sum + (ticket.totalamount || 0), 0);
            
            return {
              ...event,
              actualTicketsSold: totalTicketsSold,
              actualRevenue: totalRevenue,
              totalBookings: eventTickets.length
            };
          });
          
          // Sort by tickets sold (descending) and take top 5
          const topEvents = eventPerformance
            .filter(event => event.actualTicketsSold > 0) // Only show events with sales
            .sort((a, b) => b.actualTicketsSold - a.actualTicketsSold)
            .slice(0, 5);
            
          setTopPerformingEvents(topEvents);
          console.log('Top performing events:', topEvents);
        }
      } catch (error) {
        console.error('Error calculating top events:', error);
      }
    };
    
    calculateTopEvents();
  }, [events]);

  // Calculate analytics from actual data
  const totalEvents = events.length;
  const confirmedTickets = tickets.filter(ticket => ticket.status === 'confirmed');
  const totalTicketsSold = confirmedTickets.reduce((sum, ticket) => sum + ticket.quantity, 0);
  
  // totalEarnings is now coming from state (calculated from database)
  
  const activeUsers = new Set(confirmedTickets.map(ticket => (ticket as any).userid || ticket.userId)).size;

  const stats = [
    {
      title: 'Total Events',
      value: totalEvents,
      icon: Calendar,
      color: 'bg-blue-500',
      change: { value: 12, type: 'increase' as const },
    },
    {
      title: 'Tickets Sold',
      value: totalTicketsSold.toLocaleString(),
      icon: Ticket,
      color: 'bg-green-500',
      change: { value: 8, type: 'increase' as const },
    },
    {
      title: 'Total Earnings',
      value: `₹${totalEarnings.toLocaleString()}`,
      icon: IndianRupee,
      color: 'bg-purple-500',
      change: { value: 15, type: 'increase' as const },
    },
    {
      title: 'Active Users',
      value: activeUsers.toLocaleString(),
      icon: Users,
      color: 'bg-orange-500',
      change: { value: 5, type: 'increase' as const },
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-gray-600 mt-2">
              Here's what's happening with your events today.
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              to="/events/create"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Link>
            <Link
              to="/events"
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold transition-colors"
            >
              View All Events
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <StatsCard {...stat} />
            </motion.div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <EventsChart />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <CategoryChart />
          </motion.div>
        </div>

        {/* Recent Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Recent Events</h2>
              <Link 
                to="/events"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                View All
              </Link>
            </div>
            
            {/* Events Details in Row */}
            <div className="space-y-4">
              {recentEvents.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link 
                        to={`/events/${event.id}`}
                        className="block hover:text-blue-600 transition-colors"
                      >
                        <h3 className="font-semibold text-gray-800 truncate">
                          {event.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {new Date(event.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })} • {event.location}
                        </p>
                      </Link>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6 text-sm">
                    <div className="text-center">
                      <p className="font-semibold text-gray-800">{event.ticketssold}</p>
                      <p className="text-gray-600">Sold</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-green-600">₹{event.price}</p>
                      <p className="text-gray-600">Price</p>
                    </div>
                    <div className="text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        event.status === 'upcoming' ? 'bg-green-100 text-green-800' :
                        event.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                        event.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {event.status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {/* Add New Event Card */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: recentEvents.length * 0.1 }}
              >
                <Link to="/create-event">
                  <div className="flex items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all duration-300 group">
                    <Plus className="w-6 h-6 text-gray-400 group-hover:text-blue-500 mr-3" />
                    <span className="text-gray-500 group-hover:text-blue-600 font-medium">
                      Create New Event
                    </span>
                  </div>
                </Link>
              </motion.div>
            </div>
            
            {recentEvents.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p>No recent events found</p>
                <Link 
                  to="/create-event"
                  className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center mt-2"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Create your first event
                </Link>
              </div>
            )}
          </div>
        </motion.div>

        {/* Top Performing Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Top Performing Events</h2>
              <span className="text-sm text-gray-500">Based on ticket sales</span>
            </div>
            
            {topPerformingEvents.length > 0 ? (
              <div className="space-y-4">
                {topPerformingEvents.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        index === 0 ? 'bg-yellow-100' :
                        index === 1 ? 'bg-gray-100' :
                        index === 2 ? 'bg-orange-100' :
                        'bg-blue-100'
                      }`}>
                        <span className={`font-bold text-lg ${
                          index === 0 ? 'text-yellow-600' :
                          index === 1 ? 'text-gray-600' :
                          index === 2 ? 'text-orange-600' :
                          'text-blue-600'
                        }`}>
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                        </span>
                      </div>
                      <div className="flex-1">
                        <Link 
                          to={`/events/${event.id}`}
                          className="block hover:text-blue-600 transition-colors"
                        >
                          <h3 className="font-semibold text-gray-800">{event.title}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                            <span>{event.actualTicketsSold} tickets sold</span>
                            <span>•</span>
                            <span>{event.totalBookings} bookings</span>
                            <span>•</span>
                            <span className="capitalize">{event.status}</span>
                          </div>
                        </Link>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-green-600">
                        ₹{event.actualRevenue.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">Revenue</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p>No ticket sales data available</p>
                <p className="text-sm mt-1">Events will appear here once tickets are sold</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;