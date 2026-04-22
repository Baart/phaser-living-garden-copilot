import * as Phaser from 'phaser';

type PlantTraits = {
  size: number;
  bloomRate: number;
  stemHeight: number;
  leafSpread: number;
  flowerScale: number;
};

type PlantGenes = {
  stemColor: number;
  leafColor: number;
  bloomColor: number;
  growthRate: number;
  maxGrowth: number;
  traits: PlantTraits;
};

type PlantPatch = {
  x: number;
  y: number;
  growth: number;
  age: number;
  maxAge: number;
  grazeCount: number;
  regrowthTimer: number;
  genes: PlantGenes;
  graphics: Phaser.GameObjects.Graphics;
  flowerColor: number;
  stemColor: number;
  leafColor: number;
  fullyGrown: boolean;
  dryingAmount: number;
};

type TreePatch = {
  x: number;
  y: number;
  growth: number;
  age: number;
  maxGrowth: number;
  maxAge: number;
  seasonLeafScale: number;
  graphics: Phaser.GameObjects.Graphics;
  branchSpread: number;
  branchDepth: number;
  branchColor: number;
  leafColor: number;
  leafAlpha: number;
  species: 'oak' | 'birch' | 'pine' | 'ash' | 'maple';
};

type Pollinator = {
  baseX: number;
  baseY: number;
  travel: number;
  speed: number;
  phase: number;
  body: Phaser.GameObjects.Arc;
  wingLeft: Phaser.GameObjects.Ellipse;
  wingRight: Phaser.GameObjects.Ellipse;
};

type Drifter = {
  baseX: number;
  baseY: number;
  travelX: number;
  travelY: number;
  speed: number;
  phase: number;
  spriteA: Phaser.GameObjects.Shape;
  spriteB?: Phaser.GameObjects.Shape;
};

type FallingLeaf = {
  sprite: Phaser.GameObjects.Ellipse;
  vx: number;
  vy: number;
  spin: number;
  life: number;
};

type AnimalTraits = {
  size: number;
  speed: number;
  metabolism: number;
  rarity: boolean;
};

type AnimalSpecies = 'rabbit' | 'fox';

type GroundAnimal = {
  species: AnimalSpecies;
  container: Phaser.GameObjects.Container;
  velocity: Phaser.Math.Vector2;
  wanderAngle: number;
  wanderTimer: number;
  confidence: number;
  seedTimer: number;
  energy: number;
  age: number;
  maxAge: number;
  grazeSincePoop: number;
  poopCooldown: number;
  visualScale: number;
  isBaby: boolean;
  maturity: number;
  maturityMs: number;
  reproduceCooldown: number;
  nibbleCooldown: number;
  traits: AnimalTraits;
  isRare: boolean;
};

type ProgressionGoal = {
  id: string;
  title: string;
  target: number;
  current: number;
  completed: boolean;
};

export class GameScene extends Phaser.Scene {
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;

  private wasd?: {
    up: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };

  private escKey?: Phaser.Input.Keyboard.Key;

  private pKey?: Phaser.Input.Keyboard.Key;

  private spaceKey?: Phaser.Input.Keyboard.Key;

  private fKey?: Phaser.Input.Keyboard.Key;

  private eKey?: Phaser.Input.Keyboard.Key;

  private player!: Phaser.GameObjects.Container;

  private playerWingLeft?: Phaser.GameObjects.Ellipse;

  private playerWingRight?: Phaser.GameObjects.Ellipse;

  private playerHalo?: Phaser.GameObjects.Graphics;

  private haloPhase = 0;

  private playerSpeed = 220;

  private groundY = 0;

  private plants: PlantPatch[] = [];

  private trees: TreePatch[] = [];

  private pollinators: Pollinator[] = [];

  private birds: Drifter[] = [];

  private insects: Drifter[] = [];

  private animals: GroundAnimal[] = [];

  private rareSprites: Phaser.GameObjects.Arc[] = [];

  private ecologyText?: Phaser.GameObjects.Text;

  private statsText?: Phaser.GameObjects.Text;

  private goalsText?: Phaser.GameObjects.Text;

  private skyRect?: Phaser.GameObjects.Rectangle;

  private hillFar?: Phaser.GameObjects.Graphics;

  private hillMid?: Phaser.GameObjects.Graphics;

  private hillNear?: Phaser.GameObjects.Graphics;

  private hillSeeds: number[] = [Math.random() * 1000, Math.random() * 1000, Math.random() * 1000];

  private hillDriftPhase = 0;

  private windPhase = 0;

  private fallingLeaves: FallingLeaf[] = [];

  private groundRect?: Phaser.GameObjects.Rectangle;

  private nightOverlay?: Phaser.GameObjects.Rectangle;

  private celestial?: Phaser.GameObjects.Arc;

  private rainDrops: Phaser.GameObjects.Rectangle[] = [];

  private worldClock = 0.2;

  private daylight = 1;

  private soilMoisture = 0.45;

  private isRaining = false;

  private weatherTimer = 0;

  private seasonIndex = 0;

  private previousSeasonIndex = 0;

  private seasonTimer = 0;

  private seasonTransitionTimer = 0;

  private readonly seasonTransitionDuration = 1000;

  private rareEventTimer = 12000;

  private pollenCharge = 0;

  private waterCharge = 0;

  private readonly seasonNames = ['Spring', 'Autumn', 'Winter'];

  private readonly seasonGrowthBonus = [0.1, -0.02, -0.08];

  private readonly maxPlants = 24;

  private isReturning = false;

  private isPaused = false;

  private pauseOverlay?: Phaser.GameObjects.Rectangle;

  private pauseText?: Phaser.GameObjects.Text;

  private uniquePlantVariants = new Set<string>();

  private allTimeRabbits = 0;

  private allTimeFoxes = 0;

  private timeAlive = 0;

  private goals: ProgressionGoal[] = [];

  private challengeStartTime = 0;

  private terrainVariation = Phaser.Math.FloatBetween(-0.18, 0.16);

  private pollinateCooldownMs = 0;

  private waterMistCooldownMs = 0;

  private seedDropCooldownMs = 0;

  private userIdleMs = 0;

  private isBotControllingBee = false;

  private botActionTimerMs = 0;

  private botTarget = new Phaser.Math.Vector2(0, 0);

  constructor() {
    super('GameScene');
  }

  create(): void {
    const { width, height } = this.scale;
    this.groundY = height * 0.78;

    this.drawBackground(width, height);
    this.createRainSystem(width, height);
    this.createTrees();
    this.createPlants();
    this.createPollinators();
    this.createBirds();
    this.createInsects();
    this.createAnimals();
    this.createPlayer(width * 0.35, this.groundY - 110);
    this.botTarget.set(this.player.x, this.player.y);
    this.setupInput();
    this.initializeGoals();
    this.createPauseOverlay();

    this.add
      .text(22, 18, 'Builder Bee: Arrows/WASD  |  SPACE Mini Pollinate  |  F Light Mist  |  E Seed Burst  |  P Pause  |  ESC Menu', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '16px',
        color: '#214a68',
      })
      .setDepth(50);

