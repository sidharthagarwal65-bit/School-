import React from 'react';
import { ExternalLink, BookOpen } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  // Parse simple markdown lines
  const lines = content.split('\n');

  const parseInline = (text: string) => {
    // Replace **bold**
    const parts: (string | React.ReactNode)[] = [];
    
    // Regex for [title](url) or **bold** or standard text
    const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|`[^`]+`)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }

      const matchText = match[0];
      if (matchText.startsWith('**') && matchText.endsWith('**')) {
        parts.push(
          <strong key={match.index} className="font-semibold text-slate-900 dark:text-slate-100">
            {matchText.slice(2, -2)}
          </strong>
        );
      } else if (matchText.startsWith('[') && matchText.includes('](') && matchText.endsWith(')')) {
        const linkTextMatch = matchText.match(/\[([^\]]+)\]\(([^)]+)\)/);
        if (linkTextMatch) {
          const [, linkText, linkUrl] = linkTextMatch;
          parts.push(
            <a
              key={match.index}
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-semibold underline underline-offset-2 transition-colors py-0.5 px-1 rounded hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
            >
              <span>{linkText}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
            </a>
          );
        } else {
          parts.push(matchText);
        }
      } else if (matchText.startsWith('`') && matchText.endsWith('`')) {
        parts.push(
          <code key={match.index} className="px-1.5 py-0.5 text-xs bg-slate-100 dark:bg-slate-800 rounded font-mono text-slate-800 dark:text-slate-200">
            {matchText.slice(1, -1)}
          </code>
        );
      } else {
        parts.push(matchText);
      }

      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1.5" />;
        }

        // Header 3: ### Header
        if (trimmed.startsWith('### ')) {
          return (
            <div key={idx} className="pt-2 pb-1 border-b border-slate-100 dark:border-slate-800/80 first:pt-0">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                {parseInline(trimmed.replace('### ', ''))}
              </h3>
            </div>
          );
        }

        // Header 2: ## Header
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-lg font-bold text-slate-900 dark:text-white pt-2 pb-1">
              {parseInline(trimmed.replace('## ', ''))}
            </h2>
          );
        }

        // Bullet point: * or -
        if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
          const bulletText = trimmed.substring(2);
          return (
            <div key={idx} className="flex items-start gap-2 pl-1 my-1">
              <span className="text-indigo-500 font-bold leading-5 select-none">•</span>
              <div className="flex-1 text-slate-700 dark:text-slate-200">
                {parseInline(bulletText)}
              </div>
            </div>
          );
        }

        // Blockquote / Tip: >
        if (trimmed.startsWith('> ')) {
          return (
            <div
              key={idx}
              className="p-3 my-2 bg-indigo-50/70 dark:bg-indigo-950/30 rounded-xl border border-indigo-100 dark:border-indigo-900/50 text-xs text-indigo-900 dark:text-indigo-200"
            >
              {parseInline(trimmed.replace('> ', ''))}
            </div>
          );
        }

        // Regular paragraph line
        return (
          <p key={idx} className="text-slate-700 dark:text-slate-300">
            {parseInline(line)}
          </p>
        );
      })}
    </div>
  );
};
