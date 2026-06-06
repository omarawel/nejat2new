
/** @type {import('next').NextConfig} */
const nextConfig = {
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
    ],
  },
  experimental: {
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
    ],
  },
};

module.exports = nextConfig;
