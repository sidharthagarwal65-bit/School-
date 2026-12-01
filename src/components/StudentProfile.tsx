import React, { useState } from 'react';
import { User, Shield, School, ArrowRightLeft, LogOut, CheckCircle, ExternalLink, QrCode } from 'lucide-react';
import { StudentProfile } from '../types/portal';
import { NCERT_PORTAL_ROOT } from '../data/ncertBooks';
import { soundFX } from '../utils/soundUtils';

interface StudentProfileViewProps {
  profile: StudentProfile;
  onUpdateProfile: (profile: StudentProfile) => void;
  onLogout: () => void;
}

export const StudentProfileView: React.FC<StudentProfileViewProps> = ({
  profile,
  onUpdateProfile,
  onLogout,
}) => {
  const [isEditingClass, setIsEditingClass] = useState(false);
  const [selectedClass, setSelectedClass] = useState<number>(profile.studentClass);
  const [studentNameInput, setStudentNameInput] = useState(profile.name);

  const handleSave = () => {
    soundFX.playLoginChime();
    onUpdateProfile({
      ...profile,
      name: studentNameInput.trim() || profile.name,
      studentClass: selectedClass,
    });
    setIsEditingClass(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-y-auto p-4 space-y-4">
      {/* Student Digital ID Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-900 text-white rounded-3xl p-5 shadow-lg">
        {/* Subtle decorative circles */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-white/10 rounded-full pointer-events-none blur-xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-500/20 rounded-full pointer-events-none blur-lg" />

        <div className="relative z-10">
          {/* School Name & Badge */}
          <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <School className="w-5 h-5 text-indigo-300" />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block">
                  Smart Digital School
                </span>
                <span className="text-[10px] text-indigo-200">
                  Affiliated with CBSE / NCERT Board
                </span>
              </div>
            </div>
            <div className="text-[10px] font-semibold bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full">
              Session 2026-27
            </div>
          </div>

          {/* Student Info */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-2xl font-bold shrink-0">
              {profile.name.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold truncate tracking-tight">{profile.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-indigo-200">
                <span className="font-semibold text-white">Class {profile.studentClass}</span>
                <span aria-hidden="true">·</span>
                <span>Roll: #08</span>
                <span aria-hidden="true">·</span>
                <span>Sec: A</span>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-300 font-medium">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Verified Active Student</span>
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="mt-5 pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-indigo-200">
            <span>NCERT ID: IND-SCH-2026</span>
            <div className="flex items-center gap-1 opacity-80">
              <QrCode className="w-4 h-4" />
              <span>Digital Pass</span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Modification Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-600" />
            Class & Student Profile Settings
          </h3>
          {!isEditingClass && (
            <button
              onClick={() => setIsEditingClass(true)}
              className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
            >
              Update Class
            </button>
          )}
        </div>

        {isEditingClass ? (
          <div className="space-y-3 pt-1">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Student Name:
              </label>
              <input
                type="text"
                value={studentNameInput}
                onChange={(e) => setStudentNameInput(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Enrolled Class (NCERT Syllabus):
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(parseInt(e.target.value, 10))}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((c) => (
                  <option key={c} value={c}>
                    Class {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleSave}
                className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Save Changes
              </button>
              <button
                onClick={() => {
                  setSelectedClass(profile.studentClass);
                  setStudentNameInput(profile.name);
                  setIsEditingClass(false);
                }}
                className="py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="text-xs space-y-2 text-slate-600 dark:text-slate-300">
            <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-400">Current Grade:</span>
              <span className="font-semibold text-slate-900 dark:text-white">Class {profile.studentClass}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-400">Portal Access:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Granted</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">NCERT Catalog:</span>
              <span className="font-semibold text-slate-900 dark:text-white">Class 1 to 12 Available</span>
            </div>
          </div>
        )}
      </div>

      {/* Official Links & Resources */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
          Official Education Portals
        </h3>

        <a
          href={NCERT_PORTAL_ROOT}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-xs text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800"
        >
          <div>
            <span className="font-semibold block">NCERT Official Textbook Library</span>
            <span className="text-slate-400 text-[11px]">https://ncert.nic.in</span>
          </div>
          <ExternalLink className="w-4 h-4 text-indigo-500" />
        </a>

        <a
          href="https://ncert.nic.in/textbook.php"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-xs text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800"
        >
          <div>
            <span className="font-semibold block">Direct Chapter PDF Viewer</span>
            <span className="text-slate-400 text-[11px]">NCERT Direct Portal</span>
          </div>
          <ExternalLink className="w-4 h-4 text-indigo-500" />
        </a>
      </div>

      {/* Logout / Reset Onboarding button */}
      <button
        onClick={onLogout}
        className="w-full py-3 px-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Switch Student / Re-Login to Onboarding</span>
      </button>
    </div>
  );
};
