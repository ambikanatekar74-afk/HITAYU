import React from 'react';
import { motion } from 'framer-motion';
import { Users, Activity, HeartPulse, Stethoscope } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', patients: 40 },
  { name: 'Tue', patients: 30 },
  { name: 'Wed', patients: 20 },
  { name: 'Thu', patients: 27 },
  { name: 'Fri', patients: 18 },
  { name: 'Sat', patients: 23 },
  { name: 'Sun', patients: 34 },
];

const stats = [
  { name: 'Total Patients', value: '1,234', icon: Users, change: '+12%', changeType: 'positive' },
  { name: 'Predictions Today', value: '42', icon: Activity, change: '+5.4%', changeType: 'positive' },
  { name: 'Critical Cases', value: '3', icon: HeartPulse, change: '-2.1%', changeType: 'negative' },
  { name: 'Specialists Available', value: '18', icon: Stethoscope, change: '0%', changeType: 'neutral' },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item, index) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{item.name}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{item.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${
                item.changeType === 'positive' ? 'bg-emerald-50 text-emerald-600' :
                item.changeType === 'negative' ? 'bg-rose-50 text-rose-600' :
                'bg-slate-50 text-slate-600'
              }`}>
                <item.icon className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className={`font-medium ${
                item.changeType === 'positive' ? 'text-emerald-600' :
                item.changeType === 'negative' ? 'text-rose-600' :
                'text-slate-600'
              }`}>
                {item.change}
              </span>
              <span className="text-slate-500 ml-2">from last month</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Patient Volume</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="patients" fill="#14b8a6" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Predictions</h2>
          <div className="space-y-4">
            {[
              { id: 1, patient: 'John Doe', disease: 'COVID-19', severity: 'Critical', time: '2 hours ago' },
              { id: 2, patient: 'Jane Smith', disease: 'Migraine', severity: 'Moderate', time: '4 hours ago' },
              { id: 3, patient: 'Mike Johnson', disease: 'Common Cold', severity: 'Low', time: '5 hours ago' },
            ].map((record) => (
              <div key={record.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                <div>
                  <p className="font-medium text-slate-900">{record.patient}</p>
                  <p className="text-sm text-slate-500">{record.disease} • {record.time}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  record.severity === 'Critical' ? 'bg-rose-100 text-rose-700' :
                  record.severity === 'Moderate' ? 'bg-amber-100 text-amber-700' :
                  'bg-emerald-100 text-emerald-700'
                }`}>
                  {record.severity}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
