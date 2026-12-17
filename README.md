# Socket-server

Servidor de ejemplo de chat en tiempo real con TypeScript, Express y Socket.IO.
Está pensado para desarrollo local: no incluye autenticación.

## Arranque local

Requiere Node.js 22 o 24.

```sh
npm ci
npm run build
npm start
```

Por defecto escucha en el puerto 3000. Usa `PORT=4000 npm start` para cambiarlo
o `PORT=0 npm start` para que el sistema asigne un puerto disponible.
El terminal indica el puerto real cuando el servidor ya está escuchando.

```sh
curl http://localhost:3000/mensajes
npm test
```

Las pruebas compilan TypeScript y arrancan el servidor con puertos efímeros.
Comprueban el inicio, la respuesta HTTP y el flujo de usuarios y mensajes
con un cliente Socket.IO real.
