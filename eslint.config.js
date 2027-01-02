import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import astro from 'eslint-plugin-astro';
import jsdoc from 'eslint-plugin-jsdoc';
import unicorn from 'eslint-plugin-unicorn';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Naming standards (dev-principles, 4 Dec): functions are verbs, variables and
// classes are nouns, booleans read as questions, whole words, tests say the
// behaviour. The rules below enforce what a linter can; the rest is review.
// Abbreviations that are banned in names (whole words instead). Extend the
// list when review catches a new one.
const bannedAbbreviations =
  '^(err|cb|btn|val|vals|idx|msg|ctx|evt|tmp|arr|str|num|obj|fn|el|elem|cfg|conf|param|params|attr|attrs|dest|src|prev|curr|cnt|len|ret|res|req|resp|dir|pos|img|doc|docs|impl)$';

const notAbbreviated = { regex: bannedAbbreviations, match: false };

// The shell is handed the sheets' registry and imports no sheet or scene code
// (ADR 0002). Type imports count too.
const shellReach = 'The shell reaches sheets only through the registry it is handed.';
const sheetOrScene = String.raw`(^|\u002F)(scene|sheets)(\u002F|$)`;
// A static import in the registry would put that sheet in the first script a
// visitor downloads.
const lazyOnly = 'The registry imports sheets lazily: import() for code, import type for types.';

// Comments follow TSDoc (https://tsdoc.org).
const tsdoc = jsdoc.configs['flat/recommended-tsdoc-error'];

const namingConvention = [
  'error',
  { selector: 'default', format: ['camelCase'], custom: notAbbreviated },
  { selector: 'import', format: ['camelCase', 'PascalCase'], custom: notAbbreviated },
  { selector: 'variable', format: ['camelCase', 'UPPER_CASE'], custom: notAbbreviated },
  {
    selector: ['variable', 'parameter', 'classProperty', 'accessor'],
    types: ['boolean'],
    format: ['PascalCase'],
    prefix: ['is', 'has', 'can', 'should', 'does', 'will'],
  },
  { selector: 'typeLike', format: ['PascalCase'], custom: notAbbreviated },
  { selector: 'enumMember', format: ['PascalCase'] },
  // Quoted keys (HTTP headers, JSON) are allowed as they are; environment
  // variable names in objects keep their UPPER_CASE.
  { selector: 'objectLiteralProperty', modifiers: ['requiresQuotes'], format: null },
  {
    selector: 'objectLiteralProperty',
    format: ['camelCase', 'UPPER_CASE'],
    custom: notAbbreviated,
  },
  // A leading underscore marks an unused parameter.
  {
    selector: 'parameter',
    modifiers: ['unused'],
    format: ['camelCase'],
    leadingUnderscore: 'allow',
    custom: notAbbreviated,
  },
];

export default defineConfig(
  globalIgnores([
    'dist/',
    'dist-behaviour/',
    '.astro/',
    'coverage/',
    'playwright-report/',
    'test-results/',
    '.local/',
    // The roadmap map's drawing is art, like the sealed demos: it is kept as
    // approved, not held to the code rules (draw.d.ts gives its types). The
    // coming no-written-colours lint must skip it too.
    'tools/roadmap/draw.js',
  ]),
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  ...astro.configs.recommended,
  {
    files: ['**/*.{ts,js}'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    // The Astro parser does not take projectService; it reads the tsconfig itself.
    files: ['**/*.astro'],
    languageOptions: {
      parserOptions: { project: './tsconfig.json', tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    // TypeScript's strictest settings require bracket access on environment
    // variables (index signatures), so the dot-notation rule must allow it.
    rules: {
      '@typescript-eslint/dot-notation': ['error', { allowIndexSignaturePropertyAccess: true }],
    },
  },
  {
    files: ['**/*.{ts,js}'],
    plugins: { unicorn },
    rules: {
      '@typescript-eslint/naming-convention': namingConvention,
      // Whole words: no one-letter names (coordinates excepted).
      'id-length': ['error', { min: 2, exceptions: ['x', 'y'] }],
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },
  {
    ...tsdoc,
    files: ['src/**/*.{ts,astro}'],
    rules: {
      ...tsdoc.rules,
      'jsdoc/require-jsdoc': [
        'error',
        {
          publicOnly: true,
          enableFixer: false,
          require: {
            ArrowFunctionExpression: true,
            ClassDeclaration: true,
            FunctionDeclaration: true,
            FunctionExpression: true,
            MethodDefinition: true,
          },
          contexts: [
            'ExportNamedDeclaration > VariableDeclaration',
            'TSDeclareFunction',
            'TSEnumDeclaration',
            'TSInterfaceDeclaration',
            'TSTypeAliasDeclaration',
          ],
        },
      ],
      // A block with only tags, or nothing, is not a comment.
      'jsdoc/require-description': ['error', { contexts: ['any'] }],
      'jsdoc/require-param': 'off',
      'jsdoc/require-returns': 'off',
      // TSDoc sets a blank line between the summary and the first tag.
      'jsdoc/tag-lines': ['error', 'any', { startLines: 1 }],
    },
  },
  {
    files: ['src/shell/**/*.{ts,astro}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: sheetOrScene, message: shellReach }] },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: `ImportExpression[source.value=/${sheetOrScene}/]`, message: shellReach },
        // A computed path could not be checked.
        { selector: "ImportExpression[source.type!='Literal']", message: shellReach },
        { selector: `TSImportType Literal[value=/${sheetOrScene}/]`, message: shellReach },
      ],
    },
  },
  {
    files: ['src/sheets/registry.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: "ImportDeclaration[importKind!='type']", message: lazyOnly },
        { selector: "ExportAllDeclaration[exportKind!='type']", message: lazyOnly },
        { selector: "ExportNamedDeclaration[source][exportKind!='type']", message: lazyOnly },
      ],
    },
  },
  {
    files: ['**/*.test.ts', 'tests/**/*.ts'],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      'vitest/valid-title': 'error',
      'vitest/consistent-test-it': ['error', { fn: 'it', withinDescribe: 'it' }],
    },
  },
  {
    // Config files are named by their tools, not by us.
    files: ['*.config.{js,ts}', '**/*.config.{js,ts}'],
    rules: {
      'unicorn/filename-case': 'off',
      '@typescript-eslint/naming-convention': 'off',
    },
  },
);
