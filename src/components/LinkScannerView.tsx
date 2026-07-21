import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Link, 
  Search, 
  AlertTriangle, 
  CheckCircle, 
  Lock, 
  Unlock, 
  Compass, 
  HelpCircle, 
  Loader2, 
  Layers, 
  Zap, 
  Info,
  Copy,
  Check
} from 'lucide-react';
import { LinkAnalysis } from '../types';

interface LinkScannerViewProps {
  theme: 'dark' | 'light';
  userId?: string;
  credits?: number;
  onConsumeCredit?: () => boolean;
  onOpenAuth?: () => void;
}

export default function LinkScannerView({ 
  theme, 
  userId, 
  credits, 
  onConsumeCredit, 
  onOpenAuth 
}: LinkScannerViewProps) {
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<LinkAnalysis | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || url.trim().length < 4) {
      setError('Please enter a valid link or URL to scan.');
      return;
    }

    if (!userId && credits !== undefined && credits <= 0) {
      setError('⚠️ Out of free credits. Please sign in to get unlimited scans!');
      if (onOpenAuth) onOpenAuth();
      return;
    }

    // Consume credit
    if (onConsumeCredit) {
      const consumed = onConsumeCredit();
      if (!consumed) {
        setError('⚠️ Out of free credits. Please sign in to get unlimited scans!');
        if (onOpenAuth) onOpenAuth();
        return;
      }
    }

    setScanning(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/analyze/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, userId }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
      } else {
        setError(data.error || 'Failed to complete link scan.');
      }
    } catch (err) {
      setError('A connection error occurred. Check if the server is responsive.');
    } finally {
      setScanning(false);
    }
  };

  const handleCopyUrl = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" id="link-scanner-container">
      {/* Visual top glow */}
      <div className="absolute top-[20%] right-[10%] w-60 h-60 bg-cyan-500/5 rounded-full blur-[90px] pointer-events-none" />

      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
          Suspicious Link & Domain Auditor
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Scans for typosquatting, hidden URL shortenings, raw IP references, and SSL vulnerabilities to identify phishing landing sites before they load.
        </p>
      </div>

      {/* Visual Credits Indicator */}
      {!userId && credits !== undefined && (
        <div className={`max-w-3xl mx-auto mb-6 p-3.5 rounded-xl border flex flex-col gap-2.5 ${
          credits > 0 
            ? 'bg-amber-500/5 border-amber-500/25 text-amber-400'
            : 'bg-red-500/5 border-red-500/25 text-red-400'
        }`}>
          <div className="flex items-center gap-2">
            {credits > 0 ? (
              <Info className="w-4 h-4 shrink-0 text-amber-400" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-400 animate-pulse" />
            )}
            <span className="text-xs">
              {credits > 0 ? (
                <>You have <strong className="font-semibold text-amber-300">{credits} free credits</strong> remaining.</>
              ) : (
                <><strong className="font-semibold text-red-300">You have run out of free credits!</strong></>
              )}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/5 pt-2">
            <span className="text-[10px] opacity-75">
              {credits > 0 ? 'Sign in to back up reports & get unlimited scans.' : 'Sign in to instantly get unlimited premium scans.'}
            </span>
            <button
              type="button"
              onClick={onOpenAuth}
              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                credits > 0
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 hover:scale-[1.02]'
                  : 'bg-red-500 hover:bg-red-400 text-white shadow-lg shadow-red-500/20 hover:scale-[1.02]'
              }`}
            >
              Sign In
            </button>
          </div>
        </div>
      )}

      {/* Main paste input form */}
      <form onSubmit={handleScan} className="max-w-3xl mx-auto mb-10 relative group" id="link-scanner-search-form">
        {/* Atmospheric ambient glow ring for input */}
        <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600 to-cyan-400 rounded-2xl blur-md opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
        
        <div className={`relative p-2.5 rounded-2xl border flex flex-col sm:flex-row gap-3 transition-all shadow-2xl ${
          theme === 'dark' 
            ? 'bg-slate-950 border-white/5 focus-within:border-blue-500/50' 
            : 'bg-white border-slate-200 focus-within:border-blue-500'
        }`}>
          <div className="relative flex-grow flex items-center">
            <Link className="absolute left-4.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              id="link-scanner-text-input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste suspicious website link (e.g., http://secure-chase-update-login.com/secure)..."
              className={`w-full text-sm sm:text-base pl-13 pr-5 py-4 bg-transparent focus:outline-none focus:ring-0 ${
                theme === 'dark' ? 'text-slate-200 placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>
          <button
            type="submit"
            id="link-scanner-submit-btn"
            disabled={scanning || url.trim().length < 4}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 hover:scale-[1.02] active:scale-[0.98] text-white text-sm font-bold rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 disabled:pointer-events-none shadow-xl shadow-blue-500/25"
          >
            {scanning ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
                Auditing...
              </>
            ) : (
              <>
                <Search className="w-4.5 h-4.5" />
                Audit Link
              </>
            )}
          </button>
        </div>
        {error && (
          <p id="link-scanner-error" className="text-xs text-red-400 mt-2 ml-2 font-medium">{error}</p>
        )}
      </form>

      {/* Output Grid */}
      <div className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {scanning ? (
            <motion.div
              key="link-loading"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`p-12 rounded-2xl border text-center ${
                theme === 'dark' ? 'glassmorphism' : 'bg-white border-slate-100 shadow-xl'
              }`}
              id="link-scanner-loading-skeleton"
            >
              <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mx-auto mb-4" />
              <h4 className="font-display font-semibold text-sm sm:text-base">Deconstructing Routing Registry</h4>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-1 max-w-xs mx-auto">Checking SSL certification, tracking shortening redirects, analyzing lexical keywords, and benchmarking brand replicas...</p>
            </motion.div>
          ) : result ? (
            <motion.div
              key="link-result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`rounded-2xl border overflow-hidden p-6 sm:p-8 ${
                theme === 'dark' ? 'glassmorphism' : 'bg-white border-slate-100 shadow-2xl'
              }`}
              id="link-scanner-result-card"
            >
              {/* Top info row */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
                <div className="flex items-center gap-2 max-w-[80%]">
                  <Compass className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-xs font-mono font-medium truncate max-w-[250px] sm:max-w-md">{result.url}</span>
                  <button
                    id="link-copy-btn"
                    onClick={handleCopyUrl}
                    className="p-1 rounded hover:bg-white/5 transition-colors text-slate-400 hover:text-white"
                    title="Copy scanned URL"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <span className="text-[10px] sm:text-xs font-mono opacity-60">AUDIT ID: {result.id}</span>
              </div>

              {/* Main Threat Index & Gauge */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center mb-6">
                <div className="md:col-span-4 text-center border-r border-white/5 pr-4">
                  <div className={`text-4xl sm:text-5xl font-mono font-extrabold ${
                    result.riskScore > 65 ? 'text-red-400' : result.riskScore > 30 ? 'text-yellow-400' : 'text-emerald-400'
                  }`}>
                    {result.riskScore}%
                  </div>
                  <div className="text-[10px] sm:text-xs font-mono font-bold tracking-wider uppercase mt-1.5 opacity-60">
                    Threat Hazard Index
                  </div>
                </div>

                <div className="md:col-span-8">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                      result.riskScore > 65 
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20 glow-rose' 
                        : result.riskScore > 30 
                          ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 glow-emerald'
                    }`} id="link-result-verdict">
                      {result.riskLevel}
                    </span>
                    <span className="text-xs text-slate-400">Scan Complete</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {result.riskScore > 30 
                      ? 'Our deep analyzer identified multiple suspicious routing patterns and sub-domains attempting to mimic official portals. Proceeding to visit this URL represents a severe security hazard.'
                      : 'We did not identify any immediate threat signatures. The URL connection seems authentic and secure, but always confirm payment credentials independently.'}
                  </p>
                </div>
              </div>

              {/* Security factors linear progress meters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-y border-white/5 py-6 mb-6">
                <div className="p-4 rounded-xl bg-white/5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {result.isHttps ? (
                      <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                        <Lock className="w-4 h-4" />
                      </div>
                    ) : (
                      <div className="p-2 bg-red-500/10 text-red-400 rounded-lg animate-pulse">
                        <Unlock className="w-4 h-4" />
                      </div>
                    )}
                    <div>
                      <h5 className="text-xs font-bold">HTTPS Encryption</h5>
                      <span className="text-[10px] opacity-60 font-mono">{result.isHttps ? 'SECURE (TLS 1.3)' : 'UNENCRYPTED (HTTP)'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg ${result.isShortened ? 'bg-yellow-500/10 text-yellow-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold">Shortened Link</h5>
                      <span className="text-[10px] opacity-60 font-mono">{result.isShortened ? 'HIDDEN TARGET' : 'DIRECT DOMAIN'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg ${result.isSuspiciousDomain ? 'bg-red-500/10 text-red-400 animate-pulse' : 'bg-emerald-500/10 text-emerald-400'}`}>
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold">Domain Score</h5>
                      <span className="text-[10px] opacity-60 font-mono">{result.isSuspiciousDomain ? 'FLAGGED REPLICA' : 'CLEAN RECORD'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Threat factors Breakdown List */}
              <div>
                <h5 className="text-xs font-bold font-display uppercase tracking-wider mb-3.5 text-cyan-400">
                  Risk Factors Identified
                </h5>
                <ul className="space-y-3" id="link-risk-factors-list">
                  {result.reasons.map((reason, idx) => (
                    <li 
                      key={idx}
                      className={`flex items-start gap-2.5 text-xs sm:text-sm p-3.5 rounded-xl border ${
                        result.riskScore > 30 
                          ? 'bg-red-500/5 border-red-500/10 text-slate-300' 
                          : 'bg-emerald-500/5 border-emerald-500/10 text-slate-300'
                      }`}
                    >
                      {result.riskScore > 30 ? (
                        <AlertTriangle className="w-4.5 h-4.5 text-red-400 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        {reason}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technical indicators collapsible metadata */}
              <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono opacity-50">
                <span>URL LENGTH: {result.details.length} chars</span>
                <span>BRAND SQUATTING: {result.details.hasTyposquatting ? 'YES' : 'NO'}</span>
                <span>FLAGS: {result.details.suspiciousKeywords.join(', ') || 'NONE'}</span>
              </div>

            </motion.div>
          ) : (
            <div className={`p-8 rounded-2xl border text-center ${
              theme === 'dark' ? 'glassmorphism' : 'bg-slate-50 border-slate-200 text-slate-500'
            }`} id="link-scanner-empty-state">
              <HelpCircle className="w-10 h-10 text-slate-400 mx-auto mb-4" />
              <h4 className="text-xs sm:text-sm font-semibold mb-1">Awaiting URL search audit input</h4>
              <p className="text-[10px] sm:text-xs text-slate-400 max-w-xs mx-auto">
                Paste any link or webpage URL above. Our automated checkers will map its certificate authority and flag suspicious routing structures.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
