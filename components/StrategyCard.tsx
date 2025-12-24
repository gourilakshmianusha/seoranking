
import React from 'react';
import { StrategyStep } from '../types';

interface StrategyCardProps {
  step: StrategyStep;
  index: number;
}

const StrategyCard: React.FC<StrategyCardProps> = ({ step, index }) => {
  const getPriorityBadge = (p: string) => {
    switch (p.toLowerCase()) {
      case 'high': return 'bg-rose-500 text-white';
      case 'medium': return 'bg-amber-500 text-white';
      default: return 'bg-emerald-500 text-white';
    }
  };

  return (
    <div className="flex gap-4 p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex-shrink-0 w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-lg">
        {index + 1}
      </div>
      <div className="flex-grow">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-slate-800 text-lg">{step.title}</h3>
          <span className={`text-[10px] uppercase tracking-wider font-black px-2 py-0.5 rounded ${getPriorityBadge(step.priority)}`}>
            {step.priority} Priority
          </span>
        </div>
        <p className="text-slate-600 leading-relaxed text-sm">
          {step.description}
        </p>
      </div>
    </div>
  );
};

export default StrategyCard;
