/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { StudentProfile, AttendanceRecord } from './types/portal';
import { MobileFrame } from './components/MobileFrame';
import { ChatPortal } from './components/ChatPortal';
import { BooksShelf } from './components/BooksShelf';
import { AttendanceSheet } from './components/AttendanceSheet';
import { StudentProfileView } from './components/StudentProfile';
import { getCurrentFormattedDate, getShortDate } from './utils/dateUtils';
import { Lock, ArrowRight, MessageSquare } from 'lucide-react';

export default function App() {
  // Strict Onboarding: Not logged in initially
  const [profile, setProfile] = useState<StudentProfile>(() => {
    const saved = localStorage.getItem('smart_school_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      name: '',
      studentClass: 8,
      isLoggedIn: false,
    };
  });

  const [activeTab, setActiveTab] = useState<'chat' | 'books' | 'attendance' | 'profile'>('chat');
  const [isAttendanceMarked, setIsAttendanceMarked] = useState<boolean>(() => {
    return localStorage.getItem('smart_school_attendance_today') === 'true';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('smart_school_theme') as 'light' | 'dark') || 'light';
  });

  // Simulated past attendance history
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([
    {
      id: 'att-1',
      dateString: '2026-10-31',
      formattedDate: 'Saturday, Oct 31, 2026',
      timestamp: Date.now() - 86400000,
      studentName: 'Rahul',
      studentClass: 8,
      status: 'Present',
    },
    {
      id: 'att-2',
      dateString: '2026-10-30',
      formattedDate: 'Friday, Oct 30, 2026',
      timestamp: Date.now() - 86400000 * 2,
      studentName: 'Rahul',
      studentClass: 8,
      status: 'Present',
    },
    {
      id: 'att-3',
      dateString: '2026-10-29',
      formattedDate: 'Thursday, Oct 29, 2026',
      timestamp: Date.now() - 86400000 * 3,
      studentName: 'Rahul',
      studentClass: 8,
      status: 'Present',
    },
  ]);

  // Sync theme to document.documentElement
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('smart_school_theme', theme);
  }, [theme]);

  // Sync profile to localStorage
  useEffect(() => {
    localStorage.setItem('smart_school_profile', JSON.stringify(profile));
  }, [profile]);

  const handleUpdateProfile = (newProfile: StudentProfile) => {
    setProfile(newProfile);
    // Update existing attendance records with the new name and class
    setAttendanceRecords((prev) =>
      prev.map((rec) => ({
        ...rec,
        studentName: newProfile.name,
        studentClass: newProfile.studentClass,
      }))
    );
  };

  const handleMarkAttendance = (): boolean => {
    if (isAttendanceMarked) return false;

    setIsAttendanceMarked(true);
    localStorage.setItem('smart_school_attendance_today', 'true');

    const newRec: AttendanceRecord = {
      id: `att-${Date.now()}`,
      dateString: new Date().toISOString().split('T')[0],
      formattedDate: getCurrentFormattedDate(),
      timestamp: Date.now(),
      studentName: profile.name || 'Student',
      studentClass: profile.studentClass,
      status: 'Present',
    };

    setAttendanceRecords((prev) => [newRec, ...prev]);
    return true;
  };

  const handleLogout = () => {
    setProfile({
      name: '',
      studentClass: 8,
      isLoggedIn: false,
    });
    setIsAttendanceMarked(false);
    localStorage.removeItem('smart_school_attendance_today');
    localStorage.removeItem('smart_school_profile');
    setActiveTab('chat');
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleRequestClassSwitch = (newClass: number) => {
    // Switch active tab back to chat and let user confirm or directly trigger prompt
    setProfile((prev) => ({
      ...prev,
      studentClass: newClass,
    }));
  };

  return (
    <MobileFrame
      profile={profile}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      {/* Tab 1: Chat Portal (Core conversational engine) */}
      {activeTab === 'chat' && (
        <ChatPortal
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          onMarkAttendance={handleMarkAttendance}
          isAttendanceMarked={isAttendanceMarked}
          onNavigateTab={setActiveTab}
        />
      )}

      {/* Tab 2: NCERT Books Shelf */}
      {activeTab === 'books' && (
        profile.isLoggedIn ? (
          <BooksShelf
            profile={profile}
            onRequestClassSwitch={handleRequestClassSwitch}
          />
        ) : (
          <LockedFeatureNotice onGoToLogin={() => setActiveTab('chat')} />
        )
      )}

      {/* Tab 3: Daily Attendance */}
      {activeTab === 'attendance' && (
        profile.isLoggedIn ? (
          <AttendanceSheet
            profile={profile}
            attendanceRecords={attendanceRecords}
            onMarkAttendance={handleMarkAttendance}
            isMarkedToday={isAttendanceMarked}
          />
        ) : (
          <LockedFeatureNotice onGoToLogin={() => setActiveTab('chat')} />
        )
      )}

      {/* Tab 4: Student Profile */}
      {activeTab === 'profile' && (
        profile.isLoggedIn ? (
          <StudentProfileView
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
          />
        ) : (
          <LockedFeatureNotice onGoToLogin={() => setActiveTab('chat')} />
        )
      )}
    </MobileFrame>
  );
}

function LockedFeatureNotice({ onGoToLogin }: { onGoToLogin: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-slate-50 dark:bg-slate-950">
      <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 shadow-sm">
        <Lock className="w-7 h-7" />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">
        Feature Locked
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1.5 leading-relaxed">
        Please complete the Onboarding Login in the Portal Chat first by providing your Name and Class.
      </p>
      <button
        onClick={onGoToLogin}
        className="mt-5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
      >
        <MessageSquare className="w-4 h-4" />
        <span>Go to Onboarding Chat</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
