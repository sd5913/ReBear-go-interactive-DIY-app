import placementEngine from "@rebear/placement"
import seams from "@rebear/seams"
import catalog from "@rebear/catalog"

export type Point = { x: number; y: number }
export type Dimensions = { width: number; height: number }
export type Piece = Point & { angle: number }

const model = catalog.getModel("bear")
export const patterns = [
  { part: 0, slot: 0, mask: "head", name: "Head" },
  { part: 1, slot: 0, mask: "body", name: "Body" },
  { part: 2, slot: 0, mask: "left-ears", name: "Left ear" },
  { part: 2, slot: 1, mask: "right-ears", name: "Right ear" },
  { part: 3, slot: 0, mask: "left-arm", name: "Left arm" },
  { part: 3, slot: 1, mask: "right-arm", name: "Right arm" },
].map(pattern => ({
  ...pattern,
  // The reference mask uses the smaller edge of its scaled, square-fit slot.
  side: Math.min(9.6 * model.pieceScales[pattern.part][pattern.slot][0],
    12 * model.pieceScales[pattern.part][pattern.slot][1]),
  contour: seams.maskContours(pattern.mask),
}))

export function pathData(paths: Point[][]) {
  return paths.map(path => path.map(({ x, y }, i) =>
    `${i === 0 ? "M" : "L"}${x},${y}`).join(" ") + " Z").join(" ")
}

export function starterPieces(fabric: Dimensions, scale: number): Piece[] {
  let x = 0
  let y = 0
  let rowHeight = 0
  return patterns.map(({ side }) => {
    // Leave a full centimeter around each mask plus room between cut lines.
    const size = side * scale + 2.5
    if (x > 0 && x + size > fabric.width) {
      x = 0
      y += rowHeight
      rowHeight = 0
    }
    const piece = { x: Math.min(x + size / 2, fabric.width),
      y: Math.min(y + size / 2, fabric.height), angle: 0 }
    x += size
    rowHeight = Math.max(rowHeight, size)
    return piece
  })
}

export function layout(fabric: Dimensions, pieces: Piece[], scale: number) {
  const design: Record<number, { pieces: unknown[] }> = {}
  const fabricId = "fabric"
  patterns.forEach(({ part, slot, side }, index) => {
    const { x, y, angle } = pieces[index]
    const radians = angle * Math.PI / 180
    const size = side * scale
    const cos = Math.cos(radians) * size
    const sin = Math.sin(radians) * size
    design[part] ??= { pieces: [] }
    design[part].pieces.push({
      index: slot,
      fabricId,
      placement: {
        origin: [x / fabric.width, y / fabric.height],
        axisX: [cos / fabric.width, sin / fabric.height],
        axisY: [-sin / fabric.width, cos / fabric.height],
      },
    })
  })

  const overlays: { paths: Point[][] }[] = []
  const result = placementEngine.validatePlacements(design, [{ ...fabric, id: fabricId }], null, "bear", overlays)
  return {
    valid: result.ready && result.parts.every(part => part.valid),
    pieces: patterns.map(({ part, slot }, index) => ({
      paths: overlays[index]?.paths.map(path => path.map(({ x, y }) =>
        ({ x: x * fabric.width, y: y * fabric.height }))) ?? [],
      error: result.parts[part].errors[slot],
    })),
  }
}
