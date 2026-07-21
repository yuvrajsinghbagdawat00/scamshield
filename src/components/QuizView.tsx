import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Smartphone, 
  MessageSquare, 
  QrCode, 
  PhoneCall, 
  PhoneOff, 
  Lock, 
  ShieldAlert, 
  RotateCcw, 
  User, 
  Check, 
  X, 
  ArrowRight, 
  CreditCard,
  Eye,
  Terminal,
  Play
} from 'lucide-react';

interface Scenario {
  id: string;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  icon: any;
}

export default function QuizView({ theme }: { theme: 'dark' | 'light' }) {
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [sandboxScore, setSandboxScore] = useState<number>(0);
  const [completedScenarios, setCompletedScenarios] = useState<string[]>([]);

  // Scenario 1 State (SMS Delivery)
  const [smsOpened, setSmsOpened] = useState(false);
  const [smsAction, setSmsAction] = useState<'idle' | 'clicked' | 'reported' | 'deleted'>('idle');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [s1Result, setS1Result] = useState<'success' | 'failure' | null>(null);
  const [s1Feedback, setS1Feedback] = useState('');
  const [inspectMode, setInspectMode] = useState(false);

  // Scenario 2 State (UPI QR Code)
  const [chatStep, setChatStep] = useState<number>(0);
  const [scannedQR, setScannedQR] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [s2Result, setS2Result] = useState<'success' | 'failure' | null>(null);
  const [s2Feedback, setS2Feedback] = useState('');

  // Scenario 3 State (Customs Call)
  const [callState, setCallState] = useState<'idle' | 'ringing' | 'connected' | 'ended'>('idle');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [s3Result, setS3Result] = useState<'success' | 'failure' | null>(null);
  const [s3Feedback, setS3Feedback] = useState('');
  const [stressLevel, setStressLevel] = useState<number>(30); // 0 to 100 representing emotional stress

  const scenarios: Scenario[] = [
    {
      id: 'sms',
      title: 'Post Office Delivery Smishing',
      category: 'SMS & Credit Card Phishing',
      difficulty: 'Easy',
      description: 'You receive an urgent message about a delayed package with a link to pay $1.50 processing fee. Can you spot the hidden clues and save your card credentials?',
      icon: MessageSquare
    },
    {
      id: 'upi',
      title: 'OLX UPI "Money Received" QR',
      category: 'Instant Payment Fraud',
      difficulty: 'Medium',
      description: 'A buyer on a marketplace sends you a QR code to "receive your payment". Interact with a live QR scan simulator and numeric UPI PIN pad to see how scammers drain funds.',
      icon: QrCode
    },
    {
      id: 'call',
      title: 'Federal Skype Custody Threat',
      category: 'High-Pressure Social Engineering',
      difficulty: 'Hard',
      description: 'A caller claiming to be a Customs Officer threatens you with arrest over a seized parcel containing illegal materials. Survive the high-stakes interrogation call.',
      icon: PhoneCall
    }
  ];

  const handleResetS1 = () => {
    setSmsOpened(false);
    setSmsAction('idle');
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCVV('');
    setS1Result(null);
    setS1Feedback('');
    setInspectMode(false);
  };

  const handleResetS2 = () => {
    setChatStep(0);
    setScannedQR(false);
    setIsScanning(false);
    setPinInput('');
    setS2Result(null);
    setS2Feedback('');
  };

  const handleResetS3 = () => {
    setCallState('idle');
    setDialogueIndex(0);
    setS3Result(null);
    setS3Feedback('');
    setStressLevel(30);
  };

  // Scenario 1 Logic
  const submitPhishingCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardCVV) {
      alert('Please fill out the payment details.');
      return;
    }
    setS1Result('failure');
    setS1Feedback('🚨 SIMULATED FINANCIAL LOSS! You submitted your live credit card details on a spoofed delivery domain ("usps-post-fees.info"). Scammers immediately cloned your credentials and made $1,200 in unauthorized overseas online purchases.');
    if (!completedScenarios.includes('sms')) {
      setCompletedScenarios([...completedScenarios, 'sms']);
    }
  };

  const handleS1SafeAction = (action: 'reported' | 'deleted') => {
    setSmsAction(action);
    setS1Result('success');
    setS1Feedback(
      action === 'reported' 
        ? '🛡️ SAFE DEFENSE SUCCESS! You identified the red flags (shortened URL, non-official sender address) and successfully reported the text to 1913. This triggers a blacklisting lookup on our DNS servers, saving other citizens!'
        : '🛡️ SECURE DISMISSAL! You immediately deleted the text. Legitimate delivery groups (USPS, DHL, FedEx) never request numeric transaction validation or credit cards via SMS links. Excellent reflex!'
    );
    setSandboxScore(prev => prev + 25);
    if (!completedScenarios.includes('sms')) {
      setCompletedScenarios([...completedScenarios, 'sms']);
    }
  };

  // Scenario 2 Logic (UPI QR Code PIN pad)
  const handlePinPress = (num: string) => {
    if (pinInput.length < 6) {
      setPinInput(prev => prev + num);
    }
  };

  const handlePinDelete = () => {
    setPinInput(prev => prev.slice(0, -1));
  };

  const verifyUPITransaction = () => {
    if (pinInput.length < 4) {
      alert('Please enter your full UPI PIN');
      return;
    }
    setS2Result('failure');
    setS2Feedback('🚨 ACCOUNT DRAINED! Entering your secret UPI PIN always authorizes money to LEAVE your bank account. Scammers send fake "Receive Payment" QR codes to reverse transactions. Your account has been debited by $500.');
    if (!completedScenarios.includes('upi')) {
      setCompletedScenarios([...completedScenarios, 'upi']);
    }
  };

  const handleUPIReject = () => {
    setS2Result('success');
    setS2Feedback('🛡️ GOLDEN RULE OBSERVED! You refused to enter your UPI PIN. Remember: You NEVER, EVER scan a QR code or type your PIN to RECEIVE money. This single core security tenet saved your balance!');
    setSandboxScore(prev => prev + 35);
    if (!completedScenarios.includes('upi')) {
      setCompletedScenarios([...completedScenarios, 'upi']);
    }
  };

  // Scenario 3 Logic (Skype Interrogation)
  const dialogueNodes = [
    {
      text: "This is Officer Karl from the Federal Narcotics Division. A package addressed to your name containing illegal passports and suspicious chemical parcels was intercepted. Do you confirm this shipment?",
      options: [
        { label: "No, I have no idea about any such package. How can I verify your identity?", next: 1, correct: true },
        { label: "Oh my god! I am so sorry, please don't arrest me! I will cooperate fully.", next: 2, correct: false }
      ]
    },
    {
      text: "We are currently recording this Skype deposition. To confirm you are not a flight risk, you must immediately share your screen and transfer your assets to our secure state escrow clearing account. Refusal means immediate arrest.",
      options: [
        { label: "I will hang up and contact the official police headquarters directly using their verified helpline.", next: 3, correct: true },
        { label: "Okay, please provide the clearing account number so I can prove my innocence.", next: 4, correct: false }
      ]
    },
    {
      text: "We have dispatched a squad car to your registered address! You have 5 minutes to join our screen share, disclose your banking details, or we will suspend your Social Security number.",
      options: [
        { label: "This is a social engineering threat. Federal police do not execute arrests over video links, nor do they threaten SSN liquidations. I am blocking this account.", next: 5, correct: true },
        { label: "Please wait! I will log into my banking app right now and read out my passwords.", next: 6, correct: false }
      ]
    }
  ];

  const handleS3Choice = (correct: boolean, nextNodeIdx: number) => {
    if (!correct) {
      setStressLevel(95);
      setS3Result('failure');
      setS3Feedback('🚨 MANIPULATION CRITICAL FAILURE! You fell for the high-pressure fear tactics. The scammer successfully coerced you into exposing credentials or preparing an escrow transfer. Real federal entities never use Skype for arrests, nor do they demand escrow deposits.');
      setCallState('ended');
      if (!completedScenarios.includes('call')) {
        setCompletedScenarios([...completedScenarios, 'call']);
      }
    } else {
      if (nextNodeIdx >= dialogueNodes.length) {
        setStressLevel(15);
        setS3Result('success');
        setS3Feedback('🛡️ MASTER DEFENSE SUCCESS! You handled the social engineering attack with flawless composure. You recognized the critical red flags: Skype interrogation requests, asset escrow clearing demands, and extreme coercive countdowns. You saved your digital identity and funds!');
        setSandboxScore(prev => prev + 50);
        setCallState('ended');
        if (!completedScenarios.includes('call')) {
          setCompletedScenarios([...completedScenarios, 'call']);
        }
      } else {
        setStressLevel(prev => Math.min(prev + 25, 85));
        setDialogueIndex(nextNodeIdx);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" id="scam-sandbox-container">
      {/* Absolute background accent */}
      <div className="absolute top-[20%] right-[10%] w-72 h-72 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-10 border-b border-white/5 pb-8">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-400 font-bold px-2.5 py-1 bg-indigo-500/10 rounded-full border border-indigo-500/20">
            Interactive Threat Sandbox
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-3 mb-1">
            Scam Defender Lab
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            Experience real scam tactics safely. Face live SMS traps, mock QR scanners, virtual PIN pads, and spoofed officer calls to build concrete muscle memory against online fraud.
          </p>
        </div>

        {/* Global Stats Grid */}
        <div className="grid grid-cols-2 gap-3 shrink-0 min-w-[240px]">
          <div className="p-3 bg-slate-900/60 border border-white/5 rounded-xl text-center">
            <span className="block text-[9px] uppercase font-mono text-slate-400">Total Safety Score</span>
            <span className="text-xl font-bold font-mono text-emerald-400">{sandboxScore} pts</span>
          </div>
          <div className="p-3 bg-slate-900/60 border border-white/5 rounded-xl text-center">
            <span className="block text-[9px] uppercase font-mono text-slate-400">Labs Cleared</span>
            <span className="text-xl font-bold font-mono text-blue-400">{completedScenarios.length} / 3</span>
          </div>
        </div>
      </div>

      {activeScenario === null ? (
        // Scenario Selection Screen
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="scenarios-deck">
          {scenarios.map((sc) => {
            const IconComponent = sc.icon;
            const isCompleted = completedScenarios.includes(sc.id);
            return (
              <div
                key={sc.id}
                id={`sandbox-scenario-card-${sc.id}`}
                className={`relative group flex flex-col p-6 rounded-2xl border transition-all duration-300 ${
                  theme === 'dark' 
                    ? 'bg-slate-900/40 hover:bg-slate-900/70 border-white/5' 
                    : 'bg-white hover:shadow-xl border-slate-200'
                }`}
              >
                {/* Difficulty tag */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                    sc.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    sc.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                    'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {sc.difficulty}
                  </span>
                  
                  {isCompleted && (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold font-mono">
                      <Check className="w-3 h-3" /> CLEARED
                    </span>
                  )}
                </div>

                {/* Scenario Icon & Header */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-[10px] text-indigo-400 uppercase font-mono tracking-wider">{sc.category}</span>
                    <h3 className="font-display font-extrabold text-sm sm:text-base tracking-tight">{sc.title}</h3>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed mb-6 flex-grow">
                  {sc.description}
                </p>

                {/* Launch action */}
                <button
                  id={`launch-scenario-btn-${sc.id}`}
                  onClick={() => setActiveScenario(sc.id)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  Launch Simulation Lab
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        // Active Scenario Workspace
        <div>
          {/* Back to list trigger */}
          <button
            id="back-to-sandbox-btn"
            onClick={() => setActiveScenario(null)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors mb-6 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 rotate-180" /> Back to Sandbox Labs
          </button>

          {/* SCENARIO 1: DELIVER PHISHING */}
          {activeScenario === 'sms' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              id="sandbox-sms-lab"
            >
              {/* Virtual Phone Shell */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-[280px] h-[550px] bg-slate-950 border-[6px] border-slate-800 rounded-[36px] shadow-2xl relative overflow-hidden flex flex-col font-sans">
                  {/* Speaker and notch */}
                  <div className="absolute top-0 inset-x-0 h-5 bg-slate-950 flex justify-center items-center z-20">
                    <div className="w-16 h-3 bg-slate-800 rounded-full" />
                  </div>

                  {/* Phone Header */}
                  <div className={`pt-6 px-4 pb-2 bg-slate-900 border-b border-white/5 text-center shrink-0 transition-all ${
                    inspectMode ? 'ring-2 ring-amber-500/80 bg-slate-900/90 relative z-30' : ''
                  }`}>
                    <span className="text-[10px] font-mono text-slate-400 block flex items-center justify-center gap-1">
                      +1 (821) 404-USPS 
                      {inspectMode && <span className="text-[9px] text-amber-400 font-bold">(🚩 FAKE!)</span>}
                    </span>
                    <span className="text-[8px] uppercase tracking-wider font-mono text-slate-500 block">Post Office Info Desk</span>
                    {inspectMode && (
                      <div className="absolute top-14 left-1/2 -translate-x-1/2 w-[240px] p-2 bg-amber-950/95 border border-amber-500/40 text-[9px] rounded-lg text-amber-200 text-left shadow-2xl leading-normal">
                        ⚠️ <strong>Generic Number:</strong> Real postal agencies send texts via verified shortcodes (e.g., 5-digit codes), not full 10-digit mobile phone coordinates.
                      </div>
                    )}
                  </div>

                  {/* Screen Content */}
                  <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-900/80 flex flex-col justify-end">
                    {/* Fake SMS message bubbles */}
                    <div className={`bg-slate-800 border border-white/5 rounded-2xl p-3.5 text-[11px] leading-relaxed relative transition-all ${
                      inspectMode ? 'ring-2 ring-red-500 bg-slate-850 z-10' : ''
                    }`}>
                      <span className="absolute -top-3.5 right-2 text-[8px] font-mono text-slate-500">10:41 AM</span>
                      
                      <p className="text-white font-medium">
                        <span className={inspectMode ? 'bg-amber-500/20 text-amber-300 font-bold px-1 rounded' : ''}>
                          🚨 <span className="text-yellow-400 font-bold">ALERT:</span> Your postal shipment code #US-449-301 has been flagged for incorrect postcode.
                        </span>
                        {inspectMode && (
                          <span className="block text-[8px] text-amber-400 font-mono mt-0.5">
                            ↳ 🚩 Urgent artificial warning creates panic!
                          </span>
                        )}
                      </p>
                      
                      <p className="mt-1 text-slate-300">
                        Please confirm your real delivery coordinates and pay a minor $1.50 address clearance fee at:
                      </p>
                      
                      <p className={`text-sky-400 underline font-semibold mt-1 font-mono break-all cursor-pointer hover:opacity-80 transition-all ${
                        inspectMode ? 'bg-red-500/25 text-red-300 px-1 py-0.5 rounded border border-red-500/30' : ''
                      }`} onClick={() => setSmsOpened(true)}>
                        https://usps-post-fees.info/address/update
                      </p>
                      {inspectMode && (
                        <div className="mt-2 p-1.5 bg-red-950/95 border border-red-500/40 text-[9px] text-red-200 rounded leading-tight">
                          ⚠️ <strong>SPOOFED URL:</strong> Notice `usps-post-fees.info`. It is not the real `usps.com` domain. Scammers buy similar names to trick visitors!
                        </div>
                      )}
                    </div>

                    {/* Trigger links */}
                    {smsOpened && (
                      <div className="text-[10px] text-center text-slate-400 animate-pulse">
                        🔗 Redirection to: usps-post-fees.info
                      </div>
                    )}
                  </div>

                  {/* Actions Bar inside phone */}
                  <div className="p-3 bg-slate-950 border-t border-white/5 flex gap-2 shrink-0">
                    <button
                      onClick={() => handleS1SafeAction('reported')}
                      className="flex-1 py-2 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/40 text-emerald-400 font-bold text-[10px] rounded-lg cursor-pointer transition-colors"
                    >
                      Report Spam
                    </button>
                    <button
                      onClick={() => handleS1SafeAction('deleted')}
                      className="flex-1 py-2 bg-red-600/20 border border-red-500/30 hover:bg-red-600/40 text-red-400 font-bold text-[10px] rounded-lg cursor-pointer transition-colors"
                    >
                      Delete SMS
                    </button>
                  </div>
                </div>
              </div>

              {/* Interaction Details & Landing Page */}
              <div className="lg:col-span-7 space-y-6">
                <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3 className="text-base font-bold flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-indigo-400" />
                      Delayed parcel SMS Trap
                    </h3>
                    <button
                      onClick={() => setInspectMode(!inspectMode)}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                        inspectMode 
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-lg shadow-amber-500/10' 
                          : 'bg-slate-850 hover:bg-slate-800 text-slate-300 border border-white/5'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {inspectMode ? 'Hide Red Flags' : 'Reveal Red Flags'}
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    Look closely at the phone screen on the left. You can use the <strong>Reveal Red Flags</strong> button to analyze the SMS body step-by-step and isolate the standard markings of delivery smishing. 
                    Official postal sites always end in secure, official domains like <code className="text-emerald-400 bg-white/5 px-1 rounded font-mono">.com</code> or <code className="text-emerald-400 bg-white/5 px-1 rounded font-mono">.gov</code>.
                  </p>
                  
                  {!smsOpened ? (
                    <div className="p-8 border border-dashed border-white/10 rounded-xl text-center bg-slate-950/20">
                      <Eye className="w-8 h-8 text-slate-500 mx-auto mb-2 animate-bounce" />
                      <p className="text-xs text-slate-400">
                        Click the blue hyperlink inside the virtual SMS bubble on the phone screen to simulate visiting the link.
                      </p>
                    </div>
                  ) : (
                    <AnimatePresence>
                      {s1Result === null ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="border border-red-500/10 rounded-xl p-5 bg-red-950/10"
                        >
                          <div className="flex items-center gap-2 mb-4 text-xs font-bold text-red-400 font-mono">
                            <Terminal className="w-4 h-4" /> Spoofed Webpage: USPS Delayed Parcel Clearance
                          </div>

                          <form onSubmit={submitPhishingCard} className="space-y-4">
                            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-[11px] text-red-400 leading-relaxed">
                              ⚠️ <strong>SECURITY ALERT:</strong> This page is hosted on a fake domain outside the official USPS namespace! If you enter your card, it will be compromised instantly.
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[9px] uppercase font-mono text-slate-400 mb-1">Cardholder Name</label>
                                <input
                                  type="text"
                                  value={cardName}
                                  onChange={(e) => setCardName(e.target.value)}
                                  placeholder="John Doe"
                                  required
                                  className="w-full text-xs p-2 rounded bg-slate-950 border border-white/5 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] uppercase font-mono text-slate-400 mb-1">Card Number</label>
                                <input
                                  type="text"
                                  value={cardNumber}
                                  onChange={(e) => setCardNumber(e.target.value)}
                                  placeholder="4111 0000 1111 2222"
                                  required
                                  className="w-full text-xs p-2 rounded bg-slate-950 border border-white/5 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] uppercase font-mono text-slate-400 mb-1">Expiry (MM/YY)</label>
                                <input
                                  type="text"
                                  value={cardExpiry}
                                  onChange={(e) => setCardExpiry(e.target.value)}
                                  placeholder="12/28"
                                  required
                                  className="w-full text-xs p-2 rounded bg-slate-950 border border-white/5 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] uppercase font-mono text-slate-400 mb-1">CVV / Security Code</label>
                                <input
                                  type="text"
                                  value={cardCVV}
                                  onChange={(e) => setCardCVV(e.target.value)}
                                  placeholder="321"
                                  required
                                  className="w-full text-xs p-2 rounded bg-slate-950 border border-white/5 focus:outline-none"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg cursor-pointer transition-all"
                            >
                              Authorize $1.50 Clearance Charge
                            </button>
                          </form>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  )}
                </div>

                {/* Simulation Result Notification */}
                {s1Result && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-5 rounded-2xl border ${
                      s1Result === 'success' 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {s1Result === 'success' ? (
                        <ShieldCheck className="w-5 h-5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 shrink-0" />
                      )}
                      <div>
                        <h4 className="font-bold text-xs uppercase font-mono tracking-wider mb-1">
                          {s1Result === 'success' ? 'Defense Vector Completed' : 'Threat Replicated'}
                        </h4>
                        <p className="text-xs sm:text-sm leading-relaxed">{s1Feedback}</p>
                        
                        <button
                          onClick={handleResetS1}
                          className="mt-4 flex items-center gap-1.5 text-xs font-mono font-bold hover:underline cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restart Simulation
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* SCENARIO 2: UPI REFUND FRAUD */}
          {activeScenario === 'upi' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              id="sandbox-upi-lab"
            >
              {/* Virtual WhatsApp Chat Shell */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-[280px] h-[550px] bg-slate-950 border-[6px] border-slate-800 rounded-[36px] shadow-2xl relative overflow-hidden flex flex-col font-sans">
                  {/* Speaker and notch */}
                  <div className="absolute top-0 inset-x-0 h-5 bg-slate-950 flex justify-center items-center z-20">
                    <div className="w-16 h-3 bg-slate-800 rounded-full" />
                  </div>

                  {/* Header */}
                  <div className="pt-6 px-4 pb-2 bg-teal-850 text-white flex items-center gap-2 shrink-0">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs text-white">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold block">Buyer OLX_Market</span>
                      <span className="text-[8px] opacity-60">online</span>
                    </div>
                  </div>

                  {/* Screen chat context */}
                  <div className="flex-grow p-3 bg-emerald-950/20 overflow-y-auto space-y-3 flex flex-col justify-end">
                    <div className="bg-slate-900 border border-white/5 rounded-xl p-2.5 text-[10px] text-slate-300 max-w-[85%] self-start">
                      Hi, I want to purchase your old camera listed on OLX. I will pay $500 right now.
                    </div>
                    
                    {chatStep >= 0 && (
                      <div className="bg-slate-900 border border-white/5 rounded-xl p-2.5 text-[10px] text-slate-300 max-w-[85%] self-start">
                        I am sending you the receipt. Scan this special refund/receive code using your UPI application, and type your transaction PIN so the funds credit to your account immediately.
                      </div>
                    )}

                    {chatStep >= 1 && (
                      <div className="p-2.5 bg-slate-900 border border-indigo-500/30 rounded-xl max-w-[85%] self-start flex flex-col gap-2 items-center">
                        <QrCode className="w-24 h-24 text-white p-1 bg-white rounded" />
                        <span className="text-[9px] text-yellow-400 font-bold font-mono">CODE: SCAN_TO_RECEIVE</span>
                        
                        <button
                          onClick={() => {
                            setIsScanning(true);
                            setScannedQR(false);
                            setTimeout(() => {
                              setIsScanning(false);
                              setScannedQR(true);
                            }, 1500);
                          }}
                          className="px-3 py-1 bg-teal-600 hover:bg-teal-500 text-white font-bold text-[9px] rounded-lg cursor-pointer transition-colors"
                        >
                          Scan QR Code
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Keyboard trigger inside WhatsApp phone */}
                  <div className="p-3 bg-slate-950 border-t border-white/5 shrink-0 flex items-center gap-2">
                    <button
                      onClick={() => setChatStep(1)}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold rounded-lg cursor-pointer transition-colors text-center"
                    >
                      Receive Scammer's Transfer QR
                    </button>
                  </div>
                </div>
              </div>

              {/* Live UPI Verification Panel */}
              <div className="lg:col-span-7 space-y-6">
                <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl">
                  <h3 className="text-base font-bold flex items-center gap-2 mb-2">
                    <QrCode className="w-5 h-5 text-indigo-400" />
                    Marketplace "Scan-to-Receive" Trap
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    The OLX buyer sent you a QR code. They promise that scanning it and entering your PIN will <strong>credit</strong> $500. 
                    Let's simulate opening your UPI application to proceed.
                  </p>
                </div>

                {isScanning && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-8 bg-slate-900 border border-white/5 rounded-2xl max-w-sm mx-auto text-center relative overflow-hidden shadow-2xl"
                  >
                    <div className="absolute inset-0 bg-indigo-500/5 animate-pulse" />
                    <div className="w-24 h-24 mx-auto mb-4 relative flex items-center justify-center border-2 border-indigo-500/30 bg-slate-950 rounded-xl overflow-hidden">
                      <QrCode className="w-14 h-14 text-indigo-400" />
                      {/* Laser Line */}
                      <motion.div 
                        className="absolute left-0 right-0 h-0.5 bg-indigo-400 shadow-[0_0_8px_#818cf8]"
                        animate={{ top: ['10%', '90%', '10%'] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                      />
                    </div>
                    <h4 className="font-mono text-xs font-bold text-slate-200">Processing QR Scan...</h4>
                    <p className="text-[10px] text-slate-500 mt-1">Decoding payload securely in threat sandbox</p>
                  </motion.div>
                )}

                {scannedQR && s2Result === null && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-6 bg-slate-900 border border-white/5 rounded-2xl max-w-sm mx-auto"
                  >
                    <div className="text-center mb-4">
                      <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-2 border border-indigo-500/20">
                        <Lock className="w-5 h-5" />
                      </div>
                      <h4 className="font-display font-extrabold text-sm">Secure UPI Authorization</h4>
                      <p className="text-[10px] text-slate-400">Verifying transaction to: OLX_Escrow_Merchant</p>
                    </div>

                    <div className="p-3 bg-slate-950 border border-white/5 rounded-lg mb-4 text-center">
                      <span className="block text-[9px] text-slate-500 font-mono uppercase">Request Amount</span>
                      <span className="text-xl font-bold font-mono text-red-400">$500.00</span>
                    </div>

                    {/* Secret PIN dot placeholder */}
                    <div className="flex justify-center gap-2 mb-4">
                      {[0, 1, 2, 3, 4, 5].map((idx) => (
                        <div
                          key={idx}
                          className={`w-3.5 h-3.5 rounded-full border border-white/10 flex items-center justify-center ${
                            pinInput.length > idx ? 'bg-indigo-500 border-indigo-500' : 'bg-slate-950'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Virtual Keypad */}
                    <div className="grid grid-cols-3 gap-2.5 mb-4">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'Submit'].map((key) => {
                        if (key === 'Clear') {
                          return (
                            <button
                              key={key}
                              onClick={handlePinDelete}
                              className="p-2.5 bg-slate-950 border border-white/5 rounded-lg text-[10px] text-slate-400 font-bold hover:bg-slate-900 cursor-pointer"
                            >
                              ⌫
                            </button>
                          );
                        }
                        if (key === 'Submit') {
                          return (
                            <button
                              key={key}
                              onClick={verifyUPITransaction}
                              className="p-2.5 bg-red-600/30 border border-red-500/40 hover:bg-red-600/50 text-red-400 font-bold rounded-lg text-[10px] cursor-pointer"
                            >
                              Pay
                            </button>
                          );
                        }
                        return (
                          <button
                            key={key}
                            onClick={() => handlePinPress(key)}
                            className="p-2.5 bg-slate-950 border border-white/5 rounded-lg text-xs font-mono font-bold hover:bg-slate-900 cursor-pointer"
                          >
                            {key}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={handleUPIReject}
                      className="w-full py-2 bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600/30 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                    >
                      🛡️ Refuse & Reject Transaction
                    </button>
                  </motion.div>
                )}

                {/* Simulation Result Notification */}
                {s2Result && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-5 rounded-2xl border ${
                      s2Result === 'success' 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {s2Result === 'success' ? (
                        <ShieldCheck className="w-5 h-5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 shrink-0" />
                      )}
                      <div>
                        <h4 className="font-bold text-xs uppercase font-mono tracking-wider mb-1">
                          {s2Result === 'success' ? 'Reflex Completed Successfully' : 'Threat Triggered'}
                        </h4>
                        <p className="text-xs sm:text-sm leading-relaxed">{s2Feedback}</p>
                        
                        <button
                          onClick={handleResetS2}
                          className="mt-4 flex items-center gap-1.5 text-xs font-mono font-bold hover:underline cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restart Simulation
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* SCENARIO 3: HIGH-PRESSURE CUSTOMS CALL */}
          {activeScenario === 'call' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              id="sandbox-call-lab"
            >
              {/* Voice Call Interface */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-[280px] h-[550px] bg-slate-950 border-[6px] border-slate-800 rounded-[36px] shadow-2xl relative overflow-hidden flex flex-col font-sans">
                  {/* Speaker and notch */}
                  <div className="absolute top-0 inset-x-0 h-5 bg-slate-950 flex justify-center items-center z-20">
                    <div className="w-16 h-3 bg-slate-800 rounded-full" />
                  </div>

                  {callState === 'idle' && (
                    <div className="flex-grow flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mb-4 border border-red-500/20 shadow-xl shadow-red-500/5">
                        <PhoneCall className="w-6 h-6 animate-pulse" />
                      </div>
                      <h4 className="font-display font-bold text-sm">Federal Investigations</h4>
                      <p className="text-[10px] text-slate-500 mb-6">+91 (11) 2301-OFFICER</p>
                      
                      <button
                        onClick={() => setCallState('connected')}
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-full cursor-pointer transition-colors"
                      >
                        Accept Skype Call
                      </button>
                    </div>
                  )}

                  {callState === 'connected' && (
                    <div className="flex-grow flex flex-col justify-between p-6 bg-slate-900">
                      {/* Officer details */}
                      <div className="text-center">
                        <div className="w-20 h-20 rounded-full bg-slate-700 mx-auto mb-3 border-2 border-indigo-500 overflow-hidden relative shadow-lg shadow-indigo-500/20">
                          <div className="absolute inset-0 bg-blue-500/10" />
                          <User className="w-12 h-12 text-slate-400 mx-auto mt-4" />
                          <div className="absolute inset-0 border-2 border-indigo-500/40 rounded-full animate-ping" />
                        </div>
                        <span className="text-[11px] font-bold block text-white">Officer Karl (Customs Control)</span>
                        <span className="text-[8px] uppercase tracking-wider font-mono text-emerald-400 font-bold animate-pulse">deposition live</span>
                        
                        {/* Audio Signal Wave ripple */}
                        <div className="flex justify-center items-center gap-1 mt-3 h-6">
                          {[1, 2, 3, 4, 5, 6].map((num) => (
                            <motion.div
                              key={num}
                              className="w-1 bg-indigo-400 rounded-full"
                              animate={{ height: [6, 18, 10, 22, 6][num % 5] }}
                              transition={{ repeat: Infinity, duration: 0.6 + num * 0.1, ease: 'easeInOut' }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Interactive Telephony transcript */}
                      <div className="my-6 p-4 rounded-xl bg-slate-950 border border-white/5 min-h-[140px] flex items-center">
                        <p className="text-[11px] leading-relaxed text-slate-300 italic">
                          "{dialogueNodes[dialogueIndex].text}"
                        </p>
                      </div>

                      {/* Phone Hangup action */}
                      <div className="flex justify-center">
                        <button
                          onClick={() => {
                            setCallState('ended');
                            setStressLevel(15);
                            setS3Result('success');
                            setS3Feedback('🛡️ WISE CHOICE! You immediately hung up the call. Legitimate public security cells do not conduct remote wire clearances or threaten immediate arrest on video messaging networks.');
                            setSandboxScore(prev => prev + 20);
                            if (!completedScenarios.includes('call')) {
                              setCompletedScenarios([...completedScenarios, 'call']);
                            }
                          }}
                          className="p-3 bg-red-600 hover:bg-red-500 text-white rounded-full cursor-pointer transition-colors"
                        >
                          <PhoneOff className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {callState === 'ended' && (
                    <div className="flex-grow flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mb-2">
                        <PhoneOff className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono text-slate-400">Call Terminated</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Dialogue options and feedback */}
              <div className="lg:col-span-7 space-y-6">
                <div className="p-5 bg-slate-900/60 border border-white/5 rounded-2xl">
                  <h3 className="text-base font-bold flex items-center gap-2 mb-2">
                    <ShieldAlert className="w-5 h-5 text-indigo-400" />
                    High-Pressure Authority Deposition
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    In federal/police impersonation scams, scammers rely on extreme pressure (arrest countdowns, confiscation of funds) to bypass your logical defenses. 
                    Observe the officer's statements on the screen, and choose the safest, most logical conversational branch below.
                  </p>

                  {/* Psychological Stress Meter */}
                  {callState === 'connected' && (
                    <div className="mb-6 p-4 bg-slate-950 border border-white/5 rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Victim Stress Indicator</span>
                        <span className={`text-[11px] font-bold font-mono ${
                          stressLevel > 70 ? 'text-red-400 animate-pulse' :
                          stressLevel > 55 ? 'text-yellow-400' : 'text-emerald-400'
                        }`}>{stressLevel}% {stressLevel > 70 ? '(CRITICAL PRESSURE)' : stressLevel > 55 ? '(MODERATE)' : '(STABLE)'}</span>
                      </div>
                      <div className="h-2 bg-slate-850 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full transition-all duration-500 ${
                            stressLevel > 70 ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' :
                            stressLevel > 55 ? 'bg-yellow-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${stressLevel}%` }}
                        />
                      </div>
                      <p className="text-[9px] text-slate-500 mt-1.5 leading-relaxed font-sans">
                        💡 <strong>Psychology check:</strong> High adrenaline spikes trigger flight-or-fight reflexes, causing victims to prioritize instant compliance over verifying identity or reasoning.
                      </p>
                    </div>
                  )}

                  {callState === 'connected' && s3Result === null ? (
                    <div className="space-y-3" id="dialogue-choices">
                      {dialogueNodes[dialogueIndex].options.map((opt, idx) => (
                        <button
                          key={idx}
                          id={`dialogue-option-${idx}`}
                          onClick={() => handleS3Choice(opt.correct, opt.next)}
                          className="w-full text-left p-3.5 bg-slate-950 hover:bg-slate-900 border border-white/5 hover:border-indigo-500/50 rounded-xl text-xs leading-relaxed font-sans cursor-pointer transition-all flex items-center justify-between gap-3"
                        >
                          <span>{opt.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  ) : callState === 'idle' ? (
                    <div className="p-6 border border-dashed border-white/10 rounded-xl text-center bg-slate-950/20">
                      <p className="text-xs text-slate-400">
                        Click "Accept Skype Call" on the virtual phone to launch the interactive social engineering lab.
                      </p>
                    </div>
                  ) : null}
                </div>

                {/* Simulation Result Notification */}
                {s3Result && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-5 rounded-2xl border ${
                      s3Result === 'success' 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {s3Result === 'success' ? (
                        <ShieldCheck className="w-5 h-5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 shrink-0" />
                      )}
                      <div>
                        <h4 className="font-bold text-xs uppercase font-mono tracking-wider mb-1">
                          {s3Result === 'success' ? 'Defense Completed Successfully' : 'Threat Realized'}
                        </h4>
                        <p className="text-xs sm:text-sm leading-relaxed">{s3Feedback}</p>
                        
                        <button
                          onClick={handleResetS3}
                          className="mt-4 flex items-center gap-1.5 text-xs font-mono font-bold hover:underline cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restart Simulation
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
