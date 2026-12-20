import type { NextConfig } from 'next';
import { basePath } from './lib/site';

const config: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  turbopack: { root: process.cwd() },
  images: { unoptimized: true },
};

export default config;
