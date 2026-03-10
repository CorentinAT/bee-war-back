import { Server, Socket } from "socket.io";
import { gameManager } from "../game/gameManager";
import { BuildingType } from "../models/buildingType";
import { EntityType } from "../models/entityType";

export const setupGameSocket = (io: Server) => {
  // 1. Gestion des connexions et événements
  io.on("connection", (socket: Socket) => {
    console.log(`🎮 Joueur connecté au jeu: ${socket.id}`);

    // On ajoute le joueur dans notre mémoire
    gameManager.addPlayer(socket.id);

    socket.on(
      "place-building",
      (data: { type: BuildingType; x: number; y: number }) => {
        gameManager.placeBuilding(data.type, data.x, data.y, socket.id);
      },
    );

    socket.on(
      "place-entity",
      (data: { type: EntityType; x: number; y: number }) => {
        gameManager.placeEntity(data.type, data.x, data.y, socket.id);
      },
    );

    // Quand le joueur quitte
    socket.on("disconnect", () => {
      console.log(`🎮 Joueur déconnecté: ${socket.id}`);
      gameManager.removePlayer(socket.id);
    });
  });

  // 2. LA BOUCLE DE JEU (Game Loop / Tickrate)
  // On envoie l'état complet du jeu à tout le monde 10 fois par seconde
  const TICK_RATE = 1000 / 30;

  setInterval(() => {
    gameManager.moveEntities();
    const state = gameManager.getGameState();

    io.emit("game_state_update", state);
  }, TICK_RATE);
};
