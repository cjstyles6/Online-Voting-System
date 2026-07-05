import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export function CandidateSelectionCard({ candidate, isSelected, onSelect }) {
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => onSelect(candidate.id)}
      className={cn(
        "relative w-full text-left p-6 rounded-2xl border-2 transition-all duration-200",
        "bg-white/60 backdrop-blur-md",
        isSelected 
          ? "border-blue-600 shadow-lg shadow-blue-500/10 ring-2 ring-blue-600/20" 
          : "border-slate-200 hover:border-blue-300 hover:shadow-md"
      )}
    >
      {isSelected && (
        <div className="absolute top-4 right-4 bg-blue-600 text-white p-1 rounded-full shadow-sm">
          <Check className="w-4 h-4" />
        </div>
      )}
      
      <div className="flex items-center space-x-4 mb-4">
        <img 
          src={candidate.image} 
          alt={candidate.name} 
          className="w-16 h-16 rounded-full object-cover border border-slate-200"
        />
        <div>
          <h3 className="font-bold text-lg text-slate-800">{candidate.name}</h3>
          <p className="text-sm font-medium text-slate-500">{candidate.course}</p>
        </div>
      </div>
      
      <div className="space-y-3">
        <div>
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Manifesto</h4>
          <p className="text-sm text-slate-600 line-clamp-2 italic">"{candidate.manifesto}"</p>
        </div>
        
        {candidate.experience && (
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Experience</h4>
            <div className="flex flex-wrap gap-2">
              {candidate.experience.map((exp, i) => (
                <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                  {exp}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.button>
  );
}
