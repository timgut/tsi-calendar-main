import type { NextConfig } from "next";
//serving all image urls, this is safe so long as we control all of our urls which we do from admin
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;