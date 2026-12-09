import Phaser from 'phaser';
import { GameScene } from './GameScene.js';

const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    pixelArt: true,
    backgroundColor: '#8fd3ff',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 384,
        height: 240
    },
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 900 }, debug: false }
    },
    scene: [ GameScene ]
});

// Handy for poking at the game from the browser console
window.superCat = game;
