import type { NextConfig } from "next";
import path from "node:path";

const config: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../.."),
  transpilePackages: ["@flashdeck/srs", "@flashdeck/db", "@flashdeck/cards"],
  serverExternalPackages: ["better-sqlite3", "pg"],
};

export default config;
