export default [
  {
    files: ['js/**/*.js'],
    languageOptions: {
      globals: Object.fromEntries([
        'document', 'window', 'location', 'history', 'localStorage', 'sessionStorage',
        'matchMedia', 'IntersectionObserver', 'URLSearchParams', 'FormData',
        'addEventListener', 'requestAnimationFrame', 'setTimeout', 'scrollTo',
        'innerHeight', 'scrollY', 'ResizeObserver', 'URL',
      ].map((name) => [name, 'readonly'])),
    },
  },
  {
    files: ['build.js'],
    languageOptions: { globals: { URL: 'readonly' } },
  },
  {
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { caughtErrors: 'none' }],
      'no-unreachable': 'error',
      'no-dupe-keys': 'error',
    },
  },
];
