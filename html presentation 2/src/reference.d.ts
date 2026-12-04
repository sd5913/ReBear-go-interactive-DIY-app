declare module "@rebear/placement" {
  type ErrorState = { outside: boolean; overlaps: unknown[]; invalid: boolean }
  const engine: {
    validatePlacements(design: unknown, fabrics: unknown[], layout: null, model: string, overlays: unknown[]): {
      ready: boolean
      parts: { valid: boolean; errors: Record<number, ErrorState> }[]
    }
  }
  export default engine
}

declare module "@rebear/seams" {
  const seams: { maskContours(name: string): { x: number; y: number }[][] }
  export default seams
}

declare module "@rebear/catalog" {
  const catalog: { getModel(id: "bear"): { pieceScales: [number, number][][] } }
  export default catalog
}
