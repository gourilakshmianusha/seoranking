
import React, { useState, useCallback, useMemo } from 'react';
import { SEOService } from './services/seoService';
import { SEOReport } from './types';
import KeywordTable from './components/KeywordTable';
import StrategyCard from './components/StrategyCard';
import ContentBriefDisplay from './components/ContentBriefDisplay';
import EEATRoadmap from './components/EEATRoadmap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { GoogleGenAI } from "@google/genai";

type Tab = 'overview' | 'keywords' | 'competitors' | 'strategy' | 'eeat' | 'content';
type WebsiteType = 'Blog' | 'E-commerce' | 'SaaS' | 'Local Business' | 'Personal Brand';

const App: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [websiteType, setWebsiteType] = useState<WebsiteType>('Blog');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<SEOReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  
  const [analyzingDomain, setAnalyzingDomain] = useState<string | null>(null);
  const [domainAnalysis, setDomainAnalysis] = useState<string | null>(null);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const service = new SEOService();
      const data = await service.generateSEOReport(topic, websiteType);
      setReport(data);
      setActiveTab('overview');
    } catch (err) {
      console.error(err);
      setError('Failed to generate SEO report. Check your network or API settings.');
    } finally {
      setLoading(false);
    }
  }, [topic, websiteType]);

  const runDeepAudit = async (domain: string) => {
    setAnalyzingDomain(domain);
    setIsAnalysisLoading(true);
    setDomainAnalysis(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Audit "${domain}" for topic "${topic}" as a "${websiteType}" site. Compare its E-E-A-T metrics and technical depth. Format as concise Markdown.`,
      });
      setDomainAnalysis(response.text || 'No data available.');
    } catch (err) {
      setDomainAnalysis('Error performing audit.');
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'keywords', label: 'Keywords' },
    { id: 'competitors', label: 'Competitors' },
    { id: 'strategy', label: 'Strategy' },
    { id: 'eeat', label: 'E-E-A-T Roadmap' },
    { id: 'content', label: 'Content Brief' },
  ];

  const renderContent = useMemo(() => {
    if (!report) return null;

    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <section className="bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
              <div className="relative z-10 max-w-3xl">
                <div className="flex items-center gap-3 mb-4">
                  <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-[10px] font-black tracking-widest uppercase">
                    {report.websiteType} Focus
                  </span>
                  <span className="inline-block px-3 py-1 bg-indigo-500/50 rounded-full text-[10px] font-black tracking-widest uppercase">
                    2025 Algorithms
                  </span>
                </div>
                <h2 className="text-3xl font-bold mb-4 capitalize">{report.topic}</h2>
                <p className="text-indigo-100 leading-relaxed text-lg">
                  {report.summary}
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <button onClick={() => setActiveTab('strategy')} className="bg-white text-indigo-900 px-6 py-2 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-lg">
                    View Strategy
                  </button>
                  <button onClick={() => setActiveTab('eeat')} className="bg-indigo-700/50 backdrop-blur-sm text-white px-6 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-colors border border-white/10">
                    Authority Roadmap
                  </button>
                </div>
              </div>
              <div className="absolute top-0 right-0 p-8 opacity-10 hidden lg:block rotate-12">
                <svg className="w-80 h-80" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                </svg>
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-slate-800 font-bold">Ranking Difficulty</h4>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Top 5 Keywords</span>
                </div>
                <div className="h-64">
                   <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.keywords.slice(0, 5)}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="keyword" fontSize={10} hide />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} 
                      />
                      <Bar dataKey="difficulty" fill="#6366f1" radius={[8, 8, 0, 0]}>
                        {report.keywords.slice(0, 5).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#a855f7'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
                <h4 className="text-slate-800 font-bold mb-6">Immediate Actions</h4>
                <div className="space-y-4 flex-grow">
                  {report.strategies.slice(0, 3).map((s, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-colors">
                      <div className="w-8 h-8 shrink-0 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                        {i + 1}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800 mb-1">{s.title}</p>
                        <p className="text-xs text-slate-500 line-clamp-2">{s.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={() => setActiveTab('strategy')} className="mt-6 w-full py-3 text-indigo-600 text-sm font-bold hover:bg-indigo-50 rounded-xl transition-colors">
                  View Full Strategy &rarr;
                </button>
              </div>
            </div>
          </div>
        );
      case 'keywords':
        return (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
             <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-3xl mb-4 flex items-center gap-4">
                <div className="text-3xl">🎯</div>
                <div>
                   <h3 className="font-bold text-indigo-900">Tailored for {report.websiteType}</h3>
                   <p className="text-indigo-700 text-sm">These keywords prioritize high-intent traffic suitable for your business model.</p>
                </div>
             </div>
            <KeywordTable keywords={report.keywords} />
          </div>
        );
      case 'competitors':
        return (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {report.competitors.map((comp, idx) => (
                <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-all flex flex-col justify-between group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 -rotate-45 translate-x-12 -translate-y-12 rounded-full"></div>
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase tracking-widest">Comp #{idx+1}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-3 truncate pr-4" title={comp.name}>{comp.name}</h3>
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between items-center px-3 py-2 bg-slate-50 rounded-xl">
                        <span className="text-xs font-bold text-slate-400">Traffic</span>
                        <span className="text-sm font-bold text-slate-700">{comp.estimatedTraffic}</span>
                      </div>
                      <div className="flex justify-between items-center px-3 py-2 bg-slate-50 rounded-xl">
                        <span className="text-xs font-bold text-slate-400">Authority</span>
                        <span className="text-sm font-bold text-emerald-600">{comp.strength}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => runDeepAudit(comp.name)}
                    className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg"
                  >
                    Deep Audit via AI
                  </button>
                </div>
              ))}
            </div>
            
            {analyzingDomain && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
                <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="p-8 border-b border-slate-100 flex items-center justify-between gradient-bg text-white">
                    <div>
                      <h4 className="font-bold text-xl">Competitor Deep Dive</h4>
                      <p className="text-white/70 text-sm">{analyzingDomain} Metrics</p>
                    </div>
                    <button onClick={() => setAnalyzingDomain(null)} className="p-3 hover:bg-white/10 rounded-full transition-colors border border-white/20">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                  <div className="p-10 max-h-[70vh] overflow-y-auto">
                    {isAnalysisLoading ? (
                      <div className="flex flex-col items-center justify-center py-20 space-y-6">
                        <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                        <p className="text-slate-500 font-bold animate-pulse">Running domain extraction & gap analysis...</p>
                      </div>
                    ) : (
                      <div className="prose prose-slate max-w-none">
                        <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-medium bg-slate-50 p-6 rounded-3xl border border-slate-100">
                          {domainAnalysis}
                        </div>
                        <div className="mt-8 flex justify-end">
                          <button onClick={() => setAnalyzingDomain(null)} className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-sm font-bold shadow-xl">Dismiss</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case 'strategy':
        return (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
            <div className="mb-10 text-center">
               <h2 className="text-2xl font-bold text-slate-900 mb-2">Tailored SEO Strategy</h2>
               <p className="text-slate-500">Expert tactics optimized for a <span className="text-indigo-600 font-bold">{report.websiteType}</span> website.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {report.strategies.map((step, idx) => (
                <StrategyCard key={idx} step={step} index={idx} />
              ))}
            </div>
          </div>
        );
      case 'eeat':
        return (
          <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
            <div className="max-w-3xl mx-auto text-center mb-10">
               <h2 className="text-3xl font-bold text-slate-900 mb-4">Building E-E-A-T Roadmap</h2>
               <p className="text-slate-500 leading-relaxed">
                 Google's Search Quality Evaluator Guidelines prioritize <strong>Experience, Expertise, Authoritativeness, and Trustworthiness</strong>. Use this roadmap to dominate the search results by proving you are a legitimate source.
               </p>
            </div>
            <EEATRoadmap roadmap={report.eeatRoadmap} />
          </div>
        );
      case 'content':
        return report.contentBrief ? (
          <ContentBriefDisplay brief={report.contentBrief} />
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100">
            <p className="text-slate-400">No brief available.</p>
          </div>
        );
      default:
        return null;
    }
  }, [activeTab, report, analyzingDomain, domainAnalysis, isAnalysisLoading]);

  return (
    <div className="min-h-screen pb-20 bg-[#f8fafc]">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="font-extrabold text-2xl text-slate-900 tracking-tight">SEOMaster <span className="text-indigo-600">Pro</span></span>
          </div>
          
          <nav className="hidden md:flex gap-1 h-full pt-1">
            {report && navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as Tab)}
                className={`px-4 h-full flex items-center text-xs font-black uppercase tracking-widest transition-all border-b-4 ${
                  activeTab === item.id 
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' 
                    : 'border-transparent text-slate-400 hover:text-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
             <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-slate-200">Upgrade</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 mb-6 tracking-tight">
            Rank Higher <span className="text-indigo-600">Faster.</span>
          </h1>
          <p className="text-slate-500 text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            Tailored SEO analysis that understands your business type and prioritizes E-E-A-T signals.
          </p>
          
          <div className="max-w-4xl mx-auto space-y-4">
             {/* Type Selector */}
             <div className="flex flex-wrap justify-center gap-3">
               {(['Blog', 'E-commerce', 'SaaS', 'Local Business', 'Personal Brand'] as WebsiteType[]).map((type) => (
                 <button
                    key={type}
                    onClick={() => setWebsiteType(type)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all border-2 ${
                      websiteType === type 
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-lg' 
                        : 'border-slate-200 bg-white text-slate-500 hover:border-indigo-300'
                    }`}
                 >
                   {type}
                 </button>
               ))}
             </div>

             <form onSubmit={handleSearch} className="flex gap-2 bg-white p-3 rounded-3xl shadow-2xl border border-slate-100 items-center">
              <div className="flex items-center pl-4 text-slate-400">
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic: e.g. Organic cat supplements"
                className="flex-grow px-4 py-4 text-slate-700 outline-none rounded-2xl text-xl font-medium"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !topic.trim()}
                className={`px-12 py-4 rounded-2xl font-black uppercase tracking-widest text-white transition-all text-sm shadow-xl ${
                  loading ? 'bg-slate-400 cursor-not-allowed' : 'gradient-bg hover:shadow-indigo-500/30 active:scale-95'
                }`}
              >
                {loading ? 'Analyzing...' : 'Generate Report'}
              </button>
            </form>
          </div>
          {error && <p className="mt-6 text-rose-500 text-sm font-black uppercase tracking-widest">{error}</p>}
        </div>

        {loading ? (
           <div className="flex flex-col items-center justify-center py-20 space-y-8">
              <div className="relative">
                <div className="w-24 h-24 border-8 border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-2xl">🤖</div>
              </div>
              <div className="text-center space-y-2">
                <p className="text-slate-800 text-xl font-bold animate-pulse">Gemini 3 Pro is thinking...</p>
                <p className="text-slate-400 text-sm">Crawl mode engaged. Analyzing {websiteType} search intent for "{topic}".</p>
              </div>
           </div>
        ) : report ? (
          <div className="mt-12">
            {renderContent}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-20">
            {[
              { title: 'E-E-A-T First', emoji: '🛡️', desc: 'We don’t just give keywords; we give you the roadmap to become a trusted authority in your niche.' },
              { title: 'Type Specificity', emoji: '🏬', desc: 'An E-commerce strategy is not a Blog strategy. Our AI adapts its logic to your specific business model.' },
              { title: 'Live SERP Intel', emoji: '📡', desc: 'Uses real-time Google Search data to reverse engineer the specific success markers of current winners.' }
            ].map((f, i) => (
              <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group">
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform">{f.emoji}</div>
                <h3 className="text-xl font-black text-slate-900 mb-4">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="mt-40 bg-white border-t border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
           <div className="flex flex-col items-center gap-6">
              <div className="w-12 h-12 gradient-bg rounded-2xl flex items-center justify-center">
                 <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              </div>
              <p className="text-slate-400 font-bold text-sm tracking-widest uppercase">The Intelligent SEO Engine &copy; 2025</p>
              <div className="flex gap-8 text-slate-500 font-black text-xs tracking-widest uppercase">
                 <a href="#" className="hover:text-indigo-600">Privacy</a>
                 <a href="#" className="hover:text-indigo-600">Terms</a>
                 <a href="#" className="hover:text-indigo-600">API Docs</a>
              </div>
           </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
