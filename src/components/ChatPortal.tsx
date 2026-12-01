import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, BookOpen, CheckCircle, RefreshCw, UserCheck, AlertCircle, ArrowRight } from 'lucide-react';
import { StudentProfile, ChatMessage, QuickAction } from '../types/portal';
import { formatBooksListMarkdown, getBooksForClass } from '../data/ncertBooks';
import { getCurrentFormattedDate, getCurrentTime } from '../utils/dateUtils';
import { soundFX } from '../utils/soundUtils';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ChatPortalProps {
  profile: StudentProfile;
  onUpdateProfile: (profile: StudentProfile) => void;
  onMarkAttendance: () => boolean; // returns true if newly marked
  isAttendanceMarked: boolean;
  onNavigateTab?: (tab: 'chat' | 'books' | 'attendance' | 'profile') => void;
}

export const ChatPortal: React.FC<ChatPortalProps> = ({
  profile,
  onUpdateProfile,
  onMarkAttendance,
  isAttendanceMarked,
  onNavigateTab,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [pendingClassSwitch, setPendingClassSwitch] = useState<number | null>(null);

  // Quick form for easy onboarding
  const [nameField, setNameField] = useState('');
  const [classField, setClassField] = useState('8');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    scrollToBottom(false);
  }, []);

  useEffect(() => {
    scrollToBottom(true);
  }, [messages, isTyping]);

  // Initial welcome message if not started
  useEffect(() => {
    if (messages.length === 0) {
      if (!profile.isLoggedIn) {
        setMessages([
          {
            id: 'init-1',
            sender: 'assistant',
            text: `### 🏫 Smart School App Portal\n**Welcome, Student!**\n\nTo access your student dashboard, please provide your **Name** and **Class** (Class 1 to 12).\n\n*Format:* \`Name: Rahul, Class: 8\` or use the quick buttons below.`,
            timestamp: getCurrentTime(),
            type: 'login_prompt',
            quickActions: [
              { label: 'Rahul, Class 8', payload: 'Name: Rahul, Class: 8', variant: 'primary' },
              { label: 'Priya, Class 10', payload: 'Name: Priya, Class: 10', variant: 'secondary' },
              { label: 'Aarav, Class 12', payload: 'Name: Aarav, Class: 12', variant: 'secondary' },
              { label: 'Ananya, Class 6', payload: 'Name: Ananya, Class: 6', variant: 'secondary' },
            ],
          },
        ]);
      } else {
        // Already logged in
        const booksMarkdown = formatBooksListMarkdown(profile.studentClass);
        const attendanceQuestion = isAttendanceMarked
          ? `### 📋 Daily Attendance\n✅ You have already marked attendance for today!`
          : `### 📋 Daily Attendance\nWould you like to mark your attendance for today?`;

        setMessages([
          {
            id: 'login-existing',
            sender: 'assistant',
            text: `Welcome back, **${profile.name}**! Logged into **Class ${profile.studentClass}**.\n\n${booksMarkdown}\n\n${attendanceQuestion}`,
            timestamp: getCurrentTime(),
            type: 'login_success',
            quickActions: isAttendanceMarked
              ? [
                  { label: 'View Books Shelf', payload: 'view_books', variant: 'primary' },
                  { label: 'Check Attendance', payload: 'check_attendance', variant: 'secondary' },
                ]
              : [
                  { label: 'Yes, Mark Attendance', payload: 'yes', variant: 'primary' },
                  { label: 'View Textbooks', payload: 'view_books', variant: 'secondary' },
                ],
          },
        ]);
      }
    }
  }, []);

  const handleLoginSubmit = (name: string, classNum: number) => {
    if (!name.trim()) return;
    if (classNum < 1 || classNum > 12) return;

    soundFX.playLoginChime();
    const updatedProfile: StudentProfile = {
      name: name.trim(),
      studentClass: classNum,
      isLoggedIn: true,
      loginTime: getCurrentTime(),
    };
    onUpdateProfile(updatedProfile);

    // Build the exact greeting requested:
    // "Welcome back, [Name]! Logged into Class [Class]."
    const greeting = `Welcome back, **${name.trim()}**! Logged into **Class ${classNum}**.`;
    const booksMarkdown = formatBooksListMarkdown(classNum);
    const attendancePrompt = `### 📋 Daily Attendance\nWould you like to mark your attendance for today?`;

    const fullResponse = `${greeting}\n\n${booksMarkdown}\n\n${attendancePrompt}`;

    const newMsgs: ChatMessage[] = [
      {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: `Name: ${name.trim()}, Class: ${classNum}`,
        timestamp: getCurrentTime(),
      },
      {
        id: `asst-${Date.now() + 1}`,
        sender: 'assistant',
        text: fullResponse,
        timestamp: getCurrentTime(),
        type: 'login_success',
        quickActions: [
          { label: 'Yes (Mark Attendance)', payload: 'yes', variant: 'primary' },
          { label: 'Explore Class ' + classNum + ' Books', payload: 'show_books', variant: 'secondary' },
          { label: 'Ask for Class 10 Books', payload: 'Class 10 books', variant: 'secondary' },
        ],
      },
    ];

    setMessages((prev) => [...prev, ...newMsgs]);
  };

  const parseNameAndClass = (input: string): { name: string; classNum: number } | null => {
    // Check patterns like:
    // Name: Rahul, Class: 8
    // Rahul, Class 8
    // Rahul, 8
    // Rahul class 10
    // Class 8, Rahul
    const clean = input.trim();
    
    // Pattern 1: Name:\s*([^,]+),\s*Class:\s*(\d+)
    const m1 = clean.match(/name:\s*([^,]+)[,;\s]+class:\s*(\d+)/i);
    if (m1) {
      const classVal = parseInt(m1[2], 10);
      if (classVal >= 1 && classVal <= 12) {
        return { name: m1[1].trim(), classNum: classVal };
      }
    }

    // Pattern 2: Class:\s*(\d+)[,;\s]+Name:\s*([^,]+)
    const m2 = clean.match(/class:\s*(\d+)[,;\s]+name:\s*([^,]+)/i);
    if (m2) {
      const classVal = parseInt(m2[1], 10);
      if (classVal >= 1 && classVal <= 12) {
        return { name: m2[2].trim(), classNum: classVal };
      }
    }

    // Pattern 3: Rahul, Class 8 or Rahul - Class 8 or Rahul, class 8th
    const m3 = clean.match(/^([a-zA-Z\s]+)[,:\-–]+(?:class|grade|std)?\s*(\d+)(?:st|nd|rd|th)?$/i);
    if (m3) {
      const classVal = parseInt(m3[2], 10);
      if (classVal >= 1 && classVal <= 12) {
        return { name: m3[1].trim(), classNum: classVal };
      }
    }

    // Pattern 4: "I am Rahul from class 8" or "Rahul in class 8"
    const m4 = clean.match(/(?:i am|my name is)?\s*([a-zA-Z]+)\s*(?:from|in|of)?\s*(?:class|grade)\s*(\d+)/i);
    if (m4) {
      const classVal = parseInt(m4[2], 10);
      if (classVal >= 1 && classVal <= 12) {
        return { name: m4[1].trim(), classNum: classVal };
      }
    }

    return null;
  };

  const handleSendMessage = (textToSend?: string) => {
    const raw = (textToSend !== undefined ? textToSend : inputText).trim();
    if (!raw) return;

    soundFX.playPop();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: raw,
      timestamp: getCurrentTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      processBotResponse(raw);
      setIsTyping(false);
    }, 400);
  };

  const processBotResponse = (input: string) => {
    const lower = input.toLowerCase().trim();

    // 1. If not logged in yet: STRICT REQUIREMENT:
    // "Start the conversation by asking the student for their Name and Class. Do not show any other features until they provide this information."
    if (!profile.isLoggedIn) {
      const extracted = parseNameAndClass(input);
      if (extracted) {
        handleLoginSubmit(extracted.name, extracted.classNum);
        return;
      }

      // If they gave incomplete details
      const asstMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        text: `### 🔒 Login Required\nPlease provide both your **Full Name** and **Class** (Class 1 to 12) to enter the portal.\n\n*Example format:* \`Name: Rahul, Class: 8\` or \`Rahul, Class 8\`.\n\n*Note: Portal features like NCERT books and Attendance are locked until onboarding is complete.*`,
        timestamp: getCurrentTime(),
        type: 'login_prompt',
        quickActions: [
          { label: 'Rahul, Class 8', payload: 'Name: Rahul, Class: 8', variant: 'primary' },
          { label: 'Priya, Class 10', payload: 'Name: Priya, Class: 10', variant: 'secondary' },
          { label: 'Aarav, Class 12', payload: 'Name: Aarav, Class: 12', variant: 'secondary' },
        ],
      };
      setMessages((prev) => [...prev, asstMsg]);
      return;
    }

    // 2. If student is responding to a pending class switch confirmation:
    if (pendingClassSwitch !== null) {
      if (
        lower === 'yes' ||
        lower.includes('yes') ||
        lower.includes('update') ||
        lower.includes('switch') ||
        lower.includes('sure') ||
        lower.includes('proceed')
      ) {
        const targetClass = pendingClassSwitch;
        setPendingClassSwitch(null);
        soundFX.playLoginChime();

        const updatedProfile: StudentProfile = {
          ...profile,
          studentClass: targetClass,
        };
        onUpdateProfile(updatedProfile);

        const greeting = `Welcome back, **${profile.name}**! Logged into **Class ${targetClass}**.`;
        const booksMarkdown = formatBooksListMarkdown(targetClass);

        const responseMsg: ChatMessage = {
          id: `asst-${Date.now()}`,
          sender: 'assistant',
          text: `### 🔄 Profile Updated Successfully\n${greeting}\n\n${booksMarkdown}`,
          timestamp: getCurrentTime(),
          type: 'login_success',
          quickActions: [
            { label: 'Daily Attendance', payload: 'attendance', variant: 'primary' },
            { label: 'Open Books Shelf', payload: 'view_books', variant: 'secondary' },
          ],
        };
        setMessages((prev) => [...prev, responseMsg]);
        return;
      } else if (
        lower === 'no' ||
        lower.includes('no') ||
        lower.includes('cancel') ||
        lower.includes('keep')
      ) {
        const curr = profile.studentClass;
        setPendingClassSwitch(null);
        const responseMsg: ChatMessage = {
          id: `asst-${Date.now()}`,
          sender: 'assistant',
          text: `### 👍 Kept Current Profile\nNo problem! You remain logged in as **${profile.name}** in **Class ${curr}**.\n\nWould you like to review your **Class ${curr}** textbooks or mark **Daily Attendance**?`,
          timestamp: getCurrentTime(),
          quickActions: [
            { label: `Class ${curr} Books`, payload: 'show_books', variant: 'primary' },
            { label: 'Mark Attendance', payload: 'yes', variant: 'secondary' },
          ],
        };
        setMessages((prev) => [...prev, responseMsg]);
        return;
      }
    }

    // 3. Attendance response ("yes", "mark attendance", etc.)
    // Requirement 3:
    // - Provide a section called "Daily Attendance".
    // - Ask the student: "Would you like to mark your attendance for today?"
    // - When they say yes, reply with a confirmation message:
    // "✅ Attendance successfully recorded for [Name] (Class [Class]) on [Current Date]!"
    const isYesToAttendance =
      lower === 'yes' ||
      lower === 'y' ||
      lower === 'yes please' ||
      lower === 'yes mark' ||
      lower === 'mark attendance' ||
      lower.includes('mark my attendance') ||
      lower.includes('record attendance') ||
      lower.includes('present');

    if (isYesToAttendance) {
      onMarkAttendance();
      soundFX.playAttendanceSuccess();
      const currentDate = getCurrentFormattedDate();

      const attendanceConfirmation = `### 📋 Daily Attendance\n✅ Attendance successfully recorded for **${profile.name}** (Class **${profile.studentClass}**) on **${currentDate}**!\n\n* **Student Name:** ${profile.name}\n* **Class:** Class ${profile.studentClass}\n* **Status:** Present\n* **Recorded At:** ${getCurrentTime()}\n* **Portal Database:** NCERT Verified Student Registry (https://ncert.nic.in)`;

      const asstMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        text: attendanceConfirmation,
        timestamp: getCurrentTime(),
        type: 'attendance_confirmed',
        quickActions: [
          { label: `View Class ${profile.studentClass} Books`, payload: 'show_books', variant: 'primary' },
          { label: 'View Attendance Sheet', payload: 'view_sheet', variant: 'secondary' },
          { label: 'Check Class 10 Books', payload: 'Class 10 books', variant: 'secondary' },
        ],
      };
      setMessages((prev) => [...prev, asstMsg]);
      return;
    }

    // 4. Check if student asks for books of a DIFFERENT class!
    // Requirement:
    // "If the student asks for books from a different class than the one they logged into, ask them if they want to update their profile first."
    const classMentionMatch = lower.match(/(?:class|grade|std)\s*(\d{1,2})/i) ||
      lower.match(/(\d{1,2})(?:st|nd|rd|th)?\s*(?:class|grade|books)/i);

    if (classMentionMatch) {
      const requestedClass = parseInt(classMentionMatch[1], 10);
      if (requestedClass >= 1 && requestedClass <= 12) {
        if (requestedClass !== profile.studentClass) {
          // MISMATCH DETECTED!
          setPendingClassSwitch(requestedClass);
          const asstMsg: ChatMessage = {
            id: `asst-${Date.now()}`,
            sender: 'assistant',
            text: `### ⚠️ Profile Class Mismatch\nYou are currently logged in as **${profile.name}** in **Class ${profile.studentClass}**.\n\nYou requested books for **Class ${requestedClass}**. Would you like to update your profile to **Class ${requestedClass}** first?`,
            timestamp: getCurrentTime(),
            type: 'class_mismatch',
            quickActions: [
              { label: `Yes, Update to Class ${requestedClass}`, payload: 'yes', variant: 'primary' },
              { label: `No, Stay in Class ${profile.studentClass}`, payload: 'no', variant: 'secondary' },
            ],
          };
          setMessages((prev) => [...prev, asstMsg]);
          return;
        } else {
          // Asked for their own class books
          const booksMarkdown = formatBooksListMarkdown(profile.studentClass);
          const asstMsg: ChatMessage = {
            id: `asst-${Date.now()}`,
            sender: 'assistant',
            text: booksMarkdown,
            timestamp: getCurrentTime(),
            type: 'books_list',
            quickActions: [
              { label: 'Mark Daily Attendance', payload: 'yes', variant: 'primary' },
              { label: 'Ask for Class 12 Books', payload: 'Class 12 books', variant: 'secondary' },
            ],
          };
          setMessages((prev) => [...prev, asstMsg]);
          return;
        }
      }
    }

    // 5. If user asks "books", "ncert", "syllabus", "textbooks"
    if (
      lower.includes('book') ||
      lower.includes('ncert') ||
      lower.includes('textbook') ||
      lower.includes('subject') ||
      lower.includes('pdf') ||
      lower.includes('chapter')
    ) {
      const booksMarkdown = formatBooksListMarkdown(profile.studentClass);
      const asstMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        text: booksMarkdown,
        timestamp: getCurrentTime(),
        type: 'books_list',
        quickActions: [
          { label: 'Daily Attendance', payload: 'attendance', variant: 'primary' },
          { label: 'Open Shelf View', payload: 'view_books', variant: 'secondary' },
        ],
      };
      setMessages((prev) => [...prev, asstMsg]);
      return;
    }

    // 6. If user asks about attendance in general
    if (lower.includes('attendance')) {
      const dateToday = getCurrentFormattedDate();
      let text = `### 📋 Daily Attendance\n`;
      if (isAttendanceMarked) {
        text += `✅ Your attendance has already been recorded for **${profile.name}** (Class **${profile.studentClass}**) on **${dateToday}**!`;
      } else {
        text += `Would you like to mark your attendance for today?`;
      }

      const asstMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        sender: 'assistant',
        text: text,
        timestamp: getCurrentTime(),
        type: 'attendance_prompt',
        quickActions: isAttendanceMarked
          ? [
              { label: 'View Attendance Records', payload: 'view_sheet', variant: 'primary' },
              { label: `View Class ${profile.studentClass} Books`, payload: 'show_books', variant: 'secondary' },
            ]
          : [
              { label: 'Yes (Mark Attendance)', payload: 'yes', variant: 'primary' },
              { label: 'Maybe Later', payload: 'no', variant: 'secondary' },
            ],
      };
      setMessages((prev) => [...prev, asstMsg]);
      return;
    }

    // 7. Help / general command
    const asstMsg: ChatMessage = {
      id: `asst-${Date.now()}`,
      sender: 'assistant',
      text: `### 🏫 Smart School App Portal Commands\n* **NCERT Books:** Ask for *"books"* or *"Class [number] books"* to receive direct official links (https://ncert.nic.in).\n* **Daily Attendance:** Say *"yes"* or *"mark attendance"* to record attendance for ${profile.name} (Class ${profile.studentClass}).\n* **Switch Class:** Type *"Class 10"* or *"Update profile"* anytime.`,
      timestamp: getCurrentTime(),
      quickActions: [
        { label: `Class ${profile.studentClass} Textbooks`, payload: 'show_books', variant: 'primary' },
        { label: 'Daily Attendance', payload: 'attendance', variant: 'secondary' },
        { label: 'Switch to Class 10', payload: 'Class 10 books', variant: 'secondary' },
      ],
    };
    setMessages((prev) => [...prev, asstMsg]);
  };

  const handleQuickAction = (action: QuickAction) => {
    if (action.payload === 'view_books' && onNavigateTab) {
      onNavigateTab('books');
      return;
    }
    if (action.payload === 'view_sheet' && onNavigateTab) {
      onNavigateTab('attendance');
      return;
    }
    if (action.payload === 'show_books') {
      handleSendMessage(`Show me Class ${profile.studentClass} textbooks`);
      return;
    }
    handleSendMessage(action.payload);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      {/* Mobile-Style Top Header Banner */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              🏫
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  Smart School Portal
                </h2>
                {profile.isLoggedIn && (
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                    Class {profile.studentClass}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {profile.isLoggedIn ? `Student: ${profile.name}` : 'Automated Student Dashboard'}
              </p>
            </div>
          </div>

          {profile.isLoggedIn && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleSendMessage(`Show me Class ${profile.studentClass} textbooks`)}
                title="View Textbooks"
                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-xs flex items-center gap-1"
              >
                <BookOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Books</span>
              </button>
              <button
                onClick={() => handleSendMessage('yes')}
                title="Mark Attendance"
                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-xs flex items-center gap-1"
              >
                <CheckCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Attend</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-end gap-2 max-w-[92%] sm:max-w-[85%]">
              {msg.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0 mb-1 text-xs font-bold select-none">
                  AI
                </div>
              )}

              <div
                className={`rounded-2xl p-4 shadow-sm transition-all ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                {msg.sender === 'user' ? (
                  <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                ) : (
                  <MarkdownRenderer content={msg.text} />
                )}

                <div
                  className={`text-[10px] mt-2 flex items-center justify-end gap-1 ${
                    msg.sender === 'user' ? 'text-indigo-200' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <span>{msg.timestamp}</span>
                </div>
              </div>
            </div>

            {/* Quick Action Chips attached to message */}
            {msg.quickActions && msg.quickActions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 pl-9 max-w-full">
                {msg.quickActions.map((qa, qidx) => (
                  <button
                    key={qidx}
                    onClick={() => handleQuickAction(qa)}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all shadow-xs cursor-pointer active:scale-95 flex items-center gap-1 ${
                      qa.variant === 'primary'
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/20'
                        : qa.variant === 'accent'
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <span>{qa.label}</span>
                    <ArrowRight className="w-3 h-3 opacity-70" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 pl-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0 text-xs font-bold">
              AI
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-bl-sm px-4 py-2.5 shadow-xs flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Onboarding Interactive Helper Card when not logged in */}
      {!profile.isLoggedIn && (
        <div className="mx-4 mb-2 p-3 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 rounded-xl shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              Quick Student Sign In
            </span>
            <span className="text-[10px] text-slate-400">Class 1 to 12</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Student Name (e.g. Rahul)"
              value={nameField}
              onChange={(e) => setNameField(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <select
              value={classField}
              onChange={(e) => setClassField(e.target.value)}
              className="text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((c) => (
                <option key={c} value={c}>
                  Class {c}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                if (nameField.trim()) {
                  handleLoginSubmit(nameField, parseInt(classField, 10));
                }
              }}
              disabled={!nameField.trim()}
              className="text-xs py-2 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>Login to Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Input Bar */}
      <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              !profile.isLoggedIn
                ? 'Enter "Name: Rahul, Class: 8"...'
                : 'Ask for books, say "yes" to attend, or request another class...'
            }
            className="flex-1 text-sm bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-xl px-4 py-2.5 border border-transparent focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm active:scale-95 cursor-pointer shrink-0"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
