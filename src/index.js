import { Application, Sprite } from "pixi.js"
import Config from "./config"
import { assetsLoad, loadFonts } from "./assets"
import GameScene from "./game"
import Gui from "./gui"
import NiceModal from "./nice_modal"
import SensationalModal from "./sensational_modal"
import { createRect } from "./utils"


const initApp = async () => {
  const app = new Application();
  const gameWrapper = document.getElementById("app")

  await app.init({
    background: Config.backgroundColor,
    resizeTo: window,
    height: Config.height,
    antialias: true,
  });
  gameWrapper.appendChild(app.canvas)

  // для плагина в браузере
  // Pixi Devtools (https://chromewebstore.google.com/detail/pixijs-devtools/aamddddknhcagpehecnhphigffljadon)
  globalThis.__PIXI_APP__ = app

  // --- Ассеты
  await loadFonts()
  const assets = await assetsLoad()
  const props = {
    app,
    assets,
  }

  let background = new Sprite({
    label: "Background",
    texture: props.assets.background,
    anchor: 0.5
  })
  app.stage.addChild(background)

  let gameFieldMask = createRect(-506, -550, 1012, 650)

  let gui = new Gui(props)
  let game = new GameScene({
    ...props,
    treeData: [
      {
        type: "Sprite",
        label: "OlympusLogo",
        props: {
          texture: assets.olympLogo,
          anchor: 0.5,
          x: -240,
          y: -760,
        }
      },
      {
        type: "Container",
        label: "ZeusPosition",
        props: {
          x: 260,
          y: -468,
        },
        children: [
          {
            type: "Sprite",
            props: {
              label: "Zeus",
              texture: assets.zeus,
              anchor: 0.5,
            }
          }
        ]
      },
      {
        type: "Sprite",
        props: {
          label: "GameField",
          texture: assets.gameField,
          y: -200,
          anchor: 0.5
        }
      },
      gameFieldMask,
      {
        type: "Container",
        label: "GameFieldContainer",
        props: {
          mask: gameFieldMask
        }
      },
      gui,
      {
        label: "ButtonContainer",
        type: "Container",
        props: {
          y: 600,
        },
        children: [
          {
            label: "StartButton",
            type: "Sprite",
            props: {
              texture: assets.startButton,
              anchor: 0.5,
              eventMode: "static",
            }
          },
          {
            label: "RerollButton",
            type: "Sprite",
            props: {
              texture: assets.rerollButton,
              anchor: 0.5,
              alpha: 0,
              visible: false
            }
          }
        ]
      },
      new SensationalModal(props),
      new NiceModal(props),
    ]
  })
  app.stage.addChild(game)

  background.eventMode = "static"
  background.on("pointerdown", () => {
    game.startMusic()
  })

  window.addEventListener("blur", () => {
    game.stopMusic()
  })

  function resize() {
    let width = gameWrapper.offsetWidth;
    let height = gameWrapper.offsetHeight;

    let screenScaleH = height / Config.height
    let screenScaleW = width / Config.minWidth
    let screenScale = screenScaleH

    let resizeData = {
      isPortrait: height > width,
      width,
      height,
      scaleH: screenScaleH,
      scaleW: screenScaleW,
      scaleContain: Math.min(screenScaleW, screenScaleH),
      scaleCover: Math.max(screenScaleW, screenScaleH),
    }

    if (resizeData.isPortrait) {
      screenScale = screenScaleW
      console.log("portrait")
    } else {
      console.log("landscape")
    }

    // app.stage.scale.set(screenScale)
    app.renderer.resize(width, height)
    app.stage.position.x = width / 2 //(width - Config.width * screenScale) / 2
    app.stage.position.y = height / 2 //(height - Config.height * screenScale) / 2

    background.scale.set(resizeData.scaleCover)
    game.resize(resizeData)
  }

  // Масштабирование холста под размер экрана
  window.addEventListener("resize", resize);
  window.addEventListener("deviceorientation", resize);
  resize()
};


document.addEventListener('DOMContentLoaded', () => {
  if (typeof sdk !== 'undefined' && sdk && sdk.init) {
    try {
      sdk.init(() => {
        sdk.start();
      });

      sdk.on('resize', () => {});

      sdk.on('finish', () => {});
    } catch (error) {
      console.error('Ошибка инициализации SDK:', error);
    }
  }

  initApp();
});

if (document.readyState === 'complete' || document.readyState === 'interactive') {
  setTimeout(() => {}, 1);
}
