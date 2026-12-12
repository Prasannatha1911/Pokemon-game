import Phaser from 'phaser';
import { AREA_BACKGROUNDS, AREA_ORDER, SPRITE_ASSETS, WORLD_AREAS } from '../data/worldData';
import {
  AreaConfig,
  AreaId,
  NearbyInteractable,
  TrainerProfile,
  WorldClue,
} from '../types/game';

export interface WorldSceneCallbacks {
  onNearbyChange: (item: NearbyInteractable | null) => void;
  onInteractClue: (clue: WorldClue) => void;
  onInteractLegendary: (areaId: AreaId) => void;
  onInteractPortal: (targetArea: AreaId) => void;
  onFootstep: (areaId: AreaId) => void;
}

interface InteractableNode {
  id: string;
  label: string;
  kind: 'clue' | 'legendary' | 'portal';
  x: number;
  y: number;
  radius: number;
  clue?: WorldClue;
  targetArea?: AreaId;
}

interface ObstacleRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const WORLD_WIDTH = 1080;
const WORLD_HEIGHT = 760;

function hexToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

export class WorldScene extends Phaser.Scene {
  private callbacks: WorldSceneCallbacks;
  private currentAreaId: AreaId = 'lab';
  private trainerProfile!: TrainerProfile;
  private inspectedClues: Set<string> = new Set();
  private completedAreas: Set<AreaId> = new Set();
  private canEnterCelestial = false;
  private inputLocked = false;

