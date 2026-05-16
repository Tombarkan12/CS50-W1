import fetch from 'node-fetch';
import type { Credentials } from 'google-auth-library';
import { getEmailHeaders, sendEmail, markAsSpam } from './gmail';

export async function unsubscribeEmail(tokens: Credentials, id: string) {
  const { listUnsubscribe, listUnsubscribePost } = await getEmailHeaders(tokens, id);

  let attempted = false;

  if (listUnsubscribe) {
    const parts = listUnsubscribe
      .split(',')
      .map(p => p.trim().replace(/^<|>$/g, ''));

    const httpsUrl = parts.find(p => p.startsWith('http://') || p.startsWith('https://'));
    const mailtoUrl = parts.find(p => p.startsWith('mailto:'));

    if (httpsUrl) {
      try {
        if (listUnsubscribePost?.includes('One-Click')) {
          await fetch(httpsUrl, {
            method: 'POST',
            body: 'List-Unsubscribe=One-Click',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          });
        } else {
          await fetch(httpsUrl, { method: 'GET' });
        }
        attempted = true;
      } catch {
        // continue to mailto fallback
      }
    }

    if (mailtoUrl && !attempted) {
      try {
        const url = new URL(mailtoUrl);
        const to = url.pathname;
        const subject = url.searchParams.get('subject') || 'Unsubscribe';
        const body =
          url.searchParams.get('body') ||
          'Please unsubscribe me from this mailing list.';
        await sendEmail(tokens, to, subject, body);
        attempted = true;
      } catch {
        // fall through to spam
      }
    }
  }

  await markAsSpam(tokens, id);

  return { attempted };
}
