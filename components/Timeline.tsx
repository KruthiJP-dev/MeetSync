import React from 'react';
import { AgendaItem } from '../types';
import { Clock, User, ArrowDown, Mic } from 'lucide-react';

interface TimelineProps {
  agenda: AgendaItem[];
  totalDuration: number;
}

// Deterministic color generator for speakers
const getSpeakerColor = (name?: string) => {
  if (!name) return 'bg-zinc-600 border-zinc-500';
  const colors = [
    'bg-indigo-500 border-indigo-400', 
    'bg-emerald-500 border-emerald-400', 
    'bg-amber-500 border-amber-400', 
    'bg-rose-500 border-rose-400', 
    'bg-cyan-500 border-cyan-400',
    'bg-violet-500 border-violet-400'
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export const Timeline: React.FC<TimelineProps> = ({ agenda, totalDuration }) => {
  return (
    <div className="relative pl-8 py-2">
        {/* Continuous vertical line */}
        <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-zinc-800 via-zinc-700 to-zinc-800"></div>

        <div className="space-y-8">
            {agenda.map((item, index) => {
                const prevItem = index > 0 ? agenda[index - 1] : null;
                const isNewSpeaker = prevItem && item.speaker !== prevItem.speaker;
                const speakerColor = getSpeakerColor(item.speaker);
                const [bgColor, borderColor] = speakerColor.split(' ');

                return (
                    <div key={index} className="relative group">
                        {/* Visual Cue for Topic/Speaker Transition */}
                        {isNewSpeaker && (
                            <div className="absolute -left-[29px] -top-5 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <div className="bg-zinc-900 text-zinc-500 text-[10px] uppercase font-bold px-1 py-0.5 rounded border border-zinc-800">
                                    Switch
                                </div>
                            </div>
                        )}

                        {/* Node on the timeline */}
                        <div className={`
                            absolute -left-[21px] mt-1.5 w-5 h-5 rounded-full border-4 border-zinc-950 
                            ${bgColor} shadow-[0_0_0_4px_rgba(39,39,42,0.5)] 
                            group-hover:scale-110 transition-transform duration-200 z-10
                            flex items-center justify-center
                        `}>
                            {/* Inner dot for active look */}
                            <div className="w-1.5 h-1.5 bg-white rounded-full opacity-50"></div>
                        </div>
                        
                        <div className="bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 rounded-xl p-5 hover:border-zinc-600 transition-all hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-3">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="text-lg font-semibold text-zinc-100">{item.title}</h4>
                                        {index === 0 && (
                                            <span className="bg-indigo-500/10 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-500/20">
                                                START
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-zinc-400">
                                        <span className="flex items-center gap-1.5 bg-zinc-800 px-2.5 py-1 rounded-md text-zinc-300">
                                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                                            {item.durationMinutes} min
                                        </span>
                                        {item.speaker && (
                                            <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-zinc-950 ${borderColor.replace('border-', 'border-opacity-30 text-opacity-90 ' + bgColor.replace('bg-', 'text-'))} border-opacity-20`}>
                                                <Mic className="w-3.5 h-3.5" />
                                                <span className="font-medium">{item.speaker}</span>
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right hidden sm:block">
                                    <span className="text-xs font-mono text-zinc-600 bg-zinc-950 px-2 py-1 rounded border border-zinc-800">
                                        #{String(index + 1).padStart(2, '0')}
                                    </span>
                                </div>
                            </div>
                            <p className="text-sm text-zinc-400 leading-relaxed border-l-2 border-zinc-800 pl-3">
                                {item.description}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>

        <div className="mt-8 ml-1 flex items-center gap-3 text-sm text-zinc-500">
            <div className="flex flex-col items-center gap-1">
                 <div className="w-0.5 h-4 bg-zinc-800"></div>
                 <div className="w-3 h-3 rounded-full border-2 border-zinc-700 bg-zinc-950"></div>
            </div>
            <span className="font-medium text-zinc-400">Meeting Adjourned • Total time: {totalDuration} min</span>
        </div>
    </div>
  );
};