import { Building } from "./building";
import { TileType } from "./tileType";

export interface Tile {
  type: TileType;
  building?: Building;
}
