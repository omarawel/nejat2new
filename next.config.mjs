/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'dl.dropboxusercontent.com',
      }
    ],
  },
  webpack: (config, { isServer }) => {
    config.ignoreWarnings = config.ignoreWarnings || [];
    config.ignoreWarnings.push(
      /require.extensions is not supported by webpack./,
      /Critical dependency: require function is used in a way in which dependencies cannot be statically extracted/
    );
    return config;
  },
};

export default nextConfig;
