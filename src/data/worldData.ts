import {
  AreaConfig,
  AreaId,
  FavoritePokemonId,
  FragmentId,
  HairstyleId,
  OutfitStyleId,
  StarterPokemonId,
  TrainerAvatarId,
} from '../types/game';

export const IMAGE_ASSETS = {
  titleBackdrop: '/src/assets/images/title_celestial_backdrop_1797095826107.jpg',
  letterSunset: '/src/assets/images/letter_starry_sunset_1797095827514.jpg',
  arceusSanctuary: '/src/assets/images/arceus_sanctuary_banner_1797095827946.jpg',
  certificateSeal: '/src/assets/images/certificate_seal_emblem_1797095826997.jpg',
  bgLab: '/src/assets/images/bg_mewtwo_lab_1797096772053.jpg',
  bgForest: '/src/assets/images/bg_zoroark_forest_1797096771954.jpg',
  bgTemple: '/src/assets/images/bg_dialga_temple_1797096773982.jpg',
  bgRuins: '/src/assets/images/bg_lucario_ruins_1797096772358.jpg',
  bgLake: '/src/assets/images/bg_psyduck_lake_1797096773205.jpg',
};

export const AREA_BACKGROUNDS: Record<AreaId, string> = {
  lab: IMAGE_ASSETS.bgLab,
  forest: IMAGE_ASSETS.bgForest,
  temple: IMAGE_ASSETS.bgTemple,
  ruins: IMAGE_ASSETS.bgRuins,
  lake: IMAGE_ASSETS.bgLake,
  celestial: IMAGE_ASSETS.arceusSanctuary,
};

export const SPRITE_ASSETS: Record<string, string> = {
  trainer: '/src/assets/images/sprite_trainer_anime_1797097242281.jpg',
  mewtwo: '/src/assets/images/sprite_mewtwo_anime_1797097244543.jpg',
  zoroark: '/src/assets/images/sprite_zoroark_anime_1797097244719.jpg',
  dialga: '/src/assets/images/sprite_dialga_anime_1797097244328.jpg',
  lucario: '/src/assets/images/sprite_lucario_anime_1797097244015.jpg',
  psyduck: '/src/assets/images/sprite_psyduck_anime_1797097244141.jpg',
};

export interface LevelInfo {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  progressPct: number;
  title: string;
}

export function getLevelInfo(totalScore: number): LevelInfo {
  const xpPerLevel = 90;
  const level = Math.max(1, Math.floor(totalScore / xpPerLevel) + 1);
  const currentXp = totalScore % xpPerLevel;
  const progressPct = Math.min(100, Math.round((currentXp / xpPerLevel) * 100));
  const title =
    level >= 10
      ? 'Mythic Philosopher'
      : level >= 7
      ? 'Aura Archivist'
      : level >= 4
      ? 'Fragment Seeker'
      : 'Rising Trainer';
  return {
    level,
    currentXp,
    nextLevelXp: xpPerLevel,
    progressPct,
    title,
  };
}

export const AVATAR_OPTIONS: {
  id: TrainerAvatarId;
  label: string;
  skinTone: string;
  eyeColor: string;
  tagline: string;
}[] = [
  { id: 'astra', label: 'Astra', skinTone: '#F1C7A6', eyeColor: '#3B82F6', tagline: 'Calm starlight observer' },
  { id: 'kael', label: 'Kael', skinTone: '#D6A17B', eyeColor: '#10B981', tagline: 'Curious trailblazer' },
  { id: 'ren', label: 'Ren', skinTone: '#E8BC98', eyeColor: '#6366F1', tagline: 'Quiet archivist' },
  { id: 'lyra', label: 'Lyra', skinTone: '#C68B5E', eyeColor: '#F59E0B', tagline: 'Bold wanderer' },
];

export const HAIRSTYLE_OPTIONS: { id: HairstyleId; label: string }[] = [
  { id: 'spiky', label: 'Spiky' },
  { id: 'bob', label: 'Layered Bob' },
  { id: 'long', label: 'Flowing' },
  { id: 'parted', label: 'Side Part' },
];

export const HAIR_COLORS = [
  { label: 'Obsidian', hex: '#1E293B' },
  { label: 'Chestnut', hex: '#5C3A21' },
  { label: 'Auburn', hex: '#9A3412' },
  { label: 'Silver', hex: '#94A3B8' },
  { label: 'Indigo', hex: '#312E81' },
  { label: 'Golden', hex: '#CA8A04' },
];

