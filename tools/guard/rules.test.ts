import { describe, expect, it } from 'vitest';
import { checkPath, checkSize, checkText, parsePrivateTerms } from './rules.ts';

describe('checkPath', () => {
  describe('when the path is under .local or is an env file', () => {
    it.each(['.local/notes.md', '.env', '.env.production', 'keys/site.pem'])('flags %s', (file) => {
      expect(checkPath(file)).toHaveLength(1);
    });
  });
  describe('when the path is ordinary or an env example', () => {
    it.each(['src/core/map.ts', '.env.example'])('lets %s through', (file) => {
      expect(checkPath(file)).toEqual([]);
    });
  });
});

describe('checkSize', () => {
  describe('when a file is over 25 MiB', () => {
    it('flags it', () => {
      expect(checkSize('big.avif', 26 * 1024 * 1024)).toHaveLength(1);
    });
  });
});

describe('checkText', () => {
  describe('when the text holds the site address and a stranger', () => {
    it('flags only the stranger', () => {
      // Built in pieces so this file does not trip the guard it tests.
      const stranger = ['someone', 'gmail.com'].join('@');
      const findings = checkText('a.md', `write to anthony@safford.dev or ${stranger}`, []);
      expect(findings.map((finding) => finding.message)).toEqual([
        `email address ${stranger} is not on the allowed list`,
      ]);
    });
  });
  describe('when a licence text holds the address its font author published', () => {
    // Built in pieces so this file does not trip the guard it tests.
    const author = ['mail', 'iginomarini.com'].join('@');
    it('lets it through there', () => {
      expect(checkText('public/licences/fonts/im-fell-english.txt', author, [])).toEqual([]);
    });
    it('flags it anywhere else', () => {
      expect(checkText('README.md', author, [])).toHaveLength(1);
    });
  });
  describe('when the text holds a GitHub token', () => {
    it('flags it with the line number', () => {
      const token = `ghp_${'a'.repeat(36)}`;
      expect(checkText('a.ts', `x\nconst t = '${token}';`, [])[0]?.line).toBe(2);
    });
  });
  describe('when a private term appears in a different case', () => {
    it('flags it without repeating the term', () => {
      const findings = checkText('a.md', 'About Secretproject today', ['secretproject']);
      expect(findings).toHaveLength(1);
      expect(findings[0]?.message).not.toContain('Secretproject');
    });
  });
  describe('when a private term sits inside a longer word', () => {
    it('does not flag the longer word', () => {
      expect(checkText('a.md', 'The ashen ashtray, washing', ['ash'])).toEqual([]);
    });
  });
  describe('when a private term stands as a whole word', () => {
    it.each(['Ash wrote this', 'thanks, ash.', '(ASH)'])('flags %s', (text) => {
      expect(checkText('a.md', text, ['ash'])).toHaveLength(1);
    });
  });
  describe('when a private term holds punctuation', () => {
    it('matches it literally', () => {
      expect(checkText('a.md', 'call 555-010-0199 now', ['555-010-0199'])).toHaveLength(1);
      expect(checkText('a.md', 'call 555x010x0199 now', ['555-010-0199'])).toEqual([]);
    });
  });
  describe('when the text is clean', () => {
    it('finds nothing', () => {
      expect(checkText('a.md', 'A plain sentence.', ['elsewhere'])).toEqual([]);
    });
  });
});

describe('parsePrivateTerms', () => {
  describe('when the list has comments and blank lines', () => {
    it('keeps only the terms', () => {
      expect(parsePrivateTerms('# private\n\nalpha\n beta \n')).toEqual(['alpha', 'beta']);
    });
  });
});
