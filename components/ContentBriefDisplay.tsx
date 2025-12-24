
import React from 'react';
import { ContentBrief } from '../types';

interface ContentBriefDisplayProps {
  brief: ContentBrief;
}

const ContentBriefDisplay: React.FC<ContentBriefDisplayProps> = ({ brief }) => {
  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-indigo-50 rounded-lg">
            <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Content Planning Brief</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 border-b border-slate-100 pb-8">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Target Title</h4>
            <p className="text-xl font-semibold text-slate-800">{brief.title}</p>
          </div>
          <div className="flex gap-8">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Target Audience</h4>
              <p className="text-sm font-medium text-slate-700">{brief.targetAudience}</p>
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Tone of Voice</h4>
              <p className="text-sm font-medium text-slate-700">{brief.tone}</p>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            Article Outline (H2/H3 Structure)
          </h4>
          <div className="space-y-6">
            {brief.outline.map((section, idx) => (
              <div key={idx} className="relative pl-6 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:bg-indigo-100 before:rounded-full">
                <h5 className="font-bold text-slate-800 mb-2">{section.heading}</h5>
                <ul className="space-y-1.5">
                  {section.points.map((point, pIdx) => (
                    <li key={pIdx} className="text-sm text-slate-600 flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0"></span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentBriefDisplay;
