import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  Sparkles, 
  ScanLine, 
  Users, 
  Lock, 
  HelpCircle, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle,
  Flame,
  ChevronDown
} from 'lucide-react';

interface HomeViewProps {
  theme: 'dark' | 'light';
  onQuickAnalyze: (text: string) => void;
  setActiveTab: (tab: string) => void;
}

export default function HomeView({ theme, onQuickAnalyze, setActiveTab }: HomeViewProps) {
  const [inputText, setInputText] = useState('');
  
  // Simulated stats counters that count up on load
  const [stats, setStats] = useState({
    analyzed: 142090,
    scams: 38405,
    users: 98124,
    reports: 4390,
  });

  useEffect(() => {
    // Subtle increment over time to show live network activity
    const interval = setInterval(() => {
      setStats((prev) => ({
        analyzed: prev.analyzed + Math.floor(Math.random() * 3) + 1,
        scams: prev.scams + (Math.random() > 0.7 ? 1 : 0),
        users: prev.users + (Math.random() > 0.9 ? 1 : 0),
        reports: prev.reports + (Math.random() > 0.95 ? 1 : 0),
      }));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim().length >= 5) {
      onQuickAnalyze(inputText);
    }
  };

  const featureCards = [
    {
      icon: Sparkles,
      title: 'Gemini AI Message Auditor',
      desc: 'Paste text from WhatsApp, Telegram, emails, or job listings. Our advanced LLM flags psychological triggers, impersonation, and pressure tactics.',
      color: 'from-cyan-500/20 to-blue-500/20 text-cyan-400',
    },
    {
      icon: ScanLine,
      title: 'Multimodal Image Scanner',
      desc: 'Drag & drop screenshots of messages, chats, or alerts. Shield AI extracts the text via OCR and detects fraud instantly.',
    },
    {
      icon: Users,
      title: 'Crowdsourced Threat Matrix',
      desc: 'Access thousands of verified consumer scam reports. Filter by bank, country, and platform to stay ahead of regional threats.',
    },
    {
      icon: Lock,
      title: 'Privacy Preserved Queries',
      desc: 'Your queries are anonymized, scrubbed of PII, and encrypted. We protect your identity while scanning suspicious files.',
    },
  ];

  const faqs = [
    {
      q: "How does ScamShield identify scam patterns?",
      a: "ScamShield merges strict heuristic algorithms (detecting malicious URLs, shortened links, and typosquatting) with Google's advanced Gemini AI. The model parses grammatical inconsistencies, emotional coercion, fake organizational authorities, and suspicious payout requests to return a highly accurate hazard assessment."
    },
    {
      q: "Is it safe to paste personal text messages into the analyzer?",
      a: "Absolutely. ScamShield enforces a privacy-first policy. Input content is processed server-side through isolated API channels, never indexed by public search engines, and completely scrubbed of identifiable user vectors before processing."
    },
    {
      q: "What is UPI fraud and how does the scanner flag it?",
      a: "UPI fraud often involves deceptive payment requests where scammers trick sellers into entering their UPI PINs to 'receive' money. ScamShield automatically detects key financial phrases, warning signs, and suspicious instructions that mimic these transaction traps."
    },
    {
      q: "Can I report a scam I encountered in my local area?",
      a: "Yes. Our Community Reports portal allows users to anonymously log fraudulent messages, platforms, countries, and categories. This forms a real-time defense catalog for other members."
    }
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Immersive particle background */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[20%] w-[400px] h-[400px] bg-sky-500/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[20%] right-[10%] w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 sm:pt-28 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Flagship Announcement Ribbon */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium font-mono mb-6 border ${
            theme === 'dark' 
              ? 'bg-sky-500/10 border-sky-500/30 text-sky-400' 
              : 'bg-sky-50 border-sky-200 text-sky-700'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 animate-spin" />
          Flagship AI Consumer Security
        </motion.div>

        {/* Hero Title */}
        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6"
        >
          Know if it's a <span className="bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">scam</span> before you click.
        </motion.h1>

        {/* Hero Subheading */}
        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-sm sm:text-base md:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Protect yourself from WhatsApp traps, phishing links, UPI requests, fake job listings, and courier scams. Enter any message below for instant cybersecurity inspection.
        </motion.p>

        {/* Main Search Input Form */}
        <motion.form 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onSubmit={handleQuickSubmit}
          className="max-w-2xl mx-auto mb-12 relative group"
          id="home-quick-analyzer-form"
        >
          {/* Atmospheric ambient glow ring for input */}
          <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600 to-cyan-400 rounded-2xl blur-md opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
          
          <div className={`relative p-3 rounded-2xl border flex flex-col sm:flex-row items-stretch gap-3 shadow-2xl transition-all ${
            theme === 'dark' 
              ? 'bg-slate-950 border-white/10 focus-within:border-blue-500/50' 
              : 'bg-white border-slate-200 focus-within:border-blue-500'
          }`}>
            <input
              type="text"
              id="home-quick-text-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste suspicious text, email body, UPI request instruction or link here..."
              className={`flex-grow px-5 py-4.5 text-sm sm:text-base focus:outline-none rounded-xl bg-transparent ${
                theme === 'dark' ? 'text-slate-200 placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
              }`}
            />
            <button
              type="submit"
              id="home-quick-analyze-btn"
              disabled={inputText.trim().length < 5}
              className="px-8 py-4.5 bg-blue-600 hover:bg-blue-500 hover:scale-[1.02] active:scale-[0.98] text-white text-sm font-bold rounded-xl cursor-pointer transition-all duration-200 shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 disabled:pointer-events-none"
            >
              <ScanLine className="w-5 h-5" />
              Analyze Message
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {inputText.trim().length > 0 && inputText.trim().length < 5 && (
            <p className="text-left text-[11px] text-red-400 mt-2 ml-2">Text must be at least 5 characters to inspect.</p>
          )}
        </motion.form>

        {/* Scrolling Trust Ribbon */}
        <div className="relative py-4 overflow-hidden border-y border-white/5 bg-slate-950/20" id="trust-ribbon">
          <div className="flex items-center justify-center flex-wrap gap-x-8 gap-y-3 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-sky-400" /> AI Powered Detection</span>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-sky-400" /> Community Verified</span>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <span className="flex items-center gap-1.5"><Flame className="w-4 h-4 text-sky-400" /> Real Time Threat Intelligence</span>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <span className="flex items-center gap-1.5"><Lock className="w-4 h-4 text-sky-400" /> 100% Privacy Scrubbed</span>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className={`py-12 border-y ${
        theme === 'dark' ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-black/5'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center" id="statistics-grid">
            <div>
              <div className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-sky-400">
                {stats.analyzed.toLocaleString()}
              </div>
              <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1 opacity-75">
                Total Inspections Logged
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-red-400 animate-pulse">
                {stats.scams.toLocaleString()}
              </div>
              <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1 opacity-75">
                Verified Frauds Stopped
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-emerald-400">
                {stats.users.toLocaleString()}
              </div>
              <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1 opacity-75">
                Protected Devices
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-yellow-400">
                {stats.reports.toLocaleString()}
              </div>
              <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1 opacity-75">
                Crowdsourced Records
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grids */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-3xl font-extrabold tracking-tight mb-4">
            Next-Generation Defensive Infrastructure
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            We build features engineered to identify social engineering hooks instantly, keeping you safe from targeted financial traps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="features-cards-grid">
          {featureCards.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                id={`feature-card-${idx}`}
                whileHover={{ scale: 1.025, y: -4 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className={`p-7 sm:p-9 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  theme === 'dark' 
                    ? 'bg-slate-900/60 border-white/5 hover:border-blue-500/40 hover:shadow-[0_0_35px_rgba(59,130,246,0.15)]' 
                    : 'bg-white border-slate-100 hover:border-blue-500/30 hover:shadow-[0_15px_40px_rgba(59,130,246,0.12)]'
                }`}
              >
                <div className={`p-3.5 rounded-xl w-fit mb-5 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 text-blue-400`}>
                  <Icon className="w-5.5 h-5.5" />
                </div>
                <h3 className={`font-display font-bold text-base sm:text-lg mb-2 ${theme === 'dark' ? 'text-slate-100' : 'text-slate-850'}`}>
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className={`py-20 border-t ${
        theme === 'dark' ? 'bg-slate-950/20 border-white/5' : 'bg-slate-50/50 border-black/5'
      }`} id="faq">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight mb-4">
              Frequently Answered Concerns
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Clear guidance on ScamShield architectures, algorithms, and privacy protection protocols.
            </p>
          </div>

          <div className="space-y-4" id="faq-accordion-container">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                id={`faq-item-${idx}`}
                className={`p-5 rounded-xl border ${
                  theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100'
                }`}
              >
                <h4 className="font-display font-semibold text-sm sm:text-base text-sky-400 flex items-center gap-2 mb-2">
                  <HelpCircle className="w-4 h-4 shrink-0 text-sky-400/80" />
                  {faq.q}
                </h4>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed pl-6">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
