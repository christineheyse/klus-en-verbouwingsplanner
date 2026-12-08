import type { Location } from '../types';

export interface MaterialTemplate {
  name: string;
  unit: string;
  perM2?: number;
  fixedQty?: number;
  useWall?: boolean;
}

export interface TaskTemplate {
  name: string;
  location: Location;
  materials: MaterialTemplate[];
}

export const ROOM_SUGGESTIONS: { name: string; location: Location }[] = [
  { name: 'Woonkamer', location: 'inside' },
  { name: 'Keuken', location: 'inside' },
  { name: 'Badkamer', location: 'inside' },
  { name: 'Slaapkamer', location: 'inside' },
  { name: 'Kinderkamer', location: 'inside' },
  { name: 'Zolder', location: 'inside' },
  { name: 'Kelder', location: 'inside' },
  { name: 'Garage', location: 'inside' },
  { name: 'Hal / overloop', location: 'inside' },
  { name: 'Tuin', location: 'outside' },
  { name: 'Terras', location: 'outside' },
  { name: 'Balkon', location: 'outside' },
  { name: 'Oprit', location: 'outside' },
  { name: 'Schutting', location: 'outside' },
  { name: 'Gevel', location: 'outside' },
  { name: 'Tuinhuis / schuur', location: 'outside' },
];

