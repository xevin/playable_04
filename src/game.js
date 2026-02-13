import { gsap } from "gsap/gsap-core"
import { Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js"
import Gui from "./gui"
import { ROLL_RESULTS, FREE_SPINS } from "./config"
import NiceModal from "./nice_modal"
import SensationalModal from "./sensational_modal"
import { sounds } from "./assets"
import { Howl } from "howler"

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
  // колонки предметов
  columns = []
  // рамки предметов
  frames = []
  columnY = -560
  freeSpin = FREE_SPINS
  isMusicPlayed = false

  constructor(props) {
    super()
    this.app = props.app
    this.assets = props.assets

    this.niceWinSound = new Howl({
      src: [ sounds.niceWin ],
      html5: true,
      volume: 1,
    })
    this.rollSound = new Howl({
      src: [ sounds.roll ],
      html5: true,
      rate: 0.87,
      volume: 0.6,
    })
    this.combinationSound = new Howl({
      src: [ sounds.combination ],
      html5: true,
      rate: 1.9,
      volume: 0.8,
    })
    this.winSound = new Howl({
      src: [ sounds.win ],
      html5: true,
      volume: 0.4,
    })
    this.music = new Howl({
      src: [ sounds.music ],
      html5: true,
      volume: 0.3,
    })

    this.logo = new Sprite({
      label: "OlympLogo",
      texture: this.assets.olympLogo,
      anchor: 0.5,
      x: -240,
      y: -760,
    })
    this.addChild(this.logo)

    this.zeusContainer = new Container({
      x: 260,
      y: -468,
    })
    let zeus = new Sprite({
      label: "Zeus",
      texture: this.assets.zeus,
      anchor: 0.5,
    })

    gsap.to(zeus, {
      y: zeus.position.y + 30,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
      duration: 1.2,
    })
    this.zeusContainer.addChild(zeus)
    this.addChild(this.zeusContainer)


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
    this.gui.setValue("spin", this.freeSpin, "")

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

    this.sensationalModal = new SensationalModal({
      app: this.app,
      assets: this.assets,
    })
    this.sensationalModal.visible = false
  }

  startMusic() {
    if (!this.isMusicPlayed) {
      this.music.play()
      this.isMusicPlayed = true
    }
  }

  stopMusic() {
    this.isMusicPlayed = false
    this.music.stop()
  }

  async onStartButtonPressed() {
    this.startMusic()
    this.rollSound.play()
    this.columns = this.rollStage(ROLL_RESULTS[0])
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

    let tl2 = gsap.timeline().delay(3.5)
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
    this.activateRerollButton()
  }

  async onRerollButtonPressed() {
    console.log("reroll pressed")

    gsap.to(this.rerollButton.scale, {
      x: 0.9,
      y: 0.9,
      yoyo: true,
      repeat: 1,
      ease: "sine.inOut",
      duration: 0.1,
    })
    if(this.rerollButtonAnimation) {
      this.rerollButtonAnimation.kill()
    }
    this.rerollButton.eventMode = "none"

    let rollIndex = FREE_SPINS - this.freeSpin
    this.freeSpin -= 1
    this.gui.setValue("spin", this.freeSpin, "")

    await this.removeStage(this.columns)
    this.columns = []
    this.rollSound.play()
    this.columns = this.rollStage(ROLL_RESULTS[rollIndex])

    if (this.freeSpin === 2) {
      setTimeout(async () => {
        this.combinationSound.play()
        await this.createItemFrames()
        gsap.to(this.rerollButton, {
          alpha: 0,
        })
        await this.showNiceModal()
      }, 3200)
    } else if (this.freeSpin === 1) {
      setTimeout(async () => {
        this.combinationSound.play()
        await this.createItemFrames()
        gsap.to(this.rerollButton, {
          alpha: 0,
        })
        await this.showSensationalModal()
      }, 3200)
    } else {
      setTimeout(() => {
        this.activateRerollButton()
      }, 3000)
    }
  }

  async showNiceModal() {
    console.log("show NICE modal")
    this.niceModal = new NiceModal({
      app: this.app,
      assets: this.assets,
    })
    this.addChild(this.niceModal)
    this.niceModal.deactivate()
    this.niceModal.zIndex = 1000
    this.niceWinSound.play()
    await this.niceModal.play()

    setTimeout(async () => {
      let tl = gsap.timeline()
      tl.to(this.niceModal, {
        alpha: 0,
        stagger: {
          onComplete: () => {
            this.niceModal.deactivate()
          }
        }
      })

      await tl
      this.gui.setValue("balance", 1000)
      this.removeFrames()
      this.activateRerollButton()
    }, 1500)
  }

  async showSensationalModal() {
    console.log("show Sensational modal")

    this.sensationalModal.visible = true
    this.addChild(this.sensationalModal)
    this.sensationalModal.deactivate()
    this.sensationalModal.zIndex = 1000
    this.winSound.play()
    await this.sensationalModal.play()
  }

  activateRerollButton() {
    gsap.to(this.rerollButton, {
      alpha: 1
    })
    this.rerollButton.eventMode = "static"
    this.rerollButtonAnimation = gsap.fromTo(this.rerollButton.scale,
      {
        x: 1,
        y: 1,
      },
      {
        x: 1.1,
        y: 1.1,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      }
    )
  }

  async createItemFrames() {
    let tl = gsap.timeline()
    for(let i=0; i<this.columns.length; i++) {
      let column = this.columns[i]
      for(let j=0; j<column.length; j++) {
        let item = column[j]
        let frame = new Sprite({
          texture: this.assets.itemFrame,
          x: item.position.x,
          y: item.position.y,
          anchor: 0.5
        })
        tl.to(item.scale, {
          x: 1.1,
          y: 1.1,
          yoyo: true,
          repeat: 1,
          stagger: {
            onStart: () => {
              this.addChild(frame)
            }
          }
        }, "<+=0.01")
        this.frames.push(frame)
      }
    }

    await tl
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

  // прокрутка одной колонки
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
        // ease: "none",
        // ease: "power1.inOut",
        // ease: "elastic.out(1.2,0.75)",
        ease: "sine.inOut",
      }, "<+=15%")
    })

    return createdItems
  }

  // прокрутка всех столбиков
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

  // удаление колонки
  async removeColumn(itemList) {
    let tl = gsap.timeline()

    itemList.forEach(item => {
      tl.to(item, {
        y: item.position.y + 600,
        alpha: 0,
        duration: 0.6,
        stagger: {
          onComplete: () => {
            item.destroy()
          }
        }
      }, "<+=15%")
    })

    await tl
  }

  async removeStage(columnList) {
    let tl = gsap.timeline()
    let rc = []
    for(let i=0; i<columnList.length; i++) {
      tl.call(() => {
        rc.push(this.removeColumn(columnList[i]))
      }, null, "<+=0.2")
    }

    await tl
    await Promise.all(rc)
  }

  removeFrames() {
    let tl = gsap.timeline()
    this.frames.forEach(frame => {
      tl.to(frame, {
        alpha: 0,
        stagger: {
          onComplete: () => {
            frame.destroy()
          }
        }
      }, "<+=10%")
    })
  }

  resize(data) {
    if(data.isPortrait) {
      this.scale.set(data.scaleW)
      this.zeusContainer.position.x = 260
      this.zeusContainer.position.y = -468
      this.position.y = 0
      this.logo.position.x = -240
      this.logo.position.y = -760

      this.sensationalModal.position.y = 0
    } else {
      this.scale.set(data.scaleH / 0.65)
      this.position.y = -10
      this.zeusContainer.position.x = 760
      this.zeusContainer.position.y = 0
      this.startButton.position.y = -120
      this.rerollButton.position.y = -90

      this.logo.position.x = -770
      this.logo.position.y = -100

      this.sensationalModal.position.y = -278
    }
  }
}
