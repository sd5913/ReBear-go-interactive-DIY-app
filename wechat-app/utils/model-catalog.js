const { faces, migrateDesign } = require('./bear-layout')

const models = [
  {
    id: 'bear',
    names: { zh: '小熊', en: 'Bear' },
    asset: '/assets/bear-material/bear.glb',
    thumbnail: '/assets/bear-material/bear-png.png',
    difficulty: 4,
    faces,
    // Full-body UV atlas is an equal-scale reference. Its normalized bounds
    // define the relative cut dimensions for every bear piece.
    uvAtlas: '/assets/bear-material/temples.png',
    uvAtlasSize: [1024, 1024],
    // Relative bounds read from temples.png. Head is the reference piece.
    // Ear/arm rows contain left and right pieces with separate dimensions.
    pieceScales: [
      [[1, 1]],
      [[1.12, 1.86]],
      [[0.44, 0.72], [0.44, 0.72]],
      [[0.72, 1.32], [0.72, 1.32]]
    ],
    squareMaskFit: true,
    pieceMasks: [
      ['/package-design/assets/bear-material/head.png'],
      ['/package-design/assets/bear-material/body.png'],
      ['/package-design/assets/bear-material/left-ears.png', '/package-design/assets/bear-material/right-ears.png'],
      ['/package-design/assets/bear-material/left-arm.png', '/package-design/assets/bear-material/right-arm.png']
    ],
    parts: { zh: ['头部', '身体', '耳朵', '手臂'], en: ['Head', 'Body', 'Ears', 'Arms'] }
  },
  {
    id: 'cushion',
    // Native side mask size is 512 x 80; WXML displays it with aspectFit.
    pieceAspectRatios: [[1], [1], [512 / 80, 512 / 80]],
    names: { zh: '坐垫', en: 'Cushion' },
    asset: '/assets/cashion-material/cashion.glb',
    uvAtlas: '/assets/cashion-material/cashion-uv.png',
    uvAtlasSize: [1024, 1024],
    thumbnail: '/assets/cashion-material/cashion-png.png',
    difficulty: 2,
    faces: [['cushion_top'], ['cushion_bottom'], ['cushion_side_a', 'cushion_side_b']],
    parts: { zh: ['上面', '下面', '侧围'], en: ['Top', 'Bottom', 'Sides'] },
    pieceMasks: [
      ['/package-design/assets/cushion-material/top.png'],
      ['/package-design/assets/cushion-material/bottom.png'],
      ['/package-design/assets/cushion-material/side-a.png', '/package-design/assets/cushion-material/side-b.png']
    ],
    pieceSizes: [[140, 140], [140, 140], [360, 56]]
  },
  {
    id: 'rabbit',
    names: { zh: '小兔', en: 'Rabbit' },
    asset: '/assets/rabbit-material/rabit.glb',
    thumbnail: '/assets/rabbit-material/rabbit-png.png',
    difficulty: 3,
    uvAtlas: '/assets/rabbit-material/rabit-uv.png',
    uvAtlasSize: [1024, 1024],
    faces: [
      ['rabbit_head_front', 'rabbit_head_back'],
      ['rabbit_body_front', 'rabbit_body_back'],
      ['rabbit_left_ear_front', 'rabbit_left_ear_back', 'rabbit_right_ear_front', 'rabbit_right_ear_back']
    ],
    parts: { zh: ['头部', '身体', '耳朵'], en: ['Head', 'Body', 'Ears'] },
    pieceNames: {
      zh: [[], [], ['左耳正面', '左耳背面', '右耳正面', '右耳背面']],
      en: [[], [], ['Left ear front', 'Left ear back', 'Right ear front', 'Right ear back']]
    },
    pieceMasks: [
      ['/package-design/assets/rabbit-material/head-front.png', '/package-design/assets/rabbit-material/head-back.png'],
      ['/package-design/assets/rabbit-material/body-front.png', '/package-design/assets/rabbit-material/body-back.png'],
      [
        '/package-design/assets/rabbit-material/left-ear-front.png',
        '/package-design/assets/rabbit-material/left-ear-back.png',
        '/package-design/assets/rabbit-material/right-ear-front.png',
        '/package-design/assets/rabbit-material/right-ear-back.png'
      ]
    ],
    pieceSizes: [
      [[120, 118], [120, 118]],
      [[112, 150], [112, 150]],
      [[140, 58], [64, 126], [64, 126], [140, 58]]
    ]
  },
  {
    id: 'cat',
    names: { zh: '小猫', en: 'Cat' },
    asset: '/assets/cat-material/cat.glb',
    thumbnail: '/assets/cat-material/cat.png',
    difficulty: 3,
    uvAtlas: '/assets/cat-material/cat-uv.png',
    uvAtlasSize: [1024, 1024],
    faces: [
      ['cat_head_front', 'cat_head_back'],
      ['cat_body_front', 'cat_body_back']
    ],
    parts: { zh: ['头部', '身体'], en: ['Head', 'Body'] },
    pieceNames: {
      zh: [['正面', '背面'], ['正面', '背面']],
      en: [['Front', 'Back'], ['Front', 'Back']]
    },
    pieceMasks: [
      ['/package-design/assets/cat-material/head-front.png', '/package-design/assets/cat-material/head-back.png'],
      ['/package-design/assets/cat-material/body-front.png', '/package-design/assets/cat-material/body-back.png']
    ],
    pieceSizes: [
      // Sizes account for the 10rpx inset on each edge, keeping the usable
      // front/back areas close to the normalized UV panels' shared aspect ratio.
      [[116, 134], [116, 134]],
      [[120, 257], [120, 257]]
    ]
  },
  {
  "id": "whale",
  "names": {
    "zh": "小鲸鱼",
    "en": "Whale"
  },
  "asset": "/assets/whale-material/whale.glb",
  "thumbnail": "/assets/whale-material/whale-png.png",
  "uvAtlas": "/assets/whale-material/whale-uv.png",
  "uvAtlasSize": [
    1024,
    1024
  ],
  "difficulty": 3,
  "faces": [
    [
      "whale_body_left",
      "whale_body_right"
    ],
    [
      "whale_belly"
    ],
    [
      "whale_tail_bottom",
      "whale_tail_top"
    ],
    [
      "whale_fin_left",
      "whale_fin_right"
    ]
  ],
  "parts": {
    "zh": [
      "背身",
      "腹部",
      "尾鳍",
      "胸鳍"
    ],
    "en": [
      "Back",
      "Belly",
      "Tail",
      "Flippers"
    ]
  },
  "pieceNames": {
    "zh": [
      [
        "左背身",
        "右背身"
      ],
      [
        "腹部"
      ],
      [
        "尾鳍下片",
        "尾鳍上片"
      ],
      [
        "左胸鳍",
        "右胸鳍"
      ]
    ],
    "en": [
      [
        "Body Left",
        "Body Right"
      ],
      [
        "Belly"
      ],
      [
        "Tail Bottom",
        "Tail Top"
      ],
      [
        "Left flipper",
        "Right flipper"
      ]
    ]
  },
  "pieceMasks": [
    [
      "/package-design/assets/whale-material/body_left-01.png",
      "/package-design/assets/whale-material/body_right-01.png"
    ],
    [
      "/package-design/assets/whale-material/belly-01.png"
    ],
    [
      "/package-design/assets/whale-material/tail_bottom-01.png",
      "/package-design/assets/whale-material/tail_top-01.png"
    ],
    [
      "/package-design/assets/whale-material/fin-left.png",
      "/package-design/assets/whale-material/fin-right.png"
    ]
  ],
  "pieceSizes": [
    [
      [
        144.19,
        217.59
      ],
      [
        150.64,
        221.8
      ]
    ],
    [
      [
        130.59,
        200.0
      ]
    ],
    [
      [
        136.14,
        73.18
      ],
      [
        147.29,
        80.56
      ]
    ],
    [
      [
        106.92,
        71.98
      ],
      [
        112.98,
        74.32
      ]
    ]
  ]
},
  {
  "id": "rabbit-new",
  "names": {
    "zh": "趴趴猫",
    "en": "Lounging Cat"
  },
  "asset": "/assets/rabbit-new-material/rabbit.glb",
  "thumbnail": "/assets/rabbit-new-material/rabbit-png.png",
  "uvAtlas": "/assets/rabbit-new-material/rabbit-uv.png",
  "uvAtlasSize": [
    1024,
    1024
  ],
  "difficulty": 3,
  "faces": [
    [
      "rabbit_new_head_01",
      "rabbit_new_head_02"
    ],
    [
      "rabbit_new_body_back",
      "rabbit_new_body_front"
    ],
    [
      "rabbit_new_ear_left_01",
      "rabbit_new_ear_left_02",
      "rabbit_new_ear_right_01",
      "rabbit_new_ear_right_02"
    ],
    [
      "rabbit_new_arm_back",
      "rabbit_new_arm_front"
    ],
    [
      "rabbit_new_leg_back",
      "rabbit_new_leg_front"
    ]
  ],
  "parts": {
    "zh": [
      "头部",
      "躯干",
      "耳朵",
      "上肢",
      "下肢"
    ],
    "en": [
      "Head",
      "Body",
      "Ears",
      "Arms",
      "Legs"
    ]
  },
  "pieceNames": {
    "zh": [
      [
        "头部 A",
        "头部 B"
      ],
      [
        "躯干背片",
        "躯干正片"
      ],
      [
        "左耳 A",
        "左耳 B",
        "右耳 A",
        "右耳 B"
      ],
      [
        "上肢背片",
        "上肢正片"
      ],
      [
        "下肢背片",
        "下肢正片"
      ]
    ],
    "en": [
      [
        "Head 01",
        "Head 02"
      ],
      [
        "Body Back",
        "Body Front"
      ],
      [
        "Ear Left 01",
        "Ear Left 02",
        "Ear Right 01",
        "Ear Right 02"
      ],
      [
        "Arm Back",
        "Arm Front"
      ],
      [
        "Leg Back",
        "Leg Front"
      ]
    ]
  },
  "pieceMasks": [
    [
      "/package-design/assets/rabbit-new-material/head-01.png",
      "/package-design/assets/rabbit-new-material/head-02.png"
    ],
    [
      "/package-design/assets/rabbit-new-material/body_back-01.png",
      "/package-design/assets/rabbit-new-material/body_front-01.png"
    ],
    [
      "/package-design/assets/rabbit-new-material/ear_left-01.png",
      "/package-design/assets/rabbit-new-material/ear_left-02.png",
      "/package-design/assets/rabbit-new-material/ear_right-01.png",
      "/package-design/assets/rabbit-new-material/ear_right-02.png"
    ],
    [
      "/package-design/assets/rabbit-new-material/arm_back-01.png",
      "/package-design/assets/rabbit-new-material/arm_front-01.png"
    ],
    [
      "/package-design/assets/rabbit-new-material/leg_back-01.png",
      "/package-design/assets/rabbit-new-material/leg_front-01.png"
    ]
  ],
  "pieceSizes": [
    [
      [
        238.53,
        200.0
      ],
      [
        212.32,
        190.8
      ]
    ],
    [
      [
        98.91,
        136.25
      ],
      [
        99.92,
        135.03
      ]
    ],
    [
      [
        96.74,
        142.96
      ],
      [
        103.52,
        119.68
      ],
      [
        94.74,
        135.97
      ],
      [
        97.9,
        123.8
      ]
    ],
    [
      [
        101.62,
        92.89
      ],
      [
        100.65,
        90.81
      ]
    ],
    [
      [
        92.05,
        111.24
      ],
      [
        88.95,
        111.36
      ]
    ]
  ]
},
  {
  "id": "open-arms-cat",
  "names": {
    "zh": "张手小猫",
    "en": "Open Arms Cat"
  },
  "asset": "/assets/open-arms-cat-material/open-arms-cat.glb",
  "thumbnail": "/assets/open-arms-cat-material/open-arms-cat-png.png",
  "uvAtlas": "/assets/open-arms-cat-material/open-arms-cat-uv.png",
  "uvAtlasSize": [
    1024,
    1024
  ],
  "difficulty": 3,
  "faces": [
    [
      "open_cat_body_back",
      "open_cat_body_front"
    ],
    [
      "open_cat_tail_01",
      "open_cat_tail_02"
    ],
    [
      "open_cat_eye_left",
      "open_cat_eye_right"
    ]
  ],
  "parts": {
    "zh": [
      "身体",
      "尾巴",
      "眼片"
    ],
    "en": [
      "Body",
      "Tail",
      "Eye Patches"
    ]
  },
  "pieceNames": {
    "zh": [
      [
        "身体背片",
        "身体正片"
      ],
      [
        "尾巴 A",
        "尾巴 B"
      ],
      [
        "左眼片",
        "右眼片"
      ]
    ],
    "en": [
      [
        "Body Back",
        "Body Front"
      ],
      [
        "Tail 01",
        "Tail 02"
      ],
      [
        "Eye Left",
        "Eye Right"
      ]
    ]
  },
  "pieceMasks": [
    [
      "/package-design/assets/open-arms-cat-material/body_back-01.png",
      "/package-design/assets/open-arms-cat-material/body_front-01.png"
    ],
    [
      "/package-design/assets/open-arms-cat-material/tail-01.png",
      "/package-design/assets/open-arms-cat-material/tail-02.png"
    ],
    [
      "/package-design/assets/open-arms-cat-material/eye_left-01.png",
      "/package-design/assets/open-arms-cat-material/eye_right-01.png"
    ]
  ],
  "pieceSizes": [
    [
      [
        178.07,
        197.14
      ],
      [
        181.97,
        200.0
      ]
    ],
    [
      [
        55.6,
        109.32
      ],
      [
        60.12,
        111.52
      ]
    ],
    [
      [
        44.32,
        43.68
      ],
      [
        42.79,
        42.2
      ]
    ]
  ]
}
]

