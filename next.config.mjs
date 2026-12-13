/** @type {import('next').NextConfig} */
const basePath = "/ThaLiPU";

const nextConfig = {
  output: "export",
  basePath,
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  reactStrictMode: true,
  devIndicators: false,
};

export default nextConfig;
