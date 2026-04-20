export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  family: string;
  conservationStatus: 'LC' | 'NT' | 'VU' | 'EN' | 'CR' | 'EW' | 'EX';
  coatPatterns: string[];
  description: string;
  imageUrl: string;
  color: string;
}

export interface CameraTrap {
  id: string;
  name: string;
  lat: number;
  lng: number;
  location: string;
  installationDate: string;
  lastCheck: string;
  status: 'active' | 'maintenance' | 'inactive';
  totalCaptures: number;
  habitat: string;
}

export interface Sighting {
  id: string;
  speciesId: string;
  cameraTrapId: string;
  date: string;
  time: string;
  lat: number;
  lng: number;
  imageUrl: string;
  thumbnailUrl: string;
  confidence: number;
  coatNotes: string;
  behaviorNotes: string;
  weatherCondition: 'clear' | 'cloudy' | 'rain' | 'fog';
  temperature?: number;
  individualCount: number;
  gender?: 'male' | 'female' | 'unknown';
  ageClass?: 'adult' | 'juvenile' | 'cub' | 'unknown';
  notes: string;
  tags: string[];
}

export interface SightingFormData {
  speciesId: string;
  cameraTrapId: string;
  date: string;
  time: string;
  lat: string;
  lng: string;
  imageUrl: string;
  confidence: number;
  coatNotes: string;
  behaviorNotes: string;
  weatherCondition: 'clear' | 'cloudy' | 'rain' | 'fog';
  temperature: string;
  individualCount: number;
  gender: 'male' | 'female' | 'unknown';
  ageClass: 'adult' | 'juvenile' | 'cub' | 'unknown';
  notes: string;
  tags: string;
}

export type FilterState = {
  speciesId: string;
  cameraTrapId: string;
  startDate: string;
  endDate: string;
  confidence: number;
  weatherCondition: string;
};
