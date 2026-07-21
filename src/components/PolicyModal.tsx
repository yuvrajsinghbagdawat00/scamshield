import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, FileText, Lock, HelpCircle, Check, Scale } from 'lucide-react';

interface PolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: 'faq' | 'privacy' | 'terms';
  theme: 'dark' | 'light';
}

export default function PolicyModal({ isOpen, onClose, initialTab, theme }: PolicyModalProps) {
  const [activeTab, setActiveTab] = useState<'faq' | 'privacy' | 'terms'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const faqs = [
    {
      q: "How does ScamShield analyze messages and links?",
      a: "ScamShield employs a state-of-the-art server-side Gemini 2.5 Flash model paired with advanced linguistic patterns and URL threat intelligence. It scans for emotional pressure, coercive tones, mismatched sender domains, secure payment request anomalies, and known blacklisted threat feeds."
    },
    {
      q: "Is my personal data safe with ScamShield?",
      a: "Absolutely. ScamShield is built on dynamic 'zero-trace' privacy principles. We do not store or monitor the content of the text messages, emails, or links you analyze in our standard scans. All analysis happens through private, secure transient requests, and temporary cache entries are cleared automatically."
    },
    {
      q: "What is the golden rule of UPI and QR code transactions?",
      a: "You ONLY enter your secret UPI PIN to SEND or authorize money leaving your account. You NEVER need to enter your PIN or scan a QR code to RECEIVE money or claim a refund. If someone asks you to enter your PIN to get paid, it is 100% a scam."
    },
    {
      q: "How can I contribute to the safety database?",
      a: "Registered users can post anonymized scam instances (SMS templates, sender numbers, email copies) directly under 'Community Reports'. Our global moderators verify these entries, adding them to our public directory to safeguard other consumers."
    },
    {
      q: "Is ScamShield a government or law enforcement app?",
      a: "No, ScamShield is an independent, non-profit consumer trust and educational defense interface. While we assist in reporting scam signatures to formal cybersecurity cells, this application is dedicated to proactive visual defense and awareness training."
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          id="policy-modal-card"
          className={`relative w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden rounded-2xl shadow-2xl ${
            theme === 'dark' 
              ? 'bg-slate-900 border border-white/5 text-white' 
              : 'bg-white border border-slate-200 text-slate-900'
          }`}
        >
          {/* Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5.5 h-5.5 text-blue-400" />
              <span className="font-display font-bold text-lg">Trust & Security Center</span>
            </div>
            <button
              id="close-policy-modal-btn"
              onClick={onClose}
              className={`p-1.5 rounded-lg transition-colors ${
                theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-white/5 px-4 shrink-0 bg-slate-950/20">
            <button
              id="policy-tab-faq"
              onClick={() => setActiveTab('faq')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'faq'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              Frequently Asked Questions (FAQ)
            </button>
            <button
              id="policy-tab-privacy"
              onClick={() => setActiveTab('privacy')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'privacy'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Lock className="w-4 h-4" />
              Privacy Policy
            </button>
            <button
              id="policy-tab-terms"
              onClick={() => setActiveTab('terms')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'terms'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Scale className="w-4 h-4" />
              Terms & Conditions
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-thin">
            {activeTab === 'faq' && (
              <div className="space-y-6" id="faq-section-content">
                <h3 className="text-base font-bold font-display flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-400" />
                  General Safety & Product FAQ
                </h3>
                <div className="space-y-5">
                  {faqs.map((faq, idx) => (
                    <div key={idx} className={`p-4 rounded-xl border ${
                      theme === 'dark' ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-slate-100'
                    }`}>
                      <h4 className="text-xs sm:text-sm font-bold text-blue-400 mb-1.5">
                        Q: {faq.q}
                      </h4>
                      <p className={`text-xs sm:text-sm leading-relaxed ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                        {faq.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="space-y-6" id="privacy-section-content">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-400" />
                  <h3 className="text-base font-bold font-display">Privacy Protection Principles</h3>
                </div>
                
                <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-slate-300">
                  <p>
                    At ScamShield, we hold consumer privacy as an absolute. We recognize that cybersecurity reports and message audits often contain sensitive transaction strings, notification headers, and sender coordinates. Our practices are built strictly around data minimization.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
                    <div className="p-4 rounded-xl border border-white/5 bg-slate-950/40">
                      <h4 className="text-xs font-bold text-white mb-1 uppercase tracking-wider">Zero Conversation Logging</h4>
                      <p className="text-[11px] text-slate-400">
                        Chat audits and real-time scanning contents are sent strictly over temporary, transient SSL APIs. They are never compiled, saved, or fed back into model training pipelines.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl border border-white/5 bg-slate-950/40">
                      <h4 className="text-xs font-bold text-white mb-1 uppercase tracking-wider">Anonymized Contributions</h4>
                      <p className="text-[11px] text-slate-400">
                        When submitting scam reports to the community database, all personal identifying keys (like recipient names, real transaction amounts, or custom phone numbers) are stripped out.
                      </p>
                    </div>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mt-4">1. Information Collection & Use</h4>
                  <p>
                    We do not require account registration for standard scans or chat services. Account registration (either standard or via Google Sign-In) is entirely optional and only stores email, chosen username, and a secure hash. This allows bookmarking analyses, upvoting community threat alerts, and reporting scam campaigns safely.
                  </p>

                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mt-4">2. Cookies & Session Storage</h4>
                  <p>
                    We utilize browser localStorage or standard secure cookies strictly to persist your secure authentication token and visual palette settings (Dark/Light themes). No marketing trackers, persistent advertising identifiers, or cross-site tracking tags are implemented.
                  </p>

                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mt-4">3. Data Sharing with Third Parties</h4>
                  <p>
                    Under no conditions will ScamShield sell, monetize, or lease database records to third-party brokers, digital marketers, or advertising corporations. Data is only communicated to server APIs hosted by Google Cloud Platform (or used directly to construct Gemini safety evaluations).
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'terms' && (
              <div className="space-y-6" id="terms-section-content">
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-blue-400" />
                  <h3 className="text-base font-bold font-display">Terms of Service & Usage Agreements</h3>
                </div>

                <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-slate-300">
                  <p className="text-slate-400">
                    Last Revised: July 19, 2026. Please read these Terms of Service thoroughly before utilizing the analytical utilities or community directory on ScamShield.
                  </p>

                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">1. Educational Scope & Disclaimer</h4>
                  <p>
                    ScamShield is an educational cybersecurity advisory application. Our AI analyses, risk index ratings, threat suggestions, and URL checks represent algorithmic evaluations based on current scam trends. They do not constitute formal legal counsel, binding financial advice, or guaranteed protection from all modern spoofing campaigns. We accept no liability for any real-world financial or data losses.
                  </p>

                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mt-4">2. Permitted User Contributions</h4>
                  <p>
                    When submitting community fraud alerts, you agree to post only true, authentic scam materials (such as spam SMS messages, sender handles, or fraudulent website links) that you have received. You are strictly forbidden from submitting normal, legitimate, or friendly contacts as malicious reports (known as spamming/harassment).
                  </p>

                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mt-4">3. System Limitations & iFrame Context</h4>
                  <p>
                    Since ScamShield operates within a secure container, some integrations may exhibit visual constraints when nested in specific browser iframes. Users must use the platform responsibly and understand that the core engine operates under general safety instructions.
                  </p>

                  <h4 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider mt-4">4. Indemnification</h4>
                  <p>
                    By interacting with this software, you agree to hold harmless ScamShield, its developers, partners, and API suppliers against any claims, losses, or legal costs arising from your personal safety actions, financial decisions, or communication exchanges.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer of Modal */}
          <div className="p-4 border-t border-white/5 flex items-center justify-between shrink-0 bg-slate-950/40 text-[10px] text-slate-500">
            <span>Secured with SSL • ScamShield.ai 2026</span>
            <button
              id="policy-modal-accept"
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg cursor-pointer transition-colors"
            >
              Acknowledge & Close
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
