import { FillGradient } from "pixi.js"

export default {
  height: 1920,
  width: 1080,
  minHeight: 1920,
  minWidth: 1080,
  backgroundColor: "#233040",
  fontStyles: {
    fill: "#3d3d3d",
    fontSize: 60,
    fontFamily: "CustomFont",
    align: "center"
  }
}

export const FREE_SPINS = 4

export let firstRollResult = [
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
export let allRings = [
  [
    "ring",
    "ring",
    "ring",
    "ring",
    "ring",
  ],
  [
    "ring",
    "ring",
    "ring",
    "ring",
    "ring",
  ],
  [
    "ring",
    "ring",
    "ring",
    "ring",
    "ring",
  ],
  [
    "ring",
    "ring",
    "ring",
    "ring",
    "ring",
  ],
  [
    "ring",
    "ring",
    "ring",
    "ring",
    "ring",
  ],
  [
    "ring",
    "ring",
    "ring",
    "ring",
    "ring",
  ],
]
export let allScatters = [
  [
    "scatter",
    "scatter",
    "scatter",
    "scatter",
    "scatter",
  ],
  [
    "scatter",
    "scatter",
    "scatter",
    "scatter",
    "scatter",
  ],
  [
    "scatter",
    "scatter",
    "scatter",
    "scatter",
    "scatter",
  ],
  [
    "scatter",
    "scatter",
    "scatter",
    "scatter",
    "scatter",
  ],
  [
    "scatter",
    "scatter",
    "scatter",
    "scatter",
    "scatter",
  ],
  [
    "scatter",
    "scatter",
    "scatter",
    "scatter",
    "scatter",
  ],
]

export const ROLL_RESULTS = [
  firstRollResult,
  allRings,
  // firstRollResult,
  allScatters,
]


export const goldGradient = new FillGradient({
  type: "linear",
  end: { x: 0, y: 1 },
  colorStops: [
    { offset: 0, color: "#fff36c", alpha: 1 },
    { offset: 0.5, color: "#f9d843", alpha: 1 },
    { offset: 1, color: "#b9810f", alpha: 1 }
  ]
})
