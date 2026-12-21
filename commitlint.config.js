// Conventional Commits, and nothing else. There is no Spec: trailer (dropped
// 20 Dec); the pull request cites the criterion instead (tools/trace/pr-cites.ts).
// Only the author's name belongs on commits, so co-author and session trailers
// from tools are rejected.
/** @param {{ body?: string | null, footer?: string | null }} parsed */
const noToolTrailers = (parsed) => {
  const text = `${parsed.body ?? ''}\n${parsed.footer ?? ''}`;
  const hasTrailer = /^(co-authored-by|claude-session):/im.test(text);
  return [!hasTrailer, 'commit messages must not carry co-author or session trailers'];
};

export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [{ rules: { 'no-tool-trailers': noToolTrailers } }],
  rules: {
    'no-tool-trailers': [2, 'always'],
    'subject-case': [0],
    'header-max-length': [2, 'always', 100],
  },
};
