import { SERVER_CONFIG } from "./config/server-config";
import indexHtml from "../public/index.html";
import { generateUuid } from "./utils/generate-uuid";
import type { WebSocketData } from "./types";
import { handleGetParties, handleMessage } from "./handler/message.handler";
import { partyService } from "./services/party.service";

export const createServer = () => {
  const server = Bun.serve<WebSocketData>({
    port: SERVER_CONFIG.port,

    routes: {
      "/": indexHtml,
    },

    fetch(req, server) {
      // identificar nuestros clientes
      const clientId = generateUuid();

      const upgraded = server.upgrade(req, {
        data: {
          clientId,
        },
      });

      if (upgraded) {
        return undefined;
      }

      return new Response("Upgrade failed", { status: 500 });
    },
    websocket: {
      open(ws) {
        console.log(`Client ${ws.data.clientId} connected`);

        // suscribirse a un canal ni bien se conecte el cliente
        ws.subscribe(SERVER_CONFIG.defaultChannelName);


        // enviar la lista de partidos al cliente

        const responseString = JSON.stringify(handleGetParties());

        ws.send(responseString);
      },

      message(ws, message: string) {
        console.log({ message });

        const response = handleMessage(message);
        const responseString = JSON.stringify(response);

        if (response.type === "ERROR") {
          // el error se lo mandamos solo al cliente que lo envió, no a todos
          ws.send(responseString);
          return;
        }

        if (response.type === "PARTIES_LIST") {
          ws.send(responseString);
          return;
        }

        ws.send(responseString);
        ws.publish(SERVER_CONFIG.defaultChannelName, responseString);
      },

      close(ws, code, message) {
        console.log(`Client ${ws.data.clientId} disconnected`);

        // desuscribirse del canal ni bien se desconecte el cliente, hacemo limpieza del lado del servidor
        // aunque en teoría el cliente se desuscribe automáticamente, es buena práctica hacerlo manualmente
        ws.unsubscribe(SERVER_CONFIG.defaultChannelName);
      },
      // drain(ws) {
      //   console.log({ ws });
      // },
    },
  });

  return server;
};
