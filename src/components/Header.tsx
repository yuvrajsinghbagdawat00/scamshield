import { motion } from 'motion/react';
import { 
  Shield, 
  LayoutDashboard, 
  ScanLine, 
  Link, 
  Users, 
  BookOpen, 
  MessageSquare, 
  Gamepad2, 
  LogIn, 
  LogOut, 
  Sun, 
  Moon, 
  ShieldAlert,
  User as UserIcon
} from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  credits?: number;
}

export default function Header({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  onOpenAuth,
  theme,
  setTheme,
  credits,
}: HeaderProps) {
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const menuItems = [
    { id: 'detector', label: 'AI Detector', icon: ScanLine },
    { id: 'link', label: 'Link Scanner', icon: Link },
    { id: 'community', label: 'Community Reports', icon: Users },
    { id: 'library', label: 'Scam Library', icon: BookOpen },
    { id: 'chat', label: 'Shield AI Chat', icon: MessageSquare },
    { id: 'quiz', label: 'Scam Sandbox', icon: Gamepad2 },
  ];

  if (user) {
    menuItems.unshift({ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard });
  }

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      theme === 'dark' 
        ? 'glassmorphism border-b border-white/5 text-white bg-slate-950/80' 
        : 'glassmorphism-light border-b border-black/5 text-slate-900 bg-white/80'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            onClick={() => setActiveTab('home')} 
            className="flex items-center gap-2.5 cursor-pointer group"
            id="logo-container"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-sky-500 rounded-lg blur-md opacity-45 group-hover:opacity-75 transition-opacity" />
              <div className="relative p-2 bg-gradient-to-br from-sky-500 to-indigo-600 text-white rounded-lg">
                <Shield className="w-5 h-5" id="nav-shield-logo" />
              </div>
            </div>
            <span className="font-display font-bold text-lg tracking-tight bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
              ScamShield
            </span>
          </div>

          {/* Navigation Menu for Desktop */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg font-sans text-xs font-medium transition-all duration-200 ${
                    isActive 
                      ? theme === 'dark' ? 'text-sky-400' : 'text-sky-600 font-semibold'
                      : theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-indicator"
                      className={`absolute inset-0 rounded-lg -z-10 ${
                        theme === 'dark' ? 'bg-sky-500/10 border border-sky-500/20' : 'bg-sky-500/5 border border-sky-500/10'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action items */}
          <div className="flex items-center gap-3">
            {/* Credits / Premium Status Badge */}
            {user ? (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-[11px] font-medium border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]" id="premium-scans-badge">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Unlimited Premium Scans
              </div>
            ) : (
              <div 
                onClick={onOpenAuth}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/15 text-amber-400 text-[11px] font-medium border border-amber-500/20 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]" 
                id="credits-scans-badge"
                title="Your remaining free credits. Sign in for unlimited scans!"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                {credits !== undefined ? credits : 3} Free Scans Left
              </div>
            )}

            {/* Theme Toggle */}
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' ? 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Authentication Control */}
            {user ? (
              <div className="flex items-center gap-3" id="user-header-profile">
                {user.isAdmin && (
                  <button
                    id="admin-panel-btn"
                    onClick={() => setActiveTab('admin')}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border animate-pulse ${
                      theme === 'dark' 
                        ? 'border-red-500/30 bg-red-500/10 text-red-400' 
                        : 'border-red-200 bg-red-50 text-red-600'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Admin
                  </button>
                )}
                
                <div className="hidden md:flex flex-col items-end text-right">
                  <span className="text-xs font-semibold">{user.username}</span>
                  <span className="text-[10px] opacity-60 font-mono truncate max-w-[120px]">{user.email}</span>
                </div>

                <button
                  id="user-logout-btn"
                  onClick={onLogout}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-all ${
                    theme === 'dark' 
                      ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300' 
                      : 'bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700'
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                id="user-login-btn"
                onClick={onOpenAuth}
                className="relative group overflow-hidden flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-sans text-xs font-semibold rounded-lg shadow-md hover:shadow-sky-500/20 transition-all duration-200 active:scale-95"
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation tab scrollbar */}
      <div className="lg:hidden flex items-center gap-1 overflow-x-auto px-4 py-2 border-t border-white/5 scrollbar-none" id="mobile-navigation-bar">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`mobile-nav-tab-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium shrink-0 transition-all ${
                isActive 
                  ? theme === 'dark' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 'bg-sky-50 text-sky-600 border border-sky-100'
                  : theme === 'dark' ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3 h-3" />
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
