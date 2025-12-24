
import React from 'react';
import { KeywordData } from '../types';

interface KeywordTableProps {
  keywords: KeywordData[];
}

const KeywordTable: React.FC<KeywordTableProps> = ({ keywords }) => {
  const getDifficultyColor = (diff: number) => {
    if (diff < 30) return 'text-emerald-600 bg-emerald-50';
    if (diff < 60) return 'text-amber-600 bg-amber-50';
    return 'text-rose-600 bg-rose-50';
  };

  const getIntentColor = (intent: string) => {
    switch (intent.toLowerCase()) {
      case 'transactional': return 'text-blue-600 bg-blue-50';
      case 'informational': return 'text-purple-600 bg-purple-50';
      case 'commercial': return 'text-indigo-600 bg-indigo-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Keyword</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Search Volume</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Difficulty</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Intent</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-700">CPC</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {keywords.map((kw, idx) => (
            <tr key={idx} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4 text-sm font-medium text-slate-900">{kw.keyword}</td>
              <td className="px-6 py-4 text-sm text-slate-600">{kw.volume}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-md text-xs font-bold ${getDifficultyColor(kw.difficulty)}`}>
                  {kw.difficulty}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-md text-xs font-semibold ${getIntentColor(kw.intent)}`}>
                  {kw.intent}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-slate-600 font-mono">{kw.cpc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default KeywordTable;
