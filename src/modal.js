import { Container } from "pixi.js"
import CoinAnimation from "./coin"
import { gsap } from "gsap/gsap-core"
import { createRect } from "./utils"


export default class Modal extends Container {
  constructor(props) {
    super()
    this.app = props.app
    this.assets = props.assets

    this.props = {...props}

    this.background = createRect(-3000, -3000, 6000, 6000, "#000000")
    this.background.alpha = 0.8
    this.addChild(this.background)

    this.coinsContainer = this.createCoins()
    this.coinsContainer.position.y = -820
    this.addChild(this.coinsContainer)
  }

  activate() {
    this.background.eventMode = "static"
  }

  deactivate() {
    this.background.eventMode = "none"
  }
  createCoins() {
    let container = new Container()

    let positions = [
      {
        x: -480,
        y: 340,
      },
      {
        x: -400,
        y: 0,
      },
      {
        x: -260,
        y: 180,
      },
      {
        x: -192,
        y: 400,
      },
      {
        x: -110,
        y: -113,
      },
      {
        x: 140,
        y: 60,
      },
      {
        x: 120,
        y: 335,
      },
      {
        x: 380,
        y: -50,
      },
      {
        x: 440,
        y: 373,
      },
      {
        x: 0,
        y: 0,
      },
    ]

    let tl = gsap.timeline()
    for(let i=0; i<9; i++) {
      let anim = new CoinAnimation({
        ...this.props
      })

      let pos = positions[i]
      anim.position.x = pos.x
      anim.position.y = pos.y
      tl.call(() => {
        anim.play()
      }, null, "<+=0.1")
      container.addChild(anim)
    }

    return container
  }
}
