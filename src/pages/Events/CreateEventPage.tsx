import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { RootState } from '../../store';
import { addEvent } from '../../store/slices/eventSlice';
import { supabase } from '../../services/supabase';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import EventForm from '../../components/Events/EventForm';
import toast from 'react-hot-toast';

const CreateEventPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  const handleSubmit = async (data: any) => {
    try {
      const newEvent = {
        title: data.title,
        description: data.description,
        date: data.date,
        time: data.time,
        location: data.location,
        price: parseInt(data.price),
        image: data.image,
        organizerid: user?.id || '',
        organizername: user?.name || 'Unknown Organizer',
        category: data.category,
        capacity: parseInt(data.capacity),
        ticketssold: 0,
        status: 'upcoming' as const,
        // Additional fields
        tickettype: data.ticketType || 'paid',
        bookingdeadline: data.bookingDeadline,
        ticketprice: parseInt(data.price),
        totaltickets: parseInt(data.capacity),
        organizeremail: data.organizerEmail || user?.email,
        organizerphone: data.organizerPhone,
        contactphone: data.contactPhone,
        contactemail: data.contactEmail,
        websiteurl: data.websiteUrl,
        eventtype: data.eventType,
        tags: data.tags,
        eventpublic: data.eventPublic !== false,
        showattendeecount: data.showAttendeeCount !== false,
        showremainingtickets: data.showRemainingTickets !== false,
      };

      // Insert into Supabase
      const { data: insertedEvent, error } = await supabase
        .from('events')
        .insert([newEvent])
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Update Redux store
      dispatch(addEvent(insertedEvent));
      toast.success('Event created successfully!');
      navigate('/events');
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event. Please try again.');
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create New Event
          </h1>
          <p className="text-gray-600">
            Fill in the details below to create your event and start selling tickets.
          </p>
        </motion.div>

        <EventForm onSubmit={handleSubmit} />
      </div>
    </DashboardLayout>
  );
};

export default CreateEventPage;