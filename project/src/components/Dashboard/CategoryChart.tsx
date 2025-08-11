import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

const CategoryChart: React.FC = () => {
  const events = useSelector((state: RootState) => state.events.events);
  // Get unique categories and count
  const categoryMap: Record<string, number> = {};
  events.forEach(e => {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + 1;
  });
  const colors = ["#3B82F6", "#10B981", "#F59E42", "#EF4444", "#8B5CF6", "#F472B6"];
  const categoryDistribution = Object.entries(categoryMap).map(([name, value], idx) => ({
    name,
    value,
    color: colors[idx % colors.length],
  }));

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">Events by Category</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryDistribution}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {categoryDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CategoryChart;