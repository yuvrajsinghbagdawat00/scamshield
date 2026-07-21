import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  RefreshCw, 
  HelpCircle, 
  Loader2, 
  CheckCircle,
  AlertTriangle,
  Flame,
  Info,
  ShieldCheck
} from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface ChatViewProps {
  theme: 'dark' | 'light';
  userId?: string;
}

export default function ChatView({ theme, userId }: ChatViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Hello! I am Shield AI, your dedicated cybersecurity and consumer fraud defense consultant. Paste any suspicious message body, describe a transaction request, or ask me how specific financial scams operate to protect your digital footprint."
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend || textToSend.trim().length === 0) return;

    const userMsg: Message = { role: 'user', text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      // Map current conversation history format to what the backend expects
      const formattedHistory = messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: formattedHistory,
          userId
        })
      });

      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, { role: 'model', text: data.text || data.reply || '' }]);
      } else {
        setMessages((prev) => [...prev, { role: 'model', text: data.error || 'I encountered an error auditing this request.' }]);
      }
    } catch (e) {
      setMessages((prev) => [...prev, { role: 'model', text: 'I was unable to establish a secure link with the central security hub. Please try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'model',
        text: "Hello! I am Shield AI, your dedicated cybersecurity and consumer fraud defense consultant. Paste any suspicious message body, describe a transaction request, or ask me how specific financial scams operate to protect your digital footprint."
      }
    ]);
  };

  const chips = [
    "What is WhatsApp OTP fraud?",
    "Check out courier delivery scams",
    "How do UPI PIN scams operate?",
    "Describe romance fraud tricks"
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col h-[calc(100vh-140px)]" id="chat-view-container">
      {/* Background glow */}
      <div className="absolute bottom-[20%] right-[30%] w-60 h-60 bg-sky-500/5 rounded-full blur-[90px] pointer-events-none" />

      {/* Header Panel */}
      <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 mb-4 ${
        theme === 'dark' ? 'glassmorphism border-white/5' : 'bg-white border-slate-200 shadow-sm'
      }`} id="chat-header-pane">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-sky-500 to-indigo-600 rounded-xl text-white shadow-lg shadow-sky-500/10">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5">
              Shield AI Advisor
              <span className="flex items-center gap-1 text-[9px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full">
                <ShieldCheck className="w-2.5 h-2.5 animate-spin" /> Active Shield
              </span>
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-400">Consultant on social engineering, phish, and cyber defense</p>
          </div>
        </div>

        <button
          id="clear-chat-history-btn"
          onClick={clearChat}
          className={`p-2 rounded-lg cursor-pointer transition-colors ${
            theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
          title="Clear Chat History"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Message Bubble Grid */}
      <div className={`flex-grow overflow-y-auto p-4 rounded-xl border mb-4 space-y-4 ${
        theme === 'dark' ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-slate-200'
      }`} id="chat-messages-scroll-pane">
        
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={idx}
              id={`chat-msg-${idx}`}
              className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Profile icon */}
              <div className={`p-2 rounded-lg h-fit shrink-0 ${
                isUser 
                  ? 'bg-gradient-to-br from-indigo-500 to-sky-500 text-white' 
                  : theme === 'dark' ? 'bg-slate-900 text-cyan-400' : 'bg-slate-200 text-slate-600'
              }`}>
                {isUser ? <span className="text-xs font-mono font-bold">ME</span> : <Bot className="w-3.5 h-3.5" />}
              </div>

              {/* Message Bubble text */}
              <div className={`p-4 rounded-xl text-xs sm:text-sm leading-relaxed ${
                isUser
                  ? 'bg-indigo-600 text-white font-medium shadow-md'
                  : theme === 'dark'
                    ? 'bg-slate-900/80 border border-white/5 text-slate-300 shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
              }`}>
                {(msg.text || '').split('\n').map((para, pIdx) => (
                  <p key={pIdx} className={pIdx > 0 ? 'mt-2' : ''}>
                    {para}
                  </p>
                ))}
              </div>
            </div>
          );
        })}

        {/* Loading / Typing indicator */}
        {loading && (
          <div className="flex gap-3 max-w-[80%] mr-auto" id="chat-loader-bubble">
            <div className={`p-2 rounded-lg h-fit shrink-0 ${theme === 'dark' ? 'bg-slate-900 text-cyan-400' : 'bg-slate-200 text-slate-600'}`}>
              <Bot className="w-3.5 h-3.5 animate-bounce" />
            </div>
            <div className={`p-4 rounded-xl text-xs flex items-center gap-2 ${
              theme === 'dark' ? 'bg-slate-900/80 text-slate-400 border border-white/5' : 'bg-white text-slate-500 border border-slate-200'
            }`}>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              Shield AI is evaluating threat registers...
            </div>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Chip Prompts Panel */}
      {messages.length === 1 && (
        <div className="mb-4" id="chat-suggested-prompts">
          <p className="text-[10px] font-bold uppercase tracking-wider mb-2 opacity-50 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan-400" /> Suggested Audits
          </p>
          <div className="flex flex-wrap gap-2">
            {chips.map((chip, idx) => (
              <button
                key={idx}
                id={`chat-chip-${idx}`}
                onClick={() => handleSend(chip)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                  theme === 'dark' 
                    ? 'bg-slate-900/40 border-white/5 text-slate-300 hover:border-sky-500/30 hover:bg-slate-900' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-sky-500 hover:text-sky-600 hover:shadow-sm'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message input panel */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleSend(inputText); }}
        className="flex items-stretch gap-2 relative group"
        id="chat-input-form"
      >
        {/* Atmospheric ambient glow ring for input */}
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-400 rounded-2xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000"></div>
        
        <input
          type="text"
          id="chat-text-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask a question or describe a suspicious request (e.g., 'received an SMS saying my electricity bill is unpaid')..."
          className={`flex-grow relative text-xs px-4 py-3.5 rounded-xl border focus:outline-none transition-all ${
            theme === 'dark' 
              ? 'bg-slate-950 border-white/5 text-slate-200 placeholder-slate-500 focus:border-blue-500/50' 
              : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500'
          }`}
        />
        <button
          type="submit"
          id="chat-submit-btn"
          disabled={loading || inputText.trim().length === 0}
          className="relative px-5 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 cursor-pointer flex items-center justify-center shrink-0 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
