export interface StudentProfile {
  name: string;
  studentClass: number; // 1 to 12
  section?: string;
  rollNo?: string;
  isLoggedIn: boolean;
  loginTime?: string;
}

export interface NCERTBook {
  id: string;
  classNum: number;
  subject: string;
  bookTitle: string;
  hindiTitle?: string;
  chaptersCount: number;
  officialUrl: string;
  pdfDirectUrl: string;
  sampleChapters?: { number: number; title: string; link: string }[];
  description: string;
}

export interface AttendanceRecord {
  id: string;
  dateString: string;
  formattedDate: string;
  timestamp: number;
  studentName: string;
  studentClass: number;
  status: 'Present' | 'Absent';
}

export interface QuickAction {
  label: string;
  payload: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'danger';
}

export interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  quickActions?: QuickAction[];
  type?: 'text' | 'login_prompt' | 'login_success' | 'books_list' | 'attendance_prompt' | 'attendance_confirmed' | 'class_mismatch';
  metadata?: {
    suggestedClass?: number;
    targetClass?: number;
    bookCount?: number;
  };
}