export const TASK_SUGGESTIONS: TaskTemplate[] = [
  {
    name: 'Muur schilderen',
    location: 'inside',
    materials: [
      { name: 'Muurverf', unit: 'liters', perM2: 0.14, useWall: true },
      { name: 'Grondverf', unit: 'liters', perM2: 0.12, useWall: true },
      { name: 'Afplaktape', unit: 'rollen', fixedQty: 2 },
      { name: 'Verfroller + bak', unit: 'stuks', fixedQty: 1 },
      { name: 'Kwasten', unit: 'stuks', fixedQty: 2 },
    ],
  },
  {
    name: 'Plafond verven',
    location: 'inside',
    materials: [
      { name: 'Plafondverf', unit: 'liters', perM2: 0.14 },
      { name: 'Verfroller (plafond)', unit: 'stuks', fixedQty: 1 },
      { name: 'Afplaktape', unit: 'rollen', fixedQty: 1 },
    ],
  },
  {
    name: 'Behangen',
    location: 'inside',
    materials: [
      { name: 'Behang', unit: 'rollen', perM2: 0.28, useWall: true },
      { name: 'Behanglijm', unit: 'kg', perM2: 0.08, useWall: true },
      { name: 'Behangspatel', unit: 'stuks', fixedQty: 1 },
    ],
  },
  {
    name: 'Laminaat leggen',
    location: 'inside',
    materials: [
      { name: 'Laminaat', unit: 'm²', perM2: 1.08 },
      { name: 'Ondervloer', unit: 'm²', perM2: 1 },
      { name: 'Plinten', unit: 'm', perM2: 0.35 },
      { name: 'Laminaatonderheid stelblokken', unit: 'stellen', fixedQty: 1 },
    ],
  },
  {
    name: 'Vloer tegelen',
    location: 'inside',
    materials: [
      { name: 'Tegels', unit: 'm²', perM2: 1.1 },
      { name: 'Tegellijm (flexibel)', unit: 'kg', perM2: 4 },
      { name: 'Voegmortel', unit: 'kg', perM2: 0.5 },
      { name: 'Tegelkruisjes', unit: 'stuks', fixedQty: 100 },
    ],
  },
  {
    name: 'Muur tegelen',
    location: 'inside',
    materials: [
      { name: 'Tegels', unit: 'm²', perM2: 1.1, useWall: true },
      { name: 'Tegellijm (flexibel)', unit: 'kg', perM2: 4.5, useWall: true },
      { name: 'Voegmortel', unit: 'kg', perM2: 0.6, useWall: true },
      { name: 'Tegelkruisjes', unit: 'stuks', fixedQty: 100 },
    ],
  },
  {
    name: 'Gipsplaten plaatsen',
    location: 'inside',
    materials: [
      { name: 'Gipsplaten', unit: 'm²', perM2: 1.1, useWall: true },
      { name: 'Metal-stud profiel', unit: 'm', perM2: 0.8, useWall: true },
      { name: 'Gipsplaatschroeven', unit: 'stuks', perM2: 10, useWall: true },
      { name: 'Afwerkplamuur', unit: 'kg', perM2: 0.4, useWall: true },
    ],
  },
  {
    name: 'Muur of plafond isoleren',
    location: 'inside',
    materials: [
      { name: 'Isolatiemateriaal', unit: 'm²', perM2: 1.05, useWall: true },
      { name: 'Dampremmende folie', unit: 'm²', perM2: 1, useWall: true },
      { name: 'Isolatietape', unit: 'rollen', fixedQty: 1 },
    ],
  },
  {
    name: 'Vloerbedekking leggen',
    location: 'inside',
    materials: [
      { name: 'Vloerbedekking', unit: 'm²', perM2: 1.1 },
      { name: 'Dubbelzijdig plakband', unit: 'rollen', fixedQty: 2 },
    ],
  },
  {
    name: 'Elektra uitbreiden',
    location: 'inside',
    materials: [
      { name: 'Elektrakabel (2,5 mm²)', unit: 'm', fixedQty: 15 },
      { name: 'Stopcontacten', unit: 'stuks', fixedQty: 2 },
      { name: 'Schakelaars', unit: 'stuks', fixedQty: 1 },
      { name: 'Inbouwdozen', unit: 'stuks', fixedQty: 3 },
    ],
  },
  {
    name: 'Deur plaatsen',
    location: 'inside',
    materials: [
      { name: 'Binnendeur', unit: 'stuks', fixedQty: 1 },
      { name: 'Deurframe', unit: 'stuks', fixedQty: 1 },
      { name: 'Hang- en sluitwerk', unit: 'stellen', fixedQty: 1 },
      { name: 'Montageschuim', unit: 'kits', fixedQty: 1 },
    ],
  },
  {
    name: 'Radiator plaatsen',
    location: 'inside',
    materials: [
      { name: 'Radiator', unit: 'stuks', fixedQty: 1 },
      { name: 'Bevestigingsset', unit: 'stellen', fixedQty: 1 },
      { name: 'Koppelingen en buizen', unit: 'm', fixedQty: 3 },
    ],
  },
  {
    name: 'Schutting plaatsen',
    location: 'outside',
    materials: [
      { name: 'Schuttingplanken', unit: 'm²', perM2: 1.05, useWall: true },
      { name: 'Palen', unit: 'stuks', fixedQty: 4 },
      { name: 'Schroeven (roestvrij)', unit: 'stuks', fixedQty: 60 },
      { name: 'Snelbeton', unit: 'kg', fixedQty: 80 },
    ],
  },
  {
    name: 'Schutting of gevel verven',
    location: 'outside',
    materials: [
      { name: 'Beits / gevelverf', unit: 'liters', perM2: 0.2, useWall: true },
      { name: 'Grondverf (hout)', unit: 'liters', perM2: 0.12, useWall: true },
      { name: 'Verfkwasten', unit: 'stuks', fixedQty: 2 },
    ],
  },
  {
    name: 'Terras tegelen',
    location: 'outside',
    materials: [
      { name: 'Buitentegels', unit: 'm²', perM2: 1.1 },
      { name: 'Tegeldragers / zandbed', unit: 'kg', fixedQty: 50 },
      { name: 'Voegmortel (buiten)', unit: 'kg', perM2: 0.6 },
    ],
  },
  {
    name: 'Gevel reinigen',
    location: 'outside',
    materials: [
      { name: 'Gevelreiniger', unit: 'liters', perM2: 0.3, useWall: true },
      { name: 'Borstel + telescoopsteel', unit: 'stuks', fixedQty: 1 },
      { name: 'Slangaansluiting / hogedrukker huren', unit: 'stuks', fixedQty: 1 },
    ],
  },
  {
    name: 'Dakgoot vervangen',
    location: 'outside',
    materials: [
      { name: 'Dakgoot', unit: 'm', fixedQty: 10 },
      { name: 'Gootenhaken', unit: 'stuks', fixedQty: 8 },
      { name: 'Zinkkit', unit: 'kits', fixedQty: 2 },
    ],
  },
];

export function findTemplate(name: string): TaskTemplate | undefined {
  return TASK_SUGGESTIONS.find((t) => t.name.toLowerCase() === name.toLowerCase());
}
