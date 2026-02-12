import { Container, Sprite } from "pixi.js"
import { gsap } from "gsap"

export default class Paper extends Container {
  constructor(props) {
    super()
    this.app = props.app
    this.assets = props.assets
    this.count = props?.count ?? 5

    this.papers = []
    let weer = 90
    let weerStart = 45

    if (this.count > 10) {
      weer = 140
      weerStart = 20
    }

    let angleOffset = weer / (this.count-1)

    for(let i=0; i<props.count; i++) {
      let c = new Container()
      c.angle = weerStart + angleOffset * i
      c.alpha = 0
      c.scale.set(2)

      let paper = new Sprite({
        texture: this.assets.paper,
        anchor: {
          y: 0.5,
          x: 1,
        },
        scale: 1.3,
        x: -20,
      })
      c.addChild(paper)
      this.papers.push(c)
      this.addChild(c)
    }
  }

  async play() {
    let tl = gsap.timeline()
    this.papers.forEach((paper) => {
      tl.fromTo(paper, {
        angle: paper.angle+30,
      },
      {
        angle: paper.angle,
        alpha: 1,
        duration: 0.25,
      }, "<+=20%")

      tl.fromTo(paper.scale, {
        x: 1.6,
        y: 1.6,
      }, {
        x: 1,
        y: 1,
        duration: 0.25
      }, "<=0")
    })

    // await tl
    tl.to(this.scale, {
      x: 1.2,
      y: 1.2,
      yoyo: true,
      repeat: 1,
      ease: "circ"
    })

    await tl
  }
}
