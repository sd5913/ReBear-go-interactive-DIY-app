import { useRef, type PointerEvent } from "react"
import type { Design } from "./designs"
import { layout, pathData, patterns, type Piece } from "./pattern"

type Props = {
  design: Design
  photoUrl: string
  geometry: ReturnType<typeof layout>
  selected?: number
  onChange?: (index: number, piece: Piece) => void
  onSelect?: (index: number) => void
}

export default function Board({ design, photoUrl, geometry, selected, onChange, onSelect }: Props) {
  const board = useRef<SVGSVGElement>(null)
  const drag = useRef<{ pointer: number; index: number; x: number; y: number; piece: Piece } | null>(null)
  const { width, height } = design.fabric
  const fit = Math.min(1, 1.5 * width / height)

  function point(event: PointerEvent) {
    const matrix = board.current?.getScreenCTM()
    return matrix && new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
  }

  function start(event: PointerEvent<SVGPathElement>, index: number) {
    if (!onChange || drag.current || event.button !== 0) return
    const cursor = point(event)
    if (!cursor) return
    onSelect?.(index)
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointer: event.pointerId, index, x: cursor.x, y: cursor.y, piece: design.pieces[index] }
  }

  function move(event: PointerEvent) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    const cursor = point(event)
    if (!cursor) return
    onChange?.(current.index, {
      ...current.piece,
      x: Math.max(0, Math.min(width, current.piece.x + cursor.x - current.x)),
      y: Math.max(0, Math.min(height, current.piece.y + cursor.y - current.y)),
    })
  }

  function stop(event: PointerEvent) {
    if (drag.current?.pointer === event.pointerId) drag.current = null
  }

  return <div className="board-frame">
    <svg ref={board} className="board" style={{ width: `${fit * 100}%` }}
      viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Fabric and bear pattern layout"
      onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
      <image href={photoUrl} width={width} height={height} preserveAspectRatio="none" />
      {patterns.map((pattern, index) => {
        const piece = design.pieces[index]
        const size = pattern.side * design.scale
        const { paths, error } = geometry.pieces[index]
        return <g key={pattern.mask} className={error.invalid ? "piece invalid" : "piece"}>
          <path className="cut-line" d={pathData(paths)} vectorEffect="non-scaling-stroke" />
          <path className={`mask ${selected === index ? "selected" : ""}`}
            data-piece={pattern.mask} d={pathData(pattern.contour)} fillRule="evenodd"
            vectorEffect="non-scaling-stroke"
            transform={`translate(${piece.x} ${piece.y}) rotate(${piece.angle}) scale(${size})`}
            onPointerDown={event => start(event, index)} />
        </g>
      })}
    </svg>
  </div>
}
