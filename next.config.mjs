/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: { '/api/library': ['./library/**/*'] },
  async rewrites() {
    return [
      {source:'/allmacorp',destination:'/api/library?asset=index.html'},
      {source:'/allmacorp/:asset',destination:'/api/library?asset=:asset'}
    ];
  },
  reactStrictMode: true,
};
export default nextConfig;
