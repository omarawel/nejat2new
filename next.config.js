
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "https", hostname: "www.dropbox.com" },
      { protocol: "https", hostname: "dl.dropboxusercontent.com" },
      { protocol: "https", hostname: "verses.quran.com" },
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
  // In Next.js 14+ wird serverExternalPackages innerhalb von 'experimental' definiert
  experimental: {
    serverExternalPackages: [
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
