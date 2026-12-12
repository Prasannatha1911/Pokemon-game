export type AreaId = 'lab' | 'forest' | 'temple' | 'ruins' | 'lake' | 'celestial';

export type FragmentId = 'existence' | 'identity' | 'choice' | 'responsibility' | 'meaning';

export type GameScreen =
  | 'TITLE'
  | 'CHARACTER_CREATE'
  | 'PLAYING'
  | 'CERTIFICATE'
  | 'BIRTHDAY_LETTER';

export type TrainerAvatarId = 'astra' | 'kael' | 'ren' | 'lyra';
export type HairstyleId = 'spiky' | 'bob' | 'long' | 'parted';
export type HatStyleId = 'cap' | 'beanie' | 'sunhat' | 'none';
export type OutfitStyleId = 'ranger' | 'scholar' | 'voyager';
export type StarterPokemonId = 'pikachu' | 'eevee' | 'charmander' | 'bulbasaur' | 'squirtle' | 'riolu';
export type FavoritePokemonId =
  | 'mewtwo'
  | 'lucario'
  | 'zoroark'
  | 'dialga'
  | 'psyduck'
  | 'arceus'
  | 'mimikyu'
  | 'pikachu'
  | 'eevee';

export interface TrainerProfile {
  name: string;
  avatarId: TrainerAvatarId;
  hairstyle: HairstyleId;
  hairColor: string;
  hatStyle: HatStyleId;
  outfitStyle: OutfitStyleId;
  outfitColor: string;
  starterId: StarterPokemonId;
  favoriteId: FavoritePokemonId;
  bio: string;
}

export interface PuzzleOption {
  id: 'A' | 'B' | 'C';
  text: string;
  isPreferred?: boolean;
  feedbackTitle: string;
  feedbackBody: string;
  scoreBonus: number;
}

export interface BonusQuestion {
  title: string;
  prompt: string;
  options: PuzzleOption[];
  hints: [string, string];
}

export interface DialogueEntry {
  speaker: string;
  speakerRole?: string;
  pokemonId?: string;
  text: string;
}

export interface WorldClue {
  id: string;
  title: string;
  kind: 'record' | 'echo' | 'clock' | 'tablet' | 'reflection' | 'group_a' | 'group_b';
  x: number;
  y: number;
  dialogue: DialogueEntry[];
}

export interface AreaConfig {
  id: AreaId;
  order: number;
  name: string;
  shortName: string;
  theme: string;
  philosopher: string;
  fragmentId?: FragmentId;
  fragmentName?: string;
  legendaryId: string;
  legendaryName: string;
  accentColor: string;
  accentSoft: string;
  bgTint: string;
  description: string;
  objective: string;
  spawnX: number;
  spawnY: number;
  legendaryX: number;
  legendaryY: number;
  introDialogue: DialogueEntry[];
  clues: WorldClue[];
  encounterDialogue: DialogueEntry[];
  puzzle?: {
    title: string;
    question: string;
    allowExplanation?: boolean;
    explanationPrompt?: string;
    enforcePreferred?: boolean;
    options: PuzzleOption[];
    hints: [string, string];
    afterSummary: string;
  };
  bonusQuestion?: BonusQuestion;
}

export interface TrialRecord {
  areaId: AreaId;
  selectedOptionId: 'A' | 'B' | 'C';
  explanation?: string;
  bonusOptionId?: 'A' | 'B' | 'C';
  hintsUsed: number;
  completedAt: string;
}

export interface AudioSettings {
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export interface SaveData {
  version: number;
  trainer: TrainerProfile;
  currentArea: AreaId;
  completedAreas: AreaId[];
  collectedFragments: FragmentId[];
  inspectedClues: string[];
  trialRecords: Partial<Record<AreaId, TrialRecord>>;
  arceusCompleted: boolean;
  score: number;
  totalHintsUsed: number;
  tutorialSeen: boolean;
  certificateUnlocked: boolean;
  letterUnlocked: boolean;
  completionDate?: string;
  signatures: string[];
  audio: AudioSettings;
  updatedAt: string;
}

export interface NearbyInteractable {
  id: string;
  label: string;
  kind: 'clue' | 'legendary' | 'portal';
}
