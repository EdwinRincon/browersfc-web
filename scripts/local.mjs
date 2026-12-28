/**
 * Runs the whole project on this computer: database, API and website.
 * `pnpm local help` lists the commands.
 */
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { createInterface } from "node:readline";
import { createInterface as createPrompt } from "node:readline/promises";
import { fileURLToPath } from "node:url";

const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API_DIR = path.resolve(process.env.API_DIR ?? path.join(WEB_DIR, "../browersfc-rest-api"));
const IS_WINDOWS = process.platform === "win32";
const API_BINARY = path.join(tmpdir(), `browersfc-api-local${IS_WINDOWS ? ".exe" : ""}`);

const WEB_PORT = 4200;
const API_PORT = 5050;
const API_START_TIMEOUT_MS = 30_000;

const NOTIFICATIONS_KEY = "secrets/dev/vapid_private_key.txt";
const API_ENV = {
  // Without it, debug mode logs every query
  LOG_LEVEL: "WARN",
  VAPID_PRIVATE_KEY_FILE: NOTIFICATIONS_KEY,
  ...process.env,
  PORT: String(API_PORT),
};

const HELP = `
  pnpm local                  Arranca todo. Ctrl+C lo para.
  pnpm local admin <correo>   Crea tu enlace de administrador.
  pnpm local stop             Apaga la base de datos. Los datos se conservan.
  pnpm local reset            Borra la base de datos local para empezar de cero.
`;

/** Failure with a message for the user, shown without a stack trace. */
class LocalError extends Error {}

const step = (message) => console.log(`\n▸ ${message}`);

function run(command, args, failure) {
  const { status } = spawnSync(command, args, { cwd: API_DIR, env: API_ENV, stdio: "inherit" });
  if (status !== 0) throw new LocalError(failure);
}

function compose(...args) {
  run(
    "docker",
    ["compose", "-f", "docker-compose.dev.yml", ...args],
    "Docker ha fallado. ¿Está abierto Docker Desktop?",
  );
}

function requireApiSetup() {
  const required = {
    "docker-compose.dev.yml": "No encuentro la API. Indica su carpeta en la variable API_DIR",
    ".env.development": 'Falta la configuración de la API (README, "Quick Start")',
    "docs/docs.go": "Falta generar docs/: swag init -g server/server.go --output docs",
  };
  for (const [file, message] of Object.entries(required)) {
    if (!existsSync(path.join(API_DIR, file))) throw new LocalError(`${message}.\n  ${API_DIR}`);
  }
}

/** Creates the key that signs the notifications, only the first time. */
function createNotificationsKey() {
  const file = path.join(API_DIR, NOTIFICATIONS_KEY);
  if (existsSync(file)) return;
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, randomBytes(32).toString("base64"), { mode: 0o600 });
}

function startDatabase() {
  step("Base de datos");
  compose("up", "-d", "--wait");
}

function buildApi() {
  step("Compilando la API");
  run("go", ["build", "-o", API_BINARY, "./cmd/browersfc"], "La API no compila.");
}

function isListening(port) {
  return new Promise((resolve) => {
    const socket = connect({ port, host: "localhost" });
    socket.once("error", () => resolve(false));
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
  });
}

async function requireFreePorts() {
  for (const port of [API_PORT, WEB_PORT]) {
    if (await isListening(port)) {
      throw new LocalError(
        `El puerto ${port} está ocupado. ¿Ya está todo arrancado en otra terminal?`,
      );
    }
  }
}

function startApi() {
  const api = spawn(API_BINARY, [], {
    cwd: API_DIR,
    stdio: ["ignore", "pipe", "inherit"],
    env: API_ENV,
  });
  createInterface({ input: api.stdout }).on("line", (line) => {
    // Leaves out the list of routes that Gin prints in debug mode
    if (/\blevel\b/.test(line)) console.log(`[api] ${line}`);
  });
  return api;
}

function startWeb() {
  const next = path.join(WEB_DIR, "node_modules/next/dist/bin/next");
  return spawn(process.execPath, [next, "dev", "--port", String(WEB_PORT)], {
    cwd: WEB_DIR,
    stdio: "inherit",
  });
}

function stopProcess(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  // Next.js runs its server in a child process, which Windows would leave running
  if (IS_WINDOWS) spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"]);
  else child.kill();
}

async function waitForApi(api) {
  const deadline = Date.now() + API_START_TIMEOUT_MS;
  while (!(await isListening(API_PORT))) {
    if (api.exitCode !== null || Date.now() > deadline) {
      throw new LocalError("La API no ha arrancado. El motivo está en las líneas [api].");
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

async function start() {
  await requireFreePorts();
  startDatabase();
  buildApi();
  step("Datos de prueba (solo si la base de datos está vacía)");
  run(API_BINARY, ["-seed"], "No se han podido cargar los datos de prueba.");

  step("API y web");
  const children = [startApi()];
  let stopping = false;
  const stopAll = () => {
    stopping = true;
    children.forEach(stopProcess);
  };
  // Ctrl+C also reaches the children, but closing them here covers the other signals
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, stopAll);

  try {
    await waitForApi(children[0]);
    if (stopping) return;
    children.push(startWeb());
    console.log(`\n  Web: http://localhost:${WEB_PORT}   (Ctrl+C para parar)`);
    console.log("  Para entrar al panel la primera vez: pnpm local admin <correo>\n");
    await Promise.race(
      children.map((child) => new Promise((resolve) => child.once("exit", resolve))),
    );
    if (!stopping) throw new LocalError("La API o la web se han cerrado. Lo paro todo.");
  } finally {
    stopAll();
  }
}

function inviteAdmin(email) {
  if (!email) throw new LocalError("Falta el correo: pnpm local admin <correo>");
  startDatabase();
  buildApi();
  run(API_BINARY, ["-invite-admin", email], "No se ha podido crear el enlace.");
}

async function reset() {
  const prompt = createPrompt({ input: process.stdin, output: process.stdout });
  const answer = await prompt.question(
    "Se borrarán todos los datos locales, también tu acceso de administrador. Escribe «borrar» para seguir: ",
  );
  prompt.close();
  if (answer.trim().toLowerCase() !== "borrar") {
    console.log("No se ha borrado nada.");
    return;
  }
  compose("down", "--volumes");
  console.log("\nListo. «pnpm local» la crea de nuevo con datos de prueba.");
}

const [command = "start", argument] = process.argv.slice(2);
const commands = {
  start,
  admin: () => inviteAdmin(argument),
  stop: () => compose("stop"),
  reset,
};

try {
  if (Object.hasOwn(commands, command)) {
    requireApiSetup();
    createNotificationsKey();
    await commands[command]();
  } else {
    console.log(HELP);
    if (command !== "help") process.exitCode = 1;
  }
} catch (error) {
  if (!(error instanceof LocalError)) throw error;
  console.error(`\n✖ ${error.message}`);
  process.exitCode = 1;
}
