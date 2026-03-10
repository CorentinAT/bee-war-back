import http from "http";
import { Server } from "socket.io";
import app from "./app";
import { setupGameSocket } from "./sockets/game.socket";

const PORT = process.env.PORT || 3000;

// 1. Création du serveur HTTP basé sur Express
const server = http.createServer(app);

// 2. Initialisation de Socket.io sur le même serveur HTTP
const io = new Server(server, {
  cors: {
    origin: "*", // À restreindre en production (ex: 'http://localhost:5173')
    methods: ["GET", "POST"],
  },
});

// 3. Configuration des modules WebSockets
setupGameSocket(io);

// 4. Démarrage du serveur
server.listen(PORT, () => {
  console.log(`🚀 Serveur HTTP en écoute sur http://localhost:${PORT}`);
  console.log(`🌐 WebSockets activés et prêts à recevoir des connexions.`);
});
