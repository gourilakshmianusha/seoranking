
export interface KeywordData {
  keyword: string;
  volume: string;
  difficulty: number;
  intent: 'Informational' | 'Transactional' | 'Commercial' | 'Navigational';
  cpc: string;
}

export interface ContentBrief {
  title: string;
  outline: { heading: string; points: string[] }[];
  targetAudience: string;
  tone: string;
}

export interface EEATStep {
  pillar: 'Experience' | 'Expertise' | 'Authoritativeness' | 'Trustworthiness';
  action: string;
  benefit: string;
}

export interface SEOReport {
  topic: string;
  websiteType: string;
  keywords: KeywordData[];
  summary: string;
  strategies: StrategyStep[];
  eeatRoadmap: EEATStep[];
  competitors: { name: string; estimatedTraffic: string; strength: string }[];
  groundingSources: { uri: string; title: string }[];
  contentBrief?: ContentBrief;
}

export interface StrategyStep {
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
}
