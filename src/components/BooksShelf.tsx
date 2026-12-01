import React, { useState } from 'react';
import { BookOpen, ExternalLink, Download, Search, CheckCircle, ArrowRight, Layers, Bookmark } from 'lucide-react';
import { NCERTBook, StudentProfile } from '../types/portal';
import { NCERT_BOOKS_DATA, NCERT_DIRECT_PORTAL, NCERT_PORTAL_ROOT } from '../data/ncertBooks';
import { soundFX } from '../utils/soundUtils';

interface BooksShelfProps {
  profile: StudentProfile;
  onRequestClassSwitch: (newClass: number) => void;
}

export const BooksShelf: React.FC<BooksShelfProps> = ({
  profile,
  onRequestClassSwitch,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewClass, setPreviewClass] = useState<number>(profile.studentClass);

  const books: NCERTBook[] = NCERT_BOOKS_DATA[previewClass] || [];

  const subjects = ['all', ...Array.from(new Set(books.map((b) => b.subject)))];

  const filteredBooks = books.filter((book) => {
    const matchesSubject = selectedSubject === 'all' || book.subject === selectedSubject;
    const matchesSearch =
      book.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (book.hindiTitle && book.hindiTitle.includes(searchQuery)) ||
      book.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  const isBrowsingDifferentClass = previewClass !== profile.studentClass;

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-y-auto">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              NCERT Textbooks Library
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span>Official NCERT Curriculum</span>
              <span aria-hidden="true">·</span>
              <a
                href={NCERT_PORTAL_ROOT}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
              >
                ncert.nic.in
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Class Selector Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Class:</span>
            <select
              value={previewClass}
              onChange={(e) => {
                const target = parseInt(e.target.value, 10);
                setPreviewClass(target);
                setSelectedSubject('all');
                soundFX.playPop();
              }}
              className="text-xs font-semibold px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((c) => (
                <option key={c} value={c}>
                  Class {c} {c === profile.studentClass ? ' (Your Class)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Notice if viewing a different class than logged-in */}
        {isBrowsingDifferentClass && (
          <div className="mb-3 p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl flex items-center justify-between gap-2 text-xs">
            <div className="text-amber-800 dark:text-amber-300">
              You are logged in as <strong>Class {profile.studentClass}</strong>, currently viewing <strong>Class {previewClass}</strong> books.
            </div>
            <button
              onClick={() => onRequestClassSwitch(previewClass)}
              className="shrink-0 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg transition-colors cursor-pointer"
            >
              Update Profile to Class {previewClass}
            </button>
          </div>
        )}

        {/* Search Bar */}
        <div className="relative mb-2.5">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder={`Search Class ${previewClass} subjects, books or chapters...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Subject Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {subjects.map((subj) => (
            <button
              key={subj}
              onClick={() => {
                setSelectedSubject(subj);
                soundFX.playPop();
              }}
              className={`px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                selectedSubject === subj
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {subj === 'all' ? 'All Subjects' : subj}
            </button>
          ))}
        </div>
      </div>

      {/* Book Grid */}
      <div className="p-4 space-y-3">
        {filteredBooks.length === 0 ? (
          <div className="text-center py-12 px-4 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No books found</p>
            <p className="text-xs text-slate-500 mt-1">Try resetting the search or selecting another subject.</p>
          </div>
        ) : (
          filteredBooks.map((book) => (
            <div
              key={book.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
            >
              {/* Header zone with subject and unit count */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">{book.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>Class {book.classNum}</span>
                    <span aria-hidden="true">·</span>
                    <span>{book.chaptersCount} Chapters</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {book.bookTitle}
                  </h3>
                  {book.hindiTitle && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                      {book.hindiTitle}
                    </p>
                  )}
                </div>

                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Bookmark className="w-5 h-5" />
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-3 leading-relaxed">
                {book.description}
              </p>

              {/* Sample Chapters if available */}
              {book.sampleChapters && book.sampleChapters.length > 0 && (
                <div className="mb-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                    Quick Chapter Access:
                  </span>
                  <div className="space-y-1">
                    {book.sampleChapters.map((ch) => (
                      <a
                        key={ch.number}
                        href={ch.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs flex items-center justify-between text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 py-0.5"
                      >
                        <span className="truncate pr-2">
                          Ch {ch.number}: {ch.title}
                        </span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Dual Action CTAs pointing directly to official NCERT links */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <a
                  href={book.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>NCERT Portal</span>
                </a>

                <a
                  href={book.pdfDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-xs"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read Chapter 1</span>
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
