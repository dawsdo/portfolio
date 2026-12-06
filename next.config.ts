import type { NextConfig } from "next";

// No Content-Security-Policy on purpose: Next's inline runtime scripts and
// framer-motion's inline styles would force 'unsafe-inline' or a nonce pipeline,
// and the site has no user-generated content or dangerouslySetInnerHTML to defend.
const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  // The site is a single page now; old section routes keep working (308).
  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/experience", destination: "/#experience", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/projects", destination: "/#work", permanent: true },
      // The drone case study was removed; old links go to Collision CV.
      { source: "/projects/drone", destination: "/projects/collision-cv", permanent: true },
    ];
  },
};

export default nextConfig;