export const OUTFIT_STYLES: { id: OutfitStyleId; label: string; desc: string }[] = [
  { id: 'ranger', label: 'Ranger Jacket', desc: 'Weather-worn cloak and scarf' },
  { id: 'scholar', label: 'Archivist Coat', desc: 'High-collared field coat' },
  { id: 'voyager', label: 'Voyager Vest', desc: 'Light tunic for long roads' },
];

export const OUTFIT_COLORS = [
  { label: 'Crimson', hex: '#B91C1C' },
  { label: 'Cerulean', hex: '#0284C7' },
  { label: 'Emerald', hex: '#047857' },
  { label: 'Amber', hex: '#B45309' },
  { label: 'Plum', hex: '#6D28D9' },
  { label: 'Slate', hex: '#334155' },
];

export const STARTER_OPTIONS: {
  id: StarterPokemonId;
  name: string;
  type: string;
  color: string;
  note: string;
}[] = [
  { id: 'pikachu', name: 'Pikachu', type: 'Electric', color: '#FACC15', note: 'Bright spark beside every step' },
  { id: 'eevee', name: 'Eevee', type: 'Normal', color: '#C28B56', note: 'Endless paths of possibility' },
  { id: 'charmander', name: 'Charmander', type: 'Fire', color: '#F97316', note: 'Warm courage in quiet places' },
  { id: 'bulbasaur', name: 'Bulbasaur', type: 'Grass', color: '#22C55E', note: 'Patient wisdom and steady roots' },
  { id: 'squirtle', name: 'Squirtle', type: 'Water', color: '#38BDF8', note: 'Clear mind through shifting tides' },
  { id: 'riolu', name: 'Riolu', type: 'Fighting', color: '#60A5FA', note: 'Keen sense for aura and truth' },
];

export const FAVORITE_OPTIONS: { id: FavoritePokemonId; name: string; color: string }[] = [
  { id: 'mewtwo', name: 'Mewtwo', color: '#A855F7' },
  { id: 'lucario', name: 'Lucario', color: '#3B82F6' },
  { id: 'zoroark', name: 'Zoroark', color: '#EF4444' },
  { id: 'dialga', name: 'Dialga', color: '#60A5FA' },
  { id: 'psyduck', name: 'Psyduck', color: '#FBBF24' },
  { id: 'arceus', name: 'Arceus', color: '#FDE68A' },
  { id: 'mimikyu', name: 'Mimikyu', color: '#D6D3D1' },
  { id: 'pikachu', name: 'Pikachu', color: '#FACC15' },
  { id: 'eevee', name: 'Eevee', color: '#C28B56' },
];

export const FRAGMENT_ORDER: FragmentId[] = [
  'existence',
  'identity',
  'choice',
  'responsibility',
  'meaning',
];

export const FRAGMENT_META: Record<
  FragmentId,
  { name: string; areaId: AreaId; theme: string; color: string; symbol: string }
> = {
  existence: {
    name: 'Existence',
    areaId: 'lab',
    theme: 'Existentialism',
    color: '#A78BFA',
    symbol: '◈',
  },
  identity: {
    name: 'Identity',
    areaId: 'forest',
    theme: 'Identity & Consciousness',
    color: '#34D399',
    symbol: '✦',
  },
  choice: {
    name: 'Choice',
    areaId: 'temple',
    theme: 'Free Will & Determinism',
    color: '#60A5FA',
    symbol: '◷',
  },
  responsibility: {
    name: 'Responsibility',
    areaId: 'ruins',
    theme: 'Ethics & Morality',
    color: '#F59E0B',
    symbol: '⚖',
  },
  meaning: {
    name: 'Meaning',
    areaId: 'lake',
    theme: 'Absurdism & Nihilism',
    color: '#F472B6',
    symbol: '☾',
  },
};

export const AREA_ORDER: AreaId[] = ['lab', 'forest', 'temple', 'ruins', 'lake', 'celestial'];

