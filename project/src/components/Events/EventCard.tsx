import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, IndianRupee, Edit, Trash2 } from 'lucide-react';
import { Event } from '../../store/slices/eventSlice';
import { format } from 'date-fns';

interface EventCardProps {
  event: Event;
  showActions?: boolean;
  onEdit?: (event: Event) => void;
  onDelete?: (eventId: string) => void;
  simple?: boolean; // New prop for simple card view
}

const EventCard: React.FC<EventCardProps> = ({ 
  event, 
  showActions = false, 
  onEdit, 
  onDelete,
  simple = false 
}) => {
  const eventDate = new Date(event.date);
  const formattedDate = format(eventDate, 'MMM dd, yyyy');

  // Debug log to check showActions
  console.log('EventCard Debug:', {
    eventTitle: event.title,
    showActions,
    eventOrganizerID: event.organizerid
  });

  // Simple card view for front page
  if (simple) {
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg cursor-pointer"
      >
        <Link to={`/events/${event.id}`} className="block">
          <div className="relative">
            <img
              src={event.image}
              alt={event.title}
              className="w-full h-64 object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
              <h3 className="text-xl font-bold text-white mb-2">
                {event.title}
              </h3>
              <div className="flex items-center text-white/90 text-sm">
                <Calendar className="w-4 h-4 mr-2" />
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg"
    >
      <div className="relative">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            event.status === 'upcoming' ? 'bg-green-100 text-green-800' :
            event.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
            event.status === 'completed' ? 'bg-gray-100 text-gray-800' :
            'bg-red-100 text-red-800'
          }`}>
            {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
          </span>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold text-gray-800 line-clamp-2">
            {event.title}
          </h3>
          <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {event.category}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {event.description}
        </p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600">
            <Calendar className="w-4 h-4 mr-2" />
            <span>{formattedDate} at {event.time}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <MapPin className="w-4 h-4 mr-2" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Users className="w-4 h-4 mr-2" />
            <span>{event.capacity - event.ticketssold} tickets available</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <IndianRupee className="w-5 h-5 text-green-600" />
            <span className="text-2xl font-bold text-green-600">
              {event.price.toLocaleString()}
            </span>
          </div>
          <Link
            to={`/events/${event.id}`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
          >
            View Details
          </Link>
        </div>

        {showActions && (
          <div className="flex space-x-2 mt-4 pt-4 border-t">
            <button
              onClick={() => onEdit?.(event)}
              className="flex-1 bg-blue-100 hover:bg-blue-200 text-blue-700 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </button>
            <button 
              onClick={() => onDelete?.(event.id)}
              className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default EventCard;