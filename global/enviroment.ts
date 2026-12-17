const configuredPort = process.env.PORT;
const parsedPort = configuredPort === undefined ? 3000 : Number(configuredPort);

if (configuredPort?.trim() === "" || !Number.isInteger(parsedPort) || parsedPort < 0 || parsedPort > 65535) {
  throw new Error("PORT debe ser un entero entre 0 y 65535");
}

export const SERVER_PORT = parsedPort;
