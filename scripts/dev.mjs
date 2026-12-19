import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";

const host = process.env.AGROOS_HOST || "127.0.0.1";
const rawPort = process.env.AGROOS_PORT || "3000";
const port = Number.parseInt(rawPort, 10);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`AgroOS could not start: AGROOS_PORT must be a valid port, received "${rawPort}".`);
  process.exit(1);
}

function ensurePortIsAvailable() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.unref();
    probe.once("error", (error) => reject(error));
    probe.listen({ host, port }, () => probe.close(resolve));
  });
}

try {
  await ensurePortIsAvailable();
} catch (error) {
  if (error && typeof error === "object" && "code" in error && error.code === "EADDRINUSE") {
    console.error(`AgroOS could not start: http://${host}:${port} is already in use. Stop the service using that port or set AGROOS_PORT to another port.`);
    process.exit(1);
  }
  throw error;
}

const nextCli = resolve(process.cwd(), "node_modules", "next", "dist", "bin", "next");
const child = spawn(process.execPath, [nextCli, "dev", "--hostname", host, "--port", String(port)], {
  env: process.env,
  stdio: "inherit",
});

let stopping = false;
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    stopping = true;
    child.kill(signal);
  });
}

child.once("error", (error) => {
  console.error(`AgroOS could not start the Next.js development server: ${error.message}`);
  process.exit(1);
});

child.once("exit", (code, signal) => {
  process.exit(stopping || signal ? 0 : (code ?? 1));
});
