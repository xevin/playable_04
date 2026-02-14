import { Container, Sprite, Text } from "pixi.js"
import { gsap } from "gsap"
import { InstallManager } from "./components/InstallManager";
import Modal from "./modal"
import { goldGradient } from "./config"
import Paper from "./paper"
import { triggerSDKDownload } from "./utils";


export default class SensationalModal extends Modal {
  constructor(props) {
    super(props)
    this.app = props.app
    this.assets = props.assets
    this.label = "SensationalModal"

    this.props = {...props}

    this.alpha = 0

    this.titleContainer = new Container()
    this.titleGlow = new Sprite({
      texture: this.assets.titleGlow,
      anchor: 0.5,
      y: -200,
      alpha: 0.7,
    })
    this.titleContainer.addChild(this.titleGlow)

    this.title = new Sprite({
      texture: this.assets.sensationalTitle,
      anchor: 0.5,
      y: -200,
      alpha: 0.7,
    })

    this.titleContainer.addChild(this.title)
    this.addChild(this.titleContainer)

    this.installBonus = new Container({
      y: 400,
      alpha: 0,
    })
    let winBackground = new Sprite({
      texture: this.assets.installBonusFrame,
      anchor: 0.5
    })
    this.installBonus.addChild(winBackground)
    this.winText = new Text({
      text: "1500 €\n+250FS",
      style: {
        fontFamily: "MontserratExtraBold",
        fontSize: 150,
        align: "center",
        fill: goldGradient,
        stroke: { color: "#000000", width: 4}
      },
      anchor: 0.5,
    })
    this.installBonus.addChild(this.winText)
    this.addChild(this.installBonus)

    this.papers = new Paper({...props, count: 15})
    this.papers.position.y = 100
    this.addChild(this.papers)

    this.installButton = new Sprite({
      texture: this.assets.installButton,
      anchor: 0.5,
      y: 768,
      alpha: 0,
    })
    this.installButton.on("pointerdown", () => {
      this.onInstallPressed()
    })
    this.addChild(this.installButton)
    this.installManager = new InstallManager()
  }

  async onInstallPressed() {
    gsap.to(this.installButton.scale, {
      x: 0.95,
      y: 0.95,
      yoyo: true,
      repeat: 1,
      duration: 0.15,
    })
    triggerSDKDownload()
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
    tl2.to(this.installBonus, {
      alpha: 1
    })
    tl2.to(this.installBonus.scale, {
      x: 1.1,
      y: 1.1,
      yoyo: true,
      repeat: 1,
      duration: 0.25
    }, "<+=0")

    tl2.to(this.installButton, {
      alpha: 1,
      stagger: {
        onStart: () => {
          this.installButton.eventMode = "static"
        }
      }
    })
    tl2.to(this.installButton.scale, {
      x: 1.1,
      y: 1.1,
      yoyo: true,
      repeat: 1,
    }, "<+=0")
  }
}
