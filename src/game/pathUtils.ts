import { BuildingType } from "../models/buildingType";
import { Position } from "../models/position";
import { Tile } from "../models/tile";

export function getNearestFlower(x: number, y: number, grid: Tile[][]) {
  const startX = Math.round(x);
  const startY = Math.round(y);

  const queue: Position[] = [{ x: startX, y: startY }];
  const visited = new Set<string>();
  visited.add(`${startX},${startY}`);

  const directions = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
    { dx: -1, dy: -1 },
    { dx: 1, dy: -1 },
    { dx: -1, dy: 1 },
    { dx: 1, dy: 1 },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;

    // Vérifier les limites
    const row = grid[current.x];
    if (!row || current.y < 0 || current.y >= row.length) continue;

    const tile = row[current.y];
    if (tile?.building?.type === BuildingType.FLOWER) {
      return { x: current.x, y: current.y };
    }

    // Ajouter les voisins
    for (const dir of directions) {
      const nextX = current.x + dir.dx;
      const nextY = current.y + dir.dy;
      const key = `${nextX},${nextY}`;

      if (visited.has(key)) continue;
      visited.add(key);

      // Vérifier les limites
      const nextRow = grid[nextX];
      if (!nextRow || nextY < 0 || nextY >= nextRow.length) continue;

      // Obstacle = bâtiment (sauf fleur)
      const nextTile = nextRow[nextY];
      if (nextTile?.building && nextTile.building.type !== BuildingType.FLOWER)
        continue;

      // Diagonale : empêcher de couper les coins
      if (dir.dx !== 0 && dir.dy !== 0) {
        const tile1 = grid[current.x + dir.dx]?.[current.y];
        const tile2 = grid[current.x]?.[current.y + dir.dy];
        if (tile1?.building || tile2?.building) continue;
      }

      queue.push({ x: nextX, y: nextY });
    }
  }

  return null;
}

export function getPath(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  grid: Tile[][],
): Position[] | null {
  // Garder le point de départ flottant, arrondir pour A*
  const gridStartX = Math.floor(startX);
  const gridStartY = Math.floor(startY);

  interface Node {
    x: number;
    y: number;
    g: number;
    f: number;
    parent: Node | null;
  }

  const heuristic = (x: number, y: number) =>
    Math.abs(x - endX) + Math.abs(y - endY);

  const openList: Node[] = [
    {
      x: gridStartX,
      y: gridStartY,
      g: 0,
      f: heuristic(gridStartX, gridStartY),
      parent: null,
    },
  ];
  const closed = new Set<string>();

  const directions = [
    { dx: 0, dy: -1, cost: 1 },
    { dx: 0, dy: 1, cost: 1 },
    { dx: -1, dy: 0, cost: 1 },
    { dx: 1, dy: 0, cost: 1 },
    { dx: -1, dy: -1, cost: 1.414 },
    { dx: 1, dy: -1, cost: 1.414 },
    { dx: -1, dy: 1, cost: 1.414 },
    { dx: 1, dy: 1, cost: 1.414 },
  ];

  while (openList.length > 0) {
    // Trouver le nœud avec le plus petit f
    openList.sort((a, b) => a.f - b.f);
    const current = openList.shift()!;

    // Arrivé à destination
    if (current.x === endX && current.y === endY) {
      const path: Position[] = [];
      let node: Node | null = current;
      while (node) {
        path.unshift({ x: node.x, y: node.y });
        node = node.parent;
      }
      // Remplacer le premier point par la position flottante d'origine
      path[0] = { x: startX, y: startY };
      // Si on est déjà sur la bonne case, ajouter la destination exacte
      if (path.length === 1) {
        path.push({ x: endX, y: endY });
      }
      return path;
    }

    closed.add(`${current.x},${current.y}`);

    for (const dir of directions) {
      const nextX = current.x + dir.dx;
      const nextY = current.y + dir.dy;
      const key = `${nextX},${nextY}`;

      // Vérifier les limites (grid[x][y])
      const row = grid[nextX];
      if (!row || nextY < 0 || nextY >= row.length) continue;

      // Obstacle = bâtiment (sauf si c'est la destination)
      const tile = row[nextY];
      const isDestination = nextX === endX && nextY === endY;
      if (tile?.building && !isDestination) continue;

      // Diagonale : empêcher de couper les coins entre deux bâtiments
      if (dir.dx !== 0 && dir.dy !== 0) {
        const tile1 = grid[current.x + dir.dx]?.[current.y];
        const tile2 = grid[current.x]?.[current.y + dir.dy];
        if (tile1?.building || tile2?.building) continue;
      }

      if (closed.has(key)) continue;

      const g = current.g + dir.cost;
      const f = g + heuristic(nextX, nextY);

      const existing = openList.find((n) => n.x === nextX && n.y === nextY);
      if (existing) {
        if (g < existing.g) {
          existing.g = g;
          existing.f = f;
          existing.parent = current;
        }
      } else {
        openList.push({ x: nextX, y: nextY, g, f, parent: current });
      }
    }
  }

  return null;
}

export function getCatmullRomPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  t: number, // t est compris entre 0 et 1 (ex: 0.1 pour 1/10ème)
): { x: number; y: number } {
  const t2 = t * t;
  const t3 = t2 * t;

  const x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * t +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);

  const y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * t +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);

  return { x, y };
}

export function createSmoothCurve(
  path: { x: number; y: number }[],
  stepsPerTile: number = 10,
): { x: number; y: number }[] {
  if (path.length < 2) return path;

  const smoothPath: { x: number; y: number }[] = [];

  // Pour que l'algorithme fonctionne sur les premiers et derniers points,
  // on duplique le point de départ et le point d'arrivée.
  const pts = [path[0], ...path, path[path.length - 1]];

  // On boucle sur tous les segments du chemin
  for (let i = 1; i < pts.length - 2; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i]; // Point de départ du segment actuel
    const p2 = pts[i + 1]; // Point d'arrivée du segment actuel
    const p3 = pts[i + 2];

    // On génère les points intermédiaires (les dixièmes)
    for (let j = 0; j < stepsPerTile; j++) {
      const t = j / stepsPerTile; // Donne 0.0, 0.1, 0.2, 0.3...
      smoothPath.push(getCatmullRomPoint(p0!, p1!, p2!, p3!, t));
    }
  }

  // On n'oublie pas d'ajouter la destination finale exacte pour terminer
  smoothPath.push(path[path.length - 1]!);

  return smoothPath;
}
