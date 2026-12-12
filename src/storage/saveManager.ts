import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';
import { AudioSettings, SaveData, TrainerProfile } from '../types/game';

const STORAGE_KEY = 'pokemon_last_question_save_v1';

export const DEFAULT_TRAINER: TrainerProfile = {
  name: '',
  avatarId: 'astra',
  hairstyle: 'spiky',
  hairColor: '#1E293B',
  hatStyle: 'cap',
  outfitStyle: 'ranger',
  outfitColor: '#B91C1C',
  starterId: 'riolu',
  favoriteId: 'lucario',
  bio: 'Curious wanderer of the Unwritten Region.',
};

export const DEFAULT_AUDIO: AudioSettings = {
  muted: false,
  musicVolume: 0.35,
  sfxVolume: 0.5,
};

export function createInitialSave(trainer?: Partial<TrainerProfile>): SaveData {
  return {
    version: 1,
    trainer: { ...DEFAULT_TRAINER, ...trainer },
    currentArea: 'lab',
    completedAreas: [],
    collectedFragments: [],
    inspectedClues: [],
    trialRecords: {},
    arceusCompleted: false,
    score: 0,
    totalHintsUsed: 0,
    tutorialSeen: false,
    certificateUnlocked: false,
    letterUnlocked: false,
    signatures: [...BIRTHDAY_CONFIG.defaultSignatures],
    audio: { ...DEFAULT_AUDIO },
    updatedAt: new Date().toISOString(),
  };
}

export function loadSave(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.trainer) return null;
    return {
      ...createInitialSave(),
      ...parsed,
      trainer: { ...DEFAULT_TRAINER, ...parsed.trainer },
      audio: { ...DEFAULT_AUDIO, ...(parsed.audio || {}) },
      signatures:
        Array.isArray(parsed.signatures) && parsed.signatures.length > 0
          ? parsed.signatures
          : [...BIRTHDAY_CONFIG.defaultSignatures],
    };
  } catch {
    return null;
  }
}

export function persistSave(data: SaveData): void {
  try {
    const payload: SaveData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-browsing failures safely
  }
}

export function clearSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore safely
  }
}
