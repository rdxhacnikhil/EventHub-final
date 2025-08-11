import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import dayjs from 'dayjs';

const EventsChart: React.FC = () => {
  const events = useSelector((state: RootState) => state.events.events);
  const tickets = useSelector((state: RootState) => state.tickets.tickets);

  // Prepare monthly data
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = dayjs().year();
  const monthlyData = months.map((month, idx) => {
  const eventsCount = events.filter(e => dayjs(e.date).year() === currentYear && dayjs(e.date).month() === idx).length;
  const ticketsCount = tickets.filter(t => dayjs(t.purchaseDate).year() === currentYear && dayjs(t.purchaseDate).month() === idx && t.status === 'confirmed').length;
  return { month, events: eventsCount, tickets: ticketsCount };
  });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">Events & Tickets</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="events" fill="#3B82F6" name="Events" />
            <Bar dataKey="tickets" fill="#10B981" name="Tickets Sold" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default EventsChart;