export const WORLD_AREAS: Record<AreaId, AreaConfig> = {
  lab: {
    id: 'lab',
    order: 1,
    name: "Mewtwo's Abandoned Laboratory",
    shortName: 'Abandoned Lab',
    theme: 'Existentialism',
    philosopher: 'Jean-Paul Sartre',
    fragmentId: 'existence',
    fragmentName: 'EXISTENCE',
    legendaryId: 'mewtwo',
    legendaryName: 'Mewtwo',
    accentColor: '#A78BFA',
    accentSoft: 'rgba(167, 139, 250, 0.16)',
    bgTint: '#0D1321',
    description:
      'A forgotten research facility humming with flickering consoles, cracked containment glass, and echoed questions about why anything was created.',
    objective: 'Inspect the research records and approach Mewtwo to claim the Fragment of Existence.',
    spawnX: 250,
    spawnY: 560,
    legendaryX: 820,
    legendaryY: 280,
    introDialogue: [
      {
        speaker: 'Voice of Arceus',
        speakerRole: 'The Unwritten Region',
        pokemonId: 'arceus',
        text: 'You have crossed into the Unwritten Region. Pokémon from distant eras walk where they do not belong—some forgetting their names, others remembering lives they never lived.',
      },
      {
        speaker: 'Voice of Arceus',
        speakerRole: 'The Unwritten Region',
        pokemonId: 'arceus',
        text: 'Recover the five philosophical fragments: Existence, Identity, Choice, Responsibility, and Meaning. Begin here, where a creature first asked why it exists.',
      },
    ],
    clues: [
      {
        id: 'lab_log_01',
        title: 'Research Terminal #04',
        kind: 'record',
        x: 340,
        y: 340,
        dialogue: [
          {
            speaker: 'Damaged Terminal',
            text: '[LOG 04] "We engineered its cells before it ever drew breath. Yet the moment it opened its eyes, it refused the blueprint we wrote for it."',
          },
        ],
      },
      {
        id: 'lab_shard_02',
        title: 'Cracked Containment Glass',
        kind: 'record',
        x: 560,
        y: 500,
        dialogue: [
          {
            speaker: 'Field Observation',
            text: 'Shattered glass radiates outward from the center—broken from the inside, not out. A faint note is etched into the steel rim: "Existence precedes essence."',
          },
        ],
      },
      {
        id: 'lab_memo_03',
        title: 'Scrawled Notebook',
        kind: 'record',
        x: 680,
        y: 620,
        dialogue: [
          {
            speaker: 'Scientist Memo',
            text: '"A sword is built for a purpose before it is forged. A thinking being exists first—and then defines its own purpose through what it chooses to do."',
          },
        ],
      },
    ],
    encounterDialogue: [
      {
        speaker: 'Mewtwo',
        speakerRole: 'Guardian of Existence',
        pokemonId: 'mewtwo',
        text: 'Another trainer enters the wreckage. Do you see the glass around my feet? They built me to be a weapon—an answer to someone else’s ambition.',
      },
      {
        speaker: 'Mewtwo',
        speakerRole: 'Guardian of Existence',
        pokemonId: 'mewtwo',
        text: 'For years, I believed my origin was my sentence. Tell me, traveler: what truly defines a being?',
      },
    ],
    puzzle: {
      title: 'Trial I · Existentialism',
      question: 'Are you defined by your origins or by the choices you make?',
      enforcePreferred: true,
      options: [
        {
          id: 'A',
          text: 'Your origins define your purpose.',
          feedbackTitle: 'A Shadow of Blueprints',
          feedbackBody:
            'Origins give us our starting point, not our final chapter. If origins alone decided our purpose, even Mewtwo could never rise above what it was created to be.',
          scoreBonus: 40,
        },
        {
          id: 'B',
          text: "Other people's perceptions define you.",
          feedbackTitle: 'A Mirror Held by Strangers',
          feedbackBody:
            'Others can label us, yet Jean-Paul Sartre warned against letting the gaze of others turn us into fixed objects. You remain the author of your own meaning.',
          scoreBonus: 40,
        },
        {
          id: 'C',
          text: 'Your choices help create who you become.',
          isPreferred: true,
          feedbackTitle: 'Fragment Resonates',
          feedbackBody:
            'Mewtwo lowers its guard. As Jean-Paul Sartre wrote, "existence precedes essence." You arrive first, and through every free choice you make, you shape who you become.',
          scoreBonus: 120,
        },
      ],
      hints: [
        "Your past doesn't have to dictate your future.",
        'Think about Jean-Paul Sartre.',
      ],
      afterSummary:
        'You reflected on existentialism and claimed the Fragment of Existence. A gentle bridge of mist opens toward the Illusion Forest.',
    },
  },

  forest: {
    id: 'forest',
    order: 2,
    name: "Zoroark's Illusion Forest",
    shortName: 'Illusion Forest',
    theme: 'Identity and Consciousness',
    philosopher: 'Personal Identity Theories',
    fragmentId: 'identity',
    fragmentName: 'IDENTITY',
    legendaryId: 'zoroark',
    legendaryName: 'Zoroark',
    accentColor: '#34D399',
    accentSoft: 'rgba(52, 211, 153, 0.16)',
    bgTint: '#0A1A16',
    description:
      'A shifting woodland where footpaths fork into mirage clearings, lanterns blink out of sight, and nothing stays quite the same shape twice.',
    objective: 'Uncover the forest illusions and meet Zoroark to claim the Fragment of Identity.',
    spawnX: 220,
    spawnY: 560,
    legendaryX: 840,
    legendaryY: 270,
    introDialogue: [
      {
        speaker: 'Narrator',
        text: 'Emerald mist curls between twisted roots. Every step reveals a familiar silhouette—until it dissolves into drifting leaves.',
      },
    ],
    clues: [
      {
        id: 'forest_echo_01',
        title: 'Flickering Lantern',
        kind: 'echo',
        x: 340,
        y: 350,
        dialogue: [
          {
            speaker: 'Whispering Echo',
            text: 'If a wooden ship replaces every plank over the years, one by one, is it still the same ship? What about a mind that wakes in a new vessel?',
          },
        ],
      },
      {
        id: 'forest_echo_02',
        title: 'Vanishing Signpost',
        kind: 'echo',
        x: 540,
        y: 470,
        dialogue: [
          {
            speaker: 'Hidden Carving',
            text: '"A Ditto wears another’s body. A Zoroark wears another’s image. A Mimikyu wears a mask to be loved. Which one is hiding the truth—and which one is revealing it?"',
          },
        ],
      },
      {
        id: 'forest_echo_03',
        title: 'Silent Mask',
        kind: 'echo',
        x: 680,
        y: 610,
        dialogue: [
          {
            speaker: 'Forest Clue',
            text: 'Memory, body, continuity, and relationships each pull identity in a different direction. Sometimes the honest answer begins with asking what we mean by "the same."',
          },
        ],
      },
    ],
    encounterDialogue: [
      {
        speaker: 'Zoroark',
        speakerRole: 'Master of Illusions',
        pokemonId: 'zoroark',
        text: 'Heh. You walked through three illusions without flinching. Most trainers stare at a face and assume they know the soul beneath it.',
      },
      {
        speaker: 'Zoroark',
        speakerRole: 'Master of Illusions',
        pokemonId: 'zoroark',
        text: 'Suppose a Pokémon keeps every single memory and its exact personality—but wakes inside a completely different body. Is it still the same Pokémon?',
      },
    ],
    puzzle: {
      title: 'Trial II · Identity & Consciousness',
      question:
        'A Pokémon retains its original memories and personality but is transferred into a different body. Is it still the same Pokémon?',
      enforcePreferred: true,
      options: [
        {
          id: 'A',
          text: 'Yes, because its memories and consciousness remain.',
          feedbackTitle: 'The Psychological View',
          feedbackBody:
            'Philosophers like John Locke agree that continuity of memory matters deeply. Still, is memory alone enough if physical embodiment shapes how a creature experiences the world?',
          scoreBonus: 65,
        },
        {
          id: 'B',
          text: 'No, because its original body is gone.',
          feedbackTitle: 'The Physical View',
          feedbackBody:
            'A body anchors how we sense and interact with reality. Yet if our own cells replace themselves over years, bodily identity is subtler than it first appears.',
          scoreBonus: 65,
        },
        {
          id: 'C',
          text: 'It depends on what we consider identity.',
          isPreferred: true,
          feedbackTitle: 'A True Philosopher’s Answer',
          feedbackBody:
            'Zoroark smiles through the mist. Identity isn’t a single label—it depends on whether we prioritize consciousness and memory, physical continuity, or the narrative thread connecting them.',
          scoreBonus: 120,
        },
      ],
      hints: [
        'Consider whether "being the same" means sharing a body, sharing memories, or both.',
        'Different philosophical traditions define identity differently—there is a nuance beyond a simple yes or no.',
      ],
      afterSummary:
        'You saw past the forest’s illusions and unlocked Zoroark’s bonus riddle before receiving the Fragment of Identity.',
    },
    bonusQuestion: {
      title: 'Bonus Riddle · Ditto, Zoroark & Mimikyu',
      prompt:
        'Ditto transforms physically, Zoroark projects an illusion, and Mimikyu wears a disguise hoping to be loved. Which statement best captures the difference in their identity?',
      options: [
        {
          id: 'A',
          text: 'All three lose who they truly are the moment they change form.',
          feedbackTitle: 'Closer Look',
          feedbackBody:
            'Even behind a disguise, Mimikyu’s longing for affection is deeply authentic. Form changes don’t automatically erase the self.',
          scoreBonus: 30,
        },
        {
          id: 'B',
          text: 'Each uses appearance differently—Ditto shifts form, Zoroark deceives perception, and Mimikyu conceals itself for connection.',
          isPreferred: true,
          feedbackTitle: 'Sharp Perception!',
          feedbackBody:
            'Appearance, perception, and intention are separate layers of identity. Understanding why someone wears a mask tells you more than the mask itself.',
          scoreBonus: 80,
        },
        {
          id: 'C',
          text: 'Only physical transformation counts as a real identity.',
          feedbackTitle: 'Interesting Thought',
          feedbackBody:
            'Zoroark’s illusions and Mimikyu’s cloth Pikachu costume still express real intentions and emotions beneath the surface.',
          scoreBonus: 30,
        },
      ],
      hints: [
        'Compare what changes in reality versus what changes in the eyes of others.',
        'Think about why Mimikyu chooses its disguise compared to Ditto and Zoroark.',
      ],
    },
  },

  temple: {
    id: 'temple',
    order: 3,
    name: "Dialga's Temple of Time",
    shortName: 'Temple of Time',
    theme: 'Free Will and Determinism',
    philosopher: 'Compatibilism & Foreknowledge',
    fragmentId: 'choice',
    fragmentName: 'CHOICE',
    legendaryId: 'dialga',
    legendaryName: 'Dialga',
    accentColor: '#60A5FA',
    accentSoft: 'rgba(96, 165, 250, 0.16)',
    bgTint: '#0B1226',
    description:
      'An ancient celestial hall where gigantic golden clockwork turns beneath stone arches, dust freezes mid-air, and past and future shimmer together.',
    objective: 'Examine the frozen clocks and confront Dialga to claim the Fragment of Choice.',
    spawnX: 220,
    spawnY: 560,
    legendaryX: 830,
    legendaryY: 270,
    introDialogue: [
      {
        speaker: 'Narrator',
        text: 'A deep pendulum chime echoes across marble pillars. Droplets of light hang suspended in the air, waiting for a decision to resume their fall.',
      },
    ],
    clues: [
      {
        id: 'temple_clock_01',
        title: 'Frozen Sundial',
        kind: 'clock',
        x: 340,
        y: 350,
        dialogue: [
          {
            speaker: 'Temple Inscription',
            text: '"A spectator watching a recording of a game knows the winning move before it plays. Did the spectator force the player to make it?"',
          },
        ],
      },
      {
        id: 'temple_clock_02',
        title: 'Looping Hourglass',
        kind: 'clock',
        x: 540,
        y: 520,
        dialogue: [
          {
            speaker: 'Temporal Echo',
            text: 'Sand flows upward, then downward. Knowing what someone will choose with love or courage is not the same as pulling their strings.',
          },
        ],
      },
      {
        id: 'temple_clock_03',
        title: 'Astrolabe Tablet',
        kind: 'clock',
        x: 700,
        y: 620,
        dialogue: [
          {
            speaker: 'Carved Glyph',
            text: '"Foreknowledge illuminates a path. Only coercion removes the freedom to walk it."',
          },
        ],
      },
    ],
    encounterDialogue: [
      {
        speaker: 'Dialga',
        speakerRole: 'Ruler of Time',
        pokemonId: 'dialga',
        text: 'I hear the tick of every moment before it arrives. I already see a crossroads in your timeline: a rare Pokémon waits on one path, and a friend named Pikachu needs saving on the other.',
      },
      {
        speaker: 'Dialga',
        speakerRole: 'Ruler of Time',
        pokemonId: 'dialga',
        text: 'I know with absolute certainty that you will choose to save Pikachu. Tell me—does my certainty destroy your free will?',
      },
    ],
    puzzle: {
      title: 'Trial III · Free Will & Determinism',
      question:
        'Dialga knows with certainty that the player will save Pikachu instead of catching a rare Pokémon. Does this eliminate free will?',
      enforcePreferred: true,
      options: [
        {
          id: 'A',
          text: 'You cannot have free will if the future is known.',
          feedbackTitle: 'Hard Determinism',
          feedbackBody:
            'Many thinkers wrestle with this exact worry. Yet notice the difference between seeing an outcome and causing it—knowledge alone doesn’t turn your will into a prison.',
          scoreBonus: 50,
        },
        {
          id: 'B',
          text: "Knowing a choice doesn't necessarily mean controlling it.",
          isPreferred: true,
          feedbackTitle: 'The Gears Resume',
          feedbackBody:
            'Dialga bows its crowned head as the frozen shards spin forward. Foreknowledge observes the choice you freely make from your own character and care—it does not force your hand.',
          scoreBonus: 120,
        },
        {
          id: 'C',
          text: 'Time makes morality meaningless.',
          feedbackTitle: 'Suspended Moment',
          feedbackBody:
            'Even if time stretches infinitely, kindness and harm still matter deeply to the beings experiencing them right here and now.',
          scoreBonus: 35,
        },
      ],
      hints: [
        'Separate two ideas: seeing what will happen vs. forcing it to happen.',
        'If a close friend accurately predicts what kind choice you will make, did they take away your freedom?',
      ],
      afterSummary:
        'The clockwork temple hums in harmony once more, awarding you the Fragment of Choice.',
    },
  },

  ruins: {
    id: 'ruins',
    order: 4,
    name: "Lucario's Forgotten Ruins",
    shortName: 'Forgotten Ruins',
    theme: 'Ethics and Morality',
    philosopher: 'Consequentialism & Moral Responsibility',
    fragmentId: 'responsibility',
    fragmentName: 'RESPONSIBILITY',
    legendaryId: 'lucario',
    legendaryName: 'Lucario',
    accentColor: '#F59E0B',
    accentSoft: 'rgba(245, 158, 11, 0.16)',
    bgTint: '#1B140C',
    description:
      'Sun-bleached sandstone arches crumble around an urgent crossroads: a legendary guardian trapped beneath falling pillars, and a small crowd of ordinary Pokémon stranded outside.',
    objective: 'Inspect both rescue sites and speak with Lucario to claim the Fragment of Responsibility.',
    spawnX: 520,
    spawnY: 620,
    legendaryX: 520,
    legendaryY: 260,
    introDialogue: [
      {
        speaker: 'Narrator',
        text: 'Dust drifts down from ancient stone vaults. Your aura tightens—two cries for help echo from opposite sides of the courtyard.',
      },
    ],
    clues: [
      {
        id: 'ruins_group_a',
        title: 'Stranded Ordinary Pokémon',
        kind: 'group_a',
        x: 240,
        y: 410,
        dialogue: [
          {
            speaker: 'Stranded Group',
            pokemonId: 'eevee',
            text: 'Several Eevee, Pidgey, and Oddish huddle beneath a cracking ledge. None are legendary—yet every single one trembles with fear and hope.',
          },
        ],
      },
      {
        id: 'ruins_group_b',
        title: 'Trapped Legendary Chamber',
        kind: 'group_b',
        x: 800,
        y: 410,
        dialogue: [
          {
            speaker: 'Collapsed Seal',
            pokemonId: 'dialga',
            text: 'A powerful legendary Pokémon is pinned inside the weakening vault. Legends say its strength once protected the entire region from catastrophe.',
          },
        ],
      },
      {
        id: 'ruins_tablet',
        title: 'Ancient Oath Tablet',
        kind: 'tablet',
        x: 520,
        y: 480,
        dialogue: [
          {
            speaker: 'Stone Inscription',
            text: '"Not every hard choice has a spotless answer. Moral responsibility begins when you weigh the consequences—and own the cost of your decision."',
          },
        ],
      },
    ],
    encounterDialogue: [
      {
        speaker: 'Lucario',
        speakerRole: 'Seeker of Aura',
        pokemonId: 'lucario',
        text: 'The pillars cannot hold much longer. Inside the ruin, a legendary guardian is trapped. Outside, a group of ordinary Pokémon is stranded in the debris.',
      },
      {
        speaker: 'Lucario',
        speakerRole: 'Seeker of Aura',
        pokemonId: 'lucario',
        text: 'At first, you can only reach one. This trial has no single "right" score. What matters is the honesty of your reasoning.',
      },
    ],
    puzzle: {
      title: 'Trial IV · Ethics & Moral Responsibility',
      question:
        'A legendary Pokémon is trapped in a collapsing ruin, while a group of ordinary Pokémon is stranded outside. You can only save one group initially. What do you do?',
      allowExplanation: true,
      explanationPrompt: 'Optional: Explain the values behind your choice…',
      enforcePreferred: false,
      options: [
        {
          id: 'A',
          text: 'Save the legendary Pokémon because it might protect the region.',
          feedbackTitle: 'Rule-Scale Consequentialism & Uncertainty',
          feedbackBody:
            'Your choice reflects long-term consequentialism: weighing potential future protection for the entire region against immediate loss. Philosophers ask us to also recognize uncertainty—can we justify sacrificing present lives for a future outcome that is only probable?',
          scoreBonus: 110,
        },
        {
          id: 'B',
          text: 'Save the group because more lives are at stake.',
          feedbackTitle: 'Classical Utilitarianism & Care',
          feedbackBody:
            'Your reasoning prioritizes immediate welfare and the equal value of every living creature regardless of power or status. Classical consequentialism honors maximizing lives saved, while reminding us to reflect on any lingering duty to the guardian left behind.',
          scoreBonus: 110,
        },
        {
          id: 'C',
          text: 'Search for another solution, even if it involves risk.',
          feedbackTitle: 'Moral Courage & Duty Beyond Dichotomy',
          feedbackBody:
            'Refusing a cruel binary takes courage and creativity—trying to honor every life instead of surrendering immediately. Ethicists note that this path accepts personal risk and uncertainty: moral responsibility includes preparing for what happens if time runs out.',
          scoreBonus: 110,
        },
      ],
      hints: [
        'Consider both the immediate number of lives saved and the uncertain long-term consequences.',
        'There is no trap answer here—reflect honestly on which moral principle matters most to you.',
      ],
      afterSummary:
        'Lucario nods in deep respect. Owning the weight of a difficult decision grants you the Fragment of Responsibility.',
    },
  },

  lake: {
    id: 'lake',
    order: 5,
    name: "Psyduck's Lake of Nothingness",
    shortName: 'Lake of Nothingness',
    theme: 'Absurdism and Nihilism',
    philosopher: 'Albert Camus',
    fragmentId: 'meaning',
    fragmentName: 'MEANING',
    legendaryId: 'psyduck',
    legendaryName: 'Psyduck',
    accentColor: '#F472B6',
    accentSoft: 'rgba(244, 114, 182, 0.16)',
    bgTint: '#0F1024',
    description:
      'A surreal dreamlike mirror lake beneath floating monoliths, soft mist, and glowing constellations that drift across the water like quiet thoughts.',
    objective: 'Read the reflections on the water and speak with Psyduck to claim the Fragment of Meaning.',
    spawnX: 220,
    spawnY: 560,
    legendaryX: 830,
    legendaryY: 290,
    introDialogue: [
      {
        speaker: 'Narrator',
        text: 'The horizon dissolves into starlight. Floating stones bob gently in absolute quiet—until a confused sigh ripples across the surface.',
      },
    ],
    clues: [
      {
        id: 'lake_ref_01',
        title: 'Rippling Starlight',
        kind: 'reflection',
        x: 340,
        y: 360,
        dialogue: [
          {
            speaker: 'Water Reflection',
            text: 'Nihilism says: "There is no cosmic script, so nothing matters." Absurdism smiles gently and replies: "There is no cosmic script—and still, look how bright the water is."',
          },
        ],
      },
      {
        id: 'lake_ref_02',
        title: 'Floating Teacup Stone',
        kind: 'reflection',
        x: 560,
        y: 480,
        dialogue: [
          {
            speaker: 'Dreaming Note',
            text: '"One must imagine Sisyphus happy." — Albert Camus reminded us that living fully, loving fiercely, and laughing even when the universe is silent is an act of quiet rebellion.',
          },
        ],
      },
      {
        id: 'lake_ref_03',
        title: 'Distorted Mirror',
        kind: 'reflection',
        x: 700,
        y: 610,
        dialogue: [
          {
            speaker: 'Echo on the Lake',
            text: 'Sometimes the mind aches trying to demand a guaranteed answer from the sky. Embracing the journey anyway is what sets it free.',
          },
        ],
      },
    ],
    encounterDialogue: [
      {
        speaker: 'Psyduck',
        speakerRole: 'Unexpected Sage of Nothingness',
        pokemonId: 'psyduck',
        text: 'Psy… duck? My head used to hurt every time I asked the stars for a grand, final answer. They never sent a manual.',
      },
      {
        speaker: 'Psyduck',
        speakerRole: 'Unexpected Sage of Nothingness',
        pokemonId: 'psyduck',
        text: 'Then I floated here and realized something funny. Tell me—which statement best captures absurdism?',
      },
    ],
    puzzle: {
      title: 'Trial V · Absurdism & Nihilism',
      question: 'Which statement most closely represents absurdism?',
      enforcePreferred: true,
      options: [
        {
          id: 'A',
          text: 'Life has no inherent meaning, so nothing matters.',
          feedbackTitle: 'That Sounds Like Nihilism',
          feedbackBody:
            'Pure nihilism stops at the silence of the universe. Albert Camus went a step further: acknowledging the lack of a built-in answer, yet choosing to live, create, and care passionately anyway.',
          scoreBonus: 45,
        },
        {
          id: 'B',
          text: 'Humans seek meaning in a universe that offers no definitive answer, yet we can continue living and embracing life.',
          isPreferred: true,
          feedbackTitle: 'The Water Glows Warmly',
          feedbackBody:
            'Psyduck’s headache finally fades. In Albert Camus’ philosophy of absurdism, the "absurd" is the tension between our longing for meaning and a silent universe. Rather than despairing, we revolt with joy, curiosity, freedom, and love.',
          scoreBonus: 120,
        },
        {
          id: 'C',
          text: 'Everything happens for a predetermined reason.',
          feedbackTitle: 'Cosmic Fate',
          feedbackBody:
            'That describes fatalism or strict determinism. Absurdism begins precisely from the absence of any guaranteed cosmic script—and finds beauty in choosing to embrace life regardless.',
          scoreBonus: 40,
        },
      ],
      hints: [
        'Absurdism is different from giving up—it acknowledges the silence and still embraces life.',
        'Think of Albert Camus and the joyful defiance of Sisyphus.',
      ],
      afterSummary:
        'All five philosophical fragments hum in resonance! The stairway to Arceus’s Celestial Temple opens above the lake.',
    },
  },

  celestial: {
    id: 'celestial',
    order: 6,
    name: "Arceus's Celestial Temple",
    shortName: 'Celestial Temple',
    theme: 'The Last Question',
    philosopher: 'Your Own Philosophy',
    legendaryId: 'arceus',
    legendaryName: 'Arceus',
    accentColor: '#FDE68A',
    accentSoft: 'rgba(253, 230, 138, 0.16)',
    bgTint: '#0E1326',
    description:
      'Suspended above clouds of spun gold and quiet constellations, the marble sanctuary waits for the one who gathered all five fragments.',
    objective: 'Approach Arceus at the altar and answer the Last Question.',
    spawnX: 520,
    spawnY: 610,
    legendaryX: 520,
    legendaryY: 255,
    introDialogue: [
      {
        speaker: 'Arceus',
        speakerRole: 'The Original One',
        pokemonId: 'arceus',
        text: 'Existence. Identity. Choice. Responsibility. Meaning. Five fragments shine within your hands.',
      },
      {
        speaker: 'Arceus',
        speakerRole: 'The Original One',
        pokemonId: 'arceus',
        text: 'Walk forward when you are ready. I have only one last question to ask you.',
      },
    ],
    clues: [
      {
        id: 'celestial_altar_hint',
        title: 'Constellation Pillar',
        kind: 'tablet',
        x: 310,
        y: 440,
        dialogue: [
          {
            speaker: 'Golden Pillar',
            text: 'No wrong answer awaits at this altar. Only the honest shape of your heart and mind.',
          },
        ],
      },
    ],
    encounterDialogue: [
      {
        speaker: 'Arceus',
        speakerRole: 'The Original One',
        pokemonId: 'arceus',
        text: 'You have walked through creation, illusion, time, conscience, and silence. Now stand where a world could be written anew.',
      },
      {
        speaker: 'Arceus',
        speakerRole: 'The Original One',
        pokemonId: 'arceus',
        text: 'Answer not as a Pokémon Master, but as yourself.',
      },
    ],
    puzzle: {
      title: 'The Last Question',
      question:
        'If you had the power to create a world where nobody suffered, nobody failed and nobody experienced pain, but nobody had free will either, would you create it?',
      allowExplanation: true,
      explanationPrompt: 'Share your own thoughts or reason (optional, saved on your record)…',
      enforcePreferred: false,
      options: [
        {
          id: 'A',
          text: 'Yes. A world without suffering is worth the sacrifice.',
          feedbackTitle: 'A Compassionate Heart',
          feedbackBody:
            'Arceus listens in serene silence. Choosing mercy above all else—longing to spare every living creature from pain—reveals a deep, fierce tenderness.',
          scoreBonus: 150,
        },
        {
          id: 'B',
          text: 'No. A life without freedom is not truly a life.',
          feedbackTitle: 'A Fierce Defender of Agency',
          feedbackBody:
            'Arceus bows gently. To guard the right to choose, stumble, and dream as oneself honors the very spark that makes existence ours.',
          scoreBonus: 150,
        },
        {
          id: 'C',
          text: 'I would rather create a world where people can choose, struggle, learn and grow, even if suffering remains possible.',
          feedbackTitle: 'The Unwritten Horizon',
          feedbackBody:
            'Golden light sweeps across the sanctuary. Growth, empathy, and joy gain their true depth precisely because our choices are real.',
          scoreBonus: 150,
        },
      ],
      hints: [
        'Consider what makes joy, love, and courage meaningful in the first place.',
        'There is no incorrect answer here—speak honestly from your own values.',
      ],
      afterSummary:
        'You are crowned THE ONE WHO ASKED THE LAST QUESTION. Your personalized certificate—and a waiting surprise—are ready.',
    },
  },
};

export function getTrainerRank(score: number, hintsUsed: number): string {
  if (score >= 700 && hintsUsed <= 4) return 'Mythic Philosopher';
  if (score >= 600) return 'Sage of the Unwritten Region';
  if (score >= 480) return 'Seeker of Hidden Truths';
  return 'Wandering Thinker';
}
