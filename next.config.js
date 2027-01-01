const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

function resolveBuildId(phase) {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return 'dev';
  }
  const envVersion =
    process.env.NEXT_PUBLIC_APP_BUILD_ID ||
    process.env.GITHUB_SHA ||
    process.env.K_REVISION ||
    process.env.VERCEL_GIT_COMMIT_SHA;
  if (envVersion && String(envVersion).trim()) {
    return String(envVersion).trim().slice(0, 40);
  }
  if (!process.env.__NEJAT_BUILD_STAMP__) {
    process.env.__NEJAT_BUILD_STAMP__ = `build-${Date.now()}`;
  }
  return process.env.__NEJAT_BUILD_STAMP__;
}

/** @type {(phase: string) => import('next').NextConfig} */
module.exports = (phase) => {
  const buildId = resolveBuildId(phase);

  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  const nextConfig = {
    distDir: isDev ? '.next-dev' : '.next',
    ...(isDev ? {} : { output: 'standalone' }),
    onDemandEntries: {
      maxInactiveAge: 25 * 1000,
      pagesBufferLength: 2,
    },
    env: {
      NEXT_PUBLIC_APP_BUILD_ID: buildId,
    },
    async headers() {
      return [
        // Service worker must never be cached by browser or CDN
        {
          source: '/sw.js',
          headers: [
            { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate, max-age=0' },
            { key: 'CDN-Cache-Control', value: 'no-store' },
            { key: 'Pragma', value: 'no-cache' },
            { key: 'Service-Worker-Allowed', value: '/' },
          ],
        },
        // PWA manifest should always revalidate quickly
        {
          source: '/manifest.json',
          headers: [
            { key: 'Cache-Control', value: 'no-cache, must-revalidate, max-age=0' },
          ],
        },
        // Version check endpoint must never be cached
        {
          source: '/api/app-version',
          headers: [
            { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, max-age=0' },
            { key: 'CDN-Cache-Control', value: 'no-store' },
            { key: 'Pragma', value: 'no-cache' },
          ],
        },
        // All HTML pages always revalidate so returning users immediately get new deploys.
        // In dev mode, also clear stale same-origin HTTP cache so previously immutable
        // unhashed dev chunks (layout.js, page.js) cannot cause hydration mismatches.
        {
          source: '/((?!_next/static|_next/image|api/|sw\\.js|manifest\\.json|icon-192\\.png|icon-512\\.png|logo\\.svg|brand/|assets/|ads\\.txt).*)',
          headers: [
            { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate, max-age=0' },
            { key: 'CDN-Cache-Control', value: 'no-store' },
            { key: 'Pragma', value: 'no-cache' },
          ],
        },
        // Production chunks are content-hashed and safe to cache long-term;
        // dev chunks are unhashed (e.g. layout.js) and MUST never be cached as immutable.
        {
          source: '/_next/static/:path*',
          headers:
            phase === PHASE_DEVELOPMENT_SERVER
              ? [
                  { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, max-age=0' },
                  { key: 'CDN-Cache-Control', value: 'no-store' },
                  { key: 'Pragma', value: 'no-cache' },
                ]
              : [
                  { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
                ],
        },
      ];
    },
    images: {
      remotePatterns: [
        { protocol: "https", hostname: "placehold.co" },
        { protocol: "https", hostname: "www.dropbox.com" },
        { protocol: "https", hostname: "dl.dropboxusercontent.com" },
        { protocol: "https", hostname: "verses.quran.com" },
        { protocol: "https", hostname: "madani.quran.com" },
        { protocol: "https", hostname: "android.quran.com" },
        { protocol: "https", hostname: "picsum.photos" },
        { protocol: "https", hostname: "raw.githubusercontent.com" },
        { protocol: "https", hostname: "everyayah.com" },
        { protocol: "https", hostname: "*.firebasestorage.app" },
        { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      ],
    },
    experimental: {
      instrumentationHook: true,
      optimizePackageImports: ['lucide-react', 'date-fns', 'recharts'],
      serverComponentsExternalPackages: [
        "genkit",
        "@genkit-ai/ai",
        "@genkit-ai/core",
        "@genkit-ai/google-genai",
        "@genkit-ai/firebase",
        "handlebars",
        "dotprompt",
        "wav",
        "require-in-the-middle",
        "firebase-admin",
        "stripe",
        "web-push",
        "sanitize-html",
      ],
    },
    webpack: (config, { dev }) => {
      config.ignoreWarnings = config.ignoreWarnings || [];
      config.ignoreWarnings.push(
        /require.extensions is not supported by webpack./,
        /Critical dependency: require function is used in a way in which dependencies cannot be statically extracted/
      );
      if (dev) {
        config.watchOptions = {
          ...(config.watchOptions || {}),
          ignored: ['**/node_modules/**', '**/.next/**', '**/.next-dev/**'],
        };
      }
      return config;
    },
  };

  return nextConfig;
};
