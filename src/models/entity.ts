import { EntityType } from "./entityType";
import { Position } from "./position";

export interface Entity {
  id: number;
  type: EntityType;
  position: Position;
}
