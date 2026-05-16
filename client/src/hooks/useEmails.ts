import { useState, useEffect, useCallback } from 'react';
import api from '../api';
import type { Email, EmailsResponse } from '../types';

export function useEmails(label: string) {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setEmails([]);
    setLoading(true);
    setError(null);

    api
      .get<EmailsResponse>('/api/emails', { params: { label } })
      .then(res => {
        if (!cancelled) {
          setEmails(res.data.emails);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Failed to load emails');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [label]);

  const dismissTop = useCallback(() => {
    setEmails(prev => prev.slice(1));
  }, []);

  return { emails, loading, error, dismissTop };
}
