import { cpSync, existsSync } from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const root = process.cwd();
const standalone = path.join(root, ".next/standalone");
const nested = path.join(standalone, "apps/web/server.js");
const flat = path.join(standalone, "server.js");
const server = existsSync(flat) ? flat : nested;
const appDir = path.dirname(server);
cpSync(path.join(root, ".next/static"), path.join(appDir, ".next/static"), {
  recursive: true,
});
const pub = path.join(root, "public");
if (existsSync(pub)) cpSync(pub, path.join(appDir, "public"), { recursive: true });
const child = spawn(process.execPath, [server], {
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "production",
    PORT: process.env.PORT ?? "3000",
    HOSTNAME: "0.0.0.0",
  },
});
child.on("exit", (code) => process.exit(code ?? 0));
