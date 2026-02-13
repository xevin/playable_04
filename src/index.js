import { Application, Sprite } from "pixi.js"
import Config from "./config"
import { assetsLoad, loadFonts } from "./assets"
import GameScene from "./game";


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

  let game = new GameScene(props)
  app.stage.addChild(game)

  background.eventMode = "static"
  background.on("pointerdown", () => {
    game.startMusic()
  })

  window.addEventListener("blur", () => {
    game.stopMusic()
  })

  // window.addEventListener("focus", () => {
  //   setTimeout(() => {
  //     game.startMusic()
  //   }, 50)
  // })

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
