import * as Phaser from 'phaser';
import { GameScene } from './scenes/GameScene.ts';
import { MainMenuScene } from './scenes/MainMenuScene.ts';

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'app',
  width: 960,
  height: 540,
  backgroundColor: '#1b1f2a',
  scene: [MainMenuScene, GameScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};
