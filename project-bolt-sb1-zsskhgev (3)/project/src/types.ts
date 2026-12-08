export type Location = 'inside' | 'outside';

export interface Room {
  id: string;
  name: string;
  location: Location;
  done: boolean;
}

export interface Task {
  id: string;
  roomId: string;
  name: string;
  done: boolean;
  length: number | '';
  width: number | '';
  height: number | '';
  materials: Material[];
}

export interface Material {
  id: string;
  name: string;
  unit: string;
  perM2: number | null;
  fixedQty: number;
  useWall: boolean;
  purchased: boolean;
}