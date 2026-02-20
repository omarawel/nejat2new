/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.dropbox.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "dl.dropboxusercontent.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "verses.quran.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  serverExternalPackages: [
    "genkit",
    "@genkit-ai/ai",
    "@genkit-ai/core",
    "@genkit-ai/google-genai",
    "@genkit-ai/firebase",
    "handlebars",
  ],
};

module.exports = nextConfig;
