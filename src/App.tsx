import { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import DetectorView from './components/DetectorView';
import LinkScannerView from './components/LinkScannerView';
import CommunityReportsView from './components/CommunityReportsView';
import LibraryView from './components/LibraryView';
import ChatView from './components/ChatView';
import QuizView from './components/QuizView';
import DashboardView from './components/DashboardView';
import AdminView from './components/AdminView';
import AuthModal from './components/AuthModal';
import PolicyModal from './components/PolicyModal';
import { User } from './types';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState<string>('home');
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPolicyOpen, setIsPolicyOpen] = useState(false);
  const [policyTab, setPolicyTab] = useState<'faq' | 'privacy' | 'terms'>('faq');
  const [prefilledText, setPrefilledText] = useState<string>('');
  const [mousePos, setMousePos] = useState({ x: -300, y: -300 });

  // Anonymous user credits (defaults to 3, stored in localStorage)
  const [anonymousCredits, setAnonymousCredits] = useState<number>(() => {
    const saved = localStorage.getItem('scamshield_anonymous_credits');
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      return isNaN(parsed) ? 3 : parsed;
    }
    return 3;
  });

  const consumeCredit = () => {
    if (user) return true; // Logged-in users have unlimited credits
    if (anonymousCredits > 0) {
      const updated = anonymousCredits - 1;
      setAnonymousCredits(updated);
      localStorage.setItem('scamshield_anonymous_credits', updated.toString());
      return true;
    }
    return false;
  };

  const handleOpenPolicy = (tab: 'faq' | 'privacy' | 'terms') => {
    setPolicyTab(tab);
    setIsPolicyOpen(true);
  };

  // Smooth mouse move tracking for interactive cursor highlight
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Auto-load token and user from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('scamshield_token');
    const savedUser = localStorage.getItem('scamshield_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleAuthSuccess = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('scamshield_token', newToken);
    localStorage.setItem('scamshield_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('scamshield_token');
    localStorage.removeItem('scamshield_user');
    setActiveTab('home');
  };

  const handleQuickAnalyze = (text: string) => {
    setPrefilledText(text);
    setActiveTab('detector');
  };

  const clearPrefilledText = () => {
    setPrefilledText('');
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 relative overflow-hidden ${
      theme === 'dark' ? 'bg-slate-950 text-slate-200' : 'bg-slate-50 text-slate-800'
    }`}>
      {/* Background Gradients */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className={`absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full blur-[120px] transition-opacity duration-700 ${
          theme === 'dark' ? 'bg-blue-600/15' : 'bg-blue-600/5'
        }`}></div>
        <div className={`absolute bottom-[-5%] right-[-5%] w-[35%] h-[35%] rounded-full blur-[100px] transition-opacity duration-700 ${
          theme === 'dark' ? 'bg-cyan-500/10' : 'bg-cyan-500/5'
        }`}></div>
        <div className={`absolute top-[25%] right-[10%] w-[25%] h-[25%] rounded-full blur-[80px] transition-opacity duration-700 ${
          theme === 'dark' ? 'bg-indigo-500/10' : 'bg-indigo-500/5'
        }`}></div>
      </div>

      {/* Interactive Cursor Spotlight Glow */}
      <div 
        className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-300 hidden md:block"
        style={{
          background: theme === 'dark' 
            ? `radial-gradient(450px circle at ${mousePos.x}px ${mousePos.y}px, rgba(59, 130, 246, 0.12) 0%, rgba(6, 182, 212, 0.04) 40%, transparent 80%)`
            : `radial-gradient(350px circle at ${mousePos.x}px ${mousePos.y}px, rgba(59, 130, 246, 0.05) 0%, rgba(6, 182, 212, 0.02) 40%, transparent 80%)`
        }}
      />

      {/* Universal header navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthOpen(true)}
        theme={theme}
        setTheme={setTheme}
        credits={anonymousCredits}
      />

      {/* Main Content Area */}
      <main className="flex-grow relative">
        {activeTab === 'home' && (
          <HomeView 
            theme={theme} 
            onQuickAnalyze={handleQuickAnalyze} 
            setActiveTab={setActiveTab} 
          />
        )}
        {activeTab === 'detector' && (
          <DetectorView 
            theme={theme} 
            userId={user?.id} 
            prefilledText={prefilledText} 
            clearPrefilledText={clearPrefilledText} 
            credits={anonymousCredits}
            onConsumeCredit={consumeCredit}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}
        {activeTab === 'link' && (
          <LinkScannerView 
            theme={theme} 
            userId={user?.id} 
            credits={anonymousCredits}
            onConsumeCredit={consumeCredit}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}
        {activeTab === 'community' && (
          <CommunityReportsView 
            theme={theme} 
            userId={user?.id} 
            username={user?.username} 
            token={token}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}
        {activeTab === 'library' && (
          <LibraryView 
            theme={theme} 
          />
        )}
        {activeTab === 'chat' && (
          <ChatView 
            theme={theme} 
            userId={user?.id} 
          />
        )}
        {activeTab === 'quiz' && (
          <QuizView 
            theme={theme} 
          />
        )}
        {activeTab === 'dashboard' && (
          <DashboardView 
            theme={theme} 
            user={user} 
            token={token} 
            onOpenAuth={() => setIsAuthOpen(true)} 
          />
        )}
        {activeTab === 'admin' && (
          <AdminView 
            theme={theme} 
            user={user} 
            token={token} 
            onOpenAuth={() => setIsAuthOpen(true)} 
          />
        )}
      </main>

      {/* Footer view */}
      <Footer theme={theme} onNavigate={setActiveTab} onOpenPolicy={handleOpenPolicy} />

      {/* Global authentication popup modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        theme={theme}
      />

      {/* Global policy and FAQ center modal */}
      <PolicyModal
        isOpen={isPolicyOpen}
        onClose={() => setIsPolicyOpen(false)}
        initialTab={policyTab}
        theme={theme}
      />
    </div>
  );
}
