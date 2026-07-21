import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  UserX, 
  ArrowLeft,
  ChevronRight,
  Landmark,
  Zap,
  Coins,
  Briefcase,
  Package,
  Heart,
  HelpCircle,
  Loader2
} from 'lucide-react';
import { ScamArticle } from '../types';

interface LibraryViewProps {
  theme: 'dark' | 'light';
}

export default function LibraryView({ theme }: LibraryViewProps) {
  const [articles, setArticles] = useState<ScamArticle[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<ScamArticle | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLibrary();
  }, []);

  const fetchLibrary = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/library');
      const data = await res.json();
      if (res.ok) {
        setArticles(data);
      }
    } catch (e) {
      console.error('Failed to load scam library:', e);
    } finally {
      setLoading(false);
    }
  };

  // Map icon strings to Lucide components
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Landmark': return Landmark;
      case 'Zap': return Zap;
      case 'Coins': return Coins;
      case 'Briefcase': return Briefcase;
      case 'Package': return Package;
      case 'Heart': return Heart;
      default: return HelpCircle;
    }
  };

  const categories = ['All', 'Banking', 'UPI', 'Crypto', 'Jobs', 'Courier', 'Dating'];

  const filteredArticles = articles.filter((art) => {
    const matchesSearch = art.title.toLowerCase().includes(search.toLowerCase()) || 
                          art.howItWorks.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || art.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" id="scam-library-container">
      {/* Background glow */}
      <div className="absolute top-[30%] left-[10%] w-60 h-60 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {!selectedArticle ? (
          <motion.div
            key="list-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-2 flex items-center justify-center gap-2">
                <BookOpen className="w-6 h-6 text-emerald-400" />
                Scam Prevention Encyclopedia
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Explore comprehensive operational details on high-alert financial and social engineering traps, detailed warning indicators, and protective actions.
              </p>
            </div>

            {/* Search & Category Filter */}
            <div className="max-w-4xl mx-auto mb-10 flex flex-col md:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-grow flex items-center">
                <Search className="absolute left-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  id="library-search-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search encyclopedia database (e.g. UPI PIN, customs duty, task jobs)..."
                  className={`w-full text-xs pl-10 pr-4 py-3 rounded-lg border focus:outline-none focus:ring-1 focus:ring-emerald-500/20 transition-colors ${
                    theme === 'dark' 
                      ? 'bg-slate-900/80 border-white/5 text-white focus:border-emerald-500/50' 
                      : 'bg-white border-slate-200 text-slate-900 focus:border-emerald-500'
                  }`}
                />
              </div>

              {/* Categories Scroll */}
              <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-2 md:pb-0" id="library-category-scroll">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    id={`lib-cat-${cat}`}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? theme === 'dark' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border border-emerald-200 text-emerald-600'
                        : theme === 'dark' ? 'text-slate-400 bg-white/5 hover:text-white' : 'text-slate-600 bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Articles Grid */}
            {loading ? (
              <div className="p-12 text-center" id="library-loading">
                <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mx-auto mb-4" />
                <p className="text-xs text-slate-400">Syncing security repository...</p>
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="p-12 text-center border rounded-xl border-dashed border-white/5" id="library-empty">
                <AlertTriangle className="w-10 h-10 text-slate-400 mx-auto mb-4" />
                <h4 className="text-xs sm:text-sm font-semibold">No educational records match your query</h4>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-1 max-w-xs mx-auto">Try typing broader terms like "bank" or "UPI" to retrieve information.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="library-articles-grid">
                {filteredArticles.map((art) => {
                  const Icon = getIcon(art.icon);
                  return (
                    <div
                      key={art.id}
                      id={`article-card-${art.id}`}
                      onClick={() => setSelectedArticle(art)}
                      className={`p-6 rounded-2xl border flex flex-col justify-between transition-all hover:-translate-y-0.5 cursor-pointer group ${
                        theme === 'dark' 
                          ? 'bg-slate-900/40 border-white/5 hover:border-emerald-500/30 hover:bg-slate-900' 
                          : 'bg-white border-slate-100 hover:border-emerald-500/30 hover:shadow-xl'
                      }`}
                    >
                      <div>
                        {/* Meta */}
                        <div className="flex items-center justify-between mb-4">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            theme === 'dark' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
                          }`}>
                            {art.category}
                          </span>
                          <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-white/5 text-slate-300 group-hover:text-emerald-400' : 'bg-slate-100 text-slate-600 group-hover:text-emerald-500'}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                        </div>

                        <h3 className="font-display font-bold text-sm sm:text-base mb-2 group-hover:text-emerald-400 transition-colors">
                          {art.title}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                          {art.howItWorks}
                        </p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] sm:text-xs font-semibold text-slate-400 group-hover:text-emerald-400 transition-colors">
                        <span>Read detailed operations guide</span>
                        <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="details-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`rounded-2xl border p-6 sm:p-8 ${
              theme === 'dark' ? 'glassmorphism' : 'bg-white border-slate-100 shadow-xl'
            }`}
            id="scam-library-details-panel"
          >
            {/* Back Trigger */}
            <button
              id="back-to-library-list"
              onClick={() => setSelectedArticle(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold mb-6 hover:bg-white/5 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Catalog
            </button>

            {/* Article Head */}
            <div className="flex items-center gap-3 mb-6">
              <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                theme === 'dark' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
              }`}>
                {selectedArticle.category}
              </span>
              <h3 className="font-display font-bold text-xl sm:text-2xl tracking-tight">{selectedArticle.title}</h3>
            </div>

            {/* Details Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
              
              {/* Left Column: how it works, stories */}
              <div className="lg:col-span-8 space-y-6">
                <div>
                  <h4 className="text-xs font-bold font-display uppercase tracking-wider mb-2 text-emerald-400">How This Fraud Cycle Operates</h4>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-300">{selectedArticle.howItWorks}</p>
                </div>

                <div className={`p-5 rounded-xl border ${
                  theme === 'dark' ? 'bg-red-500/5 border-red-500/10' : 'bg-red-50/20 border-red-100 text-slate-800'
                }`}>
                  <h4 className="text-xs font-bold font-display uppercase tracking-wider mb-2 text-red-400 flex items-center gap-1.5">
                    <UserX className="w-4 h-4 text-red-400" />
                    Case Study & Real-World Account
                  </h4>
                  <p className="text-xs sm:text-sm italic leading-relaxed text-slate-300">"{selectedArticle.realStory}"</p>
                </div>
              </div>

              {/* Right Column: template SMS copy, stay safe advice */}
              <div className="lg:col-span-4 space-y-6 border-l border-white/5 pl-0 lg:pl-6">
                {/* Warning indications */}
                <div>
                  <h4 className="text-xs font-bold font-display uppercase tracking-wider mb-3 text-yellow-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Crucial Warning Indicators
                  </h4>
                  <ul className="space-y-2 text-xs">
                    {selectedArticle.warningSigns.map((ws, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0 mt-1.5" />
                        {ws}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Templates paste blocks */}
                <div>
                  <h4 className="text-xs font-bold font-display uppercase tracking-wider mb-2.5 opacity-60">Example Messages Spotted</h4>
                  <div className="space-y-2">
                    {selectedArticle.exampleMessages.map((msg, idx) => (
                      <div 
                        key={idx}
                        className={`p-3 rounded-lg font-mono text-[10px] select-all leading-normal break-words border ${
                          theme === 'dark' ? 'bg-slate-950 border-white/5 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        "{msg}"
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>

            {/* Stay Safe Instructions Base block */}
            <div className="border-t border-white/5 pt-6">
              <h4 className="text-xs font-bold font-display uppercase tracking-wider mb-3 text-emerald-400 flex items-center gap-1.5">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-400" />
                Mandatory Shield Actions For Protection
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedArticle.staySafe.map((advice, idx) => (
                  <div 
                    key={idx}
                    className={`p-4 rounded-xl text-xs sm:text-sm border flex items-start gap-2 ${
                      theme === 'dark' ? 'bg-slate-950/40 border-white/5 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    {advice}
                  </div>
                ))}
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
