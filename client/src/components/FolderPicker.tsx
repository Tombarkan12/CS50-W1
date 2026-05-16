import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import type { GmailLabel } from '../types';

const PRIORITY_IDS = ['INBOX', 'STARRED', 'SENT', 'SPAM', 'TRASH'];

const LABEL_DISPLAY: Record<string, string> = {
  INBOX: 'Inbox',
  STARRED: 'Starred',
  SENT: 'Sent',
  SPAM: 'Spam',
  TRASH: 'Trash',
  CATEGORY_PROMOTIONS: 'Promotions',
  CATEGORY_SOCIAL: 'Social',
  CATEGORY_UPDATES: 'Updates',
  CATEGORY_FORUMS: 'Forums',
  CATEGORY_PERSONAL: 'Personal',
};

interface Props {
  activeLabel: string;
  onSelect: (labelId: string) => void;
  onClose: () => void;
}

export default function FolderPicker({ activeLabel, onSelect, onClose }: Props) {
  const [labels, setLabels] = useState<GmailLabel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ labels: GmailLabel[] }>('/api/labels')
      .then(res => {
        setLabels(res.data.labels);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const systemLabels = labels.filter(l => PRIORITY_IDS.includes(l.id));
  const categoryLabels = labels.filter(l => l.id.startsWith('CATEGORY_'));
  const userLabels = labels.filter(l => l.type === 'user');

  const LabelButton = ({ label }: { label: GmailLabel }) => (
    <button
      className={`w-full text-left px-4 py-3 rounded-2xl mb-1 transition-colors ${
        activeLabel === label.id
          ? 'bg-blue-50 text-blue-600 font-semibold'
          : 'text-gray-700 active:bg-gray-100'
      }`}
      onClick={() => onSelect(label.id)}
    >
      {LABEL_DISPLAY[label.id] ?? label.name}
    </button>
  );

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />

        <motion.div
          className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[72vh] overflow-y-auto"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
        >
          <div className="p-5 pb-safe">
            <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-5" />
            <h2 className="text-xl font-bold text-gray-900 mb-4">Choose Folder</h2>

            {loading ? (
              <div className="py-8 flex justify-center">
                <div className="w-6 h-6 border-4 border-blue-400 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <>
                {systemLabels.map(l => (
                  <LabelButton key={l.id} label={l} />
                ))}

                {categoryLabels.length > 0 && (
                  <>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 pt-3 pb-1">
                      Categories
                    </p>
                    {categoryLabels.map(l => (
                      <LabelButton key={l.id} label={l} />
                    ))}
                  </>
                )}

                {userLabels.length > 0 && (
                  <>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 pt-3 pb-1">
                      Labels
                    </p>
                    {userLabels.map(l => (
                      <LabelButton key={l.id} label={l} />
                    ))}
                  </>
                )}
              </>
            )}

            <div style={{ height: 'env(safe-area-inset-bottom)' }} />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
