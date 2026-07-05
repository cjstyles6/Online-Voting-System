import { motion } from 'framer-motion';
import { Trophy, Medal } from 'lucide-react';

export function WinnerCard({ winner, positionTitle }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-2xl p-6 text-white shadow-xl shadow-blue-900/20 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-6 opacity-10">
        <Trophy className="w-32 h-32" />
      </div>
      
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
        <div className="relative">
          <img src={winner.image} alt={winner.name} className="w-24 h-24 rounded-full border-4 border-yellow-400 object-cover" />
          <div className="absolute -bottom-2 -right-2 bg-yellow-400 text-yellow-900 p-1.5 rounded-full shadow-lg">
            <Medal className="w-5 h-5" />
          </div>
        </div>
        
        <div className="text-center md:text-left">
          <p className="text-blue-200 text-sm font-semibold uppercase tracking-wider mb-1">{positionTitle}</p>
          <h3 className="text-2xl font-bold mb-2">{winner.name}</h3>
          
          <div className="flex gap-4 items-center justify-center md:justify-start">
            <div className="bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
              <span className="text-yellow-400 font-bold">{winner.percentage}%</span>
              <span className="text-blue-200 text-xs ml-1">of votes</span>
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm tracking-wide">
              <span className="font-bold">{winner.votes.toLocaleString()}</span>
              <span className="text-blue-200 text-xs ml-1">votes</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
