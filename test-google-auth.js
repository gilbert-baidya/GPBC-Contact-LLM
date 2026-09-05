import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('./Code.gs', import.meta.url), 'utf8');

function createSandbox(tokenPayload, sheetRows) {
  const scriptProperties = {
    GOOGLE_CLIENT_ID: 'gpbc-google-client-id.apps.googleusercontent.com',
    JWT_SECRET: 'test-jwt-secret',
  };

  return {
    Logger: { log: () => undefined },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (key) => scriptProperties[key] || null,
        setProperty: (key, value) => {
          scriptProperties[key] = value;
        },
      }),
    },
    UrlFetchApp: {
      fetch: () => ({
        getResponseCode: () => tokenPayload.statusCode || 200,
        getContentText: () => JSON.stringify(tokenPayload.body),
      }),
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: () => ({
          getDataRange: () => ({ getValues: () => sheetRows }),
        }),
      }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      computeDigest: (_algorithm, value) => [...crypto.createHash('sha256').update(value).digest()],
      base64Encode: (value) => Buffer.from(value).toString('base64'),
      getUuid: () => crypto.randomUUID(),
    },
    Session: {
      getActiveUser: () => ({ getEmail: () => 'test@gracepraise.church' }),
    },
    CacheService: {
      getScriptCache: () => ({ get: () => null, put: () => undefined }),
    },
    ContentService: {
      MimeType: { JSON: 'application/json', XML: 'application/xml' },
      createTextOutput: (content) => ({ setMimeType: () => ({ getContent: () => content }) }),
    },
  };
}

function runLogin(tokenPayload, sheetRows) {
  const sandbox = createSandbox(tokenPayload, sheetRows);
  const context = vm.createContext(sandbox);
  vm.runInContext(code, context);
  return vm.runInContext("loginGoogleUser('google-id-token')", context);
}

const usersSheet = [
  ['Email', 'PasswordHash', 'Role', 'Name', 'CreatedAt', 'Active', 'FailedAttempts', 'LockedUntil'],
  ['pastor@gracepraise.church', 'hash', 'admin', 'Pastor Gilbert', new Date(), 'Yes', 0, ''],
];

const validPayload = {
  statusCode: 200,
  body: {
    aud: 'gpbc-google-client-id.apps.googleusercontent.com',
    iss: 'https://accounts.google.com',
    email_verified: 'true',
    email: 'pastor@gracepraise.church',
    exp: Math.floor(Date.now() / 1000) + 3600,
    name: 'Google Pastor',
    sub: 'google-user-id',
  },
};

const approved = runLogin(validPayload, usersSheet);
assert.equal(approved.success, true);
assert.equal(approved.user.email, 'pastor@gracepraise.church');
assert.equal(approved.user.name, 'Pastor Gilbert');
assert.equal(approved.user.role, 'admin');
assert.equal(typeof approved.token, 'string');

const unauthorized = runLogin(
  { ...validPayload, body: { ...validPayload.body, email: 'visitor@gmail.com' } },
  usersSheet
);
assert.equal(unauthorized.success, false);
assert.equal(unauthorized.error, 'Your Google account is not authorized to access GPBC Contact System.');

const invalidAudience = runLogin(
  { ...validPayload, body: { ...validPayload.body, aud: 'other-client-id.apps.googleusercontent.com' } },
  usersSheet
);
assert.equal(invalidAudience.success, false);
assert.equal(invalidAudience.error, 'Google sign-in could not be verified. Please try again.');

const expiredCredential = runLogin(
  { ...validPayload, body: { ...validPayload.body, exp: Math.floor(Date.now() / 1000) - 60 } },
  usersSheet
);
assert.equal(expiredCredential.success, false);
assert.equal(expiredCredential.error, 'Google sign-in could not be verified. Please try again.');

console.log('Google auth Apps Script tests passed');