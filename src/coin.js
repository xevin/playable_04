import { Container, Rectangle, AnimatedSprite, Texture } from "pixi.js"

export default class CoinAnimation extends Container {
  constructor(props) {
    super()
    this.app = props.app
    this.assets = props.assets

    this.frames = []
    let w = 256
    for(let i=0; i<9; i++) {
      let frame = new Rectangle(i*w, 0, w, w)
      let texture = new Texture({
        source: this.assets.coinFrames,
        frame
      })
      this.frames.push(texture)
    }

    this.anim = new AnimatedSprite(this.frames)
    this.anim.loop = true
    this.anim.animationSpeed = 0.2
    this.anim.anchor.set(0.5)

    this.addChild(this.anim)
  }

  play() {
    this.anim.play()
  }
}