    this.ecologyText = this.add
      .text(22, 42, '', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '14px',
        color: '#19425f',
      })
      .setDepth(50);

    this.statsText = this.add
      .text(22, 64, '', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '14px',
        color: '#19425f',
      })
      .setDepth(50);

    this.goalsText = this.add
      .text(width - 22, 42, '', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '13px',
        color: '#19425f',
      })
      .setOrigin(1, 0)
      .setDepth(50);

    this.applySeasonPalette();
    this.weatherTimer = Phaser.Math.Between(8000, 14000);
    this.challengeStartTime = this.time.now;

    this.cameras.main.fadeIn(280, 168, 216, 255);
  }

  update(time: number, delta: number): void {
    if (this.isPaused) {
      return;
    }

    this.updateWorldLoop(delta);
    this.updatePlayer(delta);
    this.updatePollinators(time, delta);
    this.updateDrifters(time);
    this.updateAnimals(delta);
    this.updateRain(delta);
    this.growWhenTouched(delta);
    this.applyPlayerInfluence(delta);
    this.updateBeeActions(delta);
    this.updatePlantLifecycle(delta);
    this.updateTreeLifecycle(delta);
    this.updateAutumnLeaves(delta);
    this.updateAnimalLifecycle();
    this.updateEcologyHud();
    this.updateProgressionUI();
    this.updateRareEvents(delta);
    this.tryReturnToMenu();
    this.checkPauseToggle();
  }

  private createPauseOverlay(): void {
    const { width, height } = this.scale;
    this.pauseOverlay = this.add
      .rectangle(width * 0.5, height * 0.5, width, height, 0x000000, 0.65)
      .setDepth(100)
      .setVisible(false);

    this.pauseText = this.add
      .text(width * 0.5, height * 0.3, 'PAUSED', {
        fontFamily: 'Georgia, serif',
        fontSize: '54px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setDepth(101)
      .setVisible(false);

    this.add
      .text(width * 0.5, height * 0.5, 'Press P to resume', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '24px',
        color: '#e8e8e8',
      })
      .setOrigin(0.5)
      .setDepth(101)
      .setVisible(false);
  }

  private initializeGoals(): void {
    this.goals = [
      { id: 'diversity', title: 'Biodiversity: Grow 5 unique plant variants', target: 5, current: 0, completed: false },
      { id: 'survive', title: 'Survival: Keep ecosystem alive for 1 minute', target: 60000, current: 0, completed: false },
      { id: 'rabbits', title: 'Herbivores: Maintain 5+ rabbits', target: 5, current: 0, completed: false },
      { id: 'predator', title: 'Predators: Keep fox alive 30 seconds', target: 30000, current: 0, completed: false },
    ];
  }

  private drawBackground(width: number, height: number): void {
    this.cameras.main.setBackgroundColor('#a8d8ff');

    this.skyRect = this.add.rectangle(width * 0.5, height * 0.5, width, height, 0xa8d8ff);
    this.celestial = this.add.circle(width * 0.86, height * 0.18, 46, 0xffd666, 1);

    this.hillFar = this.add.graphics().setDepth(1);
    this.hillMid = this.add.graphics().setDepth(2);
    this.hillNear = this.add.graphics().setDepth(3);
    this.groundRect = this.add.rectangle(width * 0.5, height * 0.89, width, height * 0.24, 0x67a957).setDepth(4);

    const initialHills = this.getHillSeasonSets()[this.seasonIndex];
    this.redrawHills(width, height, initialHills.hillFar, initialHills.hillMid, initialHills.hillNear);
    this.drawGroundDetails(width, height);

    this.createCloud(width * 0.14, height * 0.2, 90, 0.18);
    this.createCloud(width * 0.54, height * 0.14, 120, 0.24);

    this.nightOverlay = this.add
      .rectangle(width * 0.5, height * 0.5, width, height, 0x0d1930, 0)
      .setDepth(35)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);
  }

  private redrawHills(
    width: number,
    height: number,
    hillFarColor: number,
    hillMidColor: number,
    hillNearColor: number,
    driftPhase: number = 0,
  ): void {
    if (!this.hillFar || !this.hillMid || !this.hillNear) {
      return;
    }

    this.drawHillBand(this.hillFar, width, height, height * 0.61, 42, 64, hillFarColor, this.hillSeeds[0], driftPhase * 0.25);
    this.drawHillBand(this.hillMid, width, height, height * 0.67, 52, 58, hillMidColor, this.hillSeeds[1], driftPhase * 0.52);
    this.drawHillBand(this.hillNear, width, height, height * 0.73, 64, 54, hillNearColor, this.hillSeeds[2], driftPhase * 0.86);
  }

  private drawHillBand(
    graphics: Phaser.GameObjects.Graphics,
    width: number,
    height: number,
    baseY: number,
    amplitude: number,
    segments: number,
    color: number,
    seed: number,
    drift: number,
  ): void {
    graphics.clear();
    graphics.fillStyle(color, 1);
    graphics.beginPath();
    graphics.moveTo(0, height);

    for (let i = 0; i <= segments; i += 1) {
      const x = (i / segments) * width;
      const waveA = Math.sin(i * 0.6 + seed + drift) * amplitude;
      const waveB = Math.sin(i * 1.55 + seed * 0.8 + drift * 1.7) * amplitude * 0.35;
      const y = baseY + waveA + waveB;
      graphics.lineTo(x, y);
    }

    graphics.lineTo(width, height);
    graphics.closePath();
    graphics.fillPath();
  }

  private drawGroundDetails(width: number, height: number): void {
    const pebbleColor = this.shiftColor(0x9e8f7a, this.terrainVariation * 0.7);
    const grassColor = this.shiftColor(0x4f8f45, this.terrainVariation * 0.9);

    for (let i = 0; i < 44; i += 1) {
      const rock = this.add.ellipse(
        Phaser.Math.Between(8, width - 8),
        Phaser.Math.Between(Math.floor(this.groundY + 10), height - 8),
        Phaser.Math.Between(4, 10),
        Phaser.Math.Between(2, 5),
        pebbleColor,
        0.44,
      );
      rock.setDepth(6);
    }

    for (let i = 0; i < 70; i += 1) {
      const bladeX = Phaser.Math.Between(6, width - 6);
      const bladeY = Phaser.Math.Between(Math.floor(this.groundY - 6), Math.floor(this.groundY + 36));
      const blade = this.add.rectangle(bladeX, bladeY, 2, Phaser.Math.Between(6, 14), grassColor, 0.55);
      blade.setOrigin(0.5, 1);
      blade.setAngle(Phaser.Math.Between(-18, 18));
      blade.setDepth(7);
    }
  }

  private shiftColor(color: number, shift: number): number {
    const clampShift = Phaser.Math.Clamp(shift, -0.9, 0.9);
    const target = clampShift >= 0 ? 0xffffff : 0x000000;
    const amount = Math.floor(Math.abs(clampShift) * 100);
    return Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(color),
      Phaser.Display.Color.ValueToColor(target),
      100,
      amount,
    ).color;
  }

  private createCloud(x: number, y: number, size: number, drift: number): void {
    const cloud = this.add.container(x, y);
    cloud.add(this.add.ellipse(-size * 0.22, 0, size * 0.9, size * 0.55, 0xf2fbff, 0.95));
    cloud.add(this.add.ellipse(size * 0.18, -size * 0.08, size, size * 0.62, 0xf2fbff, 0.95));
    cloud.add(this.add.ellipse(size * 0.53, 0, size * 0.74, size * 0.48, 0xf2fbff, 0.95));

    this.tweens.add({
      targets: cloud,
      x: x + size * 0.9,
      duration: 4200 + size * 12,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      timeScale: drift,
    });
  }

  private createRainSystem(width: number, height: number): void {
    for (let i = 0; i < 90; i += 1) {
      const drop = this.add
        .rectangle(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(-height, height),
          2,
          Phaser.Math.Between(10, 18),
          0xc3eaff,
          0.65,
        )
        .setDepth(34)
        .setVisible(false);

      this.rainDrops.push(drop);
    }
  }

  private createPlants(): void {
    const { width } = this.scale;
    const spawnCount = Phaser.Math.Between(7, 11);
    const clusters = [
      width * Phaser.Math.FloatBetween(0.18, 0.28),
      width * Phaser.Math.FloatBetween(0.45, 0.57),
      width * Phaser.Math.FloatBetween(0.72, 0.84),
    ];
    const used: number[] = [];

    for (let i = 0; i < spawnCount; i += 1) {
      let x = clusters[Phaser.Math.Between(0, clusters.length - 1)] + Phaser.Math.Between(-120, 120);
      x = Phaser.Math.Clamp(x, 24, width - 24);

      for (let tries = 0; tries < 8; tries += 1) {
        const tooClose = used.some((candidate) => Math.abs(candidate - x) < 26);
        if (!tooClose) {
          break;
        }
        x = Phaser.Math.Clamp(x + Phaser.Math.Between(-80, 80), 24, width - 24);
      }

      used.push(x);
      this.addPlant(x, this.groundY, Phaser.Math.FloatBetween(0.3, 0.52));
    }
  }

  private addPlant(x: number, y: number, growth: number, genes?: PlantGenes): void {
    const plantDepth = 14;

    const leafColor =
      genes?.leafColor ??
      Phaser.Display.Color.HSVToRGB(0.28 + Phaser.Math.FloatBetween(-0.05, 0.08), 0.58, 0.78).color;
    const stemColor =
      genes?.stemColor ??
      Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(leafColor),
        Phaser.Display.Color.ValueToColor(0x2f8f43),
        100,
        45,
      ).color;

    // Expanded flower color palette with various vibrant colors
    const flowerColors = [
      0xff69b4, // Hot pink
      0xff1493, // Deep pink
      0xffa500, // Orange
      0xffd700, // Gold
      0xff6347, // Tomato red
      0xff4500, // Orange red
      0xdc143c, // Crimson
      0xc71585, // Medium violet red
      0xff00ff, // Magenta
      0xff69b4, // Hot pink again for higher likelihood
      0xffa500, // Orange again
    ];
    const flowerColor = genes?.bloomColor ?? flowerColors[Phaser.Math.Between(0, flowerColors.length - 1)];

    const plantGenes: PlantGenes = {
      stemColor,
      leafColor,
      bloomColor: flowerColor,
      growthRate: genes?.growthRate ?? Phaser.Math.FloatBetween(0.85, 1.35),
      maxGrowth: genes?.maxGrowth ?? Phaser.Math.FloatBetween(0.9, 1.25),
      traits: genes?.traits ?? {
        size: Phaser.Math.FloatBetween(0.88, 1.18),
        bloomRate: Phaser.Math.FloatBetween(0.8, 1.2),
        stemHeight: Phaser.Math.FloatBetween(0.82, 1.24),
        leafSpread: Phaser.Math.FloatBetween(0.74, 1.28),
        flowerScale: Phaser.Math.FloatBetween(0.72, 1.32),
      },
    };

    const graphics = this.add.graphics().setDepth(plantDepth);

    const plant: PlantPatch = {
      x,
      y,
      growth,
      age: 0,
      maxAge: Phaser.Math.Between(45000, 75000),
      grazeCount: 0,
      regrowthTimer: 0,
      genes: plantGenes,
      graphics,
      flowerColor,
      stemColor,
      leafColor,
      fullyGrown: false,
      dryingAmount: 0,
    };

    this.setPlantGrowth(plant, plant.growth);
    this.plants.push(plant);

    const variantKey = `${Math.round(plantGenes.leafColor)}_${Math.round(flowerColor)}`;
    this.uniquePlantVariants.add(variantKey);
  }

  private createTrees(): void {
    const { width } = this.scale;
    const baseY = this.groundY;
    const positions = [width * 0.15, width * 0.48, width * 0.85];

    // Tree species with their characteristics
    const treeSpecies = [
      {
        name: 'oak' as const,
        branchColor: 0x6b4423, // Dark brown
        leafColor: 0x4a8f3d, // Deep green
        branchDepthRange: [5, 7],
        branchSpreadRange: [0.38, 0.58],
        sizeMultiplier: 1.15,
      },
      {
        name: 'birch' as const,
        branchColor: 0xd4c5b0, // Light tan/silver
        leafColor: 0x7ec850, // Bright yellow-green
        branchDepthRange: [4, 5],
        branchSpreadRange: [0.28, 0.42],
        sizeMultiplier: 0.9,
      },
      {
        name: 'pine' as const,
        branchColor: 0x5c3d2e, // Dark brown
        leafColor: 0x2d5a3d, // Dark forest green
        branchDepthRange: [6, 8],
        branchSpreadRange: [0.45, 0.65],
        sizeMultiplier: 1.25,
      },
      {
        name: 'ash' as const,
        branchColor: 0x4a4a4a, // Dark gray
        leafColor: 0x5fa835, // Olive green
        branchDepthRange: [5, 6],
        branchSpreadRange: [0.35, 0.55],
        sizeMultiplier: 1.08,
      },
      {
        name: 'maple' as const,
        branchColor: 0x8b5a3c, // Reddish brown
        leafColor: 0x6ba938, // Medium green
        branchDepthRange: [5, 6],
        branchSpreadRange: [0.42, 0.62],
        sizeMultiplier: 1.12,
      },
    ];

    positions.forEach((x, index) => {
      const graphics = this.add.graphics().setDepth(13);
      const species = treeSpecies[index % treeSpecies.length];

      const tree: TreePatch = {
        x,
        y: baseY,
        growth: Phaser.Math.FloatBetween(0.35, 0.55),
        age: 0,
        maxGrowth: 1.2 * species.sizeMultiplier,
        maxAge: Phaser.Math.Between(60000, 90000),
        seasonLeafScale: 1,
        graphics,
        branchSpread: Phaser.Math.FloatBetween(species.branchSpreadRange[0], species.branchSpreadRange[1]),
        branchDepth: Phaser.Math.Between(species.branchDepthRange[0], species.branchDepthRange[1]),
        branchColor: species.branchColor,
        leafColor: species.leafColor,
        leafAlpha: 1,
        species: species.name,
      };

      this.applyTreeSeasonStyle(tree, this.seasonIndex, this.seasonIndex, 1);
      this.setTreeGrowth(tree, tree.growth);
      this.trees.push(tree);
    });
  }

  private createPollinators(): void {
    const { width } = this.scale;

    for (let i = 0; i < 5; i += 1) {
      const baseX = width * (0.15 + i * 0.18);
      const baseY = this.groundY - Phaser.Math.Between(120, 210);
      const body = this.add.circle(baseX, baseY, 8, 0xffa94d).setDepth(12);
      const wingLeft = this.add.ellipse(baseX - 8, baseY - 4, 11, 8, 0xe6fdff, 0.95).setDepth(11);
      const wingRight = this.add.ellipse(baseX + 8, baseY - 4, 11, 8, 0xe6fdff, 0.95).setDepth(11);

      this.pollinators.push({
        baseX,
        baseY,
        travel: Phaser.Math.Between(28, 64),
        speed: Phaser.Math.FloatBetween(0.0014, 0.0022),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        body,
        wingLeft,
        wingRight,
      });
    }
  }

  private createBirds(): void {
    const { width } = this.scale;

    for (let i = 0; i < 3; i += 1) {
      const x = width * (0.2 + i * 0.3);
      const y = 84 + i * 24;
      const wingLeft = this.add.triangle(x - 8, y, 0, 0, 16, -6, 16, 6, 0x2a3d55).setDepth(9);
      const wingRight = this.add.triangle(x + 8, y, 0, 0, -16, -6, -16, 6, 0x2a3d55).setDepth(9);

      this.birds.push({
        baseX: x,
        baseY: y,
        travelX: Phaser.Math.Between(50, 90),
        travelY: Phaser.Math.Between(8, 18),
        speed: Phaser.Math.FloatBetween(0.0008, 0.0011),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        spriteA: wingLeft,
        spriteB: wingRight,
      });
    }
  }

  private createInsects(): void {
    const { width } = this.scale;

    for (let i = 0; i < 8; i += 1) {
      const x = Phaser.Math.Between(30, width - 30);
      const y = this.groundY - Phaser.Math.Between(8, 26);
      const bug = this.add.circle(x, y, 2.4, 0x2f3e2d).setDepth(16);

      this.insects.push({
        baseX: x,
        baseY: y,
        travelX: Phaser.Math.Between(10, 24),
        travelY: Phaser.Math.Between(1, 3),
        speed: Phaser.Math.FloatBetween(0.002, 0.003),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        spriteA: bug,
      });
    }
  }

  private createAnimals(): void {
    const { width } = this.scale;

    for (let i = 0; i < 2; i += 1) {
      this.animals.push(this.spawnAnimal('rabbit', width * (0.2 + i * 0.35), this.groundY - 14));
    }

    this.animals.push(this.spawnAnimal('fox', width * 0.75, this.groundY - 14));
  }

  private spawnAnimal(species: AnimalSpecies, x: number, y: number, isBaby: boolean = false): GroundAnimal {
    const isRare = Phaser.Math.FloatBetween(0, 1) > 0.92;
    const sizeVariant = isRare ? Phaser.Math.FloatBetween(0.7, 0.9) : Phaser.Math.FloatBetween(0.95, 1.08);
    const speedVariant = Phaser.Math.FloatBetween(0.85, 1.15);

    const bodySize = species === 'rabbit' ? 34 * sizeVariant : 44 * sizeVariant;
    const bodyHeight = species === 'rabbit' ? 20 : 24;

    const bodyColor = isRare
      ? species === 'rabbit'
        ? 0xf5d9b5
        : 0xff6b35
      : species === 'rabbit'
        ? 0xdcd8ce
        : 0xd86a2e;

    const body = this.add.ellipse(0, 0, bodySize, bodyHeight, bodyColor);
    const head = this.add.circle(
      species === 'rabbit' ? 14 * sizeVariant : 20 * sizeVariant,
      -4,
      species === 'rabbit' ? 9 * sizeVariant : 11 * sizeVariant,
      bodyColor,
    );
    const eye = this.add.circle(
      species === 'rabbit' ? 17 * sizeVariant : 23 * sizeVariant,
      -5,
      2.8,
      0x1d2433,
    );
    const tail = this.add.circle(
      species === 'rabbit' ? -16 * sizeVariant : -22 * sizeVariant,
      0,
      species === 'rabbit' ? 5 * sizeVariant : 7 * sizeVariant,
      species === 'rabbit' ? 0xf3efe6 : 0xf09f62,
    );

    const parts: Phaser.GameObjects.Shape[] = [tail, body, head, eye];

    if (species === 'rabbit') {
      const earA = this.add.rectangle(10 * sizeVariant, -16 * sizeVariant, 5, 12, 0xeee9dd).setAngle(-12);
      const earB = this.add.rectangle(16 * sizeVariant, -16 * sizeVariant, 5, 12, 0xeee9dd).setAngle(8);
      parts.push(earA, earB);
    } else {
      const earA = this.add
        .triangle(13 * sizeVariant, -14 * sizeVariant, 0, 0, 6, -12, 10, 0, 0xb54d21)
        .setScale(sizeVariant);
      const earB = this.add
        .triangle(22 * sizeVariant, -14 * sizeVariant, 0, 0, 6, -12, 10, 0, 0xb54d21)
        .setScale(sizeVariant);
      parts.push(earA, earB);
    }

    const container = this.add.container(x, y, parts).setDepth(23);

    const animalTraits: AnimalTraits = {
      size: sizeVariant,
      speed: speedVariant,
      metabolism: Phaser.Math.FloatBetween(0.85, 1.15),
      rarity: isRare,
    };

    const animal: GroundAnimal = {
      species,
      container,
      velocity: new Phaser.Math.Vector2(),
      wanderAngle: Phaser.Math.FloatBetween(0, Math.PI * 2),
      wanderTimer: Phaser.Math.Between(700, 1900),
      confidence: species === 'fox' ? 0.65 : 1,
      seedTimer: Phaser.Math.Between(2000, 4000),
      energy: species === 'rabbit' ? 70 : 90,
      age: 0,
      maxAge: species === 'rabbit' ? 30000 : 45000,
      grazeSincePoop: 0,
      poopCooldown: Phaser.Math.Between(1600, 3000),
      visualScale: species === 'rabbit' && isBaby ? Phaser.Math.FloatBetween(0.42, 0.56) : 1,
      isBaby: species === 'rabbit' ? isBaby : false,
      maturity: species === 'rabbit' && isBaby ? Phaser.Math.FloatBetween(0, 0.08) : 1,
      maturityMs: species === 'rabbit' ? Phaser.Math.Between(18000, 30000) : 1,
      reproduceCooldown: species === 'rabbit' ? Phaser.Math.Between(3000, 9000) : 0,
      nibbleCooldown: Phaser.Math.Between(0, 200),
      traits: animalTraits,
      isRare,
    };

    container.setScale(animal.visualScale, animal.visualScale);

    if (species === 'rabbit') {
      this.allTimeRabbits += 1;
    } else {
      this.allTimeFoxes += 1;
    }

    return animal;
  }

  private createPlayer(x: number, y: number): void {
    const wingLeft = this.add.ellipse(-8, -8, 18, 11, 0xeaf9ff, 0.92).setDepth(24);
    const wingRight = this.add.ellipse(8, -8, 18, 11, 0xeaf9ff, 0.92).setDepth(24);
    const body = this.add.ellipse(0, 0, 30, 20, 0xf6be2c).setDepth(25);
    const stripeA = this.add.rectangle(-5, 0, 4, 18, 0x1e2432).setDepth(26);
    const stripeB = this.add.rectangle(3, 0, 4, 18, 0x1e2432).setDepth(26);
    const head = this.add.circle(12, -1, 8, 0x1e2432).setDepth(27);
    const eye = this.add.circle(14, -2, 2.2, 0xffffff).setDepth(28);
    const stinger = this.add.triangle(-16, 1, 0, 0, -8, 3, -8, -3, 0x1e2432).setDepth(24);

    // Create AI halo graphics (invisible by default, shown when bot mode active)
    const halo = this.add.graphics();
    halo.setDepth(23);
    halo.visible = false;

    this.playerWingLeft = wingLeft;
    this.playerWingRight = wingRight;
    this.playerHalo = halo;
    this.playerSpeed = 260;
    this.player = this.add
      .container(x, y, [wingLeft, wingRight, stinger, body, stripeA, stripeB, head, eye])
      .setDepth(26);
  }

  private setupInput(): void {
    if (!this.input.keyboard) {
      return;
    }

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    }) as {
      up: Phaser.Input.Keyboard.Key;
      left: Phaser.Input.Keyboard.Key;
      down: Phaser.Input.Keyboard.Key;
      right: Phaser.Input.Keyboard.Key;
    };
    this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
    this.pKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.fKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
    this.eKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
  }

  private updatePlayer(delta: number): void {
    if (!this.cursors || !this.wasd) {
      return;
    }

    const leftDown = this.cursors.left.isDown || this.wasd.left.isDown;
    const rightDown = this.cursors.right.isDown || this.wasd.right.isDown;
    const upDown = this.cursors.up.isDown || this.wasd.up.isDown;
    const downDown = this.cursors.down.isDown || this.wasd.down.isDown;

    const hasManualInput = leftDown || rightDown || upDown || downDown;
    if (hasManualInput) {
      this.userIdleMs = 0;
      this.isBotControllingBee = false;
    } else {
      this.userIdleMs += delta;
      if (this.userIdleMs >= 5000) {
        this.isBotControllingBee = true;
      }
    }

    let axisX = Number(rightDown) - Number(leftDown);
    let axisY = Number(downDown) - Number(upDown);

    if (this.isBotControllingBee) {
      const botMove = this.getBotMovementAxis(delta);
      axisX = botMove.x;
      axisY = botMove.y;
    }

    const magnitude = Math.hypot(axisX, axisY);
    const distance = magnitude || 1;
    const step = (this.playerSpeed * delta) / 1000;

    this.player.x += (axisX / distance) * step;
    this.player.y += (axisY / distance) * step;

    if (axisX !== 0) {
      this.player.scaleX = axisX > 0 ? 1 : -1;
    }

    const { width } = this.scale;
    this.player.x = Phaser.Math.Clamp(this.player.x, 24, width - 24);
    this.player.y = Phaser.Math.Clamp(this.player.y, 42, this.groundY + 28);

    const flap = 0.85 + Math.sin(this.time.now * 0.045) * 0.35;
    this.playerWingLeft?.setScale(1, flap).setAngle(-18 + flap * 22);
    this.playerWingRight?.setScale(1, flap).setAngle(18 - flap * 22);

    const glowAlpha = (this.pollenCharge + this.waterCharge) * 0.3;
    if (glowAlpha > 0.01) {
      const glowCircle = this.add.circle(this.player.x, this.player.y, 45, 0x87ceeb, glowAlpha * 0.4);
      glowCircle.setDepth(22);
      this.tweens.add({
        targets: glowCircle,
        scaleX: 1.4,
        scaleY: 1.4,
        alpha: 0,
        duration: 420,
        onComplete: () => glowCircle.destroy(),
      });
    }

    // Update AI halo visibility and animation
    this.updatePlayerHalo();
  }

  private updatePlayerHalo(): void {
    if (!this.playerHalo) return;

    // Position halo at player location
    this.playerHalo.setPosition(this.player.x, this.player.y);

    this.haloPhase += 0.06;

    if (this.isBotControllingBee) {
      this.playerHalo.visible = true;
      const pulseScale = 1 + Math.sin(this.haloPhase) * 0.15;
      const pulseAlpha = 0.25 + Math.sin(this.haloPhase) * 0.1;

      this.playerHalo.clear();
      this.playerHalo.lineStyle(2, 0x00ffff, pulseAlpha);
      this.playerHalo.strokeCircle(0, 0, 42 * pulseScale);
    } else {
      this.playerHalo.visible = false;
    }
  }

  private getBotMovementAxis(delta: number): Phaser.Math.Vector2 {
    this.botActionTimerMs -= delta;

    const nearestPlant = this.findNearestPlant(this.player.x, this.player.y);
    if (!nearestPlant) {
      const wave = this.time.now * 0.0012;
      return new Phaser.Math.Vector2(Math.cos(wave), Math.sin(wave * 1.3) * 0.7);
    }

    if (nearestPlant.distance > 50) {
      this.botTarget.set(nearestPlant.plant.x, nearestPlant.plant.y - 26);
    } else {
      const orbit = this.time.now * 0.0024;
      this.botTarget.set(
        nearestPlant.plant.x + Math.cos(orbit) * 26,
        nearestPlant.plant.y - 34 + Math.sin(orbit * 1.2) * 16,
      );
    }

    if (this.botActionTimerMs <= 0) {
      this.botActionTimerMs = Phaser.Math.Between(700, 1300);
      if (this.pollenCharge >= 0.22 && this.pollinateCooldownMs <= 0) {
        this.performPollinateBurst();
      } else if (this.waterCharge >= 0.24 && this.waterMistCooldownMs <= 0) {
        this.performWaterMist();
      } else if (this.pollenCharge >= 0.08 && this.waterCharge >= 0.05 && this.seedDropCooldownMs <= 0) {
        this.performSeedDrop();
      }
    }

    const dx = this.botTarget.x - this.player.x;
    const dy = this.botTarget.y - this.player.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 4) {
      return new Phaser.Math.Vector2();
    }

    return new Phaser.Math.Vector2(dx / distance, dy / distance);
  }

  private updateBeeActions(delta: number): void {
    this.pollinateCooldownMs = Math.max(0, this.pollinateCooldownMs - delta);
    this.waterMistCooldownMs = Math.max(0, this.waterMistCooldownMs - delta);
    this.seedDropCooldownMs = Math.max(0, this.seedDropCooldownMs - delta);

    if (this.isBotControllingBee) {
      return;
    }

    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.userIdleMs = 0;
      this.isBotControllingBee = false;
      if (this.pollinateCooldownMs <= 0) {
        this.performPollinateBurst();
      }
    }

    if (this.fKey && Phaser.Input.Keyboard.JustDown(this.fKey)) {
      this.userIdleMs = 0;
      this.isBotControllingBee = false;
      if (this.waterMistCooldownMs <= 0) {
        this.performWaterMist();
      }
    }

    if (this.eKey && Phaser.Input.Keyboard.JustDown(this.eKey)) {
      this.userIdleMs = 0;
      this.isBotControllingBee = false;
      if (this.seedDropCooldownMs <= 0) {
        this.performSeedDrop();
      }
    }
  }

  private performPollinateBurst(): void {
    if (this.pollenCharge < 0.22) {
      return;
    }

    this.pollenCharge = Math.max(0, this.pollenCharge - 0.22);
    this.pollinateCooldownMs = 1300;
    const radius = 88;
    let boosted = 0;

    this.plants.forEach((plant) => {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, plant.x, plant.y - 24);
      if (distance < radius) {
        // If plant is already fully grown, start drying it out instead
        if (plant.growth >= plant.genes.maxGrowth) {
          plant.fullyGrown = true;
          plant.dryingAmount = Math.min(1, plant.dryingAmount + 0.045);
          plant.growth = Math.max(0.08, plant.genes.maxGrowth * (1 - plant.dryingAmount * 0.8));
          if (plant.dryingAmount > 0.3) {
            this.spawnGrowthSparkle(plant.x, plant.y - 24, 0xc4a575);
          }
        } else {
          // Normal growth
          plant.growth = Math.min(plant.genes.maxGrowth, plant.growth + 0.07 * plant.genes.growthRate);
        }
        this.setPlantGrowth(plant, plant.growth);
        boosted += 1;
      }
    });

    if (boosted > 0) {
      this.spawnGrowthSparkle(this.player.x, this.player.y - 18, 0xffdf5d);
      this.screenShake(5);
    }
  }

  private performWaterMist(): void {
    if (this.waterCharge < 0.24) {
      return;
    }

    this.waterCharge = Math.max(0, this.waterCharge - 0.24);
    this.waterMistCooldownMs = 1450;
    this.soilMoisture = Phaser.Math.Clamp(this.soilMoisture + 0.13, 0, 1);
    const radius = 104;

    this.plants.forEach((plant) => {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, plant.x, plant.y - 24);
      if (distance < radius) {
        // If plant is already fully grown, start drying it out instead
        if (plant.growth >= plant.genes.maxGrowth) {
          plant.fullyGrown = true;
          plant.dryingAmount = Math.min(1, plant.dryingAmount + 0.038);
          plant.growth = Math.max(0.08, plant.genes.maxGrowth * (1 - plant.dryingAmount * 0.8));
          if (plant.dryingAmount > 0.3) {
            this.spawnGrowthSparkle(plant.x, plant.y - 24, 0xb8956a);
          }
        } else {
          // Normal growth
          plant.growth = Math.min(plant.genes.maxGrowth, plant.growth + 0.055);
        }
        this.setPlantGrowth(plant, plant.growth);
      }
    });

    const mist = this.add.circle(this.player.x, this.player.y, 18, 0xbbe8ff, 0.45).setDepth(27);
    this.tweens.add({
      targets: mist,
      scaleX: 5,
      scaleY: 5,
      alpha: 0,
      duration: 340,
      ease: 'Quad.easeOut',
      onComplete: () => mist.destroy(),
    });
  }

  private performSeedDrop(): void {
    if (this.pollenCharge < 0.08 || this.waterCharge < 0.05 || this.plants.length >= this.maxPlants) {
      return;
    }

    this.pollenCharge = Math.max(0, this.pollenCharge - 0.08);
    this.waterCharge = Math.max(0, this.waterCharge - 0.05);
    this.seedDropCooldownMs = 820;

    const seedBurst = Phaser.Math.Between(2, 3);
    for (let i = 0; i < seedBurst; i += 1) {
      if (this.plants.length >= this.maxPlants) {
        break;
      }

      const seedX = Phaser.Math.Clamp(
        this.player.x + Phaser.Math.Between(-40, 40),
        20,
        this.scale.width - 20,
      );
      this.trySpreadSeed(seedX);
      this.spawnGrowthSparkle(seedX, this.groundY - 52, 0xa6e57a);
    }

    // Seed-centric playstyle gets a small recharge reward for planting actions.
    this.pollenCharge = Math.min(1.2, this.pollenCharge + 0.03);
  }

  private updatePollinators(time: number, delta: number): void {
    this.pollinators.forEach((pollinator) => {
      const wave = time * pollinator.speed + pollinator.phase;
      const x = pollinator.baseX + Math.sin(wave) * pollinator.travel;
      const y = pollinator.baseY + Math.cos(wave * 1.4) * 14;
      const wingFlap = 0.72 + Math.sin(time * 0.03 + pollinator.phase) * 0.22;

      pollinator.body.setPosition(x, y);
      pollinator.wingLeft.setPosition(x - 8, y - 4).setScale(1, wingFlap);
      pollinator.wingRight.setPosition(x + 8, y - 4).setScale(1, wingFlap);

      this.nourishNearbyPlants(x, y, delta * 0.00003);
    });
  }

  private updateDrifters(time: number): void {
    this.birds.forEach((bird) => {
      const wave = time * bird.speed + bird.phase;
      const x = bird.baseX + Math.sin(wave) * bird.travelX;
      const y = bird.baseY + Math.cos(wave * 1.4) * bird.travelY;
      const flap = 1 + Math.sin(time * 0.015 + bird.phase) * 0.25;

      bird.spriteA.setPosition(x - 8, y).setScale(1, flap);
      bird.spriteB?.setPosition(x + 8, y).setScale(1, flap);
    });

    this.insects.forEach((bug) => {
      const wave = time * bug.speed + bug.phase;
      const x = bug.baseX + Math.sin(wave) * bug.travelX;
      const y = bug.baseY + Math.cos(wave * 2.1) * bug.travelY;
      bug.spriteA.setPosition(x, y);
    });
  }

  private updateAnimals(delta: number): void {
    const rabbits = this.animals.filter((animal) => animal.species === 'rabbit');
    const foxes = this.animals.filter((animal) => animal.species === 'fox');
    const isHuntTime = this.daylight < 0.48;
    const step = delta / 1000;

    rabbits.forEach((rabbit) => {
      const metabolism = rabbit.isBaby ? 0.011 : 0.015;
      rabbit.energy -= delta * (metabolism * rabbit.traits.metabolism);
      rabbit.age += delta;

      const nearestFox = this.findNearestAnimal(rabbit.container.x, rabbit.container.y, foxes);
      const fleeFox = nearestFox && nearestFox.distance < 130;
      const speed = 88 * rabbit.traits.speed * (rabbit.isBaby ? 0.72 : 1);
      let targetAngle = rabbit.wanderAngle;

      rabbit.wanderTimer -= delta;
      rabbit.seedTimer -= delta;
      rabbit.poopCooldown -= delta;
      rabbit.reproduceCooldown -= delta;
      rabbit.nibbleCooldown -= delta;

      if (rabbit.isBaby) {
        rabbit.maturity = Phaser.Math.Clamp(rabbit.maturity + delta / rabbit.maturityMs, 0, 1);
        rabbit.visualScale = Phaser.Math.Linear(0.45, 1, rabbit.maturity);
        if (rabbit.maturity >= 1) {
          rabbit.isBaby = false;
          rabbit.reproduceCooldown = Phaser.Math.Between(8000, 14000);
          this.spawnGrowthSparkle(rabbit.container.x, rabbit.container.y - 14, 0xffdcb8);
        }
      }

      if (fleeFox) {
        targetAngle = Phaser.Math.Angle.Between(
          nearestFox.animal.container.x,
          nearestFox.animal.container.y,
          rabbit.container.x,
          rabbit.container.y,
        );
      } else if (rabbit.wanderTimer <= 0) {
        rabbit.wanderTimer = Phaser.Math.Between(900, 2200);
        rabbit.wanderAngle = Phaser.Math.FloatBetween(-Math.PI, Math.PI);
      }

      if (!fleeFox) {
        targetAngle = rabbit.wanderAngle;
        const nearestPlant = this.findNearestPlant(rabbit.container.x, rabbit.container.y);

        if (nearestPlant && nearestPlant.distance < 58 && nearestPlant.plant.growth > 0.3) {
          const grazeAmount = delta * 0.00003;
          nearestPlant.plant.growth = Math.max(0.1, nearestPlant.plant.growth - grazeAmount);
          nearestPlant.plant.grazeCount += 1;
          this.setPlantGrowth(nearestPlant.plant, nearestPlant.plant.growth);
          rabbit.energy = Math.min(85, rabbit.energy + delta * 0.032);

          if (rabbit.nibbleCooldown <= 0) {
            rabbit.nibbleCooldown = Phaser.Math.Between(190, 340);
            this.tweens.add({
              targets: rabbit.container,
              angle: rabbit.container.angle + Phaser.Math.Between(-7, 7),
              duration: 90,
              yoyo: true,
              repeat: 1,
              ease: 'Sine.easeInOut',
              onComplete: () => {
                rabbit.container.setAngle(0);
              },
            });
          }

          rabbit.grazeSincePoop += grazeAmount * 16000;
          if (rabbit.grazeSincePoop > 1.1 && rabbit.poopCooldown <= 0) {
            rabbit.grazeSincePoop = 0;
            rabbit.poopCooldown = Phaser.Math.Between(2200, 4200);
            this.rabbitPoopSeed(rabbit);
          }
        }

        if (nearestPlant && nearestPlant.distance > 58 && nearestPlant.distance < 180) {
          targetAngle = Phaser.Math.Angle.Between(
            rabbit.container.x,
            rabbit.container.y,
            nearestPlant.plant.x,
            nearestPlant.plant.y,
          );
        }

        // Rabbits now spread seeds primarily through the poop cycle after grazing.
      }

      this.steerAnimal(rabbit, targetAngle, speed, step);
    });

    this.tryRabbitReproduction(rabbits, delta);

    foxes.forEach((fox) => {
      fox.energy -= delta * (0.022 * fox.traits.metabolism);
      fox.age += delta;
      fox.wanderTimer -= delta;

      const playerDistance = Phaser.Math.Distance.Between(fox.container.x, fox.container.y, this.player.x, this.player.y);
      const fearPlayer = fox.confidence < 0.9 && playerDistance < 140;
      const speed = 112 * fox.traits.speed;
      let targetAngle = fox.wanderAngle;

      if (fearPlayer) {
        targetAngle = Phaser.Math.Angle.Between(this.player.x, this.player.y, fox.container.x, fox.container.y);
      } else if (isHuntTime) {
        const nearestRabbit = this.findNearestAnimal(fox.container.x, fox.container.y, rabbits);

        if (nearestRabbit && nearestRabbit.distance < 260) {
          targetAngle = Phaser.Math.Angle.Between(
            fox.container.x,
            fox.container.y,
            nearestRabbit.animal.container.x,
            nearestRabbit.animal.container.y,
          );

          if (nearestRabbit.distance < 18) {
            this.captureRabbit(nearestRabbit.animal);
            fox.energy = Math.min(110, fox.energy + 32);
            fox.confidence = Math.min(1.5, fox.confidence + 0.12);
            this.screenShake(8);
          }
        }
      }

      if (fox.wanderTimer <= 0) {
        fox.wanderTimer = Phaser.Math.Between(1000, 2200);
        fox.wanderAngle = Phaser.Math.FloatBetween(-Math.PI, Math.PI);
      }

      this.steerAnimal(fox, targetAngle, speed, step);
    });
  }

  private rabbitPoopSeed(rabbit: GroundAnimal): void {
    this.tweens.add({
      targets: rabbit.container,
      angle: rabbit.container.angle + 10,
      duration: 80,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        rabbit.container.setAngle(0);
      },
    });

    const poop = this.add.circle(rabbit.container.x, rabbit.container.y + 4, 3.2, 0x6b4b2e, 0.92).setDepth(20);
    this.tweens.add({
      targets: poop,
      y: this.groundY - 2,
      duration: 180,
      ease: 'Quad.easeIn',
      onComplete: () => {
        const seedX = Phaser.Math.Clamp(poop.x + Phaser.Math.Between(-16, 16), 20, this.scale.width - 20);
        this.trySpreadSeed(seedX);
        if (Phaser.Math.FloatBetween(0, 1) > 0.64) {
          this.trySpreadSeed(Phaser.Math.Clamp(seedX + Phaser.Math.Between(-18, 18), 20, this.scale.width - 20));
        }

        const stain = this.add.circle(seedX, this.groundY - 1, 4.5, 0x5c3f24, 0.5).setDepth(8);
        this.tweens.add({
          targets: stain,
          alpha: 0,
          scaleX: 1.5,
          scaleY: 0.8,
          duration: 2600,
          ease: 'Sine.easeOut',
          onComplete: () => stain.destroy(),
        });

        this.spawnGrowthSparkle(seedX, this.groundY - 26, 0xa3da70);
        poop.destroy();
      },
    });
  }

  private tryRabbitReproduction(rabbits: GroundAnimal[], delta: number): void {
    if (rabbits.length < 2 || rabbits.length >= 10) {
      return;
    }

    const adults = rabbits.filter((rabbit) => !rabbit.isBaby && rabbit.energy > 62 && rabbit.reproduceCooldown <= 0);
    if (adults.length < 2) {
      return;
    }

    const chance = delta * 0.00015;
    for (let i = 0; i < adults.length; i += 1) {
      const rabbitA = adults[i];
      for (let j = i + 1; j < adults.length; j += 1) {
        const rabbitB = adults[j];
        const distance = Phaser.Math.Distance.Between(
          rabbitA.container.x,
          rabbitA.container.y,
          rabbitB.container.x,
          rabbitB.container.y,
        );

        if (distance > 36 || Phaser.Math.FloatBetween(0, 1) > chance) {
          continue;
        }

        const babyX = Phaser.Math.Clamp(
          (rabbitA.container.x + rabbitB.container.x) * 0.5 + Phaser.Math.Between(-12, 12),
          18,
          this.scale.width - 18,
        );

        rabbitA.reproduceCooldown = Phaser.Math.Between(10000, 17000);
        rabbitB.reproduceCooldown = Phaser.Math.Between(10000, 17000);
        rabbitA.energy = Math.max(20, rabbitA.energy - 12);
        rabbitB.energy = Math.max(20, rabbitB.energy - 12);

        this.spawnHeartPop((rabbitA.container.x + rabbitB.container.x) * 0.5, rabbitA.container.y - 20);
        const baby = this.spawnAnimal('rabbit', babyX, this.groundY - 14, true);
        baby.energy = Phaser.Math.Between(45, 58);
        this.animals.push(baby);
        this.spawnGrowthSparkle(babyX, this.groundY - 20, 0xffcce1);
        return;
      }
    }
  }

  private spawnHeartPop(x: number, y: number): void {
    const left = this.add.circle(-4, -1, 4.2, 0xff6f91, 0.95);
    const right = this.add.circle(4, -1, 4.2, 0xff6f91, 0.95);
    const point = this.add.triangle(0, 4, 0, 0, -8, -1, 8, -1, 0xff6f91, 0.95);
    const heart = this.add.container(x, y, [left, right, point]).setDepth(30);

    this.tweens.add({
      targets: heart,
      y: y - 26,
      alpha: 0,
      scaleX: 1.25,
      scaleY: 1.25,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => heart.destroy(),
    });
  }

  private steerAnimal(animal: GroundAnimal, targetAngle: number, speed: number, step: number): void {
    const desired = new Phaser.Math.Vector2(Math.cos(targetAngle), Math.sin(targetAngle)).scale(speed);
    animal.velocity.lerp(desired, 0.06);

    animal.container.x += animal.velocity.x * step;
    animal.container.y += animal.velocity.y * step;

    const { width, height } = this.scale;
    animal.container.x = Phaser.Math.Clamp(animal.container.x, 18, width - 18);
    animal.container.y = Phaser.Math.Clamp(animal.container.y, this.groundY - 28, height - 18);

    const facing = animal.velocity.x === 0 ? (animal.container.scaleX < 0 ? -1 : 1) : animal.velocity.x > 0 ? 1 : -1;
    animal.container.scaleX = facing * animal.visualScale;
    animal.container.scaleY = animal.visualScale;
  }

  private findNearestAnimal(
    x: number,
    y: number,
    candidates: GroundAnimal[],
  ): { animal: GroundAnimal; distance: number } | null {
    let best: { animal: GroundAnimal; distance: number } | null = null;

    candidates.forEach((animal) => {
      const distance = Phaser.Math.Distance.Between(x, y, animal.container.x, animal.container.y);

      if (!best || distance < best.distance) {
        best = { animal, distance };
      }
    });

    return best;
  }

  private findNearestPlant(x: number, y: number): { plant: PlantPatch; distance: number } | null {
    let best: { plant: PlantPatch; distance: number } | null = null;

    this.plants.forEach((plant) => {
      const distance = Phaser.Math.Distance.Between(x, y, plant.x, plant.y - 28);

      if (!best || distance < best.distance) {
        best = { plant, distance };
      }
    });

    return best;
  }

  private captureRabbit(rabbit: GroundAnimal): void {
    const { width } = this.scale;
    rabbit.container.x = Phaser.Math.Between(20, width - 20);
    rabbit.container.y = this.groundY - 14;
    rabbit.velocity.set(0, 0);
    rabbit.energy = Phaser.Math.Between(35, 55);

    this.spawnGrowthSparkle(rabbit.container.x, rabbit.container.y - 18, 0xffd39f);
  }

  private trySpreadSeed(x: number): void {
    if (this.plants.length >= this.maxPlants) {
      return;
    }

    const nearest = this.findNearestPlant(x, this.groundY - 24);
    if (!nearest || nearest.distance > 120) {
      return;
    }

    const parent = nearest.plant.genes;
    const mutated: PlantGenes = {
      stemColor: Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(parent.stemColor),
        Phaser.Display.Color.ValueToColor(0x2e7e3e),
        100,
        Phaser.Math.Between(20, 80),
      ).color,
      leafColor: Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(parent.leafColor),
        Phaser.Display.Color.ValueToColor(0x7ac96b),
        100,
        Phaser.Math.Between(20, 80),
      ).color,
      bloomColor: Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(parent.bloomColor),
        Phaser.Display.Color.ValueToColor(0xffc7dd),
        100,
        Phaser.Math.Between(20, 80),
      ).color,
      growthRate: Phaser.Math.Clamp(parent.growthRate + Phaser.Math.FloatBetween(-0.18, 0.18), 0.75, 1.5),
      maxGrowth: Phaser.Math.Clamp(parent.maxGrowth + Phaser.Math.FloatBetween(-0.08, 0.1), 0.85, 1.35),
      traits: {
        size: Phaser.Math.Clamp(parent.traits.size + Phaser.Math.FloatBetween(-0.12, 0.12), 0.75, 1.3),
        bloomRate: Phaser.Math.Clamp(parent.traits.bloomRate + Phaser.Math.FloatBetween(-0.2, 0.2), 0.6, 1.4),
        stemHeight: Phaser.Math.Clamp(parent.traits.stemHeight + Phaser.Math.FloatBetween(-0.12, 0.12), 0.75, 1.4),
        leafSpread: Phaser.Math.Clamp(parent.traits.leafSpread + Phaser.Math.FloatBetween(-0.18, 0.18), 0.65, 1.4),
        flowerScale: Phaser.Math.Clamp(parent.traits.flowerScale + Phaser.Math.FloatBetween(-0.2, 0.2), 0.6, 1.5),
      },
    };

    const spawnX = Phaser.Math.Clamp(x + Phaser.Math.Between(-20, 20), 20, this.scale.width - 20);
    this.addPlant(spawnX, this.groundY, 0.24, mutated);
    this.spawnGrowthSparkle(spawnX, this.groundY - 54, mutated.bloomColor);
  }

  private growWhenTouched(delta: number): void {
    const reach = 56;
    const growthMultiplier = this.getGlobalGrowthMultiplier();

    this.plants.forEach((plant) => {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, plant.x, plant.y - 20);

      if (distance < reach) {
        const next = Math.min(
          plant.genes.maxGrowth,
          plant.growth + delta * 0.0001 * plant.genes.growthRate * plant.genes.traits.bloomRate * growthMultiplier,
        );

        if (next > plant.growth) {
          plant.growth = next;
          this.setPlantGrowth(plant, plant.growth);

          if (Math.abs(plant.growth - plant.genes.maxGrowth) < 0.002) {
            this.spawnGrowthSparkle(plant.x, plant.y - 74, plant.genes.bloomColor);
          }

          const normalized = Phaser.Math.Clamp(plant.growth, 0.15, 1.3);
          const isBloom = normalized > 0.74 * plant.genes.traits.bloomRate;
          if (isBloom) {
            this.pollenCharge = Math.min(1.2, this.pollenCharge + delta * 0.00006);
          }
        }
      }
    });

    this.trees.forEach((tree) => {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, tree.x, tree.y - 48);

      if (distance < 74) {
        const next = Math.min(tree.maxGrowth, tree.growth + delta * 0.00008 * growthMultiplier);

        if (next > tree.growth) {
          tree.growth = next;
          this.setTreeGrowth(tree, tree.growth);
        }
      }
    });
  }

  private nourishNearbyPlants(x: number, y: number, amount: number): void {
    const growthMultiplier = this.getGlobalGrowthMultiplier();

    this.plants.forEach((plant) => {
      const distance = Phaser.Math.Distance.Between(x, y, plant.x, plant.y - 56);

      if (distance < 68 && plant.growth < plant.genes.maxGrowth) {
        plant.growth = Math.min(
          plant.genes.maxGrowth,
          plant.growth + amount * plant.genes.growthRate * plant.genes.traits.bloomRate * growthMultiplier,
        );
        this.setPlantGrowth(plant, plant.growth);
      }
    });
  }

  private setPlantGrowth(plant: PlantPatch, growth: number): void {
    plant.graphics.clear();
    this.drawFractalPlant(
      plant.graphics,
      plant.x,
      plant.y,
      growth,
      plant.genes,
      plant.leafColor,
      plant.stemColor,
      plant.flowerColor,
    );
  }

  private drawFractalPlant(
    graphics: Phaser.GameObjects.Graphics,
    baseX: number,
    baseY: number,
    growth: number,
    genes: PlantGenes,
    leafColor: number,
    stemColor: number,
    flowerColor: number,
  ): void {
    const normalized = Phaser.Math.Clamp(growth, 0.15, 1.3);
    const sizeMultiplier = genes.traits.size;
    const stemHeight = genes.traits.stemHeight;
    const leafSpread = genes.traits.leafSpread;
    const flowerScale = genes.traits.flowerScale;
    const bloomRate = genes.traits.bloomRate;

    const mainStemHeight = 58 * normalized * sizeMultiplier * stemHeight;
    const stemWidth = 6 + normalized * sizeMultiplier * 2;

    // Draw main stem from bottom to top
    const stemTopX = baseX;
    const stemTopY = baseY - mainStemHeight;

    graphics.lineStyle(stemWidth, stemColor, 1);
    graphics.beginPath();
    graphics.moveTo(baseX, baseY);
    graphics.lineTo(stemTopX, stemTopY);
    graphics.strokePath();

    // Draw left leaf branch
    const leftLeafStartX = baseX - 8 * leafSpread;
    const leftLeafStartY = baseY - mainStemHeight * 0.62;
    const leftLeafLength = 18 * normalized * leafSpread;
    const leftLeafEndX = leftLeafStartX - leftLeafLength;
    const leftLeafEndY = leftLeafStartY + 6;

    graphics.lineStyle(Math.max(1, stemWidth * 0.5), stemColor, 0.7);
    graphics.beginPath();
    graphics.moveTo(baseX, baseY - mainStemHeight * 0.58);
    graphics.lineTo(leftLeafStartX, leftLeafStartY);
    graphics.strokePath();

    // Draw left leaf as rounded oval using arc
    graphics.fillStyle(leafColor, 0.85);
    graphics.beginPath();
    graphics.arc(leftLeafEndX, leftLeafEndY, leftLeafLength * 0.5, 0, Math.PI * 2);
    graphics.closePath();
    graphics.fillPath();

    // Draw right leaf branch
    const rightLeafStartX = baseX + 8 * leafSpread;
    const rightLeafStartY = baseY - mainStemHeight * 0.72;
    const rightLeafLength = 18 * normalized * leafSpread * 0.95;
    const rightLeafEndX = rightLeafStartX + rightLeafLength;
    const rightLeafEndY = rightLeafStartY + 8;

    graphics.lineStyle(Math.max(1, stemWidth * 0.5), stemColor, 0.7);
    graphics.beginPath();
    graphics.moveTo(baseX, baseY - mainStemHeight * 0.68);
    graphics.lineTo(rightLeafStartX, rightLeafStartY);
    graphics.strokePath();

    // Draw right leaf as rounded oval using arc
    graphics.fillStyle(leafColor, 0.82);
    graphics.beginPath();
    graphics.arc(rightLeafEndX, rightLeafEndY, rightLeafLength * 0.48, 0, Math.PI * 2);
    graphics.closePath();
    graphics.fillPath();

    // Draw flowers if bloomed
    const bloomThreshold = 0.74 * bloomRate;
    if (normalized > bloomThreshold) {
      const bloomScale =
        Phaser.Math.Clamp((normalized - 0.62) * 2.3, 0.2, 1.22) * bloomRate * flowerScale;
      const flowerCenterY = baseY - mainStemHeight - 10 * normalized * stemHeight;

      // Center main flower
      this.drawFractalFlower(
        graphics,
        stemTopX,
        flowerCenterY,
        flowerColor,
        bloomScale,
        0,
      );

      // Secondary flowers around main flower
      if (bloomScale > 0.5) {
        const flowerRadius = bloomScale * 22;
        for (let i = 0; i < 3; i++) {
          const angle = (i * (Math.PI * 2)) / 3 + this.time.now * 0.0005;
          const offsetX = Math.cos(angle) * flowerRadius;
          const offsetY = Math.sin(angle) * flowerRadius * 0.6;
          const secondaryScale = bloomScale * 0.6;
          const secondaryColor = this.shiftHue(flowerColor, (i + 1) * 30);
          this.drawFractalFlower(
            graphics,
            stemTopX + offsetX,
            flowerCenterY + offsetY,
            secondaryColor,
            secondaryScale,
            i * 1.047,
          );
        }
      }
    }
  }

  private drawFractalFlower(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    color: number,
    scale: number,
    rotation: number,
  ): void {
    const petalCount = 5;
    const petalRadius = 8 * scale;
    const centerRadius = 4 * scale;

    // Draw petals as circles arranged in a circle
    graphics.fillStyle(color, 0.9);
    for (let i = 0; i < petalCount; i++) {
      const angle = ((i * Math.PI * 2) / petalCount + rotation) + this.time.now * 0.0003;
      const petalX = x + Math.cos(angle) * petalRadius;
      const petalY = y + Math.sin(angle) * petalRadius;

      graphics.beginPath();
      graphics.arc(petalX, petalY, petalRadius * 0.6, 0, Math.PI * 2);
      graphics.closePath();
      graphics.fillPath();
    }

    // Draw flower center
    graphics.fillStyle(this.shiftHue(color, 60), 0.95);
    graphics.beginPath();
    graphics.arc(x, y, centerRadius, 0, Math.PI * 2);
    graphics.closePath();
    graphics.fillPath();
  }

  private shiftHue(color: number, degrees: number): number {
    const rgb = Phaser.Display.Color.IntegerToRGB(color);
    const hsv = Phaser.Display.Color.RGBToHSV(rgb.r, rgb.g, rgb.b);
    const hueShift = (degrees % 360) / 360;
    const newHue = (hsv.h + hueShift) % 1;
    const newRgb = Phaser.Display.Color.HSVToRGB(newHue, hsv.s, hsv.v);
    return newRgb.color;
  }

  private setTreeGrowth(tree: TreePatch, growth: number): void {
    const normalized = Phaser.Math.Clamp(growth, 0.3, 1.22);
    const leafScale = tree.seasonLeafScale;
    const trunkLength = 82 * normalized;
    const trunkWidth = Math.max(2.2, 10 * normalized);

    tree.graphics.clear();
    this.drawFractalBranch(
      tree.graphics,
      tree.x,
      tree.y - 2,
      -Math.PI / 2,
      trunkLength,
      trunkWidth,
      tree.branchDepth,
      tree.branchSpread,
      tree.branchColor,
      tree.leafColor,
      tree.leafAlpha,
      leafScale,
    );
  }

  private drawFractalBranch(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    angle: number,
    length: number,
    width: number,
    depth: number,
    spread: number,
    branchColor: number,
    leafColor: number,
    leafAlpha: number,
    leafScale: number,
  ): void {
    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;

    graphics.lineStyle(width, branchColor, 1);
    graphics.beginPath();
    graphics.moveTo(x, y);
    graphics.lineTo(x2, y2);
    graphics.strokePath();

    if (depth <= 0 || length < 7) {
      const radius = Math.max(1.5, 5 * leafScale);
      graphics.fillStyle(leafColor, leafAlpha);
      graphics.fillCircle(x2, y2, radius);
      graphics.fillCircle(x2 + radius * 0.8, y2 - radius * 0.3, radius * 0.7);
      graphics.fillCircle(x2 - radius * 0.8, y2 - radius * 0.2, radius * 0.72);
      return;
    }

    const childLength = length * 0.72;
    const childWidth = Math.max(1.1, width * 0.72);
    const sway = Math.sin((x + y) * 0.01 + this.windPhase + depth * 0.28) * 0.12;

    this.drawFractalBranch(
      graphics,
      x2,
      y2,
      angle - spread + sway,
      childLength,
      childWidth,
      depth - 1,
      spread,
      branchColor,
      leafColor,
      leafAlpha,
      leafScale,
    );
    this.drawFractalBranch(
      graphics,
      x2,
      y2,
      angle + spread + sway,
      childLength,
      childWidth,
      depth - 1,
      spread,
      branchColor,
      leafColor,
      leafAlpha,
      leafScale,
    );

    if (depth >= 2) {
      this.drawFractalBranch(
        graphics,
        x2,
        y2,
        angle + sway * 0.7,
        childLength * 0.78,
        childWidth * 0.9,
        depth - 2,
        spread * 0.92,
        branchColor,
        leafColor,
        leafAlpha,
        leafScale,
      );
    }
  }

  private applyTreeSeasonStyle(tree: TreePatch, fromSeasonIndex: number, toSeasonIndex: number, blend: number): void {
    const treeSets = this.getTreeSeasonSets();
    const fromSeason = treeSets[fromSeasonIndex];
    const toSeason = treeSets[toSeasonIndex];
    const t = Phaser.Math.Clamp(blend, 0, 1);

    tree.seasonLeafScale = Phaser.Math.Linear(fromSeason.leafScale, toSeason.leafScale, t);
    tree.branchColor = this.shiftColor(this.blendColor(fromSeason.trunk, toSeason.trunk, t), this.terrainVariation * 0.45);
    tree.leafColor = this.shiftColor(this.blendColor(fromSeason.crown, toSeason.crown, t), this.terrainVariation * 0.5);
    tree.leafAlpha = Phaser.Math.Linear(fromSeason.alpha, toSeason.alpha, t);
    this.setTreeGrowth(tree, tree.growth);
  }

  private spawnGrowthSparkle(x: number, y: number, color: number): void {
    const sparkle = this.add.circle(x, y, 4, color, 0.9).setDepth(40);

    this.tweens.add({
      targets: sparkle,
      y: y - 26,
      alpha: 0,
      scaleX: 0.1,
      scaleY: 0.1,
      duration: 420,
      ease: 'Quad.easeOut',
      onComplete: () => {
        sparkle.destroy();
      },
    });
  }

  private updatePlantLifecycle(delta: number): void {
    for (let i = this.plants.length - 1; i >= 0; i -= 1) {
      const plant = this.plants[i];
      plant.age += delta;

      const normalizedAge = plant.age / plant.maxAge;
      const decayThreshold = 0.65;
      const decayFactor = normalizedAge > decayThreshold ? Math.pow((normalizedAge - decayThreshold) / (1 - decayThreshold), 2.2) : 0;

      if (plant.growth < 0.3 && plant.grazeCount > 0) {
        plant.regrowthTimer += delta;
        if (plant.regrowthTimer > 3000) {
          plant.regrowthTimer = 0;
          plant.growth = Phaser.Math.Clamp(plant.growth + 0.14, 0.1, plant.genes.maxGrowth);
          this.setPlantGrowth(plant, plant.growth);
        }
      } else if (plant.grazeCount === 0 && plant.growth < plant.genes.maxGrowth) {
        plant.growth = Math.min(plant.genes.maxGrowth, plant.growth + delta * 0.00004 * this.getGlobalGrowthMultiplier() * plant.genes.growthRate);
        this.setPlantGrowth(plant, plant.growth);
      }

      if (decayFactor > 0) {
        plant.growth *= 1 - delta * 0.00008 * decayFactor;
        this.setPlantGrowth(plant, plant.growth);
      }

      if (plant.age > plant.maxAge || plant.growth < 0.08) {
        if (plant.growth > 0.4) {
          this.dropSeeds(plant.x, plant.y, Phaser.Math.Between(2, 4));
        }
        plant.graphics.destroy();
        this.spawnGrowthSparkle(plant.x, plant.y - 24, 0xd4af85);
        this.plants.splice(i, 1);
      }
    }
  }

  private dropSeeds(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.4, 0.4);
      const distance = Phaser.Math.Between(35, 75);
      const seedX = x + Math.cos(angle) * distance;
      const seedY = y;

      if (this.plants.length < this.maxPlants) {
        setTimeout(() => {
          this.addPlant(
            Phaser.Math.Clamp(seedX, 20, this.scale.width - 20),
            seedY,
            Phaser.Math.FloatBetween(0.08, 0.15),
          );
        }, Phaser.Math.Between(200, 800));
      }
    }
  }

  private updateAnimalLifecycle(): void {
    const { width } = this.scale;

    for (let i = this.animals.length - 1; i >= 0; i -= 1) {
      const animal = this.animals[i];

      if (animal.energy <= 0 || animal.age > animal.maxAge) {
        this.spawnGrowthSparkle(animal.container.x, animal.container.y - 12, 0xcccccc);
        animal.container.destroy();
        this.animals.splice(i, 1);
      }
    }

    const rabbitCount = this.animals.filter((a) => a.species === 'rabbit').length;
    const foxCount = this.animals.filter((a) => a.species === 'fox').length;

    if (rabbitCount < 4 && Phaser.Math.FloatBetween(0, 1) > 0.985) {
      const edges = [0, width];
      const edge = edges[Phaser.Math.Between(0, 1)];
      const x = edge === 0 ? 12 : width - 12;
      this.animals.push(this.spawnAnimal('rabbit', x, this.groundY - 14));
    }

    if (foxCount === 0 && rabbitCount > 3 && Phaser.Math.FloatBetween(0, 1) > 0.992) {
      const edges = [0, width];
      const edge = edges[Phaser.Math.Between(0, 1)];
      const x = edge === 0 ? 12 : width - 12;
      this.animals.push(this.spawnAnimal('fox', x, this.groundY - 14));
    }
  }

  private updateWorldLoop(delta: number): void {
    this.worldClock = (this.worldClock + delta * 0.0000055) % 1;
    this.daylight = Phaser.Math.Clamp(Math.sin(this.worldClock * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5, 0, 1);

    this.soilMoisture = Phaser.Math.Clamp(
      this.soilMoisture - delta * 0.000008 + (this.isRaining ? delta * 0.000045 : 0),
      0,
      1,
    );

    this.seasonTimer += delta;
    if (this.seasonTimer > 15000) {
      this.seasonTimer = 0;
      this.previousSeasonIndex = this.seasonIndex;
      this.seasonIndex = (this.seasonIndex + 1) % this.seasonNames.length;
      this.seasonTransitionTimer = this.seasonTransitionDuration;
      this.applySeasonPalette(0, this.previousSeasonIndex, this.seasonIndex);
    }

    this.timeAlive = this.time.now - this.challengeStartTime;

    this.hillDriftPhase += delta * 0.00023;
    this.windPhase += delta * 0.0018;

    this.updateSeasonTransitionVisuals(delta);
    this.updateLandscapeMotion();
    this.updateSkyVisuals();
    this.updateWeatherState(delta);
  }

  private getSeasonBlendState(): { fromSeasonIndex: number; toSeasonIndex: number; blend: number } {
    if (this.seasonTransitionTimer > 0) {
      return {
        fromSeasonIndex: this.previousSeasonIndex,
        toSeasonIndex: this.seasonIndex,
        blend: 1 - this.seasonTransitionTimer / this.seasonTransitionDuration,
      };
    }

    return {
      fromSeasonIndex: this.seasonIndex,
      toSeasonIndex: this.seasonIndex,
      blend: 1,
    };
  }

  private updateLandscapeMotion(): void {
    const { fromSeasonIndex, toSeasonIndex, blend } = this.getSeasonBlendState();
    const hillSets = this.getHillSeasonSets();
    const fromSet = hillSets[fromSeasonIndex];
    const toSet = hillSets[toSeasonIndex];
    const t = Phaser.Math.Clamp(blend, 0, 1);

    const hillFarColor = this.shiftColor(this.blendColor(fromSet.hillFar, toSet.hillFar, t), this.terrainVariation);
    const hillMidColor = this.shiftColor(this.blendColor(fromSet.hillMid, toSet.hillMid, t), this.terrainVariation * 0.8);
    const hillNearColor = this.shiftColor(this.blendColor(fromSet.hillNear, toSet.hillNear, t), this.terrainVariation * 0.6);
    this.redrawHills(this.scale.width, this.scale.height, hillFarColor, hillMidColor, hillNearColor, this.hillDriftPhase);
  }

  private updateSeasonTransitionVisuals(delta: number): void {
    if (this.seasonTransitionTimer <= 0) {
      return;
    }

    this.seasonTransitionTimer = Math.max(0, this.seasonTransitionTimer - delta);
    const blend = 1 - this.seasonTransitionTimer / this.seasonTransitionDuration;
    this.applySeasonPalette(blend, this.previousSeasonIndex, this.seasonIndex);
  }

  private updateSkyVisuals(): void {
    const width = this.scale.width;
    const height = this.scale.height;
    const skySets = this.getSkySeasonSets();
    const state = this.getSeasonBlendState();
    const blend = state.blend;
    const fromSeasonIndex = state.fromSeasonIndex;
    const toSeasonIndex = state.toSeasonIndex;
    const fromSeason = skySets[fromSeasonIndex];
    const toSeason = skySets[toSeasonIndex];
    const seasonalDay = this.blendColor(fromSeason.daySky, toSeason.daySky, blend);
    const seasonalNight = this.blendColor(fromSeason.nightSky, toSeason.nightSky, blend);
    const sunColor = this.blendColor(fromSeason.sunColor, toSeason.sunColor, blend);
    const moonColor = this.blendColor(fromSeason.moonColor, toSeason.moonColor, blend);

    if (this.skyRect) {
      const day = Phaser.Display.Color.ValueToColor(seasonalDay);
      const night = Phaser.Display.Color.ValueToColor(seasonalNight);
      const mixed = Phaser.Display.Color.Interpolate.ColorWithColor(night, day, 100, Math.floor(this.daylight * 100));
      this.skyRect.setFillStyle(Phaser.Display.Color.GetColor(mixed.r, mixed.g, mixed.b));
    }

    if (this.nightOverlay) {
      this.nightOverlay.setAlpha((1 - this.daylight) * 0.55 + (this.isRaining ? 0.08 : 0));
    }

    if (this.celestial) {
      const orbit = this.worldClock * Math.PI * 2;
      const x = width * (0.5 + Math.cos(orbit - Math.PI / 2) * 0.42);
      const y = height * (0.5 + Math.sin(orbit - Math.PI / 2) * 0.28);
      const color = this.daylight > 0.35 ? sunColor : moonColor;
      const radius = this.daylight > 0.35 ? 38 : 26;

      this.celestial.setPosition(x, y);
      this.celestial.setFillStyle(color);
      this.celestial.setRadius(radius);
      this.celestial.setAlpha(this.daylight > 0.35 ? 0.95 : 0.8);
    }
  }

  private getSkySeasonSets(): Array<{
    daySky: number;
    nightSky: number;
    sunColor: number;
    moonColor: number;
  }> {
    return [
      {
        daySky: 0xa8dfff,
        nightSky: 0x203456,
        sunColor: 0xffd871,
        moonColor: 0xe7f5ff,
      },
      {
        daySky: 0xd8c29a,
        nightSky: 0x2d3048,
        sunColor: 0xffbb63,
        moonColor: 0xf2e6d9,
      },
      {
        daySky: 0xc2d5e8,
        nightSky: 0x172740,
        sunColor: 0xfff2c3,
        moonColor: 0xf2f8ff,
      },
    ];
  }

  private updateWeatherState(delta: number): void {
    this.weatherTimer -= delta;

    if (this.weatherTimer > 0) {
      return;
    }

    this.isRaining = !this.isRaining;

    if (this.isRaining) {
      this.weatherTimer = Phaser.Math.Between(6500, 11000);
      this.spawnGrowthSparkle(this.player.x, this.player.y - 40, 0xb7e7ff);
    } else {
      this.weatherTimer = Phaser.Math.Between(10000, 18000);
    }
  }

  private updateRain(delta: number): void {
    const width = this.scale.width;
    const height = this.scale.height;

    this.rainDrops.forEach((drop) => {
      drop.setVisible(this.isRaining);
      if (!this.isRaining) {
        return;
      }

      drop.x -= 20 * delta * 0.001;
      drop.y += Phaser.Math.Between(320, 420) * delta * 0.001;

      if (drop.y > height + 16 || drop.x < -20) {
        drop.x = Phaser.Math.Between(0, width + 30);
        drop.y = Phaser.Math.Between(-height, -10);
      }
    });

    if (this.isRaining) {
      this.waterCharge = Math.min(1.2, this.waterCharge + delta * 0.00008);
    }
  }

  private applyPlayerInfluence(delta: number): void {
    const charge = this.pollenCharge + this.waterCharge;
    if (charge <= 0.01) {
      return;
    }

    const radius = 75 + charge * 70;
    const influence = delta * 0.00006 * (1 + charge);

    this.plants.forEach((plant) => {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, plant.x, plant.y - 24);
      if (distance < radius && plant.growth < plant.genes.maxGrowth) {
        plant.growth = Math.min(plant.genes.maxGrowth, plant.growth + influence * plant.genes.growthRate);
        this.setPlantGrowth(plant, plant.growth);
      }
    });

    this.trees.forEach((tree) => {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, tree.x, tree.y - 40);
      if (distance < radius && tree.growth < tree.maxGrowth) {
        tree.growth = Math.min(tree.maxGrowth, tree.growth + influence * 0.5);
        this.setTreeGrowth(tree, tree.growth);
      }
    });

    this.pollenCharge = Math.max(0, this.pollenCharge - delta * 0.00003);
    this.waterCharge = Math.max(0, this.waterCharge - delta * 0.000025);
  }

  private getGlobalGrowthMultiplier(): number {
    return (
      0.4 +
      this.daylight * 0.45 +
      this.soilMoisture * 0.45 +
      this.seasonGrowthBonus[this.seasonIndex]
    );
  }

  private getHillSeasonSets(): Array<{ hillFar: number; hillMid: number; hillNear: number; ground: number }> {
    return [
      { hillFar: 0x8fcf82, hillMid: 0x7fc370, hillNear: 0x70b862, ground: 0x6aae5b },
      { hillFar: 0xc8bd7a, hillMid: 0xbaa962, hillNear: 0xaa9553, ground: 0x9e8248 },
      { hillFar: 0x9ba9b0, hillMid: 0x8b99a3, hillNear: 0x7c8a95, ground: 0x68767f },
    ];
  }

  private getTreeSeasonSets(): Array<{
    trunk: number;
    crown: number;
    alpha: number;
    leafScale: number;
  }> {
    return [
      {
        trunk: 0x8f5b33,
        crown: 0x67c56f,
        alpha: 1,
        leafScale: 1,
      },
      {
        trunk: 0x8a5a34,
        crown: 0xd98945,
        alpha: 0.95,
        leafScale: 0.94,
      },
      {
        trunk: 0x77624f,
        crown: 0xb3bfca,
        alpha: 0.62,
        leafScale: 0.72,
      },
    ];
  }

  private blendColor(fromColor: number, toColor: number, t: number): number {
    const blend = Math.floor(Phaser.Math.Clamp(t, 0, 1) * 100);
    return Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(fromColor),
      Phaser.Display.Color.ValueToColor(toColor),
      100,
      blend,
    ).color;
  }

  private applySeasonPalette(blend: number = 1, fromSeasonIndex: number = this.seasonIndex, toSeasonIndex: number = this.seasonIndex): void {
    const hillSets = this.getHillSeasonSets();
    const fromSet = hillSets[fromSeasonIndex];
    const toSet = hillSets[toSeasonIndex];
    const t = Phaser.Math.Clamp(blend, 0, 1);

    const width = this.scale.width;
    const height = this.scale.height;
    const hillFarColor = this.shiftColor(this.blendColor(fromSet.hillFar, toSet.hillFar, t), this.terrainVariation);
    const hillMidColor = this.shiftColor(this.blendColor(fromSet.hillMid, toSet.hillMid, t), this.terrainVariation * 0.8);
    const hillNearColor = this.shiftColor(this.blendColor(fromSet.hillNear, toSet.hillNear, t), this.terrainVariation * 0.6);
    this.redrawHills(width, height, hillFarColor, hillMidColor, hillNearColor, this.hillDriftPhase);
    this.groundRect?.setFillStyle(this.shiftColor(this.blendColor(fromSet.ground, toSet.ground, t), this.terrainVariation * 0.7));

    this.trees.forEach((tree) => {
      this.applyTreeSeasonStyle(tree, fromSeasonIndex, toSeasonIndex, t);
    });
  }

  private updateProgressionUI(): void {
    this.goals[0].current = this.uniquePlantVariants.size;
    this.goals[1].current = this.timeAlive;
    this.goals[2].current = this.animals.filter((a) => a.species === 'rabbit').length;
    this.goals[3].current = this.animals.filter((a) => a.species === 'fox').length > 0 ? this.timeAlive : 0;

    this.goals.forEach((goal) => {
      if (!goal.completed && goal.current >= goal.target) {
        goal.completed = true;
        this.spawnGrowthSparkle(this.player.x, this.player.y - 30, 0xffd700);
        this.screenShake(12);
      }
    });

    const completedCount = this.goals.filter((g) => g.completed).length;
    const goalsText = this.goals
      .map((g) => `${g.completed ? '✓' : '○'} ${g.title}`)
      .join('\n');

    this.goalsText?.setText(`Challenges (${completedCount}/${this.goals.length}):\n${goalsText}`);
  }

  private updateEcologyHud(): void {
    if (!this.ecologyText) {
      return;
    }

    const timeLabel =
      this.daylight > 0.62
        ? 'Day'
        : this.daylight > 0.42
          ? 'Dusk'
          : this.daylight > 0.22
            ? 'Night'
            : 'Late Night';
    const weather = this.isRaining ? 'Rain' : 'Clear';
    const moisture = Math.round(this.soilMoisture * 100);
    const pollen = Math.round(this.pollenCharge * 100);
    const water = Math.round(this.waterCharge * 100);

    this.ecologyText.setText(
      `Season: ${this.seasonNames[this.seasonIndex]}  |  Time: ${timeLabel}  |  Weather: ${weather}  |  Soil: ${moisture}%  |  Pollen: ${pollen}%  |  Water: ${water}%  |  Bee: ${this.isBotControllingBee ? 'BOT' : 'MANUAL'}`,
    );

    const plantCount = this.plants.length;
    const rabbitCount = this.animals.filter((a) => a.species === 'rabbit').length;
    const foxCount = this.animals.filter((a) => a.species === 'fox').length;
    const totalEnergy = this.animals.reduce((sum, a) => sum + a.energy, 0);

    this.statsText?.setText(
      `Plants: ${plantCount}  |  Rabbits: ${rabbitCount}  |  Foxes: ${foxCount}  |  Ecosystem Energy: ${Math.round(totalEnergy)}`,
    );
  }

  private updateRareEvents(delta: number): void {
    this.rareEventTimer -= delta;

    if (this.rareEventTimer <= 0) {
      this.rareEventTimer = Phaser.Math.Between(18000, 28000);
      if (this.daylight < 0.45) {
        this.spawnFireflySwarm();
      }
    }

    if (this.rareSprites.length === 0) {
      return;
    }

    for (let i = this.rareSprites.length - 1; i >= 0; i -= 1) {
      const sprite = this.rareSprites[i];
      if (!sprite.active || sprite.alpha <= 0) {
        this.rareSprites.splice(i, 1);
      }
    }
  }

  private spawnFireflySwarm(): void {
    const baseX = Phaser.Math.Between(120, this.scale.width - 120);
    const baseY = Phaser.Math.Between(180, 300);

    for (let i = 0; i < 12; i += 1) {
      const light = this.add.circle(
        baseX + Phaser.Math.Between(-60, 60),
        baseY + Phaser.Math.Between(-36, 36),
        Phaser.Math.FloatBetween(2.2, 3.8),
        0xfff1a1,
        0.86,
      );

      light.setDepth(33);
      this.rareSprites.push(light);

      this.tweens.add({
        targets: light,
        x: light.x + Phaser.Math.Between(-90, 90),
        y: light.y + Phaser.Math.Between(-40, 40),
        alpha: 0,
        duration: Phaser.Math.Between(3800, 6200),
        ease: 'Sine.easeInOut',
        onComplete: () => {
          light.destroy();
        },
      });
    }
  }

  private updateTreeLifecycle(delta: number): void {
    for (let i = this.trees.length - 1; i >= 0; i -= 1) {
      const tree = this.trees[i];
      tree.age += delta;

      const normalizedAge = tree.age / tree.maxAge;
      const decayThreshold = 0.68;
      const decayFactor = normalizedAge > decayThreshold ? Math.pow((normalizedAge - decayThreshold) / (1 - decayThreshold), 2) : 0;

      if (tree.growth < tree.maxGrowth && tree.age < tree.maxAge * 0.6) {
        tree.growth = Math.min(tree.maxGrowth, tree.growth + delta * 0.00003 * this.getGlobalGrowthMultiplier());
        this.setTreeGrowth(tree, tree.growth);
      }

      if (decayFactor > 0) {
        tree.growth *= 1 - delta * 0.000065 * decayFactor;
        this.setTreeGrowth(tree, tree.growth);
      }

      // Re-render each frame so fractal branches react to animated wind.
      this.setTreeGrowth(tree, tree.growth);

      if (tree.age > tree.maxAge || tree.growth < 0.15) {
        if (tree.growth > 0.5) {
          this.dropSeeds(tree.x, tree.y - 80, Phaser.Math.Between(3, 5));
        }
        tree.graphics.destroy();
        this.spawnGrowthSparkle(tree.x, tree.y - 120, 0x8f5b33);
        this.trees.splice(i, 1);
      }
    }

    if (this.trees.length < 2 && Phaser.Math.FloatBetween(0, 1) > 0.998) {
      const x = Phaser.Math.Between(100, this.scale.width - 100);
      const baseY = this.groundY;
      const graphics = this.add.graphics().setDepth(13);

      // Tree species with their characteristics
      const treeSpecies = [
        {
          name: 'oak' as const,
          branchColor: 0x6b4423,
          leafColor: 0x4a8f3d,
          branchDepthRange: [5, 7],
          branchSpreadRange: [0.38, 0.58],
          sizeMultiplier: 1.15,
        },
        {
          name: 'birch' as const,
          branchColor: 0xd4c5b0,
          leafColor: 0x7ec850,
          branchDepthRange: [4, 5],
          branchSpreadRange: [0.28, 0.42],
          sizeMultiplier: 0.9,
        },
        {
          name: 'pine' as const,
          branchColor: 0x5c3d2e,
          leafColor: 0x2d5a3d,
          branchDepthRange: [6, 8],
          branchSpreadRange: [0.45, 0.65],
          sizeMultiplier: 1.25,
        },
        {
          name: 'ash' as const,
          branchColor: 0x4a4a4a,
          leafColor: 0x5fa835,
          branchDepthRange: [5, 6],
          branchSpreadRange: [0.35, 0.55],
          sizeMultiplier: 1.08,
        },
        {
          name: 'maple' as const,
          branchColor: 0x8b5a3c,
          leafColor: 0x6ba938,
          branchDepthRange: [5, 6],
          branchSpreadRange: [0.42, 0.62],
          sizeMultiplier: 1.12,
        },
      ];
      const species = treeSpecies[Phaser.Math.Between(0, treeSpecies.length - 1)];

      const tree: TreePatch = {
        x,
        y: baseY,
        growth: 0.12,
        age: 0,
        maxGrowth: 1.2 * species.sizeMultiplier,
        maxAge: Phaser.Math.Between(60000, 90000),
        seasonLeafScale: 1,
        graphics,
        branchSpread: Phaser.Math.FloatBetween(species.branchSpreadRange[0], species.branchSpreadRange[1]),
        branchDepth: Phaser.Math.Between(species.branchDepthRange[0], species.branchDepthRange[1]),
        branchColor: species.branchColor,
        leafColor: species.leafColor,
        leafAlpha: 1,
        species: species.name,
      };

      this.applyTreeSeasonStyle(tree, this.seasonIndex, this.seasonIndex, 1);
      this.setTreeGrowth(tree, tree.growth);
      this.trees.push(tree);
    }
  }

  private updateAutumnLeaves(delta: number): void {
    const isAutumn = this.seasonIndex === 1;
    if (isAutumn && this.trees.length > 0 && this.fallingLeaves.length < 42) {
      const spawnChance = delta * 0.00016 * this.trees.length;
      if (Phaser.Math.FloatBetween(0, 1) < spawnChance) {
        const tree = this.trees[Phaser.Math.Between(0, this.trees.length - 1)];
        const leaf = this.add
          .ellipse(
            tree.x + Phaser.Math.Between(-34, 34),
            tree.y - Phaser.Math.Between(95, 165),
            Phaser.Math.Between(5, 9),
            Phaser.Math.Between(3, 6),
            tree.leafColor,
            0.88,
          )
          .setDepth(14);

        this.fallingLeaves.push({
          sprite: leaf,
          vx: Phaser.Math.FloatBetween(-16, 16),
          vy: Phaser.Math.FloatBetween(18, 34),
          spin: Phaser.Math.FloatBetween(-1.5, 1.5),
          life: Phaser.Math.Between(2800, 5200),
        });
      }
    }

    for (let i = this.fallingLeaves.length - 1; i >= 0; i -= 1) {
      const leaf = this.fallingLeaves[i];
      leaf.life -= delta;

      const dt = delta / 1000;
      leaf.vy += 22 * dt;
      const windX = Math.sin(this.windPhase * 1.8 + leaf.sprite.y * 0.02) * 18;

      leaf.sprite.x += (leaf.vx + windX) * dt;
      leaf.sprite.y += leaf.vy * dt;
      leaf.sprite.rotation += leaf.spin * dt;

      if (leaf.life <= 0 || leaf.sprite.y > this.groundY + 12) {
        leaf.sprite.destroy();
        this.fallingLeaves.splice(i, 1);
      }
    }
  }

  private screenShake(intensity: number): void {
    this.cameras.main.shake(120, intensity * 0.003);
  }

  private checkPauseToggle(): void {
    if (!this.pKey || !Phaser.Input.Keyboard.JustDown(this.pKey)) {
      return;
    }

    this.isPaused = !this.isPaused;
    this.pauseOverlay?.setVisible(this.isPaused);
    this.pauseText?.setVisible(this.isPaused);
  }

  private tryReturnToMenu(): void {
    if (!this.escKey || this.isReturning) {
      return;
    }

    if (!Phaser.Input.Keyboard.JustDown(this.escKey)) {
      return;
    }

    this.isReturning = true;
    this.cameras.main.fadeOut(260, 20, 44, 66);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('MainMenuScene');
    });
  }
}
