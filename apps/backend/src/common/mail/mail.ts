import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import nodemailer from 'nodemailer';

const smtp = process.env.SMTP_URL ? nodemailer.createTransport(process.env.SMTP_URL) : undefined;

export function validateMailConfig() {
  if (smtp && process.env.MAIL_FROM) return;
  if (!smtp && process.env.MAIL_OUTBOX && process.env.NODE_ENV !== 'production') return;
  throw new Error('Configure SMTP_URL and MAIL_FROM, or set a local MAIL_OUTBOX outside production.');
}

export async function sendLink(to: string, subject: string, url: string) {
  if (smtp) {
    await smtp.sendMail({ from: process.env.MAIL_FROM, to: { name: '', address: to }, subject, text: url });
    return;
  }
  validateMailConfig();
  const outbox = process.env.MAIL_OUTBOX!;
  await mkdir(outbox, { recursive: true, mode: 0o700 });
  await writeFile(join(outbox, randomUUID() + '.json'), JSON.stringify({ to, subject, url }), { mode: 0o600, flag: 'wx' });
}
