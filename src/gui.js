import { Container, Sprite, Text } from "pixi.js"
import { gsap } from "gsap"
import { parseDecimal } from "./utils";

const CURRENCY = " €"

export default class Gui extends Container {
  constructor(props) {
    super()
    this.app = props.app
    this.assets = props.assets
    this.label = "GUI"

    this.bg = new Sprite({
      texture: this.assets.balanceBackground,
      anchor: 0.5,
      scale: 0.7,
    })
    this.addChild(this.bg)


    let [_spinCounter, _spinValue] = this.createBalance("FREE SPINS:", 5)
    this.spinCounter = _spinCounter
    this.spinCounter.position.y = 10
    this.spinCounter.position.x = -460
    this.spinValue = _spinValue
    this.addChild(this.spinCounter)

    let [_balanceCounter, _balanceValue] = this.createBalance("€:", 0 + CURRENCY)
    this.balanceCounter = _balanceCounter
    this.balanceCounter.position.y = 10
    this.balanceCounter.position.x = -60
    this.balanceValue = _balanceValue
    this.addChild(this.balanceCounter)

    let [_betCounter, _betValue] = this.createBalance("€:", 10 + CURRENCY)
    this.betCounter = _betCounter
    this.betCounter.position.y = 10
    this.betCounter.position.x = 250
    this.betValue = _betValue
    this.addChild(this.betCounter)

    // this.setValue("balance", 1000)
    // this.setValue("spin", 4, "")
  }

  setValue(counterName, value, postfix=CURRENCY) {
    if (!["balance", "bet", "spin"].includes(counterName)) {
      return
    }

    let v = {
      value: parseDecimal(this[counterName + "Value"].text)
    }
    gsap.to(v, {
      value: value,
      stagger: {
        onUpdate: () => {
          this[counterName + "Value"].text = parseDecimal(v.value) + postfix
        }
      }
    })
  }

  createBalance(labelText, value) {
    let container = new Container()
    let _fontStyle = {
      fontFamily: "MontserratExtraBold",
      fontSize: 40,
      fill: "#ffffff",
    }

    let label = new Text({
      text: labelText,
      style: {
        ..._fontStyle,
        fill: "#FFD900",
      },
      anchor: {
        x: 0,
        y: 0.5,
      }
    })
    container.addChild(label)

    let balanceValue = new Text({
      text: value,
      style: {
        ..._fontStyle,
      },
      anchor: {
        x: 0,
        y: 0.5,
      },
      x: label.width + 20
    })
    container.addChild(balanceValue)

    return [container, balanceValue]
  }
}
