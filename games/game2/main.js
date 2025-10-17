import Phaser from 'phaser'

export default function createGame2(container, onComplete) {
  const config = {
    type: Phaser.AUTO,
    width: 360,
    height: 600,
    parent: container,
    backgroundColor: '#0f0f12',
    scene: {
      create() {
        this.score = 0
        this.targetX = 180
        this.speed = 120
        this.brick = this.add.rectangle(30, 300, 60, 20, 0xff4d6d)
        this.dir = 1
        this.input.on('pointerdown', () => {
          const dx = Math.abs(this.brick.x - this.targetX)
          if (dx < 15) {
            this.score += 5
            this.speed += 20
          } else {
            this.speed = Math.max(60, this.speed - 10)
            this.score = Math.max(0, this.score - 2)
          }
        })
        this.startTime = Date.now()
      },
      update(_, delta) {
        this.brick.x += (delta/1000)*this.speed*this.dir
        if (this.brick.x > 330) this.dir = -1
        if (this.brick.x < 30) this.dir = 1
        if (Date.now() - this.startTime > 30000) {
          this.scene.pause()
          onComplete?.(this.score)
        }
      }
    }
  }
  return new Phaser.Game(config)
}
