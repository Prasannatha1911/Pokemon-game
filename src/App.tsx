import { useCallback, useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { soundEngine } from './audio/soundEngine';
import { BirthdayLetterView } from './components/BirthdayLetterView';
import { CertificateView } from './components/CertificateView';
import { CharacterCreator } from './components/CharacterCreator';
import { DialogueBox } from './components/DialogueBox';
import { FragmentAnimation } from './components/FragmentAnimation';
import { GameHUD } from './components/GameHUD';
import { PauseMenuModal } from './components/PauseMenuModal';
import { QuestLogModal } from './components/QuestLogModal';
import { TitleScreen } from './components/TitleScreen';
import { TrialModal } from './components/TrialModal';
import { WorldMapModal } from './components/WorldMapModal';
import { StoryCutscene } from './components/StoryCutscene';
import { MiniTaskModal, MiniTaskKind } from './components/MiniTaskModal';
import { buildChapterStory, buildPrologueStory, ChapterStory } from './data/storyData';
import { WORLD_AREAS, getLevelInfo } from './data/worldData';
import { WorldScene } from './game/WorldScene';
import { clearSave, createInitialSave, loadSave, persistSave } from './storage/saveManager';
import {
  AreaId,
  AudioSettings,
  DialogueEntry,
  FragmentId,
  GameScreen,
  NearbyInteractable,
  PuzzleOption,
  SaveData,
  TrainerProfile,
  WorldClue,
} from './types/game';

export default function App() {
  const [savedRecord, setSavedRecord] = useState<SaveData | null>(() => loadSave());
  const [save, setSave] = useState<SaveData>(() => loadSave() || createInitialSave());
  const [screen, setScreen] = useState<GameScreen>('TITLE');

  const [nearby, setNearby] = useState<NearbyInteractable | null>(null);
  const [activeDialogue, setActiveDialogue] = useState<{
    lines: DialogueEntry[];
    after?: () => void;
  } | null>(null);
  const [activeTrialArea, setActiveTrialArea] = useState<AreaId | null>(null);
  const [fragmentPopup, setFragmentPopup] = useState<{
    fragmentId: FragmentId;
    summary: string;
    nextArea?: AreaId;
  } | null>(null);

  const [showMap, setShowMap] = useState(false);
  const [showQuestLog, setShowQuestLog] = useState(false);
  const [showPause, setShowPause] = useState(false);
  const [showAppearanceModal, setShowAppearanceModal] = useState(false);
  const [activeStory, setActiveStory] = useState<{
    story: ChapterStory;
    after?: () => void;
  } | null>(null);
  const [activeMiniTask, setActiveMiniTask] = useState<{
    areaId: AreaId;
    taskKind: MiniTaskKind;
    clue: WorldClue;
  } | null>(null);
  const [levelUpNotice, setLevelUpNotice] = useState<{ level: number; title: string } | null>(null);
  const prevLevelRef = useRef<number>(getLevelInfo(save.score).level);

  const phaserHostRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<WorldScene | null>(null);
  const introPlayedRef = useRef<Set<AreaId>>(new Set());

  const saveRef = useRef(save);
  saveRef.current = save;

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      persistSave(next);
      setSavedRecord(next);
      return next;
    });
  }, []);

  // Configure sound engine whenever audio settings change
  useEffect(() => {
    soundEngine.configure(save.audio);
  }, [save.audio]);

  // Trigger celebratory Level Up banner whenever score crosses a level threshold
  useEffect(() => {
    const info = getLevelInfo(save.score);
    if (info.level > prevLevelRef.current) {
      prevLevelRef.current = info.level;
      setLevelUpNotice({ level: info.level, title: info.title });
      soundEngine.playFragmentCollect();
      const t = window.setTimeout(() => setLevelUpNotice(null), 3200);
      return () => window.clearTimeout(t);
    }
    prevLevelRef.current = info.level;
  }, [save.score]);

  // Switch ambient music theme smoothly
  useEffect(() => {
    if (screen === 'TITLE' || screen === 'CHARACTER_CREATE') {
      soundEngine.setTheme('title');
    } else if (screen === 'BIRTHDAY_LETTER') {
      soundEngine.setTheme('birthday');
    } else if (screen === 'CERTIFICATE') {
      soundEngine.setTheme('celestial');
    } else {
      soundEngine.setTheme(save.currentArea);
    }
  }, [screen, save.currentArea]);

  // Lock Phaser input whenever any modal or dialogue overlay is open
  const isOverlayOpen =
    Boolean(activeDialogue) ||
    Boolean(activeTrialArea) ||
    Boolean(fragmentPopup) ||
    Boolean(activeStory) ||
    Boolean(activeMiniTask) ||
    showMap ||
    showQuestLog ||
    showPause ||
    showAppearanceModal;

  useEffect(() => {
    sceneRef.current?.setInputLocked(isOverlayOpen);
  }, [isOverlayOpen]);

  // ESC shortcut for Pause menu while playing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || screen !== 'PLAYING') return;
      if (showMap) {
        setShowMap(false);
      } else if (showQuestLog) {
        setShowQuestLog(false);
      } else if (showAppearanceModal) {
        setShowAppearanceModal(false);
      } else if (!activeDialogue && !activeTrialArea && !fragmentPopup) {
        setShowPause((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, showMap, showQuestLog, showAppearanceModal, activeDialogue, activeTrialArea, fragmentPopup]);

  const travelToArea = useCallback(
    (areaId: AreaId) => {
      updateSave((prev) => ({ ...prev, currentArea: areaId }));
      setNearby(null);
      sceneRef.current?.loadAreaWithTransition(areaId);
      if (!introPlayedRef.current.has(areaId) && !saveRef.current.completedAreas.includes(areaId)) {
        introPlayedRef.current.add(areaId);
        setActiveStory({
          story: buildChapterStory(areaId, saveRef.current.trainer.name),
        });
      }
    },
    [updateSave]
  );

  // Mount Phaser 3 WorldScene when entering PLAYING screen
  useEffect(() => {
    if (screen !== 'PLAYING' || !phaserHostRef.current) return;
    if (gameRef.current) return;

    const worldScene = new WorldScene({
      onNearbyChange: (item) => setNearby(item),
      onInteractClue: (clue: WorldClue) => {
        soundEngine.unlock();
        const curAreaId = saveRef.current.currentArea;
        const alreadyDone = saveRef.current.inspectedClues.includes(clue.id);

        const TASK_MAP: Record<string, MiniTaskKind> = {
          lab_log_01: 'wires',
          lab_shard_02: 'hammer_glass',
          forest_echo_01: 'lantern_pattern',
          forest_echo_02: 'sword_slash',
          temple_clock_01: 'clock_calibrate',
          temple_clock_02: 'key_wind',
          ruins_group_a: 'clear_debris',
          ruins_group_b: 'shield_break',
          lake_ref_01: 'lake_wave',
          lake_ref_02: 'torch_ignite',
          celestial_altar_hint: 'fragment_sigils',
        };

        const mappedKind = TASK_MAP[clue.id];
        if (mappedKind && !alreadyDone) {
          soundEngine.playClick();
          setActiveMiniTask({ areaId: curAreaId, taskKind: mappedKind, clue });
          return;
        }

        soundEngine.playClueFound();
        updateSave((prev) =>
          prev.inspectedClues.includes(clue.id)
            ? prev
            : {
                ...prev,
                inspectedClues: [...prev.inspectedClues, clue.id],
                score: prev.score + 25,
              }
        );
        setActiveDialogue({ lines: clue.dialogue });
      },
      onInteractLegendary: (areaId: AreaId) => {
        soundEngine.unlock();
        const area = WORLD_AREAS[areaId];
        soundEngine.playEncounter(area.legendaryId);
        setActiveDialogue({
          lines: area.encounterDialogue,
          after: () => {
            setActiveTrialArea(areaId);
          },
        });
      },
      onInteractPortal: (targetArea: AreaId) => {
        soundEngine.unlock();
        soundEngine.playClick();
        travelToArea(targetArea);
      },
      onFootstep: (areaId: AreaId) => {
        soundEngine.playFootstep(areaId);
      },
    });

    const initial = saveRef.current;
    worldScene.initData({
      areaId: initial.currentArea,
      trainer: initial.trainer,
      inspectedClues: initial.inspectedClues,
      completedAreas: initial.completedAreas,
      canEnterCelestial: initial.collectedFragments.length >= 5,
    });
    sceneRef.current = worldScene;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: phaserHostRef.current,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#0B0F1A',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [worldScene],
      audio: {
        noAudio: true,
      },
    });
    gameRef.current = game;

    // Trigger chapter opening cutscene once on first load of area
    if (!introPlayedRef.current.has(initial.currentArea) && !initial.completedAreas.includes(initial.currentArea)) {
      introPlayedRef.current.add(initial.currentArea);
      if (!activeStory) {
        setActiveStory({
          story: buildChapterStory(initial.currentArea, initial.trainer.name),
        });
      }
    }

    return () => {
      game.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, [screen, travelToArea, updateSave]);

  // Keep Phaser scene synced with trainer appearance & progress
  useEffect(() => {
    sceneRef.current?.updateProgressState({
      inspectedClues: save.inspectedClues,
      completedAreas: save.completedAreas,
      canEnterCelestial: save.collectedFragments.length >= 5,
      trainer: save.trainer,
    });
  }, [save.inspectedClues, save.completedAreas, save.collectedFragments.length, save.trainer]);

  const handleToggleMute = () => {
    soundEngine.unlock();
    updateSave((prev) => ({
      ...prev,
      audio: { ...prev.audio, muted: !prev.audio.muted },
    }));
  };

  const handleUpdateAudio = (audio: AudioSettings) => {
    soundEngine.unlock();
    updateSave((prev) => ({ ...prev, audio }));
  };

  const handleStartNewJourney = () => {
    soundEngine.unlock();
    soundEngine.playClick();
    setScreen('CHARACTER_CREATE');
  };

  const handleContinueJourney = () => {
    soundEngine.unlock();
    soundEngine.playClick();
    if (savedRecord) {
      setSave(savedRecord);
    }
    setScreen('PLAYING');
  };

  const handleFinishCharacterCreate = (trainer: TrainerProfile) => {
    soundEngine.unlock();
    soundEngine.playFragmentCollect();
    introPlayedRef.current.clear();
    const fresh = createInitialSave(trainer);
    persistSave(fresh);
    setSave(fresh);
    setSavedRecord(fresh);
    introPlayedRef.current.add('lab');
    setActiveStory({
      story: buildPrologueStory(trainer.name),
      after: () => {
        setActiveStory({
          story: buildChapterStory('lab', trainer.name),
        });
      },
    });
    setScreen('PLAYING');
  };

  const handleSaveAppearanceEdit = (trainer: TrainerProfile) => {
    soundEngine.unlock();
    soundEngine.playClick();
    updateSave((prev) => ({ ...prev, trainer }));
    setShowAppearanceModal(false);
  };

  const handleTrialComplete = (payload: {
    selectedOption: PuzzleOption;
    explanation?: string;
    bonusOption?: PuzzleOption;
    hintsUsed: number;
  }) => {
    if (!activeTrialArea) return;
    const area = WORLD_AREAS[activeTrialArea];
    const completedAreaId = activeTrialArea;
    setActiveTrialArea(null);
    sceneRef.current?.resetCameraZoom();

    const bonusScore = payload.bonusOption?.scoreBonus || 0;
    const alreadyDone = save.completedAreas.includes(completedAreaId);

    updateSave((prev) => {
      const nextCompleted = prev.completedAreas.includes(completedAreaId)
        ? prev.completedAreas
        : [...prev.completedAreas, completedAreaId];
      const nextFragments =
        area.fragmentId && !prev.collectedFragments.includes(area.fragmentId)
          ? [...prev.collectedFragments, area.fragmentId]
          : prev.collectedFragments;
      const isArceus = completedAreaId === 'celestial';
      const completionDate =
        isArceus && !prev.completionDate
          ? new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          : prev.completionDate;

      return {
        ...prev,
        completedAreas: nextCompleted,
        collectedFragments: nextFragments,
        arceusCompleted: isArceus ? true : prev.arceusCompleted,
        certificateUnlocked: isArceus ? true : prev.certificateUnlocked,
        letterUnlocked: isArceus ? true : prev.letterUnlocked,
        completionDate,
        score: alreadyDone ? prev.score : prev.score + payload.selectedOption.scoreBonus + bonusScore,
        trialRecords: {
          ...prev.trialRecords,
          [completedAreaId]: {
            areaId: completedAreaId,
            selectedOptionId: payload.selectedOption.id,
            explanation: payload.explanation,
            bonusOptionId: payload.bonusOption?.id,
            hintsUsed: payload.hintsUsed,
            completedAt: new Date().toISOString(),
          },
        },
      };
    });

    if (completedAreaId === 'celestial') {
      soundEngine.playFragmentCollect();
      setScreen('CERTIFICATE');
      return;
    }

    if (area.fragmentId) {
      soundEngine.playFragmentCollect();
      const nextOrder: Partial<Record<AreaId, AreaId>> = {
        lab: 'forest',
        forest: 'temple',
        temple: 'ruins',
        ruins: 'lake',
        lake: 'celestial',
      };
      setFragmentPopup({
        fragmentId: area.fragmentId,
        summary: area.puzzle?.afterSummary || '',
        nextArea: nextOrder[completedAreaId],
      });
    }
  };

  const handleRestartEntireGame = () => {
    clearSave();
    introPlayedRef.current.clear();
    const fresh = createInitialSave(save.trainer);
    setSave(fresh);
    setSavedRecord(null);
    setShowPause(false);
    setActiveDialogue(null);
    setActiveTrialArea(null);
    setFragmentPopup(null);
    setScreen('CHARACTER_CREATE');
  };

  // Render active screen
  if (screen === 'TITLE') {
    return (
      <TitleScreen
        existingSave={savedRecord}
        muted={save.audio.muted}
        onToggleMute={handleToggleMute}
        onNewGame={handleStartNewJourney}
        onContinue={handleContinueJourney}
        onOpenCertificate={() => {
          soundEngine.unlock();
          setScreen('CERTIFICATE');
        }}
        onOpenLetter={() => {
          soundEngine.unlock();
          setScreen('BIRTHDAY_LETTER');
        }}
      />
    );
  }

  if (screen === 'CHARACTER_CREATE') {
    return (
      <CharacterCreator
        initialProfile={save.trainer}
        mode="create"
        onSave={handleFinishCharacterCreate}
        onCancel={() => setScreen('TITLE')}
      />
    );
  }

  if (screen === 'CERTIFICATE') {
    return (
      <CertificateView
        save={save}
        onContinueToLetter={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          setScreen('BIRTHDAY_LETTER');
        }}
        onBackToGame={() => setScreen('PLAYING')}
      />
    );
  }

  if (screen === 'BIRTHDAY_LETTER') {
    return (
      <BirthdayLetterView
        signatures={save.signatures}
        muted={save.audio.muted}
        onToggleMute={handleToggleMute}
        onAddSignature={(name) =>
          updateSave((prev) => ({
            ...prev,
            signatures: [...prev.signatures, name],
          }))
        }
        onViewCertificate={() => setScreen('CERTIFICATE')}
        onBackToGame={() => setScreen('PLAYING')}
      />
    );
  }

  // PLAYING screen: Phaser 3 2.5D Canvas + React HUD & Overlays
  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#0B0F1A] touch-none select-none">
      <div ref={phaserHostRef} className="w-full h-full" />

      <GameHUD
        areaId={save.currentArea}
        trainer={save.trainer}
        score={save.score}
        collectedFragments={save.collectedFragments}
        muted={save.audio.muted}
        nearby={isOverlayOpen ? null : nearby}
        showTutorial={!save.tutorialSeen && !isOverlayOpen}
        onDismissTutorial={() => updateSave((prev) => ({ ...prev, tutorialSeen: true }))}
        onToggleMute={handleToggleMute}
        onOpenMap={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          setShowMap(true);
        }}
        onOpenQuestLog={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          setShowQuestLog(true);
        }}
        onOpenAppearance={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          setShowAppearanceModal(true);
        }}
        onOpenPause={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          setShowPause(true);
        }}
        onInteract={() => {
          soundEngine.unlock();
          sceneRef.current?.triggerInteract();
        }}
        onJoystickMove={(x, y) => sceneRef.current?.setJoystick(x, y)}
      />

      {activeDialogue && (
        <DialogueBox
          lines={activeDialogue.lines}
          onAdvanceBlip={() => soundEngine.playDialogueBlip()}
          onComplete={() => {
            const after = activeDialogue.after;
            setActiveDialogue(null);
            after?.();
          }}
        />
      )}

      {activeTrialArea && (
        <TrialModal
          area={WORLD_AREAS[activeTrialArea]}
          existingHintsUsed={save.trialRecords[activeTrialArea]?.hintsUsed || 0}
          onHintUsed={() => {
            soundEngine.playHint();
            updateSave((prev) => ({ ...prev, totalHintsUsed: prev.totalHintsUsed + 1 }));
          }}
          onComplete={handleTrialComplete}
          onClose={() => {
            setActiveTrialArea(null);
            sceneRef.current?.resetCameraZoom();
          }}
        />
      )}

      {fragmentPopup && (
        <FragmentAnimation
          fragmentId={fragmentPopup.fragmentId}
          summary={fragmentPopup.summary}
          onContinue={() => {
            const nextArea = fragmentPopup.nextArea;
            setFragmentPopup(null);
            if (nextArea) {
              travelToArea(nextArea);
            }
          }}
        />
      )}

      {showMap && (
        <WorldMapModal
          currentArea={save.currentArea}
          completedAreas={save.completedAreas}
          collectedFragments={save.collectedFragments}
          onSelectArea={(areaId) => travelToArea(areaId)}
          onClose={() => setShowMap(false)}
        />
      )}

      {showQuestLog && <QuestLogModal save={save} onClose={() => setShowQuestLog(false)} />}

      {showPause && (
        <PauseMenuModal
          audio={save.audio}
          certificateUnlocked={save.certificateUnlocked}
          letterUnlocked={save.letterUnlocked}
          onResume={() => setShowPause(false)}
          onUpdateAudio={handleUpdateAudio}
          onOpenAppearance={() => {
            setShowPause(false);
            setShowAppearanceModal(true);
          }}
          onOpenCertificate={() => {
            setShowPause(false);
            setScreen('CERTIFICATE');
          }}
          onOpenLetter={() => {
            setShowPause(false);
            setScreen('BIRTHDAY_LETTER');
          }}
          onReturnTitle={() => {
            setShowPause(false);
            setScreen('TITLE');
          }}
          onRestartGame={handleRestartEntireGame}
        />
      )}

      {showAppearanceModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-sm">
          <CharacterCreator
            initialProfile={save.trainer}
            mode="edit"
            onSave={handleSaveAppearanceEdit}
            onCancel={() => setShowAppearanceModal(false)}
          />
        </div>
      )}

      {activeStory && (
        <StoryCutscene
          story={activeStory.story}
          onComplete={() => {
            const after = activeStory.after;
            setActiveStory(null);
            soundEngine.playClick();
            after?.();
          }}
        />
      )}

      {activeMiniTask && (
        <MiniTaskModal
          areaId={activeMiniTask.areaId}
          taskKind={activeMiniTask.taskKind}
          clueTitle={activeMiniTask.clue.title}
          onComplete={() => {
            const clue = activeMiniTask.clue;
            setActiveMiniTask(null);
            soundEngine.playClueFound();
            updateSave((prev) =>
              prev.inspectedClues.includes(clue.id)
                ? prev
                : {
                    ...prev,
                    inspectedClues: [...prev.inspectedClues, clue.id],
                    score: prev.score + 55,
                  }
            );
            setActiveDialogue({ lines: clue.dialogue });
          }}
          onClose={() => setActiveMiniTask(null)}
        />
      )}
      {levelUpNotice && (
        <div className="pointer-events-none fixed top-20 inset-x-0 z-50 flex justify-center px-4 animate-fade-in-up">
          <div className="bg-slate-950/92 border-2 border-amber-300/80 rounded-xl px-5 py-3 shadow-2xl text-center backdrop-blur-md">
            <p className="font-display text-sm sm:text-base font-bold text-amber-300">
              Level Up! · Lv.{levelUpNotice.level}
            </p>
            <p className="text-xs text-slate-200 mt-0.5">{levelUpNotice.title}</p>
          </div>
        </div>
      )}
    </div>
  );
}
