import Phaser from 'phaser'

export default function createGame1(container, onComplete) {
  const config = {
    type: Phaser.AUTO,
    width: 360,
    height: 600,
    parent: container,
    backgroundColor: '#20262e',
    scene: {
      create() {
        this.score = 0
        this.add.text(10, 10, 'Block Tap - 30s', { color: '#fff' })
        for (let i=0;i<25;i++) {
          const x = 20 + (i%5)*60
          const y = 60 + Math.floor(i/5)*60
          const block = this.add.rectangle(x, y, 40, 40, 0x42b883).setOrigin(0)
          block.setInteractive({ useHandCursor: true })
          block.on('pointerdown', () => {
            if (!block._hit) {
              block._hit = true
              block.fillColor = 0x2c3e50
              this.score += 10
            }
          })
        }
        this.time.delayedCall(30000, () => onComplete?.(this.score))
      }
    }
  }
  return new Phaser.Game(config)
}
