import { BuildingType } from "../models/buildingType";
import { Entity } from "../models/entity";
import { EntityType } from "../models/entityType";
import { Tile } from "../models/tile";
import { createSmoothCurve, getNearestFlower, getPath } from "./pathUtils";

function generateGrid(grid_size: number) {
  const grid: Tile[][] = [];
  for (let x = 0; x < grid_size; x++) {
    const row: Tile[] = [];
    for (let y = 0; y < grid_size; y++) {
      row.push({ type: Math.floor(Math.random() * 3) });
    }
    grid.push(row);
  }
  return grid;
}

// Définition de ce qu'est un Joueur
export interface Player {
  id: string;
}

class GameManager {
  // Notre "Base de données" en mémoire RAM
  private players: Map<string, Player> = new Map();
  private grid: Tile[][] = generateGrid(24);
  private entities: Entity[] = [];

  public addPlayer(id: string) {
    this.players.set(id, {
      id,
    });
  }

  // Supprimer un joueur
  public removePlayer(id: string) {
    this.players.delete(id);
  }

  public placeBuilding(
    type: BuildingType,
    x: number,
    y: number,
    playerId: string,
  ) {
    const row = this.grid[x];
    const tile = row?.[y];
    if (tile && !tile.building) {
      tile.building = { player: playerId, type };
    }
  }

  getNewEntityId() {
    for (let i = 0; i < this.entities.length; i++) {
      let existing = false;
      for (let entity of this.entities) {
        if (entity.id === i) {
          existing = true;
          break;
        }
      }
      if (!existing) return i;
    }
    return this.entities.length;
  }

  public placeEntity(type: EntityType, x: number, y: number, playerId: string) {
    const row = this.grid[x];
    const tile = row?.[y];
    if (
      tile &&
      tile.building?.type === BuildingType.HIVE &&
      tile.building?.player === playerId
    ) {
      this.entities.push({
        id: this.getNewEntityId(),
        type,
        position: { x, y },
      });
    }
  }

  public moveEntities() {
    for (let entity of this.entities) {
      const nearestFlower = getNearestFlower(
        Math.floor(entity.position.x),
        Math.floor(entity.position.y),
        this.grid,
      );
      if (nearestFlower) {
        // Si assez proche, snapper directement à la destination
        const dx = nearestFlower.x - entity.position.x;
        const dy = nearestFlower.y - entity.position.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 0.1) {
          entity.position.x = nearestFlower.x;
          entity.position.y = nearestFlower.y;
          continue;
        }

        const rawPath = getPath(
          entity.position.x,
          entity.position.y,
          nearestFlower.x,
          nearestFlower.y,
          this.grid,
        );
        if (rawPath && rawPath.length > 1) {
          const path = createSmoothCurve(rawPath);
          const nextTile = path[1];
          entity.position.x = nextTile!.x;
          entity.position.y = nextTile!.y;
        }
      }
    }
  }

  // Récupérer tout le plateau de jeu (pour l'envoyer aux clients)
  public getGameState() {
    // On convertit la Map en tableau pour que ce soit lisible en JSON par les clients
    return {
      players: Array.from(this.players.values()),
      grid: this.grid,
      entities: this.entities,
    };
  }
}

// On exporte une SEULE instance de cette classe (Singleton)
// Ainsi, tout le projet partage la même mémoire.
export const gameManager = new GameManager();
