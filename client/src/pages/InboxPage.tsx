import { useState } from 'react';
import api from '../api';
import { useEmails } from '../hooks/useEmails';
import SwipeCard from '../components/SwipeCard';
import FolderPicker from '../components/FolderPicker';

const LABEL_NAMES: Record<string, string> = {
  INBOX: 'Inbox',
  STARRED: 'Starred',
  SENT: 'Sent',
  SPAM: 'Spam',
  TRASH: 'Trash',
  CATEGORY_PROMOTIONS: 'Promotions',
  CATEGORY_SOCIAL: 'Social',
  CATEGORY_UPDATES: 'Updates',
  CATEGORY_FORUMS: 'Forums',
};

interface Props {
  onLogout: () => void;
}

export default function InboxPage({ onLogout }: Props) {
  const [label, setLabel] = useState('INBOX');
  const [showFolderPicker, setShowFolderPicker] = useState(false);
  const { emails, loading, error, dismissTop } = useEmails(label);

  const handleKeep = () => {
    dismissTop();
  };

  const handleDelete = () => {
    const id = emails[0]?.id;
    dismissTop();
    if (id) api.post(`/api/emails/${id}/trash`).catch(console.error);
  };

  const handleUnsubscribe = () => {
    const id = emails[0]?.id;
    dismissTop();
    if (id) api.post(`/api/emails/${id}/unsubscribe`).catch(console.error);
  };

  const labelName = LABEL_NAMES[label] ?? label;

  return (
    <div className="h-full flex flex-col bg-gray-100 select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
        <button
          className="flex items-center gap-1 text-blue-500 font-semibold text-base"
          onClick={() => setShowFolderPicker(true)}
        >
          {labelName}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <h1 className="font-bold text-gray-900 text-lg tracking-tight">Email Tinder</h1>

        <button
          className="text-sm text-gray-400 font-medium"
          onClick={() => {
            window.location.href = '/auth/logout';
            onLogout();
          }}
        >
          Logout
        </button>
      </div>

      {/* Card stack area */}
      <div className="flex-1 relative overflow-hidden">
        {loading && (
          <div className="absolute inset-4 bg-white rounded-3xl shadow-xl flex flex-col gap-4 p-5 animate-pulse">
            <div className="flex gap-3 items-center">
              <div className="w-12 h-12 bg-gray-200 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
            <div className="h-5 bg-gray-200 rounded w-5/6" />
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded" />
              <div className="h-3 bg-gray-200 rounded" />
              <div className="h-3 bg-gray-200 rounded w-4/5" />
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6">
            <span className="text-4xl">⚠️</span>
            <p className="text-gray-600 font-medium">{error}</p>
            <button
              className="text-blue-500 font-semibold"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && emails.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6">
            <span className="text-6xl">🎉</span>
            <p className="text-xl font-bold text-gray-800">All done!</p>
            <p className="text-gray-400">No more emails in {labelName}.</p>
          </div>
        )}

        {!loading && emails.length > 0 &&
          emails
            .slice(0, 3)
            .reverse()
            .map((email, reversedIndex) => {
              const index = Math.min(emails.length, 3) - 1 - reversedIndex;
              return (
                <SwipeCard
                  key={email.id}
                  email={email}
                  index={index}
                  onKeep={handleKeep}
                  onDelete={handleDelete}
                  onUnsubscribe={handleUnsubscribe}
                />
              );
            })}
      </div>

      {/* Action hint bar */}
      <div className="flex justify-between items-center px-8 py-3 bg-white border-t border-gray-100">
        <div className="flex flex-col items-center gap-0.5 text-red-400">
          <span className="text-xl font-light">←</span>
          <span className="text-[11px] font-medium uppercase tracking-wide">Delete</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 text-yellow-500">
          <span className="text-xl font-light">↓</span>
          <span className="text-[11px] font-medium uppercase tracking-wide">Unsub</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 text-green-500">
          <span className="text-xl font-light">→</span>
          <span className="text-[11px] font-medium uppercase tracking-wide">Keep</span>
        </div>
      </div>

      {/* Remaining count */}
      {!loading && emails.length > 0 && (
        <div className="bg-white pb-safe border-t-0">
          <p className="text-center text-xs text-gray-300 pb-2">
            {emails.length} email{emails.length !== 1 ? 's' : ''} remaining
          </p>
        </div>
      )}

      {showFolderPicker && (
        <FolderPicker
          activeLabel={label}
          onSelect={l => {
            setLabel(l);
            setShowFolderPicker(false);
          }}
          onClose={() => setShowFolderPicker(false)}
        />
      )}
    </div>
  );
}
