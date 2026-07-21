import React, { useState } from 'react';
import { Shield, Mail, CheckCircle2, ArrowRight } from 'lucide-react';

interface FooterProps {
  theme: 'dark' | 'light';
  onNavigate: (tab: string) => void;
  onOpenPolicy?: (tab: 'faq' | 'privacy' | 'terms') => void;
}

export default function Footer({ theme, onNavigate, onOpenPolicy }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('success');
        setEmail('');
        setMessage(data.message || 'Subscribed successfully!');
      } else {
        setStatus('error');
        setMessage(data.error || 'Failed to subscribe.');
      }
    } catch (e) {
      setStatus('error');
      setMessage('An error occurred. Please try again.');
    }
  };

  return (
    <footer className={`transition-all duration-300 border-t ${
      theme === 'dark' 
        ? 'bg-slate-950 text-slate-400 border-white/5' 
        : 'bg-slate-50 text-slate-500 border-black/5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 cursor-pointer group" onClick={() => onNavigate('home')}>
              <div className="p-2 bg-gradient-to-br from-sky-500 to-indigo-600 text-white rounded-lg">
                <Shield className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-lg tracking-tight bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
                ScamShield
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-sm">
              Empowering consumers with real-time AI security audits, phishing URL scanning, and crowdsourced risk metrics to stop digital fraud before it starts.
            </p>
            <div className="flex items-center gap-4 text-xs font-medium font-mono mt-2">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                AI ENGINE v3.5 LIVE
              </span>
              <span>•</span>
              <span>100% PRIVATE & ENCRYPTED</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-4">
            <div>
              <h4 className={`text-xs font-bold font-display uppercase tracking-wider mb-3 ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}>
                Platform
              </h4>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => onNavigate('detector')} className="hover:text-sky-400 transition-colors cursor-pointer">AI Detector</button></li>
                <li><button onClick={() => onNavigate('link')} className="hover:text-sky-400 transition-colors cursor-pointer">Link Scanner</button></li>
                <li><button onClick={() => onNavigate('community')} className="hover:text-sky-400 transition-colors cursor-pointer">Reports Database</button></li>
                <li><button onClick={() => onNavigate('quiz')} className="hover:text-sky-400 transition-colors cursor-pointer">Scam Sandbox</button></li>
              </ul>
            </div>
            <div>
              <h4 className={`text-xs font-bold font-display uppercase tracking-wider mb-3 ${
                theme === 'dark' ? 'text-white' : 'text-slate-900'
              }`}>
                Resources
              </h4>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => onNavigate('library')} className="hover:text-sky-400 transition-colors cursor-pointer">Scam Library</button></li>
                <li><button onClick={() => onNavigate('chat')} className="hover:text-sky-400 transition-colors cursor-pointer">Shield AI Chat</button></li>
                <li><button onClick={() => onOpenPolicy?.('faq')} className="hover:text-sky-400 text-left transition-colors cursor-pointer">FAQ</button></li>
                <li><button onClick={() => onOpenPolicy?.('privacy')} className="hover:text-sky-400 text-left transition-colors cursor-pointer">Privacy Policy</button></li>
              </ul>
            </div>
          </div>

          {/* Newsletter Form */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h4 className={`text-xs font-bold font-display uppercase tracking-wider ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}>
              Cybersecurity Digest
            </h4>
            <p className="text-xs leading-relaxed">
              Subscribe to receive weekly trends on trending UPI, bank, courier, and WhatsApp scams targeting consumers.
            </p>

            <form onSubmit={handleSubscribe} className="relative mt-2" id="newsletter-form-container">
              <div className="flex gap-2">
                <div className="relative flex-grow">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    id="newsletter-email-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    disabled={status === 'loading'}
                    className={`w-full text-xs pl-9 pr-4 py-2.5 rounded-lg border focus:outline-none focus:ring-1 transition-all ${
                      theme === 'dark' 
                        ? 'bg-slate-900/60 border-white/5 text-white focus:border-sky-500 focus:ring-sky-500' 
                        : 'bg-white border-slate-200 text-slate-900 focus:border-sky-500 focus:ring-sky-500'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  id="newsletter-submit-btn"
                  disabled={status === 'loading'}
                  className="flex items-center justify-center p-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-lg cursor-pointer transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Status messages */}
              {status === 'success' && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 mt-2 font-medium" id="newsletter-status-success">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {message}
                </div>
              )}
              {status === 'error' && (
                <div className="text-xs text-red-400 mt-2 font-medium" id="newsletter-status-error">
                  {message}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Footer Base */}
        <div className={`mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] sm:text-xs ${
          theme === 'dark' ? 'border-white/5 text-slate-500' : 'border-black/5 text-slate-400'
        }`}>
          <span>© 2026 ScamShield. Handcrafted as a premium trust interface.</span>
          <div className="flex items-center gap-4">
            <button onClick={() => onOpenPolicy?.('faq')} className="hover:text-sky-400 transition-colors cursor-pointer">Security Center (FAQ)</button>
            <span>•</span>
            <button onClick={() => onOpenPolicy?.('terms')} className="hover:text-sky-400 transition-colors cursor-pointer">Terms of Service</button>
            <span>•</span>
            <button onClick={() => onOpenPolicy?.('privacy')} className="hover:text-sky-400 transition-colors cursor-pointer">Privacy Principles</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
