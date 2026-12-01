import React, { useState, useEffect } from 'react';
import { MessageSquare, BookOpen, Calendar, User, Wifi, Battery, Volume2, VolumeX, Moon, Sun, Smartphone, Monitor } from 'lucide-react';
import { StudentProfile } from '../types/portal';
import { soundFX } from '../utils/soundUtils';
import { getCurrentTime } from '../utils/dateUtils';

interface MobileFrameProps {
  profile: StudentProfile;
  activeTab: 'chat' | 'books' | 'attendance' | 'profile';
  onTabChange: (tab: 'chat' | 'books' | 'attendance' | 'profile') => void;
  children: React.ReactNode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({
  profile,
  activeTab,
  onTabChange,
  children,
  theme,
  onToggleTheme,
}) => {
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'expanded'>('mobile');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liveClock, setLiveClock] = useState(getCurrentTime());

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveClock(getCurrentTime());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundFX.setSoundEnabled(next);
  };

  const tabs = [
    { id: 'chat', label: 'Portal Chat', icon: MessageSquare, requiresLogin: false },
    { id: 'books', label: 'NCERT Books', icon: BookOpen, requiresLogin: true },
    { id: 'attendance', label: 'Attendance', icon: Calendar, requiresLogin: true },
    { id: 'profile', label: 'Student ID', icon: User, requiresLogin: true },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-200 dark:bg-slate-950 flex flex-col items-center justify-center p-0 sm:p-4 lg:p-6 transition-colors">
      {/* Top Desktop Utility Bar */}
      <div className="w-full max-w-5xl mb-2 sm:mb-3 px-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            Smart School App Portal
          </span>
          <span className="hidden sm:inline text-slate-400">·</span>
          <span className="hidden sm:inline">Official NCERT Hub (Class 1-12)</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="p-1.5 rounded-lg hover:bg-slate-300/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1"
            title={soundEnabled ? 'Mute Audio' : 'Unmute Audio'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound' : 'Muted'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-1.5 rounded-lg hover:bg-slate-300/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1"
            title="Toggle Light / Dark Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          {/* Device Frame View Toggle */}
          <div className="hidden sm:flex items-center bg-slate-300/80 dark:bg-slate-800 p-0.5 rounded-lg">
            <button
              onClick={() => setDeviceMode('mobile')}
              className={`p-1 rounded-md text-xs font-medium transition-all cursor-pointer flex items-center gap-1 ${
                deviceMode === 'mobile'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
              title="Mobile Device Mockup"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
            <button
              onClick={() => setDeviceMode('expanded')}
              className={`p-1 rounded-md text-xs font-medium transition-all cursor-pointer flex items-center gap-1 ${
                deviceMode === 'expanded'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
              title="Expanded View"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Expanded</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container / Mobile Device Wrapper */}
      <div
        className={`w-full transition-all duration-300 flex flex-col ${
          deviceMode === 'mobile'
            ? 'max-w-[430px] h-[100dvh] sm:h-[860px] sm:max-h-[92vh] sm:rounded-[44px] sm:border-[10px] sm:border-slate-800 dark:sm:border-slate-900 sm:shadow-2xl overflow-hidden relative'
            : 'max-w-4xl h-[100dvh] sm:h-[860px] sm:max-h-[92vh] sm:rounded-3xl sm:border border-slate-300 dark:border-slate-800 sm:shadow-xl overflow-hidden relative'
        } bg-white dark:bg-slate-900`}
      >
        {/* Mobile Status Bar (Simulated Smartphone Top Edge) */}
        <div className="h-10 bg-white dark:bg-slate-900 px-6 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200 shrink-0 select-none border-b border-slate-100 dark:border-slate-800/60 z-20">
          <span className="tabular-nums font-bold tracking-tight">{liveClock}</span>

          {/* Dynamic Island Pill (only visible in mobile mockup mode) */}
          <div className="w-24 h-4 bg-slate-900 dark:bg-slate-950 rounded-full flex items-center justify-center gap-2 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-slate-800 dark:bg-slate-900" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-800 dark:bg-slate-900" />
          </div>

          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <span className="text-[10px] font-bold">5G</span>
            <Wifi className="w-3.5 h-3.5" />
            <div className="flex items-center gap-0.5">
              <span className="text-[10px] font-medium tabular-nums">100%</span>
              <Battery className="w-4 h-4 text-emerald-500 fill-emerald-500" />
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden relative flex flex-col">
          {children}
        </div>

        {/* Mobile Bottom Tab Bar (Ergonomic Thumb Zone) */}
        <div className="h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center shrink-0 z-20 px-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isLocked = tab.requiresLogin && !profile.isLoggedIn;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (isLocked) {
                    soundFX.playPop();
                    // Alert or route back to chat for onboarding
                    onTabChange('chat');
                    return;
                  }
                  soundFX.playPop();
                  onTabChange(tab.id as typeof activeTab);
                }}
                className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors relative cursor-pointer ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : isLocked
                    ? 'text-slate-300 dark:text-slate-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                  {isLocked && (
                    <span className="absolute -top-1 -right-1 text-[9px] leading-none">🔒</span>
                  )}
                </div>
                <span className={`text-[11px] font-medium tracking-tight mt-1 truncate max-w-[80px] ${
                  isActive ? 'font-bold' : ''
                }`}>
                  {tab.label}
                </span>

                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 absolute bottom-1.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Home Indicator Bar for touch ergonomics */}
        <div className="h-4 bg-white dark:bg-slate-900 flex items-center justify-center shrink-0">
          <div className="w-32 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
        </div>
      </div>
    </div>
  );
};
