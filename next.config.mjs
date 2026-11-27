import { fileURLToPath } from "node:url";

const nextConfig = {
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "upload.wikimedia.org" }],
  },
};

export default nextConfig;
