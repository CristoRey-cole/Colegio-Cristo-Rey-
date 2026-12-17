import preescolarData from './preescolar.json';
import primariaData from './primaria.json';
import { Mission, NivelVisual } from '../types/game';

export const PREESCOLAR_MISSIONS = preescolarData as Mission[];
export const PRIMARIA_MISSIONS = primariaData as Mission[];

export const ALL_MISSIONS: Mission[] = [
  ...PREESCOLAR_MISSIONS,
  ...PRIMARIA_MISSIONS,
];

export function getMissionsByNivel(nivel: NivelVisual): Mission[] {
  return ALL_MISSIONS.filter((m) => m.nivelVisual === nivel);
}

export function getMissionById(id: string): Mission | undefined {
  return ALL_MISSIONS.find((m) => m.id === id);
}