function getModel(id) {
  return models.find(model => model.id === id) || models[0]
}

function draftKey(id) {
  const modelId = getModel(id).id
  return modelId === 'bear' ? 'rebear-design' : modelId === 'cushion' ? 'rebear-design-cushion' : 'rebear-design-' + modelId
}

function activeModelId() {
  try { return getModel(wx.getStorageSync('rebear-active-model')).id }
  catch (_) { return 'bear' }
}

function migrateModelDesign(design, modelId) {
  const id = getModel(modelId).id
  if (id === 'bear') return migrateDesign(design)
  if (id !== 'whale' || !design || design.__whaleLayoutVersion === 2) return design
  const next = { ...design, __whaleLayoutVersion: 2 }
  const fins = design[3]
  if (fins && Array.isArray(fins.pieces) && fins.pieces.length) {
    const left = fins.pieces.find(p => p.index === 0) || fins.pieces.find(p => p.index === 1)
    const right = fins.pieces.find(p => p.index === 2) || fins.pieces.find(p => p.index === 3)
    next[3] = { ...fins, confirmed: false, pieces: [left, right].flatMap((p, index) => p ? [{ ...p, index, label: String.fromCharCode(65 + index) }] : []) }
  }
  return next
}

// Resolve model-specific piece dimensions and masks while keeping one editor UI.
function pieceLayout(layout, modelId, part, sizeScale = 1) {
  const sizes = getModel(modelId).pieceSizes
  if (!layout) return layout
  const model = getModel(modelId)
  let result = { ...layout }
  if (model.pieceAspectRatios) result.pieceAspectRatios = model.pieceAspectRatios[part]
  if (model.pieceScales) {
    result.pieceScales = model.pieceScales[part]
    result.squareMaskFit = Boolean(model.squareMaskFit)
  } else if (sizes) {
    const unit = layout.padding / 10
    const partSizes = sizes[part]
    if (Array.isArray(partSizes[0])) {
      result.pieceSlotSizes = partSizes.map(size => [size[0] * unit, size[1] * unit])
      result.pieceWidth = result.pieceSlotSizes[0][0]
      result.pieceHeight = result.pieceSlotSizes[0][1]
    } else {
      result.pieceWidth = partSizes[0] * unit
      result.pieceHeight = partSizes[1] * unit
    }
  }
  const factor = Number(sizeScale)
  if (Number.isFinite(factor) && factor > 0 && factor !== 1) {
    result.pieceWidth *= factor
    result.pieceHeight *= factor
    if (result.pieceSlotSizes) result.pieceSlotSizes = result.pieceSlotSizes.map(size => size.map(value => value * factor))
    result.padding *= factor
  }
  return result
}

function fabricLayout(layout, fabricId) {
  if (!layout) return layout
  return { ...layout, ...(layout.fabricSizes && layout.fabricSizes[fabricId] || {}) }
}

function pieceMask(modelId, part, index) {
  return getModel(modelId).pieceMasks?.[part]?.[index] || ''
}

function pieceSize(modelId, part, index = 0) {
  const sizes = getModel(modelId).pieceSizes?.[part]
  if (!sizes) return [116, 140]
  return Array.isArray(sizes[0]) ? (sizes[index] || sizes[0]) : sizes
}

module.exports = { fabricLayout, models, getModel, draftKey, activeModelId, migrateModelDesign, pieceLayout, pieceMask, pieceSize }
