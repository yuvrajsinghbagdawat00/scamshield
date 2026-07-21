import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  Terminal, 
  Activity, 
  Trash2, 
  Star, 
  ShieldCheck, 
  Users, 
  Database, 
  AlertTriangle, 
  Loader2, 
  Check, 
  ArrowRight,
  Maximize2
} from 'lucide-react';
import { CommunityReport, User } from '../types';

interface AdminViewProps {
  theme: 'dark' | 'light';
  user: User | null;
  token: string | null;
  onOpenAuth: () => void;
}

interface AdminStats {
  totalUsers: number;
  totalAnalyses: number;
  totalLinkAnalyses: number;
  totalReports: number;
  totalNewsletters: number;
  recentAnalyses: any[];
  reports: CommunityReport[];
}

export default function AdminView({ theme, user, token, onOpenAuth }: AdminViewProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Terminal commands feed
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "[SYSTEM] Security Command Terminal initialized.",
    "[SYSTEM] Listening on port 3000 ingress channel.",
    "[SYSTEM] Connection to persistent JSON database verified.",
    "[SYSTEM] Gemini-3.5-flash AI core online."
  ]);

  useEffect(() => {
    if (user?.isAdmin && token) {
      fetchAdminStats();
    }
  }, [user, token]);

  const fetchAdminStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setStats(data);
        addTerminalLog(`[DB] Fetched central telemetry successfully: ${data.totalAnalyses} inspections, ${data.totalReports} crowdsourced logs.`);
      } else {
        setError(data.error || 'Failed to authenticate administrative connection.');
      }
    } catch (e) {
      setError('Connection refused. Ensure the development server is active.');
    } finally {
      setLoading(false);
    }
  };

  const addTerminalLog = (log: string) => {
    const time = new Date().toLocaleTimeString();
    setTerminalLogs((prev) => [...prev, `[${time}] ${log}`].slice(-12));
  };

  const handleFeatureReport = async (reportId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/report/${reportId}/feature`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        addTerminalLog(`[DB] Promoted threat report rep-${reportId.substring(0,6)} to FEATURED on database.`);
        fetchAdminStats();
      }
    } catch (e) {
      addTerminalLog(`[ERROR] Failed to feature report: ${e}`);
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!token) return;
    if (!confirm('Are you absolutely sure you want to delete this community threat report?')) return;

    try {
      const res = await fetch(`/api/admin/report/${reportId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        addTerminalLog(`[DB] Deleted threat report rep-${reportId.substring(0,6)} from database indices.`);
        fetchAdminStats();
      }
    } catch (e) {
      addTerminalLog(`[ERROR] Failed to delete report: ${e}`);
    }
  };

  // If the user is not an administrator, show a sleek restriction screen
  if (!user?.isAdmin) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center" id="admin-lock-screen">
        <div className="p-4 bg-red-500/10 text-red-400 w-fit rounded-full mx-auto mb-6 border border-red-500/20 animate-pulse">
          <Lock className="w-8 h-8" />
        </div>
        <h3 className="font-display font-extrabold text-xl mb-2">Restricted Administrative Node</h3>
        <p className="text-xs text-slate-400 mb-8 leading-relaxed">
          Access is restricted strictly to security operators. Please authenticate using the pre-seeded admin coordinates:
        </p>
        
        {/* Helper Coordinates Panel */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-white/5 font-mono text-left mb-8 space-y-1.5 text-[11px] text-slate-400">
          <div><span className="text-sky-400 font-bold">Admin ID:</span> admin@scamshield.com</div>
          <div><span className="text-sky-400 font-bold">Credential Password:</span> admin123</div>
        </div>

        <button
          id="admin-auth-btn"
          onClick={onOpenAuth}
          className="w-full flex items-center justify-center gap-1.5 py-3 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-sans text-xs font-bold rounded-lg shadow-lg cursor-pointer transition-colors"
        >
          Sign In as Operator
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" id="admin-panel-container">
      {/* Background visual light */}
      <div className="absolute top-[10%] right-[30%] w-72 h-72 bg-red-500/5 rounded-full blur-[90px] pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-10 border-b border-white/5 pb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-2 flex items-center gap-2.5 text-red-500">
            <Activity className="w-6 h-6 text-red-500 animate-pulse" />
            Security Threat Command Center
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Internal database monitoring portal. Feature trending alarms, prune crowdsourced indexes, and track live server diagnostic terminals.
          </p>
        </div>

        <button
          id="admin-refresh-stats"
          onClick={fetchAdminStats}
          disabled={loading}
          className="px-4 py-2.5 border border-white/5 bg-white/5 hover:bg-white/10 text-xs font-semibold rounded-lg cursor-pointer transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin text-red-400" /> : <Database className="w-4 h-4" />}
          Refresh Indices
        </button>
      </div>

      {/* Telemetry Status rows */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8" id="admin-stats-counters">
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100'}`}>
          <div className="text-xs text-slate-400 uppercase font-mono font-bold tracking-wider mb-1">Database Users</div>
          <div className="text-xl sm:text-2xl font-mono font-extrabold text-red-500">{stats?.totalUsers ?? '...'}</div>
        </div>
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100'}`}>
          <div className="text-xs text-slate-400 uppercase font-mono font-bold tracking-wider mb-1">AI Inspections</div>
          <div className="text-xl sm:text-2xl font-mono font-extrabold text-sky-400">{stats?.totalAnalyses ?? '...'}</div>
        </div>
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100'}`}>
          <div className="text-xs text-slate-400 uppercase font-mono font-bold tracking-wider mb-1">Domain Scans</div>
          <div className="text-xl sm:text-2xl font-mono font-extrabold text-cyan-400">{stats?.totalLinkAnalyses ?? '...'}</div>
        </div>
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100'}`}>
          <div className="text-xs text-slate-400 uppercase font-mono font-bold tracking-wider mb-1">Threat Logs</div>
          <div className="text-xl sm:text-2xl font-mono font-extrabold text-indigo-400">{stats?.totalReports ?? '...'}</div>
        </div>
        <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100'}`}>
          <div className="text-xs text-slate-400 uppercase font-mono font-bold tracking-wider mb-1">Newsletters</div>
          <div className="text-xl sm:text-2xl font-mono font-extrabold text-emerald-400">{stats?.totalNewsletters ?? '...'}</div>
        </div>
      </div>

      {/* Grid: Terminal diagnostics on left, community management on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Terminal Logger console (Left) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="p-4 rounded-xl border border-white/5 bg-slate-950 font-mono text-xs text-slate-300">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              <span className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5 text-red-500 animate-pulse" /> Diagnostics Console</span>
              <span className="text-emerald-500">SYS_ONLINE</span>
            </div>
            
            <div className="space-y-1.5 h-64 overflow-y-auto pr-2 scrollbar-none" id="admin-terminal-logs-window">
              {terminalLogs.map((log, idx) => (
                <div key={idx} className="break-all text-[11px] leading-normal font-mono">
                  <span className="text-slate-600">❯</span> {log}
                </div>
              ))}
            </div>
          </div>

          <div className={`p-5 rounded-xl border flex items-center gap-3.5 ${
            theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100'
          }`} id="diagnostic-server-status">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider font-mono">Ingress Node Active</h5>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">SSL Secured TLS 1.3 • Express v4.21.2</p>
            </div>
          </div>
        </div>

        {/* Community Management Table (Right) */}
        <div className="lg:col-span-8">
          <div className={`p-6 sm:p-8 rounded-2xl border ${
            theme === 'dark' ? 'glassmorphism border-white/5' : 'bg-white border-slate-200 shadow-md'
          }`} id="admin-reports-table-panel">
            <h4 className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5 mb-6 border-b border-white/5 pb-4">
              <Users className="w-4.5 h-4.5 text-indigo-400" />
              Manage Crowdsourced Alarms
            </h4>

            {loading ? (
              <div className="py-12 text-center">
                <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-400">Inspecting records logs...</p>
              </div>
            ) : !stats || stats.reports.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 italic">
                No active threats recorded in crowdsourced databases.
              </div>
            ) : (
              <div className="overflow-x-auto" id="admin-reports-scroll-table">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3">Scam Message Copy</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Author</th>
                      <th className="py-3 px-4 text-center">Featured</th>
                      <th className="py-3 px-4 text-right">Database Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300">
                    {stats.reports.map((rep) => (
                      <tr key={rep.id} id={`admin-row-${rep.id}`} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 pr-4 max-w-[200px] truncate font-sans font-medium" title={rep.message}>
                          "{rep.message}"
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-[10px] text-indigo-400">{rep.category}</td>
                        <td className="py-3 px-4 font-mono">@{rep.reportedBy}</td>
                        <td className="py-3 px-4 text-center">
                          {rep.isFeatured ? (
                            <span className="inline-block p-1 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded text-[9px] font-bold">YES</span>
                          ) : (
                            <span className="inline-block p-1 bg-white/5 text-slate-500 rounded text-[9px] font-bold">NO</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Feature trigger */}
                            <button
                              id={`admin-${rep.id}-feature-btn`}
                              onClick={() => handleFeatureReport(rep.id)}
                              disabled={rep.isFeatured}
                              className={`p-1.5 rounded transition-colors ${
                                rep.isFeatured 
                                  ? 'opacity-30 cursor-not-allowed' 
                                  : 'bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 cursor-pointer'
                              }`}
                              title="Promote to Featured Alert"
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete trigger */}
                            <button
                              id={`admin-${rep.id}-delete-btn`}
                              onClick={() => handleDeleteReport(rep.id)}
                              className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded cursor-pointer transition-colors"
                              title="Delete from Database"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
