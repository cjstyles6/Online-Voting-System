import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Clock, Play, FileEdit, XCircle } from 'lucide-react';

const icons = {
  Draft: FileEdit,
  Scheduled: Calendar,
  Active: Play,
  Paused: Clock,
  Completed: CheckCircle,
  Cancelled: XCircle,
};

export default function ElectionTimeline({ currentStatus }) {
  const stages = ['Draft', 'Scheduled', 'Active', 'Completed'];
  const currentIndex = stages.indexOf(currentStatus) !== -1 ? stages.indexOf(currentStatus) : 1;

  return (
    <div className="relative grid gap-4 md:grid-cols-4">
      <div className="absolute left-8 right-8 top-8 hidden h-1 rounded-full bg-slate-200 md:block" />
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${(currentIndex / (stages.length - 1)) * 100}%` }}
        className="absolute left-8 top-8 hidden h-1 rounded-full bg-gradient-to-r from-[#0b2d63] to-cyan-400 md:block"
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />

      {stages.map((stage, index) => {
        const Icon = icons[stage];
        const isPast = index <= currentIndex;
        const isActive = index === currentIndex;

        return (
          <div
            key={stage}
            className={`relative z-10 rounded-2xl border p-4 transition ${
              isActive
                ? 'border-blue-200 bg-blue-50/80 shadow-sm'
                : isPast
                  ? 'border-slate-100 bg-white'
                  : 'border-slate-100 bg-slate-50/70'
            }`}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.15 }}
              className={`flex h-10 w-10 items-center justify-center rounded-2xl shadow-sm ${
                isPast ? 'bg-[#0b2d63] text-white' : 'bg-white text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
            </motion.div>
            <p className={`mt-4 text-sm font-black ${isActive ? 'text-[#0b2d63]' : 'text-slate-700'}`}>
              {stage}
            </p>
            <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">
              {isActive ? 'Current stage' : isPast ? 'Completed stage' : 'Pending stage'}
            </p>
          </div>
        );
      })}
    </div>
  );
}
