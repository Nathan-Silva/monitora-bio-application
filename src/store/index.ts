import { create } from 'zustand';
import { Sighting, FilterState } from '../types';
import { SIGHTINGS, SPECIES, CAMERA_TRAPS } from '../data/mockData';

interface AppStore {
  sightings: Sighting[];
  filters: FilterState;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  addSighting: (sighting: Sighting) => void;
  filteredSightings: () => Sighting[];
}

const defaultFilters: FilterState = {
  speciesId: '',
  cameraTrapId: '',
  startDate: '',
  endDate: '',
  confidence: 0,
  weatherCondition: '',
};

export const useAppStore = create<AppStore>((set, get) => ({
  sightings: SIGHTINGS,
  filters: defaultFilters,

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  resetFilters: () => set({ filters: defaultFilters }),

  addSighting: (sighting) =>
    set((state) => ({ sightings: [sighting, ...state.sightings] })),

  filteredSightings: () => {
    const { sightings, filters } = get();
    return sightings.filter((s) => {
      if (filters.speciesId && s.speciesId !== filters.speciesId) return false;
      if (filters.cameraTrapId && s.cameraTrapId !== filters.cameraTrapId) return false;
      if (filters.startDate && s.date < filters.startDate) return false;
      if (filters.endDate && s.date > filters.endDate) return false;
      if (filters.confidence && s.confidence < filters.confidence) return false;
      if (filters.weatherCondition && s.weatherCondition !== filters.weatherCondition) return false;
      return true;
    });
  },
}));

export { SPECIES, CAMERA_TRAPS };
