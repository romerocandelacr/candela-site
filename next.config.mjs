/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [{ source: '/allmacorp', destination: '/allmacorp/index.html' }];
  },
  reactStrictMode: true,
};

export default nextConfig;
