import { Application } from "pixi.js"
import Config from "./config"
import { assetsLoad, loadFonts } from "./assets"
import GameScene from "./game";
import Gui from "./gui";


const initApp = async () => {
  const app = new Application();
  const gameWrapper = document.getElementById("app")

  await app.init({
    background: Config.backgroundColor,
    resizeTo: window,
    height: Config.height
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

  let game = new GameScene(props)
  app.stage.addChild(game)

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
