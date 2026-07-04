import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Épingle la racine Turbopack sur ce dossier (plusieurs lockfiles détectés).
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
