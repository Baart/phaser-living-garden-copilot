import * as Phaser from 'phaser';
import './style.css';
import { gameConfig } from './game.ts';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing #app element in index.html');
}

void new Phaser.Game(gameConfig);
