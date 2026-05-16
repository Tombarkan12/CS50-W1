export interface Email {
  id: string;
  threadId: string;
  from: string;
  subject: string;
  date: string;
  snippet: string;
  hasUnsubscribe: boolean;
}

export interface EmailsResponse {
  emails: Email[];
  nextPageToken?: string;
}

export interface GmailLabel {
  id: string;
  name: string;
  type: string;
}
