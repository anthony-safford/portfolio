// The public-boundary rules. Pure functions, so they are tested without git.
// Generic rules run everywhere (CI and locally). The private-term list is read
// only from the gitignored .local/private-terms.txt, so nothing private is
// ever written into the repo to be matched against.

export interface Finding {
  readonly file: string;
  readonly line: number;
  readonly message: string;
}

export const ALLOWED_EMAILS: readonly string[] = ['anthony@safford.dev'];
// Published inside a third-party licence text, which is served as its author wrote
// it, and allowed there only.
// Written in two parts, because the guard reads this file too.
const LICENCE_EMAILS: readonly string[] = [['mail', 'iginomarini.com'].join('@')];
const ALLOWED_EMAIL_PATTERNS: readonly RegExp[] = [
  /@users\.noreply\.github\.com$/,
  /^noreply@/,
  /@example\.(com|org|net)$/,
];
const FORBIDDEN_PATHS: readonly RegExp[] = [
  /(^|\/)\.local\//,
  /(^|\/)\.env($|\.)(?!example$)/,
  /\.(pem|key|p12|pfx)$/,
  /(^|\/)id_(rsa|ed25519|ecdsa)/,
  /(^|\/)node_modules\//,
];
const SECRET_PATTERNS: readonly { readonly name: string; readonly pattern: RegExp }[] = [
  { name: 'a private key block', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  {
    name: 'a GitHub token',
    pattern: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/,
  },
  { name: 'an AWS access key', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  {
    name: 'a hard-coded secret',
    pattern: /\b(api[_-]?key|secret|token|password)\b\s*[:=]\s*['"][A-Za-z0-9_\-/+=]{24,}['"]/i,
  },
];
const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
export const MAX_FILE_BYTES = 25 * 1024 * 1024; // Cloudflare static assets: 25 MiB per file

export function checkPath(file: string): Finding[] {
  return FORBIDDEN_PATHS.some((pattern) => pattern.test(file))
    ? [{ file, line: 0, message: 'this kind of file never belongs in the public repo' }]
    : [];
}

export function checkSize(file: string, bytes: number): Finding[] {
  return bytes > MAX_FILE_BYTES
    ? [
        {
          file,
          line: 0,
          message: `${String(bytes)} bytes is over the 25 MiB limit for a hosted file`,
        },
      ]
    : [];
}

// A private term matches only as a whole word, in any case, so a short name
// does not flag every longer word that happens to contain it.
function wholeTermPattern(term: string): RegExp {
  const escaped = term.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu');
}

export function checkText(file: string, text: string, privateTerms: readonly string[]): Finding[] {
  const findings: Finding[] = [];
  const termPatterns = privateTerms.map(wholeTermPattern);
  const lines = text.split('\n');
  lines.forEach((content, index) => {
    const line = index + 1;
    for (const { name, pattern } of SECRET_PATTERNS) {
      if (pattern.test(content)) findings.push({ file, line, message: `looks like ${name}` });
    }
    for (const address of content.match(EMAIL_PATTERN) ?? []) {
      const isAllowed =
        ALLOWED_EMAILS.includes(address.toLowerCase()) ||
        (file.startsWith('public/licences/') && LICENCE_EMAILS.includes(address.toLowerCase())) ||
        ALLOWED_EMAIL_PATTERNS.some((pattern) => pattern.test(address.toLowerCase()));
      if (!isAllowed)
        findings.push({
          file,
          line,
          message: `email address ${address} is not on the allowed list`,
        });
    }
    for (const pattern of termPatterns) {
      if (pattern.test(content)) {
        findings.push({ file, line, message: `contains a term from .local/private-terms.txt` });
      }
    }
  });
  return findings;
}

export function parsePrivateTerms(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'));
}
