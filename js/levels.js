// 15 Progressive Lighthouse Stations for Fresnel Pantograph
// Logical Canvas: 1160 x 640
// Blueprint coordinates are relative to blueprint origin (default {x:164, y:315})
// Wall projection scales blueprint points by targetScale onto wall origin (default {x:908, y:315})

window.LEVELS = [
  // LEVEL 1 – First Projection
  {
    id: 1,
    name: "First Projection",
    hint: "Move with WASD or click blueprint points, set Scale to 2.0x (Up/Down or slider), and hold Space to trace!",
    timeLimit: 120,
    linkageNodes: 2,
    initialScale: 2.0,
    targetScale: 2.0,
    minAccuracy: 55,
    energy: { max: 100, moveDrain: 0.4, traceDrain: 1.5, misalignDrain: 1.0, regen: 3.5 },
    beacons: [],
    shadowEnabled: false,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.0,
        points: [
          { x: 0, y: -45 },
          { x: 45, y: 35 },
          { x: -45, y: 35 }
        ]
      }
    ]
  },

  // LEVEL 2 – Linked Geometry
  {
    id: 2,
    name: "Linked Geometry",
    hint: "Keep pantograph linkage aligned (Left/Right arrows or drag nodes) while tracing the diamond.",
    timeLimit: 115,
    linkageNodes: 2,
    initialScale: 1.8,
    targetScale: 2.0,
    minAccuracy: 62,
    energy: { max: 100, moveDrain: 1.1, traceDrain: 2.6, misalignDrain: 3.5, regen: 2.8 },
    beacons: [],
    shadowEnabled: false,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.0,
        points: [
          { x: 0, y: -52 },
          { x: 52, y: 0 },
          { x: 0, y: 52 },
          { x: -52, y: 0 }
        ]
      }
    ]
  },

  // LEVEL 3 – Scale Control
  {
    id: 3,
    name: "Scale Control",
    hint: "Blueprint requires 2.4x scale! Adjust with Arrow Up/Down or the Scale Slider before tracing.",
    timeLimit: 105,
    linkageNodes: 2,
    initialScale: 1.5,
    targetScale: 2.4,
    minAccuracy: 66,
    energy: { max: 100, moveDrain: 1.3, traceDrain: 2.8, misalignDrain: 4.5, regen: 2.4 },
    beacons: [],
    shadowEnabled: false,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.4,
        points: [
          { x: -42, y: -42 },
          { x: 42, y: -42 },
          { x: 42, y: 42 },
          { x: -42, y: 42 }
        ]
      }
    ]
  },

  // LEVEL 4 – Beacon Alignment
  {
    id: 4,
    name: "Beacon Alignment",
    hint: "Press E near the Beacon-Prism assembly to lock optical alignment and boost drawing precision!",
    timeLimit: 105,
    linkageNodes: 2,
    initialScale: 2.2,
    targetScale: 2.2,
    minAccuracy: 68,
    energy: { max: 100, moveDrain: 1.4, traceDrain: 3.0, misalignDrain: 5.0, regen: 2.2 },
    beacons: [
      { x: 490, y: 210, r: 22 }
    ],
    shadowEnabled: false,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.2,
        points: [
          { x: 0, y: -55 },
          { x: 48, y: -15 },
          { x: 30, y: 48 },
          { x: -30, y: 48 },
          { x: -48, y: -15 }
        ]
      }
    ]
  },

  // LEVEL 5 – Mechanical Balance
  {
    id: 5,
    name: "Mechanical Balance",
    hint: "Mechanical energy is scarce! Keep linkage nodes aligned to avoid wasting energy.",
    timeLimit: 100,
    linkageNodes: 2,
    initialScale: 1.6,
    targetScale: 2.5,
    minAccuracy: 70,
    energy: { max: 100, moveDrain: 2.2, traceDrain: 3.8, misalignDrain: 7.5, regen: 1.6 },
    beacons: [
      { x: 490, y: 420, r: 22 }
    ],
    shadowEnabled: false,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.5,
        points: [
          { x: -45, y: -35 },
          { x: 0, y: -55 },
          { x: 45, y: -35 },
          { x: 35, y: 45 },
          { x: -35, y: 45 }
        ]
      }
    ]
  },

  // LEVEL 6 – Triple Linkage
  {
    id: 6,
    name: "Triple Linkage",
    hint: "Upgraded 3-node pantograph! Drag or adjust all linkage joints to keep the mechanical arms balanced.",
    timeLimit: 105,
    linkageNodes: 3,
    initialScale: 2.0,
    targetScale: 2.3,
    minAccuracy: 70,
    energy: { max: 100, moveDrain: 2.0, traceDrain: 3.6, misalignDrain: 6.5, regen: 1.8 },
    beacons: [
      { x: 490, y: 180, r: 22 }
    ],
    shadowEnabled: false,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.3,
        points: [
          { x: 0, y: -58 },
          { x: 50, y: -28 },
          { x: 50, y: 28 },
          { x: 0, y: 58 },
          { x: -50, y: 28 },
          { x: -50, y: -28 }
        ]
      }
    ]
  },

  // LEVEL 7 – Lighthouse Projection
  {
    id: 7,
    name: "Lighthouse Projection",
    hint: "Two separate projection zones! Trace the upper beacon prism and lower seawall blueprint.",
    timeLimit: 115,
    linkageNodes: 3,
    initialScale: 1.8,
    targetScale: 1.8,
    minAccuracy: 72,
    energy: { max: 100, moveDrain: 2.1, traceDrain: 3.8, misalignDrain: 6.5, regen: 1.6 },
    beacons: [
      { x: 490, y: 315, r: 22 }
    ],
    shadowEnabled: false,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 195 },
        wallOrigin: { x: 908, y: 185 },
        scale: 1.8,
        points: [
          { x: 0, y: -38 },
          { x: 40, y: 30 },
          { x: -40, y: 30 }
        ]
      },
      {
        origin: { x: 164, y: 440 },
        wallOrigin: { x: 908, y: 445 },
        scale: 2.1,
        points: [
          { x: -35, y: -32 },
          { x: 35, y: -32 },
          { x: 35, y: 32 },
          { x: -35, y: 32 }
        ]
      }
    ]
  },

  // LEVEL 8 – First Shadow
  {
    id: 8,
    name: "First Shadow",
    hint: "WARNING: A Trailing Shadow retraces your exact path 3 seconds behind you! Never cross your own shadow.",
    timeLimit: 110,
    linkageNodes: 3,
    initialScale: 2.2,
    targetScale: 2.2,
    minAccuracy: 70,
    energy: { max: 100, moveDrain: 1.9, traceDrain: 3.5, misalignDrain: 6.0, regen: 2.0 },
    beacons: [
      { x: 490, y: 200, r: 22 }
    ],
    shadowEnabled: true,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.2,
        points: [
          { x: -48, y: -48 },
          { x: 48, y: -48 },
          { x: 0, y: 0 },
          { x: 48, y: 48 },
          { x: -48, y: 48 }
        ]
      }
    ]
  },

  // LEVEL 9 – Refraction Warning
  {
    id: 9,
    name: "Refraction Warning",
    hint: "Sea-Fog Refraction Bands periodically distort projection! Press E at the beacon to stabilize optics.",
    timeLimit: 110,
    linkageNodes: 3,
    initialScale: 2.0,
    targetScale: 2.5,
    minAccuracy: 72,
    energy: { max: 100, moveDrain: 2.0, traceDrain: 3.8, misalignDrain: 6.5, regen: 1.9 },
    beacons: [
      { x: 490, y: 315, r: 22 }
    ],
    shadowEnabled: false,
    fogBands: [
      { x: 740, y: 120, w: 330, h: 115, vx: 0, vy: 55, minY: 90, maxY: 430, distortion: 18 }
    ],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.5,
        points: [
          { x: 0, y: -55 },
          { x: 52, y: -10 },
          { x: 32, y: 50 },
          { x: -32, y: 50 },
          { x: -52, y: -10 }
        ]
      }
    ]
  },

  // LEVEL 10 – Fog Corridor
  {
    id: 10,
    name: "Fog Corridor",
    hint: "Multiple moving sea-fog bands sweep across the wall. Time your tracing when the projection clears!",
    timeLimit: 115,
    linkageNodes: 3,
    initialScale: 1.8,
    targetScale: 2.4,
    minAccuracy: 74,
    energy: { max: 100, moveDrain: 2.1, traceDrain: 4.0, misalignDrain: 7.0, regen: 1.8 },
    beacons: [
      { x: 490, y: 165, r: 22 }
    ],
    shadowEnabled: false,
    fogBands: [
      { x: 700, y: 100, w: 390, h: 95, vx: 0, vy: 80, minY: 85, maxY: 455, distortion: 24 },
      { x: 700, y: 420, w: 390, h: 95, vx: 0, vy: -80, minY: 85, maxY: 455, distortion: 24 }
    ],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.4,
        points: [
          { x: -52, y: -45 },
          { x: 0, y: -58 },
          { x: 52, y: -45 },
          { x: 52, y: 45 },
          { x: 0, y: 58 },
          { x: -52, y: 45 }
        ]
      }
    ]
  },

  // LEVEL 11 – Shadow Pursuit
  {
    id: 11,
    name: "Shadow Pursuit",
    hint: "The 3-second shadow pursues through narrow routes! Plan wide loops to avoid colliding with your past path.",
    timeLimit: 115,
    linkageNodes: 3,
    initialScale: 2.0,
    targetScale: 2.6,
    minAccuracy: 74,
    energy: { max: 100, moveDrain: 2.1, traceDrain: 4.0, misalignDrain: 7.0, regen: 1.8 },
    beacons: [
      { x: 490, y: 470, r: 22 }
    ],
    shadowEnabled: true,
    fogBands: [],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.6,
        points: [
          { x: 0, y: -56 },
          { x: 24, y: -18 },
          { x: 56, y: 0 },
          { x: 24, y: 18 },
          { x: 0, y: 56 },
          { x: -24, y: 18 },
          { x: -56, y: 0 },
          { x: -24, y: -18 }
        ]
      }
    ]
  },

  // LEVEL 12 – Dual Blueprint
  {
    id: 12,
    name: "Dual Blueprint",
    hint: "Two blueprints with different target scales (1.9x upper, 2.5x lower)! Recalibrate between sections.",
    timeLimit: 125,
    linkageNodes: 3,
    initialScale: 1.9,
    targetScale: 1.9,
    minAccuracy: 75,
    energy: { max: 100, moveDrain: 2.2, traceDrain: 4.2, misalignDrain: 7.5, regen: 1.7 },
    beacons: [
      { x: 490, y: 150, r: 22 },
      { x: 490, y: 475, r: 22 }
    ],
    shadowEnabled: false,
    fogBands: [
      { x: 700, y: 270, w: 390, h: 90, vx: 0, vy: 50, minY: 120, maxY: 440, distortion: 20 }
    ],
    blueprints: [
      {
        origin: { x: 164, y: 195 },
        wallOrigin: { x: 908, y: 185 },
        scale: 1.9,
        points: [
          { x: -38, y: -34 },
          { x: 38, y: -34 },
          { x: 38, y: 34 },
          { x: -38, y: 34 }
        ]
      },
      {
        origin: { x: 164, y: 440 },
        wallOrigin: { x: 908, y: 445 },
        scale: 2.5,
        points: [
          { x: 0, y: -38 },
          { x: 40, y: 0 },
          { x: 0, y: 38 },
          { x: -40, y: 0 }
        ]
      }
    ]
  },

  // LEVEL 13 – Prism Distortion
  {
    id: 13,
    name: "Prism Distortion",
    hint: "Heavy sea-fog distorts multiple wall sectors. Calibrate both Beacon-Prisms (E) and watch your scale!",
    timeLimit: 120,
    linkageNodes: 3,
    initialScale: 1.7,
    targetScale: 2.7,
    minAccuracy: 76,
    energy: { max: 100, moveDrain: 2.3, traceDrain: 4.3, misalignDrain: 7.5, regen: 1.6 },
    beacons: [
      { x: 450, y: 190, r: 22 },
      { x: 530, y: 440, r: 22 }
    ],
    shadowEnabled: false,
    fogBands: [
      { x: 690, y: 95, w: 400, h: 105, vx: 0, vy: 95, minY: 85, maxY: 450, distortion: 28 },
      { x: 690, y: 390, w: 400, h: 105, vx: 0, vy: -95, minY: 85, maxY: 450, distortion: 28 }
    ],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.7,
        points: [
          { x: -45, y: -50 },
          { x: 0, y: -25 },
          { x: 45, y: -50 },
          { x: 45, y: 50 },
          { x: 0, y: 25 },
          { x: -45, y: 50 }
        ]
      }
    ]
  },

  // LEVEL 14 – Lighthouse Overload
  {
    id: 14,
    name: "Lighthouse Overload",
    hint: "Strict energy limits, dual fog bands, AND 3-second shadow hazard! Stay aligned and trace efficiently.",
    timeLimit: 120,
    linkageNodes: 3,
    initialScale: 2.0,
    targetScale: 2.6,
    minAccuracy: 78,
    energy: { max: 100, moveDrain: 2.6, traceDrain: 4.8, misalignDrain: 8.5, regen: 1.4 },
    beacons: [
      { x: 490, y: 160, r: 22 },
      { x: 490, y: 470, r: 22 }
    ],
    shadowEnabled: true,
    fogBands: [
      { x: 690, y: 110, w: 400, h: 95, vx: 0, vy: 100, minY: 85, maxY: 455, distortion: 26 },
      { x: 690, y: 420, w: 400, h: 95, vx: 0, vy: -100, minY: 85, maxY: 455, distortion: 26 }
    ],
    blueprints: [
      {
        origin: { x: 164, y: 315 },
        wallOrigin: { x: 908, y: 315 },
        scale: 2.6,
        points: [
          { x: 0, y: -58 },
          { x: 50, y: -26 },
          { x: 35, y: 52 },
          { x: -35, y: 52 },
          { x: -50, y: -26 },
          { x: 0, y: 0 }
        ]
      }
    ]
  },

  // LEVEL 15 – Fresnel Master (Final Challenge)
  {
    id: 15,
    name: "Fresnel Master",
    hint: "Final Trial: Trace both architectural lighthouse blueprints across 2.0x and 2.8x scales while evading shadow & fog!",
    timeLimit: 140,
    linkageNodes: 3,
    initialScale: 2.0,
    targetScale: 2.0,
    minAccuracy: 78,
    energy: { max: 100, moveDrain: 2.4, traceDrain: 4.5, misalignDrain: 8.0, regen: 1.6 },
    beacons: [
      { x: 450, y: 170, r: 22 },
      { x: 530, y: 315, r: 22 },
      { x: 450, y: 460, r: 22 }
    ],
    shadowEnabled: true,
    fogBands: [
      { x: 690, y: 95, w: 400, h: 90, vx: 0, vy: 110, minY: 80, maxY: 470, distortion: 28 },
      { x: 690, y: 380, w: 400, h: 90, vx: 0, vy: -110, minY: 80, maxY: 470, distortion: 28 }
    ],
    blueprints: [
      {
        origin: { x: 164, y: 195 },
        wallOrigin: { x: 908, y: 185 },
        scale: 2.0,
        points: [
          { x: 0, y: -44 },
          { x: 44, y: 0 },
          { x: 26, y: 38 },
          { x: -26, y: 38 },
          { x: -44, y: 0 }
        ]
      },
      {
        origin: { x: 164, y: 440 },
        wallOrigin: { x: 908, y: 445 },
        scale: 2.8,
        points: [
          { x: -38, y: -32 },
          { x: 38, y: -32 },
          { x: 38, y: 32 },
          { x: 0, y: 44 },
          { x: -38, y: 32 }
        ]
      }
    ]
  }
];
