import Phaser from 'phaser';
import Game from './Game.js';

window.game = new Phaser.Game({
    type: Phaser.AUTO,
    width: 720,
    height: 960,
    parent: 'game',
    backgroundColor: '#0a0420',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade' },
    scene: [ Game ]
});
