import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Search, 
  Filter, 
  ThumbsUp, 
  ThumbsDown, 
  Plus, 
  MapPin, 
  MessageSquare, 
  Check, 
  AlertTriangle, 
  X,
  Send,
  Loader2
} from 'lucide-react';
import { CommunityReport, ScamCategory } from '../types';

interface CommunityReportsViewProps {
  theme: 'dark' | 'light';
  userId?: string;
  username?: string;
  token?: string | null;
  onOpenAuth?: () => void;
}

export default function CommunityReportsView({ 
  theme, 
  userId, 
  username, 
  token,
  onOpenAuth 
}: CommunityReportsViewProps) {
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [country, setCountry] = useState('');
  const [platform, setPlatform] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal to submit a report
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMsg, setNewMsg] = useState('');
  const [newCat, setNewCat] = useState<ScamCategory>('Phishing');
  const [newCountry, setNewCountry] = useState('United States');
  const [newPlatform, setNewPlatform] = useState('SMS');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Track user votes locally to prevent double voting within session
  const [votedReportIds, setVotedReportIds] = useState<string[]>([]);

  useEffect(() => {
    fetchReports();
  }, [category, country, platform]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      let url = `/api/community/reports?`;
      if (category) url += `category=${encodeURIComponent(category)}&`;
      if (country) url += `country=${encodeURIComponent(country)}&`;
      if (platform) url += `platform=${encodeURIComponent(platform)}&`;
      if (search) url += `search=${encodeURIComponent(search)}&`;

      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setReports(data);
      }
    } catch (e) {
      console.error('Failed to fetch community reports:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReports();
  };

  const handleVote = async (reportId: string, type: 'up' | 'down') => {
    const voterId = userId || 'anonymous-voter-' + Math.random().toString(36).substring(7);
    if (votedReportIds.includes(reportId)) {
      alert('You have already voted on this report in this session.');
      return;
    }

    try {
      const res = await fetch(`/api/community/report/${reportId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voteType: type, userId: voterId }),
      });
      const data = await res.json();
      if (res.ok) {
        // Update local state
        setReports((prev) =>
          prev.map((rep) => (rep.id === reportId ? data.report : rep))
        );
        setVotedReportIds((prev) => [...prev, reportId]);
      }
    } catch (e) {
      console.error('Vote submission failed:', e);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess(false);

    if (!newMsg || newMsg.trim().length < 10) {
      setSubmitError('Please describe the scam in at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const reportAuthor = isAnonymous ? 'Anonymous' : (username || 'user_guard');
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const res = await fetch('/api/community/report', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: newMsg,
          category: newCat,
          country: newCountry,
          platform: newPlatform,
          username: reportAuthor
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSubmitSuccess(true);
        setNewMsg('');
        // Add newly submitted report to top of list
        setReports((prev) => [data, ...prev]);
        setTimeout(() => {
          setIsModalOpen(false);
          setSubmitSuccess(false);
        }, 1500);
      } else {
        setSubmitError(data.error || 'Failed to submit report.');
      }
    } catch (err) {
      setSubmitError('Network error. Check if backend server is online.');
    } finally {
      setSubmitting(false);
    }
  };

  const categories: ScamCategory[] = [
    'Phishing',
    'Investment Scam',
    'OTP Fraud',
    'Bank Fraud',
    'Job Scam',
    'Courier Scam',
    'Romance Scam',
    'Lottery Scam',
    'Crypto Scam',
    'Impersonation',
    'Tech Support Scam'
  ];

  const platforms = ['SMS', 'WhatsApp', 'WhatsApp Call', 'Telegram', 'Email', 'Phone Call', 'Instagram', 'Discord', 'Facebook', 'Other'];
  const countries = ['United States', 'India', 'Canada', 'United Kingdom', 'Germany', 'Australia', 'Singapore', 'Other'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" id="community-reports-container">
      {/* Visual top accent */}
      <div className="absolute top-[10%] left-[40%] w-80 h-80 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Guest Authentication Required Notice */}
      {!userId && (
        <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 ${
          theme === 'dark' ? 'bg-indigo-500/5 border-indigo-500/25 text-indigo-300' : 'bg-indigo-50/50 border-indigo-200 text-indigo-700'
        }`}>
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 animate-pulse text-indigo-400" />
            <span className="text-xs">
              <strong>Authentication Required:</strong> You must be signed in with your Guard Profile to submit scam reports to the crowdsourced database.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs transition-colors shadow-lg shadow-indigo-600/20 shrink-0 self-start sm:self-auto cursor-pointer"
          >
            Sign In / Register
          </button>
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-2 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-indigo-400" />
            Crowdsourced Scam Database
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Real-time verified reports submitted anonymously by community members across the globe to isolate trending fraud campaigns.
          </p>
        </div>

        <button
          id="trigger-report-modal-btn"
          onClick={() => {
            if (!userId) {
              if (onOpenAuth) onOpenAuth();
            } else {
              setIsModalOpen(true);
            }
          }}
          className="flex items-center justify-center gap-1.5 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-lg shadow-indigo-600/15 shrink-0 self-start md:self-auto"
        >
          {!userId ? (
            <span className="flex items-center gap-1.5">
              <span>🔒</span>
              Sign In to File Report
            </span>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              File Scam Report
            </>
          )}
        </button>
      </div>

      {/* Search & Filter bar */}
      <div className={`p-4 rounded-xl border mb-8 ${
        theme === 'dark' ? 'glassmorphism border-white/5' : 'bg-slate-50 border-slate-200 shadow-md'
      }`} id="community-filter-panel">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          
          {/* Search box */}
          <div className="md:col-span-5 relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="community-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports database (e.g. Netflix, DHL, FedEx, OTP)..."
              className={`w-full text-xs pl-10 pr-4 py-2.5 focus:outline-none rounded-lg border ${
                theme === 'dark' 
                  ? 'bg-slate-950 border-white/5 text-white focus:border-indigo-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-indigo-500'
              }`}
            />
          </div>

          {/* Category filter */}
          <div className="md:col-span-2">
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full text-xs p-2.5 rounded-lg border focus:outline-none ${
                theme === 'dark' ? 'bg-slate-950 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Platform filter */}
          <div className="md:col-span-2">
            <select
              id="filter-platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className={`w-full text-xs p-2.5 rounded-lg border focus:outline-none ${
                theme === 'dark' ? 'bg-slate-950 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <option value="">All Platforms</option>
              {platforms.map((plat) => (
                <option key={plat} value={plat}>{plat}</option>
              ))}
            </select>
          </div>

          {/* Country filter */}
          <div className="md:col-span-2">
            <select
              id="filter-country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className={`w-full text-xs p-2.5 rounded-lg border focus:outline-none ${
                theme === 'dark' ? 'bg-slate-950 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <option value="">All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Action button */}
          <div className="md:col-span-1">
            <button
              type="submit"
              id="filter-search-submit"
              className="w-full flex items-center justify-center p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer transition-colors"
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>

        </form>
      </div>

      {/* Reports Feed */}
      <div className="space-y-4" id="community-reports-feed-container">
        {loading ? (
          <div className="p-12 rounded-xl border text-center" id="community-reports-loading">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-4" />
            <p className="text-xs text-slate-400">Loading community threat feed...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className={`p-12 rounded-xl border text-center ${
            theme === 'dark' ? 'bg-slate-900/20' : 'bg-slate-50'
          }`} id="community-reports-empty">
            <AlertTriangle className="w-10 h-10 text-slate-400 mx-auto mb-4" />
            <h4 className="text-xs sm:text-sm font-semibold">No scam reports matching parameters</h4>
            <p className="text-[10px] sm:text-xs text-slate-400 max-w-xs mx-auto mt-1">
              Try adjusting your query or filters. Be the first to file a threat assessment for this category!
            </p>
          </div>
        ) : (
          reports.map((report) => (
            <div
              key={report.id}
              id={`report-item-${report.id}`}
              className={`p-5 sm:p-6 rounded-xl border transition-all hover:translate-x-0.5 ${
                report.isFeatured 
                  ? theme === 'dark' 
                    ? 'bg-slate-900 border-indigo-500/30 shadow-indigo-950/20 shadow-lg' 
                    : 'bg-indigo-50/40 border-indigo-200'
                  : theme === 'dark' ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100 shadow-sm'
              }`}
            >
              {/* Header meta */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                    theme === 'dark' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    {report.category}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {report.country}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">• {report.platform}</span>
                </div>
                
                {report.isFeatured && (
                  <span className="text-[9px] font-bold uppercase tracking-widest bg-yellow-400/10 text-yellow-500 border border-yellow-400/20 px-2 py-0.5 rounded animate-pulse">
                    Featured Threat
                  </span>
                )}
              </div>

              {/* Message body */}
              <p className="text-xs sm:text-sm leading-relaxed text-slate-300 mb-4 font-sans select-all">
                "{report.message}"
              </p>

              {/* Base actions: votes and submitter */}
              <div className="flex items-center justify-between border-t border-white/5 pt-3.5 text-xs">
                <span className="text-[10px] text-slate-400">
                  Reported by <span className="font-semibold text-sky-400">@{report.reportedBy}</span> • {new Date(report.createdAt).toLocaleDateString()}
                </span>

                <div className="flex items-center gap-3">
                  {/* Upvote button */}
                  <button
                    id={`report-${report.id}-upvote`}
                    onClick={() => handleVote(report.id, 'up')}
                    disabled={votedReportIds.includes(report.id)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                      votedReportIds.includes(report.id)
                        ? 'opacity-60 border-transparent text-slate-500 bg-white/5'
                        : theme === 'dark' 
                          ? 'border-white/5 hover:border-indigo-500/20 hover:bg-indigo-500/10 text-slate-300 hover:text-indigo-400' 
                          : 'border-slate-200 hover:border-indigo-200 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="font-mono text-xs">{report.upvotes}</span>
                  </button>

                  {/* Downvote button */}
                  <button
                    id={`report-${report.id}-downvote`}
                    onClick={() => handleVote(report.id, 'down')}
                    disabled={votedReportIds.includes(report.id)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                      votedReportIds.includes(report.id)
                        ? 'opacity-60 border-transparent text-slate-500 bg-white/5'
                        : theme === 'dark' 
                          ? 'border-white/5 hover:border-red-500/20 hover:bg-red-500/10 text-slate-300 hover:text-red-400' 
                          : 'border-slate-200 hover:border-red-200 hover:bg-red-50 text-slate-600 hover:text-red-600'
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span className="font-mono text-xs">{report.downvotes}</span>
                  </button>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

      {/* Slide-in Submission Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-lg p-6 sm:p-8 rounded-2xl border shadow-2xl relative ${
                theme === 'dark' ? 'bg-slate-900 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
              id="report-submission-modal"
            >
              {/* Close btn */}
              <button
                id="close-report-modal-btn"
                onClick={() => setIsModalOpen(false)}
                className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors ${
                  theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-indigo-400 animate-pulse" />
                <h3 className="font-display font-bold text-lg">Submit Threat Assessment</h3>
              </div>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                Add suspicious WhatsApp transcripts, courier phishing messages, or lottery scams to protect other platform members.
              </p>

              {submitError && (
                <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                  {submitError}
                </div>
              )}

              {submitSuccess && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 animate-bounce" />
                  Your report was indexed successfully! Closing...
                </div>
              )}

              <form onSubmit={handleSubmitReport} className="space-y-4">
                {/* Description Textarea */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5 opacity-60">Scam Transcript Body</label>
                  <textarea
                    id="new-report-message-input"
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    placeholder="Paste the SMS, WhatsApp text, email body or transcript exactly as received..."
                    rows={4}
                    required
                    className={`w-full text-xs p-3.5 rounded-lg border focus:outline-none ${
                      theme === 'dark' 
                        ? 'bg-slate-950 border-white/5 text-white focus:border-indigo-500' 
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Category select */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5 opacity-60">Scam Category</label>
                    <select
                      id="new-report-category-select"
                      value={newCat}
                      onChange={(e: any) => setNewCat(e.target.value)}
                      className={`w-full text-xs p-2.5 rounded-lg border focus:outline-none ${
                        theme === 'dark' ? 'bg-slate-950 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Platform select */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5 opacity-60">Platform Received</label>
                    <select
                      id="new-report-platform-select"
                      value={newPlatform}
                      onChange={(e) => setNewPlatform(e.target.value)}
                      className={`w-full text-xs p-2.5 rounded-lg border focus:outline-none ${
                        theme === 'dark' ? 'bg-slate-950 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      {platforms.map((plat) => (
                        <option key={plat} value={plat}>{plat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Country select */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider mb-1.5 opacity-60">Country Origin</label>
                    <select
                      id="new-report-country-select"
                      value={newCountry}
                      onChange={(e) => setNewCountry(e.target.value)}
                      className={`w-full text-xs p-2.5 rounded-lg border focus:outline-none ${
                        theme === 'dark' ? 'bg-slate-950 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      {countries.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Submit anonymity checkbox */}
                <div className="flex items-center gap-2 py-2" id="report-modal-anonymity-container">
                  <input
                    type="checkbox"
                    id="anonymous-report-checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 bg-slate-900 rounded border-white/5 cursor-pointer focus:ring-0"
                  />
                  <label htmlFor="anonymous-report-checkbox" className="text-xs text-slate-400 cursor-pointer">
                    Report anonymously (hides your Guard ID profile name from general feed logs)
                  </label>
                </div>

                {/* Actions */}
                <button
                  type="submit"
                  id="new-report-submit-btn"
                  disabled={submitting || newMsg.trim().length < 10}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-sans text-xs font-semibold rounded-lg shadow-lg hover:shadow-indigo-600/15 cursor-pointer transition-colors disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading to Decentralized Threat Database...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Distribute threat report
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
