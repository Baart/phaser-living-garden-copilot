import * as Phaser from 'phaser';

export class MainMenuScene extends Phaser.Scene {
  private isStarting = false;

  constructor() {
    super('MainMenuScene');
  }

  create(): void {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor('#22334f');
    this.cameras.main.fadeIn(250, 34, 51, 79);

    this.add
      .text(width * 0.5, height * 0.28, 'Living Garden', {
        fontFamily: 'Georgia, serif',
        fontSize: '56px',
        color: '#f2f5ff',
      })
      .setOrigin(0.5);

    this.add
      .text(width * 0.5, height * 0.39, 'Side-view ecosystem prototype', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '24px',
        color: '#c8dcff',
      })
      .setOrigin(0.5);

    const button = this.add
      .rectangle(width * 0.5, height * 0.58, 280, 84, 0xffc857)
      .setStrokeStyle(4, 0x1f2a44)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(button.x, button.y, 'Start Game', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '34px',
        color: '#12213f',
      })
      .setOrigin(0.5);

    button.on('pointerover', () => {
      button.setFillStyle(0xffde7a);
    });

    button.on('pointerout', () => {
      button.setFillStyle(0xffc857);
    });

    button.on('pointerdown', () => {
      if (this.isStarting) {
        return;
      }

      this.isStarting = true;
      button.disableInteractive();
      this.cameras.main.fadeOut(320, 34, 51, 79);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start('GameScene');
      });
    });
  }
}
