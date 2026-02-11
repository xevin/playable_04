import { gsap } from "gsap/gsap-core"
import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js"
import Gui from "./gui"

let firstRollResult = [
  [
    "pentagon",
    "hexagon",
    "crown",
    "trianglePurple",
    "crown",
  ],
  [
    "triangleGreen",
    "rect",
    "watch",
    "pentagon",
    "scatter",
  ],
  [
    "pentagon",
    "hexagon",
    "crown",
    "ring",
    "bowl",
  ],
  [
    "scatter",
    "triangleGreen",
    "bowl",
    "watch",
    "pentagon",
  ],
  [
    "watch",
    "scatter",
    "trianglePurple",
    "rect",
    "bowl",
  ],
  [
    "crown",
    "hexagon",
    "crown",
    "trianglePurple",
    "ring",
  ],
]

const ITEM_NAMES = [
  "scatter",
  "watch",
  "rect",
  "triangleGreen",
  "bowl",
  "ring",
  "hexagon",
  "trianglePurple",
  "crown",
  "pentagon"
]

export default class GameScene extends Container {
  columns = []
  columnY = -560
  freeSpin = 5

  constructor(props) {
    super()
    this.app = props.app
    this.assets = props.assets

    this.bg = new Sprite({
      label: "Background",
      texture: this.assets.background,
      anchor: 0.5
    })
    this.addChild(this.bg)

    this.logo = new Sprite({
      label: "OlympLogo",
      texture: this.assets.olympLogo,
      anchor: 0.5,
      x: -240,
      y: -760,
    })
    this.addChild(this.logo)

    this.zeus = new Sprite({
      label: "Zeus",
      texture: this.assets.zeus,
      anchor: 0.5,
      x: 260,
      y: -468,
    })
    this.addChild(this.zeus)
    gsap.to(this.zeus, {
      y: this.zeus.position.y + 30,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
      duration: 1.2,
    })

    // -- Game Field
    this.gameField = new Sprite({
      texture: this.assets.gameField,
      anchor: 0.5,
      y: -200,
    })
    this.addChild(this.gameField)

    this.gameFieldContainer = new Container({
      label: "GameFieldContainer"
    })
    this.gameFieldMask = new Graphics()
    this.gameFieldMask.rect(-506, -550, 1012, 650)
    this.gameFieldMask.fill("#55ff55")
    this.addChild(this.gameFieldMask)
    this.gameFieldContainer.mask = this.gameFieldMask
    this.addChild(this.gameFieldContainer)

    // -- GUI
    this.gui = new Gui(props)
    this.gui.position.y = 250
    this.addChild(this.gui)

    this.buttonContainer = new Container({
      label: "ButtonContainer",
      y: 600,
    })
    this.addChild(this.buttonContainer)

    // -- Start button
    this.startButton = new Sprite({
      texture: this.assets.startButton,
      anchor: 0.5
    })
    this.buttonContainer.addChild(this.startButton)
    this.startButton.eventMode = "static"
    this.startButton.on("pointerdown", () => {
      this.onStartButtonPressed()
    })
    this.startButtonAnimation = gsap.to(this.startButton.scale, {
      x: 1.1,
      y: 1.1,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
    })

    // -- Reroll button
    this.rerollButton = new Sprite({
      texture: this.assets.rerollButton,
      anchor: 0.5,
      alpha: 0,
      visible: false
    })
    this.buttonContainer.addChild(this.rerollButton)
    this.rerollButton.eventMode = "static"
    this.rerollButton.on("pointerdown", () => {
      this.onRerollButtonPressed()
    })

    // -- GameItems
    this.itemTextures = this.createItemTextures()
  }

  async onStartButtonPressed() {
    this.columns = this.rollStage(firstRollResult)
    this.freeSpin -= 1
    this.gui.setValue("spin", this.freeSpin, "")
    this.startButton.eventMode = "none"

    gsap.to(this.startButton.scale, {
      x: 0.9,
      y: 0.9,
      yoyo: true,
      repeat: 1,
      ease: "sine.inOut",
      duration: 0.1,
    })
    this.startButtonAnimation.kill()

    let tl2 = gsap.timeline().delay(4)
    tl2.to(this.startButton, {
      alpha: 0,
      stagger: {
        onComplete: () => {
          this.startButton.visible = false
          this.rerollButton.visible = true
        }
      }
    })

    tl2.to(this.rerollButton, {
      alpha: 1
    })

    tl2.to(this.rerollButton.scale, {
      x: 1.2,
      y: 1.2,
      yoyo: true,
      repeat: 1,
    }, "<")

    tl2.play()
    await tl2

    this.rerollButtonAnimation = gsap.to(this.rerollButton.scale, {
      x: 1.1,
      y: 1.1,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
    })
  }

  onRerollButtonPressed() {
    console.log("reroll pressed")

    // this.columns = this.rollStage(firstRollResult)
    this.freeSpin -= 1
    this.gui.setValue("spin", this.freeSpin, "")

    this.rerollButton.eventMode = "none"
    gsap.to(this.rerollButton.scale, {
      x: 0.9,
      y: 0.9,
      yoyo: true,
      repeat: 1,
      ease: "sine.inOut",
      duration: 0.1,
    })
    this.rerollButtonAnimation.kill()
  }

  createItemTextures() {
    let result = {}

    for(let i=0; i<10; i++) {
      let frame = new Rectangle(
        i*192,
        0,
        192,
        192
      )
      result[ITEM_NAMES[i]] = new Texture({
        source: this.assets.items,
        frame,
      })
    }

    return result
  }

  createItem(name) {
    return new Sprite({
      label: name,
      texture: this.itemTextures[name],
      anchor: 0.5,
      alpha: 1,
    })
  }

  rollOneColumn(x, y, names) {
    let tl = gsap.timeline()
    let createdItems = []
    let pathLength = 850

    let itemHeight = 120
    for(let i=names.length-1; i>=0; i--) {
      let name = names[i]
      let item = this.createItem(name)
      createdItems.push(item)
      item.position.x = x
      item.position.y = y + (i * itemHeight + itemHeight) -pathLength
      this.gameFieldContainer.addChild(item)
    }

    createdItems.forEach(item => {
      tl.to(item, {
        y: item.position.y + pathLength,
        duration: 0.5,
        ease: "none",
        // ease: "power1.inOut",
        // ease: "sine.inOut",
      }, "-=0.45")
    })
    return createdItems
  }

  removeItems(itemList) {
    itemList.forEach(item => {
      gsap.to(item, {
        y: item.position.y + 1000,
        alpha: 0,
        duration: 1,
        stagger: {
          onComplete: () => {
            item.destroy()
          }
        }
      })
    })
  }

  rollStage(data) {
    let columns = []
    let positions = [-410, -240, -70, 90, 250, 420]

    let tl = gsap.timeline()

    for(let i=0; i<data.length; i++) {
      let posX = positions[i]
      tl.call(
        () => {
          columns.push(this.rollOneColumn(posX, this.columnY, data[i]))
        },
        null,
        "+=0.3"
      )
    }

    return columns
  }

  resize(data) {
    this.scale.set(data.scaleW)
  }
}
