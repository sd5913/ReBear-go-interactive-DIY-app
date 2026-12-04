const { faces, migrateDesign } = require('./bear-layout')

const models = [
  {
    id: 'elephant',
    names: { zh: '小象', en: 'Elephant' },
    asset: '/assets/elephant/elephant.glb',
    thumbnail: '/package-models/assets/elephant/elephant.png',
    difficulty: 2,
    uvAtlas: '/package-models/assets/elephant/elephant-uv.png',
    uvAtlasSize: [512, 512],
    faces: [
      ['elephant_head'],
      ['elephant_body_front', 'elephant_body_back'],
      ['elephant_ear_left_front', 'elephant_ear_left_back', 'elephant_ear_right_front', 'elephant_ear_right_back'],
      ['elephant_arm_left', 'elephant_arm_right']
    ],
    pieceMasks: [
      ['/package-design/assets/elephant/elephant_head.png'],
      ['/package-design/assets/elephant/elephant_body_front.png', '/package-design/assets/elephant/elephant_body_back.png'],
      [
        '/package-design/assets/elephant/elephant_ear_left_front.png',
        '/package-design/assets/elephant/elephant_ear_left_back.png',
        '/package-design/assets/elephant/elephant_ear_right_front.png',
        '/package-design/assets/elephant/elephant_ear_right_back.png'
      ],
      ['/package-design/assets/elephant/elephant_arm_left.png', '/package-design/assets/elephant/elephant_arm_right.png']
    ],
    parts: { zh: ['头部', '身体', '耳朵', '手臂'], en: ['Head', 'Body', 'Ears', 'Arms'] },
    pieceNames: {
      zh: [['正反面'], ['正面', '背面'], ['左耳正面', '左耳背面', '右耳正面', '右耳背面'], ['左臂', '右臂']],
      en: [['Front + back'], ['Front', 'Back'], ['Left ear front', 'Left ear back', 'Right ear front', 'Right ear back'], ['Left arm', 'Right arm']]
    },
    // The visible mask matches half-scale UV bounds; each slot adds 10rpx of
    // placement/seam room on every edge.
    pieceSizes: [
      [[108, 139]],
      [[85, 93], [86, 92]],
      [[55, 59], [55, 59], [55, 59], [54, 60]],
      [[104, 127], [67, 67]]
    ]
  },
  {
    id: 'cat2',
    names: { zh: '趴趴猫', en: 'Puffy Cat' },
    asset: '/assets/cat2/趴趴猫.glb',
    thumbnail: '/package-models/assets/cat2/趴趴猫_缩略图.png',
    difficulty: 3,
    uvAtlas: '/package-models/assets/cat2/趴趴猫_UV.png',
    uvAtlasSize: [1024, 1024],
    faces: [
      ['cat2_head'],
      ['cat2_body_back', 'cat2_body_front'],
      ['cat2_ear_left', 'cat2_ear_right'],
      ['cat2_arm_back', 'cat2_arm_front'],
      ['cat2_leg_back', 'cat2_leg_front']
    ],
    pieceMasks: [
      ['/package-design/assets/cat2/cat2_head.png'],
      ['/package-design/assets/cat2/cat2_body_back.png', '/package-design/assets/cat2/cat2_body_front.png'],
      ['/package-design/assets/cat2/cat2_ear_left.png', '/package-design/assets/cat2/cat2_ear_right.png'],
      ['/package-design/assets/cat2/cat2_arm_back.png', '/package-design/assets/cat2/cat2_arm_front.png'],
      ['/package-design/assets/cat2/cat2_leg_back.png', '/package-design/assets/cat2/cat2_leg_front.png']
    ],
    parts: { zh: ['头部', '身体', '耳朵', '手臂', '腿部'], en: ['Head', 'Body', 'Ears', 'Arms', 'Legs'] },
    pieceNames: {
      zh: [['正反面'], ['背面', '正面'], ['左耳', '右耳'], ['背面', '正面'], ['背面', '正面']],
      en: [['Front + back'], ['Back', 'Front'], ['Left ear', 'Right ear'], ['Back', 'Front'], ['Back', 'Front']]
    },
    // Dimensions use the imported 1024px UV atlas at a 1:2 display scale.
    pieceSizes: [
      [[280, 121]],
      [[53, 78], [53, 78]],
      [[112, 83], [107, 78]],
      [[55, 49], [54, 48]],
      [[48, 61], [46, 61]]
    ]
  },
  {
    id: 'pocket-cat',
    names: { zh: '口袋猫', en: 'Pocket Cat' },
    asset: '/assets/pocket-cat/pocket-cat.glb',
    thumbnail: '/package-models/assets/pocket-cat/pocket-cat.png',
    difficulty: 2,
    uvAtlas: '/package-models/assets/pocket-cat/pokcetcat-uv.png',
    uvAtlasSize: [512, 512],
    faces: [
      ['pocket_cat_head_front', 'pocket_cat_head_back'],
      ['pocket_cat_body_front', 'pocket_cat_body_back']
    ],
    pieceMasks: [
      ['/package-design/assets/pocket-cat/pocket_cat_head_front.png', '/package-design/assets/pocket-cat/pocket_cat_head_back.png'],
      ['/package-design/assets/pocket-cat/pocket_cat_body_front.png', '/package-design/assets/pocket-cat/pocket_cat_body_back.png']
    ],
    parts: { zh: ['头部', '身体'], en: ['Head', 'Body'] },
    pieceNames: {
      zh: [['正面', '背面'], ['正面', '背面']],
      en: [['Front', 'Back'], ['Front', 'Back']]
    },
    // Head panels use the complete front/back UV layouts at half the 512px atlas scale.
    pieceSizes: [
      [[117, 128], [139, 141]],
      [[255, 255], [128, 112]]
    ]
  },
  {
    id: 'whale',
    names: { zh: '小鲸鱼', en: 'Little Whale' },
    asset: '/assets/whale/小鲸鱼.glb',
    thumbnail: '/package-models/assets/whale/小鲸鱼_缩略图.png',
    difficulty: 2,
    uvAtlas: '/package-models/assets/whale/小鲸鱼_UV.png',
    uvAtlasSize: [1024, 1024],
    faces: [
      ['whale_body_left', 'whale_body_right'],
      ['whale_belly'],
      ['whale_fin_left', 'whale_fin_right'],
      ['whale_tail_top', 'whale_tail_bottom']
    ],
    pieceMasks: [
      ['/package-design/assets/whale/whale_body_left.png', '/package-design/assets/whale/whale_body_right.png'],
      ['/package-design/assets/whale/whale_belly.png'],
      ['/package-design/assets/whale/whale_fin_left.png', '/package-design/assets/whale/whale_fin_right.png'],
      ['/package-design/assets/whale/whale_tail_top.png', '/package-design/assets/whale/whale_tail_bottom.png']
    ],
    parts: { zh: ['身体', '腹部', '胸鳍', '尾巴'], en: ['Body', 'Belly', 'Fins', 'Tail'] },
    pieceNames: {
      zh: [['左侧', '右侧'], ['腹部'], ['左鳍', '右鳍'], ['上片', '下片']],
      en: [['Left side', 'Right side'], ['Belly'], ['Left fin', 'Right fin'], ['Top', 'Bottom']]
    },
    pieceSizes: [
      [[141, 224], [148, 229]],
      [[126, 205]],
      [[99, 59], [106, 61]],
      [[144, 69], [132, 60]]
    ]
  },
  {
    id: 'rabbit2',
    names: { zh: '小兔（新款）', en: 'Rabbit 2' },
    asset: '/assets/rabbit2/rabbit2-runtime.glb',
    thumbnail: '/package-models/assets/rabbit2/rabbit2.png',
    difficulty: 3,
    uvAtlas: '/package-models/assets/rabbit2/rabbit2-uv.png',
    uvAtlasSize: [512, 512],
    faces: [
      ['rabbit2_head_front', 'rabbit2_head_back'],
      ['rabbit2_body_front', 'rabbit2_body_back'],
      ['rabbit2_left_ear_front', 'rabbit2_left_ear_back', 'rabbit2_right_ear_front', 'rabbit2_right_ear_back'],
      ['rabbit2_left_arm_front', 'rabbit2_left_arm_back', 'rabbit2_right_arm_front', 'rabbit2_right_arm_back'],
      ['rabbit2_left_leg_front', 'rabbit2_left_leg_back', 'rabbit2_right_leg_front', 'rabbit2_right_leg_back'],
      ['rabbit2_decoration']
    ],
    pieceMasks: [
      ['/package-design/assets/rabbit2/head-front.png', '/package-design/assets/rabbit2/head-back.png'],
      ['/package-design/assets/rabbit2/body-front.png', '/package-design/assets/rabbit2/body-back.png'],
      [
        '/package-design/assets/rabbit2/left-ear-front.png',
        '/package-design/assets/rabbit2/left-ear-back.png',
        '/package-design/assets/rabbit2/right-ear-front.png',
        '/package-design/assets/rabbit2/right-ear-back.png'
      ],
      [
        '/package-design/assets/rabbit2/left-arm-front.png',
        '/package-design/assets/rabbit2/left-arm-back.png',
        '/package-design/assets/rabbit2/right-arm-front.png',
        '/package-design/assets/rabbit2/right-arm-back.png'
      ],
      [
        '/package-design/assets/rabbit2/left-leg-front.png',
        '/package-design/assets/rabbit2/left-leg-back.png',
        '/package-design/assets/rabbit2/right-leg-front.png',
        '/package-design/assets/rabbit2/right-leg-back.png'
      ],
      ['/package-design/assets/rabbit2/decoration.png']
    ],
    parts: { zh: ['头部', '身体', '耳朵', '手臂', '腿部', '装饰'], en: ['Head', 'Body', 'Ears', 'Arms', 'Legs', 'Decoration'] },
    pieceNames: {
      zh: [
        ['正面', '背面'],
        ['正面', '背面'],
        ['左耳正面', '左耳背面', '右耳正面', '右耳背面'],
        ['左臂正面', '左臂背面', '右臂正面', '右臂背面'],
        ['左腿正面', '左腿背面', '右腿正面', '右腿背面'],
        ['装饰']
      ],
      en: [
        ['Front', 'Back'],
        ['Front', 'Back'],
        ['Left ear front', 'Left ear back', 'Right ear front', 'Right ear back'],
        ['Left arm front', 'Left arm back', 'Right arm front', 'Right arm back'],
        ['Left leg front', 'Left leg back', 'Right leg front', 'Right leg back'],
        ['Decoration']
      ]
    },
    // Dimensions follow each cut island's bounds in rabbit2-uv.png (512 px).
    pieceSizes: [
      [[100, 131], [104, 131]],
      [[138, 141], [138, 138]],
      [[42, 113], [40, 114], [41, 106], [39, 104]],
      [[43, 78], [44, 76], [38, 70], [38, 69]],
      [[39, 89], [40, 90], [42, 97], [43, 97]],
      [[55, 58]]
    ]
  },
  {
    id: 'bear',
    names: { zh: '小熊', en: 'Bear' },
    asset: '/assets/bear-material/bear.glb',
    thumbnail: '/package-models/assets/bear-material/bear-png.png',
    difficulty: 4,
    faces,
    // Full-body UV atlas is an equal-scale reference. Its normalized bounds
    // define the relative cut dimensions for every bear piece.
    uvAtlas: '/package-models/assets/bear-material/temples.png',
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
    uvAtlas: '/package-models/assets/cashion-material/cashion-uv.png',
    uvAtlasSize: [1024, 1024],
    thumbnail: '/package-models/assets/cashion-material/cashion-png.png',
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
    thumbnail: '/package-models/assets/rabbit-material/rabbit-png.png',
    difficulty: 3,
    uvAtlas: '/package-models/assets/rabbit-material/rabit-uv.png',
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
    thumbnail: '/package-models/assets/cat-material/cat.png',
    difficulty: 3,
    uvAtlas: '/package-models/assets/cat-material/cat-uv.png',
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
    id: 'cat3',
    names: { zh: '张手小猫', en: 'Open-Arms Cat' },
    asset: '/assets/cat3/张手小猫.glb',
    thumbnail: '/package-models/assets/cat3/张手小猫_缩略图.png',
    difficulty: 2,
    uvAtlas: '/package-models/assets/cat3/张手小猫_UV.png',
    uvAtlasSize: [1024, 1024],
    faces: [
      ['cat3_body_back', 'cat3_body_front'],
      ['cat3_tail'],
      ['cat3_eye_left', 'cat3_eye_right']
    ],
    pieceMasks: [
      ['/package-design/assets/cat3/cat3_body_back.png', '/package-design/assets/cat3/cat3_body_front.png'],
      ['/package-design/assets/cat3/cat3_tail.png'],
      ['/package-design/assets/cat3/cat3_eye_left.png', '/package-design/assets/cat3/cat3_eye_right.png']
    ],
    parts: { zh: ['身体', '尾巴', '眼睛'], en: ['Body', 'Tail', 'Eyes'] },
    pieceNames: {
      zh: [['背面', '正面'], ['尾巴'], ['左眼', '右眼']],
      en: [['Back', 'Front'], ['Tail'], ['Left eye', 'Right eye']]
    },
    // Sizes follow the imported UV island bounds at a 1:2 display scale.
    pieceSizes: [
      [[235, 263], [241, 267]],
      [[119, 136]],
      [[36, 35], [34, 33]]
    ]
  }
]

function getModel(id) {
  return models.find(model => model.id === id) || models.find(model => model.id === 'bear')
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
  return getModel(modelId).id === 'bear' ? migrateDesign(design) : design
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
