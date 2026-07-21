import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart as ChartIcon, 
  History, 
  ShieldCheck, 
  User as UserIcon, 
  ExternalLink, 
  Trash2, 
  Lock, 
  ArrowRight, 
  HelpCircle,
  Loader2,
  Calendar,
  AlertOctagon,
  CheckCircle,
  ShieldAlert,
  ChevronDown,
  X,
  FileText
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { ScamAnalysis, LinkAnalysis, User } from '../types';

interface DashboardViewProps {
  theme: 'dark' | 'light';
  user: User | null;
  token: string | null;
  onOpenAuth: () => void;
}

export default function DashboardView({ theme, user, token, onOpenAuth }: DashboardViewProps) {
  const [analyses, setAnalyses] = useState<ScamAnalysis[]>([]);
  const [links, setLinks] = useState<LinkAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  
  // Modal for viewing a past scan
  const [selectedScan, setSelectedScan] = useState<ScamAnalysis | null>(null);
  const [selectedLink, setSelectedLink] = useState<LinkAnalysis | null>(null);

  useEffect(() => {
    if (user && token) {
      fetchUserHistory();
    }
  }, [user, token]);

  const fetchUserHistory = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/history', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setAnalyses(data.analyses || []);
        setLinks(data.linkAnalyses || []);
      }
    } catch (e) {
      console.error('Failed to fetch dashboard user logs:', e);
    } finally {
      setLoading(false);
    }
  };

  // Mock static data for guest dashboard previewing
  const guestAnalyses: ScamAnalysis[] = [
    {
      id: 'an-demo-1',
      inputText: "Your Netflix account is locked. Update card details at: http://netflix-locked-card.com",
      riskScore: 90,
      riskLevel: 'HIGH_RISK_SCAM',
      category: 'Phishing',
      confidence: 95,
      explanation: "Classic brand phish seeking billing credentials.",
      warningSigns: [],
      suspiciousSentences: [],
      safetyAdvice: [],
      urgencyLevel: 'High',
      indicators: { moneyRequest: true, fakeAuthority: true, grammarIssues: false, suspiciousLinks: true, pressureTactics: true, psychologicalManipulation: false },
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 'an-demo-2',
      inputText: "Hi Dad, I broke my phone. Please transfer ₹5,000 to this UPI number to clear my medical bills.",
      riskScore: 85,
      riskLevel: 'LIKELY_SCAM',
      category: 'Bank Fraud',
      confidence: 88,
      explanation: "Family impersonation scam. Always call the child on their known number.",
      warningSigns: [],
      suspiciousSentences: [],
      safetyAdvice: [],
      urgencyLevel: 'High',
      indicators: { moneyRequest: true, fakeAuthority: false, grammarIssues: false, suspiciousLinks: false, pressureTactics: true, psychologicalManipulation: true },
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
    }
  ];

  const currentAnalyses = user ? analyses : guestAnalyses;
  const currentLinks = user ? links : [];

  // Compute stats metrics
  const totalScans = currentAnalyses.length + currentLinks.length;
  const averageRisk = totalScans > 0 
    ? Math.round(
        (currentAnalyses.reduce((acc, curr) => acc + curr.riskScore, 0) + 
         currentLinks.reduce((acc, curr) => acc + curr.riskScore, 0)) / totalScans
      )
    : 0;

  const scamCount = currentAnalyses.filter(a => a.riskScore > 50).length + currentLinks.filter(l => l.riskScore > 50).length;
  const safeRatio = totalScans > 0 ? Math.round(((totalScans - scamCount) / totalScans) * 100) : 100;

  // Chart Data compilation
  const chartData = [
    { name: 'Phishing', count: currentAnalyses.filter(a => a.category === 'Phishing').length },
    { name: 'Job Scam', count: currentAnalyses.filter(a => a.category === 'Job Scam').length },
    { name: 'UPI Fraud', count: currentAnalyses.filter(a => a.category === 'UPI Fraud' || a.category === 'Bank Fraud').length },
    { name: 'Crypto', count: currentAnalyses.filter(a => a.category === 'Crypto Scam' || a.category === 'Investment Scam').length },
    { name: 'Others', count: currentAnalyses.filter(a => !['Phishing', 'Job Scam', 'UPI Fraud', 'Bank Fraud', 'Crypto Scam', 'Investment Scam'].includes(a.category)).length }
  ];

  const pieData = [
    { name: 'Scams Detected', value: scamCount, color: '#ef4444' },
    { name: 'Clean Audits', value: totalScans - scamCount, color: '#10b981' }
  ];

  const filteredHistory = currentAnalyses.filter(a => 
    a.inputText.toLowerCase().includes(historySearch.toLowerCase()) ||
    a.category.toLowerCase().includes(historySearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" id="dashboard-view-container">
      {/* Visual background effect */}
      <div className="absolute top-[20%] left-[5%] w-80 h-80 bg-sky-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Guest Lock Screen Announcement */}
      {!user && (
        <div id="guest-dashboard-banner" className="mb-8 p-6 rounded-2xl border border-sky-500/20 bg-sky-500/10 text-center relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="text-left">
            <h4 className="font-display font-bold text-base text-sky-400 flex items-center gap-1.5">
              <Lock className="w-4 h-4 animate-pulse" />
              Viewing Guest Telemetry Board
            </h4>
            <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
              Register a free ScamShield Guard ID to synchronize personal threat analytics, preserve scan histories, save upvoted community reports, and customize dark mode.
            </p>
          </div>
          <button
            id="guest-dashboard-auth-trigger"
            onClick={onOpenAuth}
            className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-lg shadow-sky-500/15 shrink-0 flex items-center justify-center gap-1"
          >
            Create Guard ID
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* User profile detail row */}
      {user && (
        <div className={`p-6 rounded-2xl border mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 ${
          theme === 'dark' ? 'glassmorphism border-white/5' : 'bg-white border-slate-200'
        }`} id="dashboard-user-profile-bar">
          <div className="flex items-center gap-3.5 text-center sm:text-left flex-col sm:flex-row">
            <div className="p-3.5 bg-indigo-500/10 text-indigo-400 rounded-2xl shadow-inner">
              <UserIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-indigo-400 flex items-center gap-1.5 justify-center sm:justify-start">
                @{user.username}
                {user.isVerified && (
                  <span className="flex items-center gap-0.5 text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full">
                    Verified Guard
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-1 font-mono">
            <Calendar className="w-4 h-4" />
            Active Shield Since {new Date(user.createdAt).toLocaleDateString()}
          </div>
        </div>
      )}

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" id="dashboard-metrics-grid">
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-indigo-400">{totalScans}</div>
          <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1 opacity-60">Total Audits Ran</div>
        </div>
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-red-400">{scamCount}</div>
          <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1 opacity-60">Scams Exposed</div>
        </div>
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className={`text-2xl sm:text-3xl font-mono font-extrabold ${averageRisk > 50 ? 'text-orange-400' : 'text-emerald-400'}`}>{averageRisk}%</div>
          <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1 opacity-60">Mean Threat Index</div>
        </div>
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="text-2xl sm:text-3xl font-mono font-extrabold text-emerald-400">{safeRatio}%</div>
          <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1 opacity-60">Clean Audit Ratio</div>
        </div>
      </div>

      {/* Recharts Analytics Visualization Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8" id="dashboard-charts-grid">
        
        {/* Category threat breakdown bar chart */}
        <div className={`p-6 rounded-2xl border lg:col-span-8 flex flex-col justify-between ${
          theme === 'dark' ? 'glassmorphism border-white/5' : 'bg-white border-slate-100 shadow-md'
        }`} id="dashboard-barchart-card">
          <div>
            <h4 className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5 mb-1">
              <ChartIcon className="w-4 h-4 text-sky-400" />
              Category Threat Breakdown
            </h4>
            <p className="text-[10px] sm:text-xs text-slate-400 mb-6">Volume of scanned messages grouped by operational scam vectors.</p>
          </div>

          <div className="h-64 w-full">
            {totalScans === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">No scanning logs available. Run some tests to generate charts.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', 
                      borderColor: '#334155', 
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: theme === 'dark' ? '#ffffff' : '#000000'
                    }} 
                  />
                  <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Threat index distribution pie chart */}
        <div className={`p-6 rounded-2xl border lg:col-span-4 flex flex-col justify-between ${
          theme === 'dark' ? 'glassmorphism border-white/5' : 'bg-white border-slate-100 shadow-md'
        }`} id="dashboard-piechart-card">
          <div>
            <h4 className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5 mb-1">
              <ChartIcon className="w-4 h-4 text-emerald-400" />
              Risk Class Distribution
            </h4>
            <p className="text-[10px] sm:text-xs text-slate-400 mb-6">Ratio of malicious scams vs clean consumer messages.</p>
          </div>

          <div className="h-48 w-full relative flex items-center justify-center">
            {totalScans === 0 ? (
              <div className="text-xs text-slate-400 italic">No data recorded.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', 
                      borderColor: '#334155', 
                      borderRadius: '8px',
                      fontSize: '11px' 
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="flex justify-center gap-4 text-[10px] font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span>Scams ({scamCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Clean ({totalScans - scamCount})</span>
            </div>
          </div>
        </div>

      </div>

      {/* History Log Tables with search filters */}
      <div className={`p-6 sm:p-8 rounded-2xl border ${
        theme === 'dark' ? 'glassmorphism border-white/5' : 'bg-white border-slate-100 shadow-md'
      }`} id="dashboard-history-panel">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 border-b border-white/5 pb-4">
          <div className="flex items-center gap-2">
            <History className="w-4.5 h-4.5 text-indigo-400" />
            <h4 className="font-display font-bold text-sm sm:text-base">Scam Audit Logs</h4>
          </div>

          <input
            type="text"
            id="dashboard-history-search"
            value={historySearch}
            onChange={(e) => setHistorySearch(e.target.value)}
            placeholder="Search past logs (e.g. UPI, DHL)..."
            className={`text-xs px-3.5 py-2 rounded-lg border focus:outline-none focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors ${
              theme === 'dark' ? 'bg-slate-950 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          />
        </div>

        {/* Tables */}
        {loading ? (
          <div className="py-12 text-center" id="dashboard-history-loading">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-400">Fetching local threat vault...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 italic" id="dashboard-history-empty">
            No past audits found matching search filters. Go to "AI Scanner" to run your first inspection!
          </div>
        ) : (
          <div className="overflow-x-auto" id="dashboard-history-table">
            <table className="w-full text-left text-xs text-slate-300">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 pr-4">Message Segment</th>
                  <th className="py-3.5 px-4">Threat Category</th>
                  <th className="py-3.5 px-4 text-center">Threat Score</th>
                  <th className="py-3.5 px-4">Verdict</th>
                  <th className="py-3.5 px-4 text-right">Scanned Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredHistory.map((item) => (
                  <tr 
                    key={item.id} 
                    id={`history-row-${item.id}`}
                    onClick={() => setSelectedScan(item)}
                    className="hover:bg-white/5 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 pr-4 max-w-[200px] truncate font-medium group-hover:text-sky-400 transition-colors">
                      {item.inputText}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/5">{item.category}</span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold">
                      <span className={item.riskScore > 60 ? 'text-red-400' : item.riskScore > 30 ? 'text-yellow-400' : 'text-emerald-400'}>
                        {item.riskScore}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">
                      <span className={item.riskScore > 60 ? 'text-red-400' : item.riskScore > 30 ? 'text-yellow-400' : 'text-emerald-400'}>
                        {item.riskLevel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-400 font-mono">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Drill-down Audit details view modal */}
      <AnimatePresence>
        {selectedScan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-2xl p-6 sm:p-8 rounded-2xl border shadow-2xl relative ${
                theme === 'dark' ? 'bg-slate-900 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
              id="dashboard-drilldown-modal"
            >
              {/* Close trigger */}
              <button
                id="close-drilldown-modal-btn"
                onClick={() => setSelectedScan(null)}
                className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors ${
                  theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-4">
                <FileText className="w-5 h-5 text-indigo-400 animate-pulse" />
                <h3 className="font-display font-bold text-base sm:text-lg">Cybersecurity Audit Record ({selectedScan.id})</h3>
              </div>

              {/* Scanned query body */}
              <div className={`p-4 rounded-lg border mb-5 font-mono text-[11px] leading-relaxed break-words max-h-32 overflow-y-auto ${
                theme === 'dark' ? 'bg-slate-950 border-white/5 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}>
                "{selectedScan.inputText}"
              </div>

              {/* Details metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 text-center">
                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="text-xl font-bold text-indigo-400">{selectedScan.riskScore}%</div>
                  <div className="text-[9px] font-mono opacity-50 uppercase tracking-widest mt-0.5">Threat Index</div>
                </div>
                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="text-sm font-bold text-red-400 truncate">{selectedScan.riskLevel}</div>
                  <div className="text-[9px] font-mono opacity-50 uppercase tracking-widest mt-0.5">Risk Level</div>
                </div>
                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="text-sm font-bold text-sky-400 truncate">{selectedScan.category}</div>
                  <div className="text-[9px] font-mono opacity-50 uppercase tracking-widest mt-0.5">Scam Category</div>
                </div>
                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <div className="text-xs font-bold text-slate-300 font-mono mt-0.5">{new Date(selectedScan.createdAt).toLocaleDateString()}</div>
                  <div className="text-[9px] font-mono opacity-50 uppercase tracking-widest mt-1">Audit Date</div>
                </div>
              </div>

              {/* Explanation */}
              <div className="mb-4">
                <h5 className="text-[10px] font-bold uppercase tracking-wider mb-1.5 opacity-50">Detailed Audit Explanation</h5>
                <p className="text-xs leading-relaxed text-slate-300">
                  {selectedScan.explanation}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedScan(null)}
                  className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Close Record
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
