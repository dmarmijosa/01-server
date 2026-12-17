const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { test } = require("node:test");
const { io } = require("socket.io-client");

function launchServer(context, extraEnv = {}) {
  const child = spawn(process.execPath, ["dist/index.js"], {
    env: { ...process.env, PORT: "0", ...extraEnv },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const closed = once(child, "close");
  context.after(async () => {
    child.kill();
    await closed;
  });
  return { child, closed };
}

async function startServer(context) {
  const { child, closed } = launchServer(context);
  const ready = (async () => {
    let output = "";
    for await (const chunk of child.stdout.iterator({ destroyOnReturn: false })) {
      output += chunk.toString();
      const match = output.match(/SERVIDOR CORRIENDO EN EL PUERTO (\d+)/);
      if (match) return Number(match[1]);
    }
    throw new Error("El servidor se cerró antes de anunciar el puerto");
  })();
  const port = await Promise.race([
    ready,
    closed.then(([exitCode]) => { throw new Error(`El servidor salió con código ${exitCode}`); }),
  ]);
  assert.ok(port > 0);
  return `http://127.0.0.1:${port}`;
}

test("el puerto anunciado acepta solicitudes HTTP de inmediato", { timeout: 5000 }, async (context) => {
  const baseUrl = await startServer(context);
  const response = await fetch(`${baseUrl}/mensajes`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, msg: "Todo esta bien" });
});

test("el servidor compilado conserva el flujo Socket.IO y el listado HTTP", { timeout: 5000 }, async (context) => {
  const baseUrl = await startServer(context);
  const client = io(baseUrl, { autoConnect: false, reconnection: false });
  context.after(() => client.disconnect());
  const connected = once(client, "connect");
  client.connect();
  await connected;
  const acknowledgement = await client.timeout(1500).emitWithAck("configurar-usuario", { nombre: "Ana" });
  assert.equal(acknowledgement.ok, true);
  const response = await fetch(`${baseUrl}/usuarios/detalle`);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).clientes.map((clientInfo) => clientInfo.nombre), ["Ana"]);
  const received = once(client, "mensaje-nuevo");
  const message = { de: "Ana", cuerpo: "Hola" };
  client.emit("mensaje", message);
  assert.deepEqual(await received, [message]);
  client.disconnect();
});

test("un puerto inválido finaliza sin anunciar que el servicio está listo", { timeout: 5000 }, async (context) => {
  const { child, closed } = launchServer(context, { PORT: "abc" });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => { stdout += chunk; });
  child.stderr.on("data", (chunk) => { stderr += chunk; });
  const [exitCode] = await closed;
  assert.equal(exitCode, 1);
  assert.doesNotMatch(stdout, /SERVIDOR CORRIENDO/);
  assert.match(stderr, /PORT debe ser un entero/);
});
