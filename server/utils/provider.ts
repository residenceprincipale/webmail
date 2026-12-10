export const DEFAULT_IMAP_HOST = process.env.WEBMAIL_IMAP_HOST || "ssl0.ovh.net";

export const SMTP_PORT = Number(process.env.WEBMAIL_SMTP_PORT || 465);

export function smtpHost(fallback: string): string {
  return process.env.WEBMAIL_SMTP_HOST || fallback;
}

export function passwordProvider(): string {
  return process.env.WEBMAIL_PASSWORD_PROVIDER ?? "ovh";
}

export function allowedImapHosts(): string[] {
  return (process.env.WEBMAIL_ALLOWED_IMAP_HOSTS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export const CREATE_DEFAULT_FOLDERS = process.env.WEBMAIL_CREATE_DEFAULT_FOLDERS !== "false";

export const DEFAULT_FOLDERS = {
  drafts: process.env.WEBMAIL_DRAFTS_MBOX || "Drafts",
  sent: process.env.WEBMAIL_SENT_MBOX || "Sent",
  junk: process.env.WEBMAIL_JUNK_MBOX || "Junk",
  trash: process.env.WEBMAIL_TRASH_MBOX || "Trash",
} as const;
