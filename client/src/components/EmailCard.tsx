import { useState } from 'react';
import type { Email } from '../types';

function parseFrom(from: string): { name: string; address: string } {
  const match = from.match(/^"?([^"<]+?)"?\s*<?([^>]*)>?$/);
  if (match) {
    const name = match[1].trim();
    const address = match[2].trim() || name;
    return { name: name || address, address };
  }
  return { name: from, address: from };
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return date.toLocaleDateString([], { weekday: 'short' });
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function avatarColor(name: string): string {
  const colors = [
    'from-blue-400 to-blue-600',
    'from-purple-400 to-purple-600',
    'from-green-400 to-green-600',
    'from-rose-400 to-rose-600',
    'from-amber-400 to-amber-600',
    'from-teal-400 to-teal-600',
    'from-indigo-400 to-indigo-600',
    'from-pink-400 to-pink-600',
  ];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) & 0xffff;
  return colors[hash % colors.length];
}

export default function EmailCard({ email }: { email: Email }) {
  const [expanded, setExpanded] = useState(false);
  const { name, address } = parseFrom(email.from);
  const initial = (name[0] ?? '?').toUpperCase();
  const gradient = avatarColor(name);

  return (
    <div
      className="h-full flex flex-col p-5 select-none"
      onClick={() => setExpanded(e => !e)}
    >
      <div className="flex items-center gap-3 mb-4">
        <div
          className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-xl font-bold flex-shrink-0`}
        >
          {initial}
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="font-semibold text-gray-900 truncate">{name}</p>
          <p className="text-xs text-gray-400 truncate">{address}</p>
        </div>
        <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(email.date)}</span>
      </div>

      <h2 className="text-lg font-bold text-gray-900 mb-3 leading-snug">
        {email.subject || '(No subject)'}
      </h2>

      <p
        className={`text-gray-500 text-sm leading-relaxed flex-1 overflow-hidden ${
          expanded ? '' : 'line-clamp-[8]'
        }`}
      >
        {email.snippet}
      </p>

      {email.hasUnsubscribe && (
        <div className="mt-4 flex items-center gap-1.5 self-start">
          <span className="w-2 h-2 rounded-full bg-yellow-400" />
          <span className="text-xs text-yellow-600 font-medium">Has unsubscribe option</span>
        </div>
      )}

      <p className="mt-4 text-xs text-gray-300 text-center">Tap to {expanded ? 'collapse' : 'expand'}</p>
    </div>
  );
}
