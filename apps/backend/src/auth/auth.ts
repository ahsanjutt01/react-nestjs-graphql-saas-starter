import { betterAuth } from 'better-auth';
import type { Pool } from 'pg';
import { sendLink } from '../common/mail/mail.ts';

export const passwordLimits = { minPasswordLength: 12, maxPasswordLength: 128 };

export function makeAuth(database: Pool, baseURL: string, secret: string) {
  return betterAuth({
    database,
    baseURL,
    secret,
    trustedOrigins: [baseURL],
    disabledPaths: ['/update-user', '/change-email', '/delete-user'],
    advanced: { useSecureCookies: new URL(baseURL).protocol === 'https:', ipAddress: { ipAddressHeaders: ['x-starter-client-ip'] } },
    emailAndPassword: {
      enabled: true,
      ...passwordLimits,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => sendLink(user.email, 'Reset your password', url),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      sendVerificationEmail: async ({ user, url }) => sendLink(user.email, 'Verify your email', url),
    },
    rateLimit: { enabled: true },
    session: { cookieCache: { enabled: false } },
  });
}
