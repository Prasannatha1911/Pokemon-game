import { AREA_BACKGROUNDS, IMAGE_ASSETS } from './worldData';
import { AreaId } from '../types/game';

export interface StoryBeat {
  speaker?: string;
  role?: string;
  pokemonId?: string;
  text: string;
}

export interface ChapterStory {
  id: string;
  chapterLabel: string;
  title: string;
  subtitle: string;
  backdrop: string;
  accentColor: string;
  beats: StoryBeat[];
}

export function buildPrologueStory(trainerName: string): ChapterStory {
  const name = trainerName || 'Traveler';
  return {
    id: 'prologue',
    chapterLabel: 'Prologue',
    title: 'The Quiet Fracture',
    subtitle: 'When memories stopped matching the sky',
    backdrop: IMAGE_ASSETS.titleBackdrop,
    accentColor: '#FBBF24',
    beats: [
      {
        text: 'It began on an ordinary evening—when the constellations over Kanto drifted out of order and a single raindrop hung frozen between sky and earth.',
      },
      {
        text: 'Across the regions, Pokémon began waking inside eras they never knew. A young Eevee remembered a battle from a hundred years ago. A Pidgey forgot the name of its own flock.',
      },
      {
        speaker: 'Voice of Arceus',
        role: 'Keeper of the Unwritten Region',
        pokemonId: 'arceus',
        text: `${name}. Champions win trophies, and masters memorize charts. Yet a world does not fracture from lack of strength—it fractures when it forgets why it exists.`,
      },
      {
        speaker: 'Voice of Arceus',
        role: 'Keeper of the Unwritten Region',
        pokemonId: 'arceus',
        text: 'Five guardians wait inside the Unwritten Region, each holding a fragment of truth: Existence, Identity, Choice, Responsibility, and Meaning.',
      },
      {
        text: `With your companion steady beside you, you step through the twilight rift—carrying no Poké Balls, only your curiosity, your conscience, and your own name: ${name}.`,
      },
    ],
  };
}

export function buildChapterStory(areaId: AreaId, trainerName: string): ChapterStory {
  const name = trainerName || 'Traveler';
  switch (areaId) {
    case 'lab':
      return {
        id: 'chapter_lab',
        chapterLabel: 'Chapter I',
        title: "Mewtwo's Abandoned Laboratory",
        subtitle: 'Where a blueprint met a soul',
        backdrop: AREA_BACKGROUNDS.lab,
        accentColor: '#A78BFA',
        beats: [
          {
            text: 'Salt air and ozone cling to rusted conduits. Every terminal along the back wall still flickers with the ghost of an old experiment.',
          },
          {
            speaker: 'Narrator',
            text: 'At the far end of the hall, cracked glass circles a silent stasis pod—broken cleanly from the inside out.',
          },
          {
            speaker: 'Mewtwo',
            role: 'Echo in the Corridor',
            pokemonId: 'mewtwo',
            text: `You hear it too, don't you, ${name}? The hum of a place that tried to decide what I was before I ever opened my eyes. Explore the records—then face me.`,
          },
        ],
      };

    case 'forest':
      return {
        id: 'chapter_forest',
        chapterLabel: 'Chapter II',
        title: "Zoroark's Illusion Forest",
        subtitle: 'Where masks reveal more than faces',
        backdrop: AREA_BACKGROUNDS.forest,
        accentColor: '#34D399',
        beats: [
          {
            text: 'Warm paper lanterns sway along mossy stones, yet the path behind you quietly shifts the moment you look away.',
          },
          {
            speaker: 'Narrator',
            text: 'Here, memory and illusion tangle together. A Pokémon can wear a stranger’s voice—or a stitched disguise—just to be understood.',
          },
          {
            speaker: 'Zoroark',
            role: 'Voice in the Mist',
            pokemonId: 'zoroark',
            text: 'Careful where you trust your eyes, traveler. The truth of who someone is rarely sits on the surface. Find the three echoes waiting beneath the trees.',
          },
        ],
      };

    case 'temple':
      return {
        id: 'chapter_temple',
        chapterLabel: 'Chapter III',
        title: "Dialga's Temple of Time",
        subtitle: 'Where every future is already written—or is it?',
        backdrop: AREA_BACKGROUNDS.temple,
        accentColor: '#60A5FA',
        beats: [
          {
            text: 'Sapphire crystals hang motionless mid-fall above a giant golden astrolabe. Even your footsteps sound like they arrive half a second early.',
          },
          {
            speaker: 'Dialga',
            role: 'Ruler of Time',
            pokemonId: 'dialga',
            text: `Two fragments already shine in your hands, ${name}. I have watched every road you could take across a thousand timelines. Tell me: if I already know your heart, is your choice still yours?`,
          },
        ],
      };

    case 'ruins':
      return {
        id: 'chapter_ruins',
        chapterLabel: 'Chapter IV',
        title: "Lucario's Forgotten Ruins",
        subtitle: 'Where kindness meets its hardest cost',
        backdrop: AREA_BACKGROUNDS.ruins,
        accentColor: '#F59E0B',
        beats: [
          {
            text: 'Golden afternoon light spills across crumbling sandstone arches. Dust trembles from the ceiling—something heavy is about to give way.',
          },
          {
            speaker: 'Lucario',
            role: 'Seeker of Aura',
            pokemonId: 'lucario',
            text: 'Listen with more than your ears. To the left, small frightened hearts huddle together. To the right, a mighty guardian cries out beneath fallen stone. There is no effortless victory here.',
          },
        ],
      };

    case 'lake':
      return {
        id: 'chapter_lake',
        chapterLabel: 'Chapter V',
        title: "Psyduck's Lake of Nothingness",
        subtitle: 'Where silence learns to smile',
        backdrop: AREA_BACKGROUNDS.lake,
        accentColor: '#F472B6',
        beats: [
          {
            text: 'The ruined stones melt into a mirror of twilight stars. Stepping pads drift across water so still it feels like walking directly on the night sky.',
          },
          {
            speaker: 'Psyduck',
            role: 'Unlikely Philosopher',
            pokemonId: 'psyduck',
            text: 'Psy… duck. Everybody keeps demanding a giant secret rulebook for the universe. Nobody gave me one—so I just started floating and watching the lanterns.',
          },
        ],
      };

    case 'celestial':
      return {
        id: 'chapter_celestial',
        chapterLabel: 'Final Chapter',
        title: "Arceus's Celestial Temple",
        subtitle: 'The threshold beyond the five fragments',
        backdrop: AREA_BACKGROUNDS.celestial,
        accentColor: '#FDE68A',
        beats: [
          {
            text: 'All five fragments lift from your pocket and weave a stairway of gold and starlight above the clouds.',
          },
          {
            speaker: 'Arceus',
            role: 'The Original One',
            pokemonId: 'arceus',
            text: `Existence. Identity. Choice. Responsibility. Meaning. You walked every corridor without turning away, ${name}.`,
          },
          {
            speaker: 'Arceus',
            role: 'The Original One',
            pokemonId: 'arceus',
            text: 'Come forward. One question remains—and only you can write its answer.',
          },
        ],
      };
  }
}
