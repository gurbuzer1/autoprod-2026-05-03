// Next.js configuration for ContextKit
// Most behaviour is handled by defaults; extend here as needed.
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Enforce strict TypeScript and ESLint checks during builds
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
}

export default nextConfig
