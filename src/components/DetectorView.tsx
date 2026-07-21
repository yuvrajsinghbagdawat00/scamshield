import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ScanLine, 
  Upload, 
  Mic, 
  MicOff, 
  Copy, 
  Check, 
  Share2, 
  FileDown, 
  AlertTriangle, 
  CheckCircle, 
  ShieldAlert, 
  HelpCircle, 
  Loader2, 
  Globe, 
  ArrowRight,
  Info
} from 'lucide-react';
import { ScamAnalysis, RiskLevel, ScamCategory } from '../types';

interface DetectorViewProps {
  theme: 'dark' | 'light';
  userId?: string;
  prefilledText?: string;
  clearPrefilledText?: () => void;
  credits?: number;
  onConsumeCredit?: () => boolean;
  onOpenAuth?: () => void;
}

export default function DetectorView({ 
  theme, 
  userId, 
  prefilledText, 
  clearPrefilledText,
  credits,
  onConsumeCredit,
  onOpenAuth
}: DetectorViewProps) {
  const [inputText, setInputText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ScamAnalysis | null>(null);
  const [error, setError] = useState('');
  
  // OCR drag and drop
  const [dragActive, setDragActive] = useState(false);
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  
  // Voice Input state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Copy / Share states
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [pdfGenerating, setPdfGenerating] = useState(false);

  // Multilingual Results Translation
  const [lang, setLang] = useState<'en' | 'es' | 'hi'>('en');

  // Load prefilled text from landing page if any
  useEffect(() => {
    if (prefilledText) {
      setInputText(prefilledText);
      handleAnalyze(prefilledText);
      if (clearPrefilledText) clearPrefilledText();
    }
  }, [prefilledText]);

  // Web Speech API initialization
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setInputText((prev) => prev + (prev ? ' ' : '') + transcript);
        setIsListening(false);
      };

      rec.onerror = () => {
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome, Safari or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleAnalyze = async (textToScan: string) => {
    if (!textToScan || textToScan.trim().length < 5) {
      setError('Input text must be at least 5 characters long to analyze.');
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

    setAnalyzing(true);
    setError('');
    setAnalysis(null);
    setScannedImage(null);

    try {
      const res = await fetch('/api/analyze/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToScan, userId }),
      });
      const data = await res.json();
      if (res.ok) {
        setAnalysis(data);
      } else {
        setError(data.error || 'Failed to complete message analysis.');
      }
    } catch (e) {
      setError('An error occurred. Check if your development server is running.');
    } finally {
      setAnalyzing(false);
    }
  };

  // OCR screenshot handling
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Only image files (PNG, JPG, JPEG) can be scanned for screenshots.');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result as string;
      setScannedImage(base64);
      handleImageAnalyze(base64, file.type);
    };
  };

  const handleImageAnalyze = async (base64: string, mimeType: string) => {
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

    setAnalyzing(true);
    setError('');
    setAnalysis(null);

    try {
      const res = await fetch('/api/analyze/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, mimeType, userId }),
      });
      const data = await res.json();
      if (res.ok) {
        setAnalysis(data);
      } else {
        setError(data.error || 'Failed to parse the screenshot.');
      }
    } catch (e) {
      setError('An error occurred while connecting to the image scanning service.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Utility Actions
  const handleCopy = () => {
    if (!analysis) return;
    const textToCopy = `[ScamShield Analysis Report]
Input Text: "${analysis.inputText}"
Category: ${analysis.category}
Risk Score: ${analysis.riskScore}/100 (${analysis.riskLevel})
Confidence: ${analysis.confidence}%
Explanation: ${analysis.explanation}
Staying Safe Advice: ${analysis.safetyAdvice.join('\n- ')}`;
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  const handleDownloadPdf = () => {
    setPdfGenerating(true);
    setTimeout(() => {
      setPdfGenerating(false);
      // Create a blob file and trigger automatic download
      const docContent = `ScamShield Security Audit Report\nGenerated on: ${new Date().toLocaleDateString()}\n\nAudit Verdict: ${analysis?.riskLevel} (${analysis?.riskScore}/100)\nCategory: ${analysis?.category}\nExplanation: ${analysis?.explanation}\n\nWarning Flags:\n${analysis?.warningSigns.map(ws => `- [${ws.type}] ${ws.description}`).join('\n')}\n\nSecurity Recommendations:\n${analysis?.safetyAdvice.map(a => `* ${a}`).join('\n')}`;
      const blob = new Blob([docContent], { type: 'text/plain' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `ScamShield_Audit_${analysis?.id || 'report'}.txt`;
      link.click();
    }, 1500);
  };

  // Text Highlighting parser
  const renderHighlightedText = () => {
    if (!analysis) return null;
    const originalText = analysis.inputText;
    if (originalText === "[Extracted from Image Screenshot]") {
      return <p className="italic opacity-60">Message details extracted via screenshot OCR.</p>;
    }

    let elements: React.ReactNode[] = [];
    let remainingText = originalText;

    const phrases = analysis.suspiciousSentences || [];
    if (phrases.length === 0) {
      return <p className="text-xs sm:text-sm leading-relaxed">{originalText}</p>;
    }

    phrases.forEach((phraseObj, idx) => {
      const phrase = phraseObj.text;
      const index = remainingText.toLowerCase().indexOf(phrase.toLowerCase());
      if (index !== -1) {
        // Pre text
        const pre = remainingText.substring(0, index);
        if (pre) elements.push(<span key={`pre-${idx}`}>{pre}</span>);

        // Highlighted text with hover tooltip
        const matchedText = remainingText.substring(index, index + phrase.length);
        elements.push(
          <span 
            key={`match-${idx}`}
            className="relative group inline border-b-2 border-dashed border-red-500 bg-red-500/10 hover:bg-red-500/20 px-1 rounded transition-colors cursor-help"
          >
            {matchedText}
            {/* Tooltip */}
            <span className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 rounded-lg text-[10px] sm:text-xs font-normal leading-normal transition-all duration-200 scale-0 group-hover:scale-100 z-30 shadow-xl ${
              theme === 'dark' ? 'bg-slate-950 border border-white/10 text-slate-300' : 'bg-slate-900 text-slate-100'
            }`}>
              <span className="font-bold text-red-400 block mb-1">🚨 HAZARD WARNING:</span>
              {phraseObj.explanation}
              <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
            </span>
          </span>
        );

        remainingText = remainingText.substring(index + phrase.length);
      }
    });

    if (remainingText) elements.push(<span key="post-end">{remainingText}</span>);

    return <div className="text-xs sm:text-sm leading-relaxed space-y-2">{elements}</div>;
  };

  // Quick Translation Helpers
  const translateValue = (en: string, es: string, hi: string) => {
    if (lang === 'es') return es;
    if (lang === 'hi') return hi;
    return en;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12" id="detector-view-container">
      {/* Visual background accents */}
      <div className="absolute top-[15%] left-[5%] w-72 h-72 bg-sky-500/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Grid structure: Left side input, Right side visual output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: paste and scan inputs */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className={`p-6 sm:p-8 rounded-2xl border ${
            theme === 'dark' ? 'glassmorphism border-white/5 text-white' : 'glassmorphism-light border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-sky-500/10 text-sky-400 rounded-lg">
                <ScanLine className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base">AI Scam Detector</h3>
                <p className="text-[10px] sm:text-xs opacity-60">Evaluate suspicious SMS, WhatsApp and Emails</p>
              </div>
            </div>

            {/* Error alerts */}
            {error && (
              <div id="detector-error-alert" className="mb-4 p-3 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 text-xs font-medium">
                {error}
              </div>
            )}

            {/* Visual Credits Indicator */}
            {!userId && credits !== undefined && (
              <div className={`mb-4 p-3.5 rounded-xl border flex flex-col gap-2.5 ${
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

            {/* Core Text Form */}
            <form onSubmit={(e) => { e.preventDefault(); handleAnalyze(inputText); }} className="space-y-4">
              <div className="relative group">
                {/* Atmospheric ambient glow ring for input */}
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-400 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
                
                <div className="relative">
                  <textarea
                    id="detector-main-textarea"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Paste the full suspicious text message, email body, Instagram DM, cryptocurrency investment invitation, lottery notification, or courier Customs duty invoice here..."
                    rows={8}
                    className={`w-full text-sm p-5 rounded-2xl border focus:outline-none transition-all ${
                      theme === 'dark' 
                        ? 'bg-slate-950 border-white/5 text-slate-200 placeholder-slate-500 focus:border-blue-500/50' 
                        : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500'
                    }`}
                  />
                  
                  {/* Voice Input Trigger */}
                  <button
                    type="button"
                    id="detector-voice-btn"
                    onClick={toggleVoiceInput}
                    className={`absolute bottom-4 right-4 p-2 rounded-lg cursor-pointer transition-colors ${
                      isListening 
                        ? 'bg-red-500 text-white animate-pulse' 
                        : theme === 'dark' ? 'bg-white/5 text-slate-400 hover:text-white' : 'bg-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                    title="Voice Input (English)"
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  id="detector-analyze-submit"
                  disabled={analyzing || inputText.trim().length < 5}
                  className="flex-grow flex items-center justify-center gap-2.5 py-4 bg-blue-600 hover:bg-blue-500 hover:scale-[1.01] active:scale-[0.99] text-white font-sans text-sm font-bold rounded-xl shadow-xl shadow-blue-500/25 transition-all cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing Message...
                    </>
                  ) : (
                    <>
                      <ScanLine className="w-4 h-4" />
                      Run Fraud Scan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Screenshot drag-and-drop box */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`p-6 sm:p-8 rounded-2xl border border-dashed text-center transition-all ${
              dragActive 
                ? 'border-sky-500 bg-sky-500/5' 
                : theme === 'dark' ? 'border-white/10 bg-slate-900/20' : 'border-slate-300 bg-slate-50/50'
            }`}
            id="ocr-drag-drop-box"
          >
            <Upload className="w-8 h-8 text-sky-400 mx-auto mb-3" />
            <h4 className="text-xs sm:text-sm font-semibold mb-1">OCR Image Screenshot Scanner</h4>
            <p className="text-[10px] sm:text-xs text-slate-400 mb-4 max-w-xs mx-auto">
              Drag & drop a screenshot of a suspicious chat, WhatsApp contact, or invoice alert here to extract text.
            </p>
            
            <label className="inline-flex items-center justify-center px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium rounded-lg cursor-pointer transition-colors">
              Browse Screenshots
              <input
                type="file"
                id="ocr-file-input"
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>

        {/* Right Column: Beautiful detailed output */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {analyzing ? (
              <motion.div
                key="loading-state"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`p-10 rounded-2xl border text-center ${
                  theme === 'dark' ? 'glassmorphism' : 'bg-white border-slate-100'
                }`}
                id="detector-loading-skeleton"
              >
                <Loader2 className="w-12 h-12 text-sky-400 animate-spin mx-auto mb-6" />
                <h4 className="font-display font-bold text-base sm:text-lg mb-2">Shield AI Threat Audit Running</h4>
                <div className="space-y-2 max-w-sm mx-auto">
                  <p className="text-xs text-slate-400">Inspecting semantic markers, urgent grammar cues, authority fraud headers, and checking malicious routing registers...</p>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mt-4">
                    <div className="h-full bg-sky-400 animate-[pulse_1.5s_infinite] w-2/3" />
                  </div>
                </div>
              </motion.div>
            ) : analysis ? (
              <motion.div
                key="results-state"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`rounded-2xl border overflow-hidden p-6 sm:p-8 ${
                  theme === 'dark' ? 'glassmorphism' : 'bg-white border-slate-100 shadow-xl'
                }`}
                id="detector-analysis-results-card"
              >
                {/* Header Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-sky-400" />
                    <select
                      id="results-lang-selector"
                      value={lang}
                      onChange={(e: any) => setLang(e.target.value)}
                      className={`text-[10px] sm:text-xs font-semibold bg-transparent border-none focus:outline-none cursor-pointer ${
                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      <option value="en" className="bg-slate-900 text-white">English Audit</option>
                      <option value="es" className="bg-slate-900 text-white">Auditoría en Español</option>
                      <option value="hi" className="bg-slate-900 text-white">हिंदी रिपोर्ट</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      id="result-copy-btn"
                      onClick={handleCopy}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                      title="Copy result"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      id="result-share-btn"
                      onClick={handleShare}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
                      title="Share report"
                    >
                      {shared ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                    </button>
                    <button
                      id="result-download-btn"
                      onClick={handleDownloadPdf}
                      disabled={pdfGenerating}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors disabled:opacity-50"
                      title="Export report as text file"
                    >
                      {pdfGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Score & Verdict Banner */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center mb-6">
                  {/* Circular Dial */}
                  <div className="md:col-span-4 flex flex-col items-center justify-center">
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          className="stroke-slate-800 fill-none"
                          strokeWidth="8"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          className="fill-none transition-all duration-1000"
                          stroke={analysis.riskScore > 70 ? '#ef4444' : analysis.riskScore > 35 ? '#f59e0b' : '#10b981'}
                          strokeWidth="8"
                          strokeDasharray={2 * Math.PI * 48}
                          strokeDashoffset={2 * Math.PI * 48 * (1 - analysis.riskScore / 100)}
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-2xl font-bold font-mono">{analysis.riskScore}</span>
                        <span className="text-[10px] block opacity-60">Risk Index</span>
                      </div>
                    </div>
                  </div>

                  {/* Verdict text */}
                  <div className="md:col-span-8">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                        analysis.riskScore > 70 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                          : analysis.riskScore > 35 
                            ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`} id="detector-result-verdict-label">
                        {translateValue(analysis.riskLevel, 'SCAM ALTA ALERTA', 'उच्च खतरा स्कैम')}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">Confidence: {analysis.confidence}%</span>
                    </div>
                    <h4 className="font-display font-bold text-lg mb-1">{analysis.category} Campaign</h4>
                    <p className="text-[10px] sm:text-xs text-slate-400 font-medium">
                      Urgency Level: <span className="text-orange-400">{analysis.urgencyLevel}</span>
                    </p>
                  </div>
                </div>

                {/* Highlighted text pane */}
                <div className={`p-4 rounded-xl border mb-6 ${
                  theme === 'dark' ? 'bg-slate-950/60 border-white/5' : 'bg-slate-50 border-slate-200'
                }`} id="detector-highlighted-text-pane">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider mb-2 opacity-50 flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    {translateValue('MESSAGE BREAKDOWN (HOVER FOR RISK DETAILS)', 'DESGLOSE DE MENSAJE (HOVER PARA DETALLES)', 'संदेश विवरण (विवरण देखने के लिए माउस ले जाएं)')}
                  </h5>
                  {renderHighlightedText()}
                </div>

                {/* Plain language explanation */}
                <div className="mb-6">
                  <h5 className="text-xs font-bold font-display uppercase tracking-wider mb-2 text-sky-400">
                    {translateValue('Detailed Evaluation', 'Evaluación Detallada', 'विस्तृत विवरण')}
                  </h5>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                    {analysis.explanation}
                  </p>
                </div>

                {/* Actionable Advice */}
                <div className="mb-6">
                  <h5 className="text-xs font-bold font-display uppercase tracking-wider mb-2.5 text-emerald-400">
                    {translateValue('Safety Instructions', 'Instrucciones de Seguridad', 'सुरक्षा निर्देश')}
                  </h5>
                  <ul className="space-y-2 text-xs sm:text-sm" id="detector-safety-advice-list">
                    {analysis.safetyAdvice.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-300">
                        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Heuristic indicators checkboxes */}
                <div className="border-t border-white/5 pt-5">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider mb-3 opacity-50">
                    Heuristic Indicators Logged
                  </h5>
                  <div className="grid grid-cols-2 gap-3 text-xs" id="detector-heuristics-indicators">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${analysis.indicators.moneyRequest ? 'bg-red-400' : 'bg-slate-700'}`} />
                      <span className={analysis.indicators.moneyRequest ? 'text-red-400 font-semibold' : 'text-slate-400'}>Money Request Trigger</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${analysis.indicators.fakeAuthority ? 'bg-red-400' : 'bg-slate-700'}`} />
                      <span className={analysis.indicators.fakeAuthority ? 'text-red-400 font-semibold' : 'text-slate-400'}>Fake Authority Mimic</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${analysis.indicators.pressureTactics ? 'bg-red-400' : 'bg-slate-700'}`} />
                      <span className={analysis.indicators.pressureTactics ? 'text-red-400 font-semibold' : 'text-slate-400'}>Pressure Tactics</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${analysis.indicators.suspiciousLinks ? 'bg-red-400' : 'bg-slate-700'}`} />
                      <span className={analysis.indicators.suspiciousLinks ? 'text-red-400 font-semibold' : 'text-slate-400'}>Malicious URL Masking</span>
                    </div>
                  </div>
                </div>

              </motion.div>
            ) : (
              <div className={`p-8 rounded-2xl border text-center ${
                theme === 'dark' ? 'glassmorphism' : 'bg-slate-50 border-slate-200 text-slate-500'
              }`} id="detector-empty-state">
                <HelpCircle className="w-10 h-10 text-slate-400 mx-auto mb-4" />
                <h4 className="text-xs sm:text-sm font-semibold mb-1">Awaiting suspicious audit input</h4>
                <p className="text-[10px] sm:text-xs text-slate-400 max-w-xs mx-auto">
                  Paste suspect texts or drag screenshots into the scanner box on the left to activate our high-end threat evaluation matrix.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
