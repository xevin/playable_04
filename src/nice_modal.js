import { Container, Sprite, Text } from "pixi.js"
import { gsap } from "gsap"
import Modal from "./modal"
import { goldGradient } from "./config"
import Paper from "./paper"


export default class NiceModal extends Modal {
  constructor(props) {
    super(props)
    this.app = props.app
    this.assets = props.assets

    this.props = {...props}

    this.alpha = 0
    this.label = "NiceModal"

    this.niceTitleContainer = new Container()
    this.niceTitleGlow = new Sprite({
      texture: this.assets.titleGlow,
      anchor: 0.5,
      y: -200,
      alpha: 0.7,
    })
    this.niceTitleContainer.addChild(this.niceTitleGlow)

    this.niceTitle = new Sprite({
      texture: this.assets.niceTitle,
      anchor: 0.5,
      y: -200,
      alpha: 0.7,
    })
    this.niceTitleContainer.addChild(this.niceTitle)
    this.addChild(this.niceTitleContainer)

    this.winText = new Text({
      text: "WIN 1000 €",
      style: {
        fontFamily: "MontserratExtraBold",
        fontSize: 150,
        align: "center",
        fill: goldGradient,
        stroke: { color: '#000000', width: 4}
      },
      anchor: 0.5
    })
    this.winText.position.y = 400
    this.winText.alpha = 0
    this.addChild(this.winText)

    this.papers = new Paper({...props, count: 15})
    this.papers.position.y = 200
    this.addChild(this.papers)
  }

  async play() {
    this.activate()
    let tl = gsap.timeline()
    tl.to(this, {
      alpha: 1,
    })
    await tl

    await this.papers.play()
    let tl2 = gsap.timeline()
    tl2.to(this.winText, {
      alpha: 1
    })
    tl2.to(this.winText.scale, {
      x: 1.1,
      y: 1.1,
      yoyo: true,
      repeat: 1,
      duration: 0.25
    }, "<+=0")
  }
}
