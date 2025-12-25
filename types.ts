
export interface BreedInfo {
  name: string;
  species: string;
  origin: string;
  characteristics: string[];
  bestUses: string[];
  climateAdaptability: string;
  lifespan: string;
  description: string;
  funFact: string;
  feedingManagement: string;
  expertNotes: string;
  breedStandards?: {
    maleWeight: string;
    femaleWeight: string;
    maleHeight: string;
    femaleHeight: string;
    frameSize: string;
  };
}

export interface BreedingAdvice {
  compatibilityScore: number;
  expectedTraits: string[];
  pros: string[];
  cons: string[];
  reproductionAdvice: string;
}

export interface NewbornCareData {
  species: string;
  immediateActions: string[];
  feedingSchedule: string;
  housingRequirements: string;
  healthWatch: string[];
  proTips: string;
}

export interface HealthRecord {
  id: string;
  animalId: string;
  species: string;
  type: 'Vaccination' | 'Deworming' | 'Ailment' | 'Treatment' | 'Other';
  date: string;
  details: string;
  medication?: string;
}

export enum AppTab {
  SCANNER = 'scanner',
  BREEDING_LAB = 'breeding_lab',
  WIKI = 'wiki',
  DASHBOARD = 'dashboard',
  VET_FINDER = 'vet_finder',
  NEWBORN_CARE = 'newborn_care',
  HEALTH_RECORDS = 'health_records',
  SECURITY = 'security'
}
