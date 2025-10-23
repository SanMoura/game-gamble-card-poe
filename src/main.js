import Phaser from 'phaser';
import GameScene from './scenes/GameScene';

const config = {
  type: Phaser.AUTO,
  parent: 'game', // ID do container no index.html
  backgroundColor: '#1a1a1a',
  scale: {
    mode: Phaser.Scale.FIT, // 🔥 Ajusta proporcionalmente
    autoCenter: Phaser.Scale.CENTER_BOTH, // 🔥 Centraliza o jogo
    width: 1920, // tamanho base
    height: 1080, // tamanho base
  },
  scene: [GameScene],
};

export default new Phaser.Game(config);