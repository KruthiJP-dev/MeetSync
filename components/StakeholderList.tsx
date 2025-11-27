import React from 'react';
import { Stakeholder } from '../types';
import { Users } from 'lucide-react';

interface StakeholderListProps {
  stakeholders: Stakeholder[];
}

export const StakeholderList: React.FC<StakeholderListProps> = ({ stakeholders }) => {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4 text-zinc-400 uppercase text-xs font-bold tracking-wider">
        <Users className="w-4 h-4" />
        <h3>Key Stakeholders</h3>
      </div>
      
      <div className="flex flex-wrap gap-3">
        {stakeholders.map((person, idx) => (
          <div 
            key={idx} 
            className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 pr-4 pl-1 py-1 rounded-full hover:border-zinc-700 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-inner">
              {person.name.charAt(0)}
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-medium text-zinc-200">{person.name}</span>
              <span className="text-[10px] text-zinc-500 mt-0.5">{person.role}</span>
            </div>
          </div>
        ))}
        {stakeholders.length === 0 && (
            <span className="text-sm text-zinc-600 italic">No stakeholders identified yet.</span>
        )}
      </div>
    </div>
  );
};