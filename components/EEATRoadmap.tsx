
import React from 'react';
import { EEATStep } from '../types';

interface EEATRoadmapProps {
  roadmap: EEATStep[];
}

const EEATRoadmap: React.FC<EEATRoadmapProps> = ({ roadmap }) => {
  const getIcon = (pillar: string) => {
    switch (pillar) {
      case 'Experience': return '✨';
      case 'Expertise': return '🎓';
      case 'Authoritativeness': return '🏆';
      case 'Trustworthiness': return '🛡️';
      default: return '📍';
    }
  };

  const getBg = (pillar: string) => {
    switch (pillar) {
      case 'Experience': return 'bg-amber-50 border-amber-200';
      case 'Expertise': return 'bg-blue-50 border-blue-200';
      case 'Authoritativeness': return 'bg-purple-50 border-purple-200';
      case 'Trustworthiness': return 'bg-emerald-50 border-emerald-200';
      default: return 'bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4 duration-500">
      {roadmap.map((step, idx) => (
        <div key={idx} className={`p-6 rounded-3xl border ${getBg(step.pillar)} shadow-sm transition-transform hover:-translate-y-1`}>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">{getIcon(step.pillar)}</span>
            <h3 className="text-lg font-bold text-slate-800">{step.pillar}</h3>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Required Action</p>
              <p className="text-slate-700 font-medium leading-relaxed">{step.action}</p>
            </div>
            <div className="pt-3 border-t border-slate-200/50">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">Impact</p>
              <p className="text-slate-600 text-sm italic">"{step.benefit}"</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default EEATRoadmap;
