export interface User {
  id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  isVerified: boolean;
  createdAt: string;
  savedAnalyses?: string[]; // IDs of saved ScamAnalyses
  bookmarks?: string[];     // IDs of bookmarked reports
}

export type RiskLevel = 'SAFE' | 'PROBABLY_SAFE' | 'SUSPICIOUS' | 'LIKELY_SCAM' | 'HIGH_RISK_SCAM';

export type ScamCategory =
  | 'Phishing'
  | 'Investment Scam'
  | 'OTP Fraud'
  | 'Bank Fraud'
  | 'Job Scam'
  | 'Courier Scam'
  | 'Romance Scam'
  | 'Lottery Scam'
  | 'Crypto Scam'
  | 'Impersonation'
  | 'Tech Support Scam'
  | 'Unknown';

export interface WarningSign {
  id: string;
  type: string; // e.g. 'Money request', 'Fake authority', 'Urgent language', etc.
  description: string;
}

export interface SuspiciousSentence {
  text: string;
  explanation: string;
}

export interface ScamAnalysis {
  id: string;
  userId?: string;
  inputText: string;
  riskScore: number; // 0 to 100
  riskLevel: RiskLevel;
  category: ScamCategory;
  confidence: number; // percentage (0 to 100)
  explanation: string; // beginner friendly
  warningSigns: WarningSign[];
  suspiciousSentences: SuspiciousSentence[];
  safetyAdvice: string[];
  urgencyLevel: 'None' | 'Low' | 'Medium' | 'High';
  indicators: {
    moneyRequest: boolean;
    fakeAuthority: boolean;
    grammarIssues: boolean;
    suspiciousLinks: boolean;
    pressureTactics: boolean;
    psychologicalManipulation: boolean;
  };
  createdAt: string;
}

export interface LinkAnalysis {
  id: string;
  userId?: string;
  url: string;
  riskScore: number;
  riskLevel: RiskLevel;
  isHttps: boolean;
  isShortened: boolean;
  isSuspiciousDomain: boolean;
  reasons: string[];
  details: {
    length: number;
    hasTyposquatting: boolean;
    suspiciousKeywords: string[];
    isIpAddressUrl: boolean;
  };
  createdAt: string;
}

export interface CommunityReport {
  id: string;
  message: string;
  category: ScamCategory;
  country: string;
  platform: string; // e.g., WhatsApp, SMS, Discord
  createdAt: string;
  upvotes: number;
  downvotes: number;
  votedUserIds?: string[]; // track who voted
  isFeatured?: boolean;
  reportedBy?: string; // Username or "Anonymous"
}

export interface ScamArticle {
  id: string;
  category: string;
  title: string;
  howItWorks: string;
  warningSigns: string[];
  exampleMessages: string[];
  realStory: string;
  staySafe: string[];
  icon: string; // Lucide icon identifier
}

export interface QuizQuestion {
  id: string;
  scenario: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  createdAt: string;
}
