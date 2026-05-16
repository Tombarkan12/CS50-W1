import { google } from 'googleapis';
import type { Credentials } from 'google-auth-library';

export function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/auth/callback'
  );
}

function getGmail(tokens: Credentials) {
  const auth = getOAuth2Client();
  auth.setCredentials(tokens);
  return google.gmail({ version: 'v1', auth });
}

function getHeader(headers: Array<{ name?: string | null; value?: string | null }>, name: string) {
  return headers.find(h => h.name?.toLowerCase() === name.toLowerCase())?.value ?? '';
}

export async function listEmails(tokens: Credentials, labelIds: string[], pageToken?: string) {
  const gmail = getGmail(tokens);

  const listRes = await gmail.users.messages.list({
    userId: 'me',
    labelIds,
    maxResults: 20,
    pageToken,
  });

  const messages = listRes.data.messages ?? [];
  const nextPageToken = listRes.data.nextPageToken ?? undefined;

  const emails = await Promise.all(
    messages.map(msg =>
      gmail.users.messages.get({
        userId: 'me',
        id: msg.id!,
        format: 'metadata',
        metadataHeaders: ['From', 'Subject', 'Date', 'List-Unsubscribe'],
      })
    )
  );

  return {
    emails: emails.map(e => {
      const headers = e.data.payload?.headers ?? [];
      return {
        id: e.data.id ?? '',
        threadId: e.data.threadId ?? '',
        from: getHeader(headers, 'From'),
        subject: getHeader(headers, 'Subject'),
        date: getHeader(headers, 'Date'),
        snippet: e.data.snippet ?? '',
        hasUnsubscribe: !!getHeader(headers, 'List-Unsubscribe'),
      };
    }),
    nextPageToken,
  };
}

export async function trashEmail(tokens: Credentials, id: string) {
  const gmail = getGmail(tokens);
  await gmail.users.messages.trash({ userId: 'me', id });
}

export async function markAsSpam(tokens: Credentials, id: string) {
  const gmail = getGmail(tokens);
  await gmail.users.messages.modify({
    userId: 'me',
    id,
    requestBody: { addLabelIds: ['SPAM'], removeLabelIds: ['INBOX'] },
  });
}

export async function getEmailHeaders(tokens: Credentials, id: string) {
  const gmail = getGmail(tokens);
  const res = await gmail.users.messages.get({
    userId: 'me',
    id,
    format: 'metadata',
    metadataHeaders: ['List-Unsubscribe', 'List-Unsubscribe-Post'],
  });

  const headers = res.data.payload?.headers ?? [];
  return {
    listUnsubscribe: getHeader(headers, 'List-Unsubscribe'),
    listUnsubscribePost: getHeader(headers, 'List-Unsubscribe-Post'),
  };
}

export async function sendEmail(tokens: Credentials, to: string, subject: string, body: string) {
  const gmail = getGmail(tokens);
  const message = [`To: ${to}`, `Subject: ${subject}`, '', body].join('\n');
  const encoded = Buffer.from(message).toString('base64url');
  await gmail.users.messages.send({ userId: 'me', requestBody: { raw: encoded } });
}

export async function listLabels(tokens: Credentials) {
  const gmail = getGmail(tokens);
  const res = await gmail.users.labels.list({ userId: 'me' });
  return res.data.labels ?? [];
}
