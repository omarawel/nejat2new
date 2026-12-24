
const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

/** @type {(phase: string) => import('next').NextConfig} */
module.exports = (phase) => {
  const nextConfig = {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    output: 'standalone',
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
    webpack: (config) => {
      config.ignoreWarnings = config.ignoreWarnings || [];
      config.ignoreWarnings.push(
        /require.extensions is not supported by webpack./,
        /Critical dependency: require function is used in a way in which dependencies cannot be statically extracted/
      );
      return config;
    },
  };

  return nextConfig;
};