  private playerContainer!: Phaser.GameObjects.Container;
  private companionContainer!: Phaser.GameObjects.Container;
  private legendaryContainer!: Phaser.GameObjects.Container;
  private promptContainer!: Phaser.GameObjects.Container;
  private promptText!: Phaser.GameObjects.Text;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    interactE: Phaser.Input.Keyboard.Key;
    interactSpace: Phaser.Input.Keyboard.Key;
  };

  private joystickVec = { x: 0, y: 0 };
  private tapTarget: { x: number; y: number } | null = null;
  private interactables: InteractableNode[] = [];
  private obstacles: ObstacleRect[] = [];
  private nearbyItem: NearbyInteractable | null = null;
  private ambientTimers: Phaser.Time.TimerEvent[] = [];
  private animatedObjects: { obj: Phaser.GameObjects.GameObject; type: string; baseX: number; baseY: number; phase: number }[] = [];
  private stepCooldown = 0;
  private walkPhase = 0;
  private lastDir = 1;
  private sceneBuilt = false;

  private getBaseZoom(): number {
    const w = this.scale.width || window.innerWidth;
    const h = this.scale.height || window.innerHeight;
    if (w < 640) {
      // Portrait or compact phone: zoom out smoothly so clues & legendary stay visible
      return Phaser.Math.Clamp(Math.min(w / 620, h / 660), 0.54, 0.85);
    }
    if (w < 1024) {
      return Phaser.Math.Clamp(Math.min(w / 900, h / 680), 0.72, 0.96);
    }
    return 1;
  }

  constructor(callbacks: WorldSceneCallbacks) {
    super('WorldScene');
    this.callbacks = callbacks;
  }

  public initData(params: {
    areaId: AreaId;
    trainer: TrainerProfile;
    inspectedClues: string[];
    completedAreas: AreaId[];
    canEnterCelestial: boolean;
  }): void {
    this.currentAreaId = params.areaId;
    this.trainerProfile = params.trainer;
    this.inspectedClues = new Set(params.inspectedClues);
    this.completedAreas = new Set(params.completedAreas);
    this.canEnterCelestial = params.canEnterCelestial;
  }

  public preload(): void {
    (Object.keys(AREA_BACKGROUNDS) as AreaId[]).forEach((areaId) => {
      const key = `bg_${areaId}`;
      if (!this.textures.exists(key)) {
        this.load.image(key, AREA_BACKGROUNDS[areaId]);
      }
    });
    Object.entries(SPRITE_ASSETS).forEach(([id, url]) => {
      const rawKey = `raw_sprite_${id}`;
      if (!this.textures.exists(rawKey)) {
        this.load.image(rawKey, url);
      }
    });
  }

  /**
   * Removes the pure white backdrop around each anime sprite using corner-seeded
   * flood-fill so interior white details (eyes, shirts, silver armor) remain solid.
   */
  private ensureCutoutTexture(id: string): string | null {
    const outKey = `cutout_${id}`;
    if (this.textures.exists(outKey)) return outKey;
    const rawKey = `raw_sprite_${id}`;
    if (!this.textures.exists(rawKey)) return null;

    const src = this.textures.get(rawKey).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
    const w = src.width || 512;
    const h = src.height || 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(src, 0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    const data = img.data;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isNearWhite = (idx: number) => {
      const p = idx * 4;
      return data[p] > 236 && data[p + 1] > 236 && data[p + 2] > 236;
    };

    const seed = (x: number, y: number) => {
      const idx = y * w + x;
      if (!visited[idx] && isNearWhite(idx)) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      seed(x, 0);
      seed(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      seed(0, y);
      seed(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0;
      const x = idx % w;
      const y = (idx - x) / w;

      if (x > 0) {
        const n = idx - 1;
        if (!visited[n] && isNearWhite(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (x < w - 1) {
        const n = idx + 1;
        if (!visited[n] && isNearWhite(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (y > 0) {
        const n = idx - w;
        if (!visited[n] && isNearWhite(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
      if (y < h - 1) {
        const n = idx + w;
        if (!visited[n] && isNearWhite(n)) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    // Soften 1px fringe around removed edges for clean anti-aliased blending
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
        if (lum > 218) {
          const adjClear =
            data[(idx - 1) * 4 + 3] === 0 ||
            data[(idx + 1) * 4 + 3] === 0 ||
            data[(idx - w) * 4 + 3] === 0 ||
            data[(idx + w) * 4 + 3] === 0;
          if (adjClear) {
            data[p + 3] = Math.round(data[p + 3] * 0.35);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    this.textures.addCanvas(outKey, canvas);
    return outKey;
  }

  public create(): void {
    Object.keys(SPRITE_ASSETS).forEach((id) => this.ensureCutoutTexture(id));
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      interactE: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      interactSpace: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
    };

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.inputLocked) return;
      const worldPoint = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      for (const node of this.interactables) {
        const distToNode = Phaser.Math.Distance.Between(worldPoint.x, worldPoint.y, node.x, node.y);
        const playerDist = Phaser.Math.Distance.Between(
          this.playerContainer.x,
          this.playerContainer.y,
          node.x,
          node.y
        );
        if (distToNode < 54 && playerDist < 185) {
          this.tapTarget = null;
          this.triggerNodeInteraction(node);
          return;
        }
      }
      // Mobile-friendly tap-to-move anywhere on the floor
      this.tapTarget = {
        x: Phaser.Math.Clamp(worldPoint.x, 95, WORLD_WIDTH - 95),
        y: Phaser.Math.Clamp(worldPoint.y, 205, WORLD_HEIGHT - 85),
      };
    });

    this.scale.on(Phaser.Scale.Events.RESIZE, () => {
      if (!this.inputLocked) {
        this.cameras.main.setZoom(this.getBaseZoom());
      }
    });

    this.buildArea(this.currentAreaId);
    this.sceneBuilt = true;
  }

  public setJoystick(x: number, y: number): void {
    this.joystickVec.x = x;
    this.joystickVec.y = y;
  }

  public setInputLocked(locked: boolean): void {
    this.inputLocked = locked;
    if (locked) {
      this.joystickVec.x = 0;
      this.joystickVec.y = 0;
      this.tapTarget = null;
    }
  }

  public updateProgressState(params: {
    inspectedClues: string[];
    completedAreas: AreaId[];
    canEnterCelestial: boolean;
    trainer: TrainerProfile;
  }): void {
    const trainerChanged =
      !this.trainerProfile ||
      this.trainerProfile.outfitColor !== params.trainer.outfitColor ||
      this.trainerProfile.hairColor !== params.trainer.hairColor ||
      this.trainerProfile.hairstyle !== params.trainer.hairstyle ||
      this.trainerProfile.hatStyle !== params.trainer.hatStyle ||
      this.trainerProfile.outfitStyle !== params.trainer.outfitStyle ||
      this.trainerProfile.avatarId !== params.trainer.avatarId ||
      this.trainerProfile.starterId !== params.trainer.starterId;

    this.inspectedClues = new Set(params.inspectedClues);
    this.completedAreas = new Set(params.completedAreas);
    this.canEnterCelestial = params.canEnterCelestial;
    this.trainerProfile = params.trainer;

    if (this.sceneBuilt && trainerChanged && this.playerContainer) {
      const px = this.playerContainer.x;
      const py = this.playerContainer.y;
      const cx = this.companionContainer.x;
      const cy = this.companionContainer.y;
      this.playerContainer.destroy();
      this.companionContainer.destroy();
      this.createPlayerAndCompanion(px, py, cx, cy);
    }
  }

  public loadAreaWithTransition(areaId: AreaId): void {
    if (!this.sceneBuilt) {
      this.currentAreaId = areaId;
      return;
    }
    this.cameras.main.fadeOut(280, 10, 14, 24);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.currentAreaId = areaId;
      this.buildArea(areaId);
      this.cameras.main.fadeIn(360, 10, 14, 24);
    });
  }

  public triggerInteract(): void {
    if (this.inputLocked || !this.nearbyItem) return;
    const node = this.interactables.find((n) => n.id === this.nearbyItem!.id);
    if (node) {
      this.triggerNodeInteraction(node);
    }
  }

  public cinematicEncounterZoom(areaId: AreaId): void {
    const area = WORLD_AREAS[areaId];
    this.cameras.main.flash(420, 255, 248, 220, true);
    this.cameras.main.pan(area.legendaryX, area.legendaryY + 20, 480, 'Cubic.easeOut');
    this.cameras.main.zoomTo(this.getBaseZoom() * 1.22, 480, 'Cubic.easeOut');
  }

  public resetCameraZoom(): void {
    this.cameras.main.zoomTo(this.getBaseZoom(), 420, 'Cubic.easeOut');
    if (this.playerContainer) {
      this.cameras.main.startFollow(this.playerContainer, true, 0.08, 0.08);
    }
  }

  private triggerNodeInteraction(node: InteractableNode): void {
    if (node.kind === 'clue' && node.clue) {
      this.callbacks.onInteractClue(node.clue);
    } else if (node.kind === 'legendary') {
      this.cinematicEncounterZoom(this.currentAreaId);
      this.callbacks.onInteractLegendary(this.currentAreaId);
    } else if (node.kind === 'portal' && node.targetArea) {
      this.callbacks.onInteractPortal(node.targetArea);
    }
  }

  private clearCurrentArea(): void {
    this.ambientTimers.forEach((t) => t.destroy());
    this.ambientTimers = [];
    this.animatedObjects = [];
    this.interactables = [];
    this.obstacles = [];
    this.children.removeAll(true);
    this.nearbyItem = null;
    this.callbacks.onNearbyChange(null);
  }

  private buildArea(areaId: AreaId): void {
    this.clearCurrentArea();
    const area = WORLD_AREAS[areaId];
    this.cameras.main.setBackgroundColor(area.bgTint);

    // 1. Hand-painted 2D RPG sanctuary backdrop + subtle live atmospheric overlays
    const bgKey = `bg_${areaId}`;
    if (this.textures.exists(bgKey)) {
      const mapImg = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, bgKey).setDepth(-700);
      const tex = this.textures.get(bgKey).getSourceImage() as { width: number; height: number };
      const scale = Math.max(WORLD_WIDTH / (tex.width || 1280), WORLD_HEIGHT / (tex.height || 720));
      mapImg.setScale(scale);

      // Gentle vignette scrim so interactive clues, player, and legendaries pop crisply
      const scrim = this.add.graphics().setDepth(-650);
      scrim.fillStyle(0x050914, 0.24);
      scrim.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      scrim.lineStyle(3, hexToNum(area.accentColor), 0.28);
      scrim.strokeRoundedRect(24, 24, WORLD_WIDTH - 48, WORLD_HEIGHT - 48, 22);
    }

    // Subtle live environmental effects layered over the painting
    this.addAnimatedAtmosphere(areaId, area.accentColor);

    // 2. Clues & interactive objects
    area.clues.forEach((clue) => {
      this.createClueNode(clue, area);
    });

    // Subtle glowing guiding floor runes connecting spawn -> clues -> legendary
    const trail = this.add.graphics().setDepth(-200);
    trail.lineStyle(2, hexToNum(area.accentColor), 0.24);
    let prevX = area.spawnX;
    let prevY = area.spawnY;
    area.clues.forEach((clue) => {
      trail.lineBetween(prevX, prevY, clue.x, clue.y);
      prevX = clue.x;
      prevY = clue.y;
    });
    trail.lineBetween(prevX, prevY, area.legendaryX, area.legendaryY);

    // 3. Portal to next area (or Celestial Temple when unlocked)
    this.createPortalIfAvailable(areaId);

    // 4. Legendary Pokémon encounter
    this.legendaryContainer = this.createLegendarySprite(area.legendaryId, area.legendaryX, area.legendaryY, area.accentColor);
    this.legendaryContainer.setDepth(area.legendaryY);
    this.interactables.push({
      id: `legendary_${areaId}`,
      label: `Speak with ${area.legendaryName}`,
      kind: 'legendary',
      x: area.legendaryX,
      y: area.legendaryY,
      radius: 95,
    });

    // 5. Player & following companion
    this.createPlayerAndCompanion(area.spawnX, area.spawnY, area.spawnX - 42, area.spawnY + 14);

    // 6. World-space interaction indicator floating above nearby target
    this.promptContainer = this.add.container(0, 0).setDepth(2000).setVisible(false);
    const pill = this.add.graphics();
    pill.fillStyle(0x0f172a, 0.92);
    pill.lineStyle(1.5, 0xfbbf24, 0.9);
    pill.fillRoundedRect(-58, -15, 116, 28, 10);
    pill.strokeRoundedRect(-58, -15, 116, 28, 10);
    this.promptText = this.add
      .text(0, -1, '[E] Interact', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '11px',
        color: '#FEF3C7',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.promptContainer.add([pill, this.promptText]);

    // 7. Soft ambient particles
    this.spawnAmbientParticles(areaId, area.accentColor);

    // 8. Camera follows player smoothly with responsive mobile zoom
    this.tapTarget = null;
    this.cameras.main.setZoom(this.getBaseZoom());
    this.cameras.main.startFollow(this.playerContainer, true, 0.09, 0.09);
    this.cameras.main.centerOn(area.spawnX + 100, area.spawnY - 80);
  }

  private addAnimatedAtmosphere(areaId: AreaId, accentHex: string): void {
    const col = hexToNum(accentHex);

    if (areaId === 'temple' || areaId === 'celestial') {
      // Rotating golden astrolabe ring overlaying the temple floor / altar
      const cx = areaId === 'temple' ? 540 : 520;
      const cy = areaId === 'temple' ? 430 : 285;
      const ring = this.add.container(cx, cy).setDepth(-300);
      const rg = this.add.graphics();
      rg.lineStyle(2.5, areaId === 'celestial' ? 0xfbbf24 : 0x93c5fd, 0.42);
      rg.strokeCircle(0, 0, areaId === 'celestial' ? 145 : 175);
      rg.lineStyle(1.5, 0xfde68a, 0.35);
      rg.strokeCircle(0, 0, areaId === 'celestial' ? 180 : 138);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        rg.fillStyle(0xfef08a, 0.7);
        rg.fillCircle(Math.cos(a) * (areaId === 'celestial' ? 180 : 175), Math.sin(a) * (areaId === 'celestial' ? 180 : 175), 4);
      }
      ring.add(rg);
      this.animatedObjects.push({ obj: ring, type: 'spin', baseX: cx, baseY: cy, phase: 0 });
    }

    if (areaId === 'lake') {
      // Soft pulsing mirror ripples
      for (let i = 0; i < 3; i++) {
        const rx = 280 + i * 240;
        const ry = 370 + (i % 2) * 140;
        const r = this.add.graphics().setDepth(-320);
        r.lineStyle(1.5, 0xfbcfe8, 0.42);
        r.strokeEllipse(0, 0, 110 + i * 20, 38 + i * 6);
        r.setPosition(rx, ry);
        this.animatedObjects.push({ obj: r, type: 'pulse', baseX: rx, baseY: ry, phase: i * 1.4 });
      }
    }

    if (areaId === 'forest') {
      // Drifting translucent illusion orbs
      [
        { x: 420, y: 390 },
        { x: 640, y: 360 },
      ].forEach((m, i) => {
        const g = this.add.graphics().setDepth(m.y);
        g.fillStyle(0x34d399, 0.28);
        g.fillCircle(0, 0, 18);
        g.lineStyle(1.5, 0xa7f3d0, 0.75);
        g.strokeCircle(0, 0, 18);
        g.setPosition(m.x, m.y);
        this.animatedObjects.push({ obj: g, type: 'illusion', baseX: m.x, baseY: m.y, phase: i * 2.1 });
      });
    }

    if (areaId === 'ruins') {
      // Rescue group visual markers aligned nicely over left & right ruins
      const ga = this.add.container(240, 385).setDepth(375);
      const gag = this.add.graphics();
      gag.fillStyle(0x020617, 0.42);
      gag.fillEllipse(0, 22, 92, 22);
      [
        { x: -20, y: 4, c: 0xd9a066 },
        { x: 2, y: 10, c: 0xfde047 },
        { x: 22, y: 2, c: 0x60a5fa },
      ].forEach((m) => {
        gag.fillStyle(m.c, 1);
        gag.fillCircle(m.x, m.y, 11);
        gag.fillStyle(0x0f172a, 1);
        gag.fillCircle(m.x - 3, m.y - 2, 1.8);
        gag.fillCircle(m.x + 3, m.y - 2, 1.8);
      });
      ga.add(gag);
      this.animatedObjects.push({ obj: ga, type: 'floatSlow', baseX: 240, baseY: 385, phase: 0 });

      const gb = this.add.container(800, 385).setDepth(375);
      const gbg = this.add.graphics();
      gbg.fillStyle(0x60a5fa, 0.25);
      gbg.fillCircle(0, -6, 36);
      gbg.fillStyle(0x93c5fd, 0.85);
      gbg.fillCircle(0, -6, 14);
      gbg.lineStyle(2, 0xfef3c7, 0.9);
      gbg.strokeCircle(0, -6, 20);
      gb.add(gbg);
      this.animatedObjects.push({ obj: gb, type: 'pulse', baseX: 800, baseY: 385, phase: 1.1 });
    }

    // Soft ambient glowing veil ring near the legendary
    const aura = this.add.graphics().setDepth(-260);
    aura.fillStyle(col, 0.14);
    aura.fillEllipse(WORLD_AREAS[areaId].legendaryX, WORLD_AREAS[areaId].legendaryY + 26, 150, 52);
  }

  private drawIsoTileGrid(
    floorColor1: number,
    floorColor2: number,
    lineColor: number,
    originY = 170,
    floorBottom = 710
  ): void {
    const g = this.add.graphics().setDepth(-500);
    g.fillStyle(floorColor1, 1);
    g.fillRect(60, originY, WORLD_WIDTH - 120, floorBottom - originY);

    // Subtle three-quarter perspective diamond grid
    g.lineStyle(1, lineColor, 0.22);
    const step = 72;
    for (let x = 60; x <= WORLD_WIDTH - 60; x += step) {
      g.beginPath();
      g.moveTo(x, originY);
      g.lineTo(x + (x - WORLD_WIDTH / 2) * 0.14, floorBottom);
      g.strokePath();
    }
    for (let y = originY; y <= floorBottom; y += step * 0.68) {
      g.fillStyle(floorColor2, (Math.floor(y / 48) % 2 === 0 ? 0.14 : 0));
      g.fillRect(60, y, WORLD_WIDTH - 120, step * 0.34);
      g.beginPath();
      g.moveTo(60, y);
      g.lineTo(WORLD_WIDTH - 60, y);
      g.strokePath();
    }
    g.lineStyle(2.5, lineColor, 0.45);
    g.strokeRoundedRect(60, originY, WORLD_WIDTH - 120, floorBottom - originY, 18);
  }

  private drawLabEnvironment(): void {
    // Upper back wall (2.5D perspective)
    const wall = this.add.graphics().setDepth(-600);
    wall.fillStyle(0x162033, 1);
    wall.fillRect(0, 0, WORLD_WIDTH, 185);
    wall.fillStyle(0x0f172a, 1);
    wall.fillRect(0, 0, WORLD_WIDTH, 60);
    wall.lineStyle(3, 0x38bdf8, 0.35);
    wall.lineBetween(60, 178, WORLD_WIDTH - 60, 178);

    this.drawIsoTileGrid(0x182235, 0x1e2d45, 0x475569, 178, 700);

    // Glowing computer monitors along back wall
    const screens = [200, 420, 640, 860];
    screens.forEach((sx, idx) => {
      const c = this.add.container(sx, 128).setDepth(130);
      const frame = this.add.graphics();
      frame.fillStyle(0x0f172a, 1);
      frame.lineStyle(2, 0x64748b, 0.8);
      frame.fillRoundedRect(-56, -34, 112, 66, 8);
      frame.strokeRoundedRect(-56, -34, 112, 66, 8);
      frame.fillStyle(idx % 2 === 0 ? 0x06b6d4 : 0x7c3aed, 0.38);
      frame.fillRoundedRect(-48, -26, 96, 50, 4);
      // Scanlines / chart bars
      frame.fillStyle(idx % 2 === 0 ? 0x67e8f9 : 0xc4b5fd, 0.8);
      for (let i = 0; i < 4; i++) {
        frame.fillRect(-36, -16 + i * 10, 26 + ((idx + i * 19) % 44), 3);
      }
      c.add(frame);
      this.animatedObjects.push({ obj: frame, type: 'flicker', baseX: sx, baseY: 128, phase: idx * 1.4 });
    });

    // Broken stasis chamber near center-back
    const tank = this.add.container(820, 240).setDepth(210);
    const tg = this.add.graphics();
    tg.fillStyle(0x020617, 0.55);
    tg.fillEllipse(0, 52, 130, 32);
    tg.fillStyle(0x334155, 1);
    tg.fillRoundedRect(-54, 24, 108, 30, 8);
    tg.fillStyle(0x67e8f9, 0.16);
    tg.lineStyle(2, 0xa78bfa, 0.65);
    tg.fillRoundedRect(-44, -90, 88, 116, 18);
    tg.strokeRoundedRect(-44, -90, 88, 116, 18);
    // Crack lines
    tg.lineStyle(2, 0xe2e8f0, 0.7);
    tg.lineBetween(-18, -50, 12, -20);
    tg.lineBetween(12, -20, -4, 4);
    tg.lineBetween(12, -20, 32, -32);
    tank.add(tg);

    // Cracked glass shards & lab consoles
    const shards = [
      { x: 520, y: 465 },
      { x: 590, y: 525 },
      { x: 480, y: 530 },
      { x: 750, y: 310 },
    ];
    const sg = this.add.graphics().setDepth(10);
    shards.forEach((s) => {
      sg.fillStyle(0xbae6fd, 0.48);
      sg.fillTriangle(s.x, s.y, s.x + 18, s.y + 8, s.x + 6, s.y + 18);
      sg.fillStyle(0xe0f2fe, 0.35);
      sg.fillTriangle(s.x + 22, s.y - 6, s.x + 36, s.y + 2, s.x + 26, s.y + 10);
    });

    // Side lab pillars with collisions
    this.addSolidProp(190, 440, 62, 48, 0x334155, 0x38bdf8, 'lab_desk');
    this.addSolidProp(880, 500, 68, 48, 0x334155, 0xa78bfa, 'lab_desk');
  }

  private drawForestEnvironment(): void {
    const bg = this.add.graphics().setDepth(-600);
    bg.fillStyle(0x0b1f18, 1);
    bg.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Layered moss clearing
    this.drawIsoTileGrid(0x132f25, 0x1a3f31, 0x34d399, 170, 705);

    // Forking forest dirt pathways
    const path = this.add.graphics().setDepth(-450);
    path.fillStyle(0x3f3224, 0.58);
    path.fillRoundedRect(160, 500, 760, 68, 30);
    path.fillRoundedRect(310, 290, 72, 260, 26);
    path.fillRoundedRect(510, 270, 72, 290, 26);
    path.fillRoundedRect(760, 250, 90, 310, 26);

    // Stylized layered 2.5D trees
    const trees = [
      { x: 130, y: 240, s: 1.0 },
      { x: 260, y: 220, s: 0.9 },
      { x: 440, y: 205, s: 1.05 },
      { x: 640, y: 215, s: 0.95 },
      { x: 960, y: 260, s: 1.1 },
      { x: 140, y: 630, s: 1.0 },
      { x: 940, y: 600, s: 1.05 },
    ];
    trees.forEach((tr, i) => {
      const c = this.add.container(tr.x, tr.y).setDepth(tr.y);
      const g = this.add.graphics();
      // Shadow
      g.fillStyle(0x020617, 0.4);
      g.fillEllipse(0, 22, 74 * tr.s, 22 * tr.s);
      // Trunk
      g.fillStyle(0x4a3525, 1);
      g.fillRoundedRect(-12 * tr.s, -24 * tr.s, 24 * tr.s, 46 * tr.s, 5);
      // Multi-tiered canopy
      g.fillStyle(0x065f46, 1);
      g.fillCircle(0, -48 * tr.s, 44 * tr.s);
      g.fillStyle(0x047857, 1);
      g.fillCircle(-20 * tr.s, -36 * tr.s, 28 * tr.s);
      g.fillCircle(20 * tr.s, -36 * tr.s, 28 * tr.s);
      g.fillStyle(0x10b981, 0.65);
      g.fillCircle(-4 * tr.s, -60 * tr.s, 26 * tr.s);
      c.add(g);
      this.animatedObjects.push({ obj: c, type: 'sway', baseX: tr.x, baseY: tr.y, phase: i * 0.9 });
    });

    // Disappearing illusion pillars/orbs
    const mirages = [
      { x: 430, y: 410 },
      { x: 640, y: 375 },
      { x: 430, y: 600 },
    ];
    mirages.forEach((m, i) => {
      const g = this.add.graphics().setDepth(m.y);
      g.fillStyle(0x34d399, 0.25);
      g.fillEllipse(0, 16, 44, 14);
      g.lineStyle(2, 0x6ee7b7, 0.8);
      g.fillStyle(0x064e3b, 0.7);
      g.fillCircle(0, -10, 16);
      g.strokeCircle(0, -10, 16);
      g.setPosition(m.x, m.y);
      this.animatedObjects.push({ obj: g, type: 'illusion', baseX: m.x, baseY: m.y, phase: i * 2.1 });
    });
  }

  private drawTempleEnvironment(): void {
    const bg = this.add.graphics().setDepth(-600);
    bg.fillStyle(0x0b1226, 1);
    bg.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.drawIsoTileGrid(0x172554, 0x1e3a8a, 0x93c5fd, 165, 705);

    // Giant rotating clock gear inlaid in temple floor
    const clock = this.add.container(540, 420).setDepth(-380);
    const cg = this.add.graphics();
    cg.lineStyle(4, 0x60a5fa, 0.45);
    cg.strokeCircle(0, 0, 185);
    cg.lineStyle(2, 0xfbbf24, 0.42);
    cg.strokeCircle(0, 0, 150);
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      cg.lineStyle(3, i % 3 === 0 ? 0xfde68a : 0x60a5fa, 0.55);
      cg.lineBetween(Math.cos(ang) * 135, Math.sin(ang) * 135, Math.cos(ang) * 165, Math.sin(ang) * 165);
    }
    // Clock hands
    cg.lineStyle(5, 0xfde68a, 0.55);
    cg.lineBetween(0, 0, 0, -110);
    cg.lineStyle(4, 0x93c5fd, 0.55);
    cg.lineBetween(0, 0, 82, 32);
    clock.add(cg);
    this.animatedObjects.push({ obj: clock, type: 'spin', baseX: 540, baseY: 420, phase: 0 });

    // Ancient marble columns
    const cols = [150, 340, 740, 930];
    cols.forEach((cx) => {
      this.addSolidProp(cx, 220, 48, 42, 0xcbd5e1, 0x60a5fa, 'pillar');
    });

    // Frozen time crystals floating in air
    const shards = [
      { x: 260, y: 470 },
      { x: 760, y: 480 },
      { x: 540, y: 270 },
      { x: 420, y: 310 },
    ];
    shards.forEach((sh, i) => {
      const g = this.add.graphics().setDepth(sh.y + 40);
      g.fillStyle(0x93c5fd, 0.72);
      g.fillTriangle(0, -18, 12, 0, -12, 0);
      g.fillStyle(0x3b82f6, 0.55);
      g.fillTriangle(0, 18, 12, 0, -12, 0);
      g.setPosition(sh.x, sh.y);
      this.animatedObjects.push({ obj: g, type: 'float', baseX: sh.x, baseY: sh.y, phase: i * 1.3 });
    });
  }

  private drawRuinsEnvironment(): void {
    const bg = this.add.graphics().setDepth(-600);
    bg.fillStyle(0x1f160d, 1);
    bg.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.drawIsoTileGrid(0x3b2a1a, 0x4b3621, 0xf59e0b, 175, 705);

    // Cracked sandstone courtyard circle
    const court = this.add.graphics().setDepth(-400);
    court.lineStyle(3, 0xfbbf24, 0.35);
    court.strokeEllipse(520, 420, 620, 320);

    // Visual rescue group A (Left): small ordinary Pokémon silhouettes
    const groupA = this.add.container(240, 370).setDepth(365);
    const ga = this.add.graphics();
    ga.fillStyle(0x020617, 0.35);
    ga.fillEllipse(0, 26, 110, 26);
    // Cute huddle dots
    [
      { x: -24, y: 6, col: 0xd9a066 },
      { x: 4, y: 12, col: 0xfde047 },
      { x: 28, y: 4, col: 0x60a5fa },
    ].forEach((m) => {
      ga.fillStyle(m.col, 1);
      ga.fillCircle(m.x, m.y, 13);
      ga.fillStyle(0x1e293b, 1);
      ga.fillCircle(m.x - 4, m.y - 2, 2);
      ga.fillCircle(m.x + 4, m.y - 2, 2);
    });
    groupA.add(ga);
    this.animatedObjects.push({ obj: groupA, type: 'floatSlow', baseX: 240, baseY: 370, phase: 0 });

    // Visual rescue group B (Right): collapsed stone arch trapping glowing orb
    const groupB = this.add.container(800, 365).setDepth(360);
    const gb = this.add.graphics();
    gb.fillStyle(0x020617, 0.45);
    gb.fillEllipse(0, 32, 120, 28);
    gb.fillStyle(0x78716c, 1);
    gb.fillRoundedRect(-52, -32, 24, 62, 5);
    gb.fillRoundedRect(28, -32, 24, 62, 5);
    gb.fillRoundedRect(-56, -44, 112, 22, 6);
    gb.fillStyle(0x60a5fa, 0.8);
    gb.fillCircle(0, -4, 18);
    gb.lineStyle(2, 0xfef3c7, 0.9);
    gb.strokeCircle(0, -4, 22);
    groupB.add(gb);
    this.animatedObjects.push({ obj: groupB, type: 'pulse', baseX: 800, baseY: 365, phase: 1.2 });

    // Sandstone pillars
    this.addSolidProp(150, 230, 50, 42, 0x92400e, 0xf59e0b, 'pillar');
    this.addSolidProp(910, 230, 50, 42, 0x92400e, 0xf59e0b, 'pillar');
  }

  private drawLakeEnvironment(): void {
    const bg = this.add.graphics().setDepth(-600);
    bg.fillStyle(0x0f1024, 1);
    bg.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Surreal mirror lake water surface
    const water = this.add.graphics().setDepth(-500);
    water.fillGradientStyle(0x1e1b4b, 0x312e81, 0x0f172a, 0x4c1d95, 1);
    water.fillRoundedRect(60, 150, WORLD_WIDTH - 120, 560, 28);
    water.lineStyle(2.5, 0xf472b6, 0.45);
    water.strokeRoundedRect(60, 150, WORLD_WIDTH - 120, 560, 28);

    // Rippling starlight rings
    for (let i = 0; i < 4; i++) {
      const rx = 240 + i * 200;
      const ry = 360 + (i % 2) * 140;
      const r = this.add.graphics().setDepth(-420);
      r.lineStyle(1.5, 0xfbcfe8, 0.35);
      r.strokeEllipse(0, 0, 120 + i * 18, 42 + i * 6);
      r.setPosition(rx, ry);
      this.animatedObjects.push({ obj: r, type: 'pulse', baseX: rx, baseY: ry, phase: i * 1.1 });
    }

    // Floating mirror stepping stones
    const stones = [
      { x: 220, y: 560, w: 120 },
      { x: 340, y: 380, w: 96 },
      { x: 560, y: 495, w: 108 },
      { x: 700, y: 615, w: 98 },
      { x: 830, y: 315, w: 128 },
    ];
    const sg = this.add.graphics().setDepth(-300);
    stones.forEach((st) => {
      sg.fillStyle(0xf9a8d4, 0.16);
      sg.fillEllipse(st.x, st.y + 8, st.w + 18, 46);
      sg.fillStyle(0x334155, 0.85);
      sg.fillEllipse(st.x, st.y, st.w, 36);
      sg.lineStyle(1.5, 0xfbcfe8, 0.55);
      sg.strokeEllipse(st.x, st.y, st.w, 36);
    });

    // Floating surreal monoliths
    const monos = [
      { x: 165, y: 260 },
      { x: 600, y: 210 },
      { x: 925, y: 490 },
    ];
    monos.forEach((m, i) => {
      const g = this.add.graphics().setDepth(m.y);
      g.fillStyle(0xf472b6, 0.3);
      g.fillRoundedRect(-14, -42, 28, 64, 6);
      g.lineStyle(1.5, 0xfde68a, 0.7);
      g.strokeRoundedRect(-14, -42, 28, 64, 6);
      g.setPosition(m.x, m.y);
      this.animatedObjects.push({ obj: g, type: 'float', baseX: m.x, baseY: m.y, phase: i * 1.8 });
    });
  }

  private drawCelestialEnvironment(): void {
    const bg = this.add.graphics().setDepth(-600);
    bg.fillStyle(0x0b1120, 1);
    bg.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Golden cloud halo beneath platform
    const halo = this.add.graphics().setDepth(-500);
    halo.fillStyle(0xfde68a, 0.12);
    halo.fillEllipse(540, 420, 860, 490);
    halo.fillStyle(0xfbbf24, 0.08);
    halo.fillEllipse(540, 420, 720, 400);

    // White marble celestial terrace
    const floor = this.add.graphics().setDepth(-450);
    floor.fillStyle(0xf8fafc, 0.92);
    floor.fillEllipse(520, 420, 720, 400);
    floor.lineStyle(5, 0xd97706, 0.85);
    floor.strokeEllipse(520, 420, 720, 400);
    floor.lineStyle(2, 0xfbbf24, 0.65);
    floor.strokeEllipse(520, 420, 560, 300);

    // Rotating golden astrolabe ring
    const ring = this.add.container(520, 260).setDepth(-300);
    const rg = this.add.graphics();
    rg.lineStyle(3, 0xf59e0b, 0.7);
    rg.strokeCircle(0, 0, 130);
    rg.strokeCircle(0, 0, 165);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      rg.fillStyle(0xfef08a, 0.9);
      rg.fillCircle(Math.cos(a) * 165, Math.sin(a) * 165, 5);
    }
    ring.add(rg);
    this.animatedObjects.push({ obj: ring, type: 'spin', baseX: 520, baseY: 260, phase: 0 });
  }

  private addSolidProp(
    x: number,
    y: number,
    w: number,
    h: number,
    baseCol: number,
    accentCol: number,
    kind: 'lab_desk' | 'pillar'
  ): void {
    const c = this.add.container(x, y).setDepth(y);
    const g = this.add.graphics();
    g.fillStyle(0x020617, 0.42);
    g.fillEllipse(0, h * 0.45, w + 18, 20);
    if (kind === 'lab_desk') {
      g.fillStyle(baseCol, 1);
      g.fillRoundedRect(-w / 2, -h * 0.7, w, h, 8);
      g.lineStyle(1.5, accentCol, 0.7);
      g.strokeRoundedRect(-w / 2, -h * 0.7, w, h, 8);
      g.fillStyle(accentCol, 0.45);
      g.fillRoundedRect(-w / 2 + 10, -h * 0.52, w - 20, 10, 3);
    } else {
      g.fillStyle(baseCol, 1);
      g.fillRoundedRect(-w / 2, -92, w, 108, 6);
      g.fillStyle(accentCol, 0.55);
      g.fillRect(-w / 2, -62, w, 6);
      g.lineStyle(2, 0xfef3c7, 0.5);
      g.strokeRoundedRect(-w / 2 - 4, -98, w + 8, 16, 4);
    }
    c.add(g);
    this.obstacles.push({ x: x - w / 2, y: y - h / 2, w, h });
  }

  private createClueNode(clue: WorldClue, area: AreaConfig): void {
    const discovered = this.inspectedClues.has(clue.id);
    const c = this.add.container(clue.x, clue.y).setDepth(clue.y);
    const g = this.add.graphics();
    const col = discovered ? 0x94a3b8 : hexToNum(area.accentColor);

    // Soft ground shadow + glowing rune circle
    g.fillStyle(0x020617, 0.45);
    g.fillEllipse(0, 18, 48, 15);
    g.fillStyle(col, discovered ? 0.12 : 0.24);
    g.fillEllipse(0, 14, 58, 22);
    g.lineStyle(1.8, col, discovered ? 0.4 : 0.85);
    g.strokeEllipse(0, 14, 42, 16);

    // Sleek floating crystal diamond beacon instead of a flat square box
    const crystal = this.add.graphics();
    crystal.fillStyle(col, discovered ? 0.55 : 0.95);
    crystal.fillTriangle(0, -24, 13, -4, -13, -4);
    crystal.fillStyle(0xffffff, discovered ? 0.3 : 0.65);
    crystal.fillTriangle(0, -24, 5, -4, -13, -4);
    crystal.fillStyle(col, discovered ? 0.4 : 0.8);
    crystal.fillTriangle(0, 10, 13, -4, -13, -4);
    crystal.lineStyle(1.5, 0xfef9c3, discovered ? 0.4 : 0.9);
    crystal.strokeTriangle(0, -24, 13, -4, -13, -4);

    const tag = this.add
      .text(0, -40, discovered ? '✓' : '!', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: discovered ? '#CBD5E1' : '#FEF3C7',
        backgroundColor: 'rgba(15,23,42,0.72)',
        padding: { x: 5, y: 1 },
      })
      .setOrigin(0.5);

    c.add([g, crystal, tag]);
    this.animatedObjects.push({ obj: crystal, type: 'float', baseX: 0, baseY: 0, phase: clue.x * 0.02 });
    this.animatedObjects.push({ obj: tag, type: 'float', baseX: 0, baseY: -40, phase: clue.x * 0.02 });

    this.interactables.push({
      id: clue.id,
      label: clue.title,
      kind: 'clue',
      x: clue.x,
      y: clue.y,
      radius: 78,
      clue,
    });
  }

  private createPortalIfAvailable(areaId: AreaId): void {
    const idx = AREA_ORDER.indexOf(areaId);
    const isCurrentDone = this.completedAreas.has(areaId);
    if (!isCurrentDone || idx < 0 || idx >= AREA_ORDER.length - 1) return;

    const targetArea = AREA_ORDER[idx + 1];
    if (targetArea === 'celestial' && !this.canEnterCelestial) return;

    const px = 945;
    const py = 400;
    const c = this.add.container(px, py).setDepth(py);
    const g = this.add.graphics();
    const targetColor = hexToNum(WORLD_AREAS[targetArea].accentColor);

    g.fillStyle(targetColor, 0.25);
    g.fillEllipse(0, 0, 74, 108);
    g.lineStyle(3, targetColor, 0.95);
    g.strokeEllipse(0, 0, 58, 90);
    g.fillStyle(0xffffff, 0.72);
    g.fillEllipse(0, 0, 26, 48);

    const lbl = this.add
      .text(0, -68, `To ${WORLD_AREAS[targetArea].shortName}`, {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#FEF3C7',
        backgroundColor: 'rgba(15,23,42,0.8)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5);

    c.add([g, lbl]);
    this.animatedObjects.push({ obj: g, type: 'pulse', baseX: px, baseY: py, phase: 0 });

    this.interactables.push({
      id: `portal_${targetArea}`,
      label: `Enter ${WORLD_AREAS[targetArea].shortName}`,
      kind: 'portal',
      x: px,
      y: py,
      radius: 78,
      targetArea,
    });
  }

  private createLegendarySprite(
    legendaryId: string,
    x: number,
    y: number,
    accentHex: string
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const aura = this.add.graphics();
    const col = hexToNum(accentHex);

    // Ground shadow + glowing sanctuary ring
    aura.fillStyle(0x020617, 0.5);
    aura.fillEllipse(0, 44, 108, 28);
    aura.fillStyle(col, 0.16);
    aura.fillEllipse(0, 42, 134, 38);
    aura.lineStyle(2, col, 0.72);
    aura.strokeEllipse(0, 42, 118, 32);

    const cutoutKey = this.ensureCutoutTexture(legendaryId);
    let bodyObj: Phaser.GameObjects.GameObject;
    if (cutoutKey) {
      const sprite = this.add.image(0, -20, cutoutKey);
      const targetH = legendaryId === 'dialga' ? 156 : legendaryId === 'psyduck' ? 120 : 148;
      sprite.setScale(targetH / (sprite.height || 512));
      bodyObj = sprite;
    } else {
      // Arceus golden celestial crest
      const g = this.add.graphics();
      g.fillStyle(0xfbbf24, 0.25);
      g.fillCircle(0, -18, 56);
      g.lineStyle(4, 0xfef08a, 1);
      g.strokeEllipse(0, -16, 86, 40);
      g.fillStyle(0xf8fafc, 1);
      g.fillEllipse(0, -6, 36, 54);
      g.fillCircle(0, -40, 18);
      g.fillStyle(0x10b981, 1);
      g.fillCircle(-6, -40, 3);
      g.fillCircle(6, -40, 3);
      g.fillStyle(0xfbbf24, 1);
      g.fillCircle(0, -66, 6);
      bodyObj = g;
    }

    const nameTag = this.add
      .text(0, -108, WORLD_AREAS[this.currentAreaId].legendaryName, {
        fontFamily: 'Cinzel, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#FEF3C7',
        backgroundColor: 'rgba(15,23,42,0.82)',
        padding: { x: 9, y: 3 },
      })
      .setOrigin(0.5);

    c.add([aura, bodyObj, nameTag]);
    this.animatedObjects.push({
      obj: bodyObj,
      type: 'floatSlow',
      baseX: 0,
      baseY: cutoutKey ? -20 : 0,
      phase: 0,
    });
    return c;
  }

  private createPlayerAndCompanion(px: number, py: number, cx: number, cy: number): void {
    this.playerContainer = this.add.container(px, py).setDepth(py);
    const shadow = this.add.graphics();
    shadow.fillStyle(0x020617, 0.52);
    shadow.fillEllipse(0, 30, 56, 17);

    const trainerCutout = this.ensureCutoutTexture('trainer');
    if (trainerCutout) {
      const sprite = this.add.image(0, -18, trainerCutout);
      sprite.setScale(106 / (sprite.height || 512));
      this.playerContainer.add([shadow, sprite]);
    } else {
      const fallback = this.add.graphics();
      fallback.fillStyle(0x2563eb, 1);
      fallback.fillRoundedRect(-12, -16, 24, 24, 7);
      this.playerContainer.add([shadow, fallback]);
    }

    // Companion glowing aura orb following smoothly beside the trainer
    this.companionContainer = this.add.container(cx, cy).setDepth(cy);
    const cs = this.add.graphics();
    cs.fillStyle(0x020617, 0.35);
    cs.fillEllipse(0, 18, 30, 10);
    const starterColors: Record<string, number> = {
      pikachu: 0xfacc15,
      eevee: 0xd9a066,
      charmander: 0xf97316,
      bulbasaur: 0x22c55e,
      squirtle: 0x38bdf8,
      riolu: 0x60a5fa,
    };
    const scol = starterColors[this.trainerProfile.starterId] || 0xfacc15;
    cs.fillStyle(scol, 0.25);
    cs.fillCircle(0, -6, 18);
    cs.fillStyle(scol, 0.92);
    cs.fillCircle(0, -6, 9);
    cs.fillStyle(0xffffff, 0.85);
    cs.fillCircle(-3, -9, 3);
    this.companionContainer.add(cs);
    this.animatedObjects.push({ obj: cs, type: 'floatSlow', baseX: 0, baseY: 0, phase: 0.7 });
  }

  private spawnAmbientParticles(areaId: AreaId, accentHex: string): void {
    const col = hexToNum(accentHex);
    const count = areaId === 'lake' || areaId === 'celestial' ? 28 : 18;
    for (let i = 0; i < count; i++) {
      const p = this.add.graphics().setDepth(900);
      p.fillStyle(col, Phaser.Math.FloatBetween(0.28, 0.72));
      p.fillCircle(0, 0, Phaser.Math.FloatBetween(2, 4));
      const x = Phaser.Math.Between(80, WORLD_WIDTH - 80);
      const y = Phaser.Math.Between(120, WORLD_HEIGHT - 80);
      p.setPosition(x, y);
      this.animatedObjects.push({
        obj: p,
        type: 'particle',
        baseX: x,
        baseY: y,
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
  }

  private isBlocked(nx: number, ny: number): boolean {
    if (nx < 95 || nx > WORLD_WIDTH - 95 || ny < 205 || ny > WORLD_HEIGHT - 85) {
      return true;
    }
    for (const o of this.obstacles) {
      if (nx > o.x - 16 && nx < o.x + o.w + 16 && ny > o.y - 10 && ny < o.y + o.h + 18) {
        return true;
      }
    }
    return false;
  }

  public update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;

    // Animate world elements
    for (const a of this.animatedObjects) {
      if (a.type === 'float') {
        (a.obj as Phaser.GameObjects.Container | Phaser.GameObjects.Graphics).y =
          a.baseY + Math.sin(time * 0.0028 + a.phase) * 6;
      } else if (a.type === 'floatSlow') {
        (a.obj as Phaser.GameObjects.Container | Phaser.GameObjects.Graphics).y =
          a.baseY + Math.sin(time * 0.0018 + a.phase) * 4;
      } else if (a.type === 'spin') {
        (a.obj as Phaser.GameObjects.Container).rotation += dt * 0.2;
      } else if (a.type === 'sway') {
        (a.obj as Phaser.GameObjects.Container).rotation = Math.sin(time * 0.0011 + a.phase) * 0.018;
      } else if (a.type === 'illusion') {
        (a.obj as Phaser.GameObjects.Graphics).alpha = 0.25 + (Math.sin(time * 0.0018 + a.phase) + 1) * 0.34;
      } else if (a.type === 'flicker') {
        (a.obj as Phaser.GameObjects.Graphics).alpha = 0.85 + Math.sin(time * 0.012 + a.phase) * 0.12;
      } else if (a.type === 'pulse') {
        const s = 0.96 + Math.sin(time * 0.0022 + a.phase) * 0.06;
        (a.obj as Phaser.GameObjects.Container | Phaser.GameObjects.Graphics).setScale(s);
      } else if (a.type === 'particle') {
        const p = a.obj as Phaser.GameObjects.Graphics;
        p.x = a.baseX + Math.sin(time * 0.0008 + a.phase) * 18;
        p.y = a.baseY + Math.cos(time * 0.0006 + a.phase) * 24;
      }
    }

    if (!this.playerContainer || this.inputLocked) return;

    // Movement vector (Keyboard + Mobile virtual joystick + Tap-to-move)
    let mx = this.joystickVec.x;
    let my = this.joystickVec.y;
    if (this.cursors.left.isDown || this.wasd.left.isDown) mx -= 1;
    if (this.cursors.right.isDown || this.wasd.right.isDown) mx += 1;
    if (this.cursors.up.isDown || this.wasd.up.isDown) my -= 1;
    if (this.cursors.down.isDown || this.wasd.down.isDown) my += 1;

    if (Math.hypot(mx, my) > 0.08) {
      this.tapTarget = null;
    } else if (this.tapTarget) {
      const dx = this.tapTarget.x - this.playerContainer.x;
      const dy = this.tapTarget.y - this.playerContainer.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        mx = dx / dist;
        my = dy / dist;
      } else {
        this.tapTarget = null;
      }
    }

    const len = Math.hypot(mx, my);
    if (len > 0.08) {
      mx /= Math.max(1, len);
      my /= Math.max(1, len);
      const speed = 225;
      const nextX = this.playerContainer.x + mx * speed * dt;
      const nextY = this.playerContainer.y + my * speed * dt;

      if (!this.isBlocked(nextX, this.playerContainer.y)) {
        this.playerContainer.x = nextX;
      }
      if (!this.isBlocked(this.playerContainer.x, nextY)) {
        this.playerContainer.y = nextY;
      }

      if (Math.abs(mx) > 0.1) {
        this.lastDir = mx < 0 ? -1 : 1;
        this.playerContainer.setScale(this.lastDir, 1);
      }
      this.walkPhase += dt * 11;
      this.playerContainer.y += Math.sin(this.walkPhase) * 0.3;
      this.playerContainer.setDepth(this.playerContainer.y);

      this.stepCooldown -= dt;
      if (this.stepCooldown <= 0) {
        this.stepCooldown = 0.28;
        this.callbacks.onFootstep(this.currentAreaId);
      }
    }

    // Companion follows smoothly behind player
    const targetCx = this.playerContainer.x - this.lastDir * 44;
    const targetCy = this.playerContainer.y + 12;
    this.companionContainer.x = Phaser.Math.Linear(this.companionContainer.x, targetCx, 0.08);
    this.companionContainer.y = Phaser.Math.Linear(this.companionContainer.y, targetCy, 0.08);
    this.companionContainer.setDepth(this.companionContainer.y - 1);

    // Check nearby interactables
    let closest: InteractableNode | null = null;
    let bestDist = Infinity;
    for (const node of this.interactables) {
      const d = Phaser.Math.Distance.Between(
        this.playerContainer.x,
        this.playerContainer.y,
        node.x,
        node.y
      );
      if (d <= node.radius && d < bestDist) {
        bestDist = d;
        closest = node;
      }
    }

    if (closest) {
      this.promptContainer.setVisible(true);
      this.promptContainer.setPosition(closest.x, closest.y - 84 + Math.sin(time * 0.006) * 4);
      this.promptText.setText('[E] Interact');

      if (!this.nearbyItem || this.nearbyItem.id !== closest.id) {
        this.nearbyItem = { id: closest.id, label: closest.label, kind: closest.kind };
        this.callbacks.onNearbyChange(this.nearbyItem);
      }
    } else {
      this.promptContainer.setVisible(false);
      if (this.nearbyItem) {
        this.nearbyItem = null;
        this.callbacks.onNearbyChange(null);
      }
    }

    // Keyboard interact (E or Space)
    if (
      Phaser.Input.Keyboard.JustDown(this.wasd.interactE) ||
      Phaser.Input.Keyboard.JustDown(this.wasd.interactSpace)
    ) {
      this.triggerInteract();
    }
  }
}
