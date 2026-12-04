import { useEffect, useMemo, useState, type FormEvent } from "react"
import Board from "./Board"
import { listDesigns, saveDesign, type Design } from "./designs"
import { layout, patterns, starterPieces, type Piece } from "./pattern"
import { cropPhoto, fullCrop, type Crop } from "./photo"

type Screen = "home" | "crop" | "layout" | "saved" | "guide"
const art = (name: string) => `${import.meta.env.BASE_URL}rebear/${name}.webp`

const guide = [
  ["pattern", "Review your layout", "Match the head, body, ears and arms to the positions on your fabric. Check the right side of the cloth and the direction of any print."],
  ["cut", "Cut the fabric", "Trace the outer dashed cut lines. They include a 1 cm seam allowance. Cut matching backs for the front pieces using the same outlines, and mirror pieces where needed."],
  ["sew", "Sew the pieces", "Put matching pieces right sides together. Sew along the inner outlines and leave an opening so you can turn each part."],
  ["stuff", "Turn and stuff", "Turn each sewn part right side out. Add stuffing a little at a time, especially around the curves."],
  ["assemble", "Assemble and close", "Join the head, ears and arms to the body. Close the openings with a ladder stitch and secure the loose ends."],
]

function usePhotoUrl(blob: Blob | undefined) {
  const [image, setImage] = useState<{ blob: Blob; url: string }>()
  useEffect(() => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    setImage({ blob, url })
    return () => URL.revokeObjectURL(url)
  }, [blob])
  return image?.blob && image.blob === blob ? image.url : ""
}

function Thumbnail({ photo }: { photo: Blob }) {
  const url = usePhotoUrl(photo)
  return url ? <img src={url} alt="Saved fabric" /> : null
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home")
  const [file, setFile] = useState<File>()
  const [crop, setCrop] = useState(fullCrop)
  const [width, setWidth] = useState("")
  const [height, setHeight] = useState("")
  const [design, setDesign] = useState<Design>()
  const [library, setLibrary] = useState<Design[]>([])
  const [active, setActive] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const originalUrl = usePhotoUrl(file)
  const photoUrl = usePhotoUrl(design?.photo)
  const geometry = useMemo(() => design && layout(design.fabric, design.pieces, design.scale), [design])

  function navigate(next: Screen) {
    setError("")
    setScreen(next)
    window.scrollTo(0, 0)
  }

  function canLeave() {
    return !busy && (!dirty || window.confirm("Leave this layout? Unsaved changes will be lost."))
  }

  async function openLibrary() {
    if (!canLeave()) return
    setBusy(true)
    try {
      setLibrary(await listDesigns())
      setDirty(false)
      navigate("saved")
    } catch {
      setError("Saved designs could not be opened. Check that this browser allows site storage.")
    } finally {
      setBusy(false)
    }
  }

  function chooseFile(next: File | undefined) {
    if (!next) return
    if (next.size > 25 * 1024 * 1024) {
      setError("Choose a photo smaller than 25 MB.")
      return
    }
    setFile(next)
    setCrop(fullCrop)
    setWidth("")
    setHeight("")
    navigate("crop")
  }

  async function createLayout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file || !originalUrl || busy) return
    const fabric = { width: Number(width), height: Number(height) }
    if (Object.values(fabric).some(value => !Number.isFinite(value) || value < 2 || value > 300)) {
      setError("Enter a width and height between 2 and 300 cm.")
      return
    }
    setBusy(true)
    setError("")
    try {
      const photo = await cropPhoto(originalUrl, crop)
      setDesign({ id: crypto.randomUUID(), title: "My bear", original: file, photo, fabric,
        scale: 1, pieces: starterPieces(fabric, 1), updatedAt: Date.now() })
      setActive(0)
      setDirty(true)
      navigate("layout")
    } catch {
      setError("This photo could not be opened. Try a JPEG, PNG or WebP image.")
    } finally {
      setBusy(false)
    }
  }

  function updateDesign(update: Partial<Design>) {
    setDesign(current => current && { ...current, ...update })
    setDirty(true)
  }

  function movePiece(index: number, piece: Piece) {
    setDesign(current => current && {
      ...current,
      pieces: current.pieces.map((original, i) => i === index ? piece : original),
    })
    setDirty(true)
  }

  function nudge(x: number, y: number, angle = 0) {
    if (!design) return
    const current = design.pieces[active]
    movePiece(active, {
      x: Math.max(0, Math.min(design.fabric.width, current.x + x)),
      y: Math.max(0, Math.min(design.fabric.height, current.y + y)),
      angle: (current.angle + angle + 360) % 360,
    })
  }

  async function save() {
    if (!design || !geometry?.valid || busy) return
    setBusy(true)
    setError("")
    const record = { ...design, title: design.title.trim() || "My bear", updatedAt: Date.now() }
    try {
      await saveDesign(record)
      setDesign(record)
      setLibrary(current => [record, ...current.filter(item => item.id !== record.id)])
      setDirty(false)
      navigate("saved")
    } catch {
      setError("Could not save this design. Check available browser storage and try again.")
    } finally {
      setBusy(false)
    }
  }

  function reopen(record: Design, next: "layout" | "guide") {
    setDesign(record)
    setActive(0)
    setDirty(false)
    navigate(next)
  }

  const placementMessage = geometry?.valid ? "All six pieces fit." : "Adjust the marked pieces before saving."
  return <>
    <a href="#content" className="skip">Skip to content</a>
    <header className="topbar">
      <div className="shell topbar-inner">
        <button className="wordmark" onClick={() => {
          if (canLeave()) { setDirty(false); navigate("home") }
        }}>ReBear<span aria-hidden="true">✦</span></button>
        <button className="secondary" onClick={openLibrary} disabled={busy}>My designs</button>
      </div>
    </header>
    <main id="content" className="shell">
      {error && <p className="message danger" role="alert">{error}</p>}
      {screen === "home" && <section className="hero">
        <div>
          <h1>Make your bear.</h1>
          <p>Give an old piece of fabric a new life. Add a photo, lay out your pattern pieces, then sew your own bear.</p>
          <label className="button file-button">Choose a fabric photo
            <input type="file" accept="image/*" onChange={event => {
              chooseFile(event.currentTarget.files?.[0])
              event.currentTarget.value = ""
            }} />
          </label>
          <p className="hint">Take the photo straight above a flat piece of fabric. Measure the area you plan to use.</p>
        </div>
        <img src={art("bear-wave")} alt="Illustrated bear waving" />
      </section>}

      {screen === "crop" && <section>
        <h1>Crop and measure</h1>
        <p>Trim away the background and enter the dimensions of the fabric inside the crop.</p>
        <form className="work-grid" onSubmit={createLayout}>
          <div className="panel">
            <div className="crop-photo">
              {originalUrl && <img src={originalUrl} alt="Original fabric photo" onError={() =>
                setError("This photo could not be displayed. Try a JPEG, PNG or WebP image.")} />}
              <div className="crop-box" aria-hidden="true" style={{ left: `${crop.left}%`, right: `${crop.right}%`,
                top: `${crop.top}%`, bottom: `${crop.bottom}%` }} />
            </div>
          </div>
          <div className="panel settings">
            <fieldset disabled={busy}>
              <legend>Trim photo edges</legend>
              {(Object.keys(fullCrop) as (keyof Crop)[]).map(edge => {
                const opposite = { left: "right", right: "left", top: "bottom", bottom: "top" }[edge] as keyof Crop
                return <label key={edge} className="range">
                  <span>{edge} <output>{crop[edge]}%</output></span>
                  <input type="range" min="0" max={90 - crop[opposite]} value={crop[edge]}
                    onChange={event => setCrop({ ...crop, [edge]: event.currentTarget.valueAsNumber })} />
                </label>
              })}
              <button type="button" className="text-button" onClick={() => setCrop(fullCrop)}>Reset crop</button>
            </fieldset>
            <fieldset disabled={busy}>
              <legend>Fabric dimensions</legend>
              <div className="two-fields">
                <label>Width (cm)<input type="number" required min="2" max="300" step="any" value={width}
                  onChange={event => setWidth(event.currentTarget.value)} /></label>
                <label>Height (cm)<input type="number" required min="2" max="300" step="any" value={height}
                  onChange={event => setHeight(event.currentTarget.value)} /></label>
              </div>
            </fieldset>
            <div className="actions">
              <button disabled={busy || !originalUrl}>{busy ? "Processing photo…" : "Open pattern layout"}</button>
              <button type="button" className="secondary" disabled={busy} onClick={() => navigate("home")}>Back</button>
            </div>
          </div>
        </form>
      </section>}

      {screen === "layout" && design && geometry && <section>
        <h1>Place the pattern pieces</h1>
        <p>Drag each piece on the fabric, or use the move and rotate buttons. Dashed cut lines include 1 cm for seams.</p>
        <div className="work-grid">
          <div className="panel board-panel">
            {photoUrl && <Board design={design} photoUrl={photoUrl} geometry={geometry} selected={active}
              onChange={busy ? undefined : movePiece} onSelect={setActive} />}
            <p className="hint">{design.fabric.width} × {design.fabric.height} cm</p>
          </div>
          <div className="panel settings">
            <fieldset disabled={busy}>
              <legend>Pattern pieces</legend>
              <div className="pieces">
                {patterns.map((pattern, index) => {
                  const issue = geometry.pieces[index].error
                  return <button key={pattern.mask} type="button" className="secondary piece-control"
                    aria-pressed={index === active} onClick={() => setActive(index)}>
                    {pattern.name}{issue.invalid && <small>
                      {[issue.outside && "Outside fabric", issue.overlaps.length > 0 && "Overlap"].filter(Boolean).join(" · ")}
                    </small>}
                  </button>
                })}
              </div>
              <div className="actions nudge" aria-label={`Move ${patterns[active].name}`}>
                <button type="button" className="secondary" aria-label="Move left" onClick={() => nudge(-.5, 0)}>←</button>
                <button type="button" className="secondary" aria-label="Move up" onClick={() => nudge(0, -.5)}>↑</button>
                <button type="button" className="secondary" aria-label="Move down" onClick={() => nudge(0, .5)}>↓</button>
                <button type="button" className="secondary" aria-label="Move right" onClick={() => nudge(.5, 0)}>→</button>
                <button type="button" className="secondary" onClick={() => nudge(0, 0, 15)}>Rotate 15°</button>
              </div>
            </fieldset>
            <fieldset disabled={busy}>
              <legend>Pattern size</legend>
              <div className="actions">
                <select aria-label="Pattern size" value={design.scale} onChange={event =>
                  updateDesign({ scale: Number(event.currentTarget.value) })}>
                  {[.5, .75, 1, 1.25, 1.5].map(size => <option key={size} value={size}>{size * 100}%</option>)}
                </select>
                <button className="secondary" onClick={() =>
                  updateDesign({ pieces: starterPieces(design.fabric, design.scale) })}>Arrange pieces</button>
              </div>
            </fieldset>
            <label>Design name<input maxLength={80} value={design.title} disabled={busy}
              onChange={event => updateDesign({ title: event.currentTarget.value })} /></label>
            <p className={geometry.valid ? "message" : "message danger"} role="status">{placementMessage}</p>
            <button disabled={busy || !geometry.valid} onClick={save}>{busy ? "Saving…" : "Save design"}</button>
          </div>
        </div>
      </section>}

      {screen === "saved" && <section>
        <h1>My designs</h1>
        <p>Designs and photos are saved in this browser on this device. Clearing site data removes them.</p>
        {!library.length && <p className="message">No saved designs yet.</p>}
        <ul className="records">
          {library.map(record => <li className="panel record" key={record.id}>
            <Thumbnail photo={record.photo} />
            <div><h2>{record.title}</h2><p>{record.fabric.width} × {record.fabric.height} cm</p>
              <div className="actions">
                <button className="secondary" onClick={() => reopen(record, "layout")}>Open design</button>
                <button onClick={() => reopen(record, "guide")}>Sewing guide</button>
              </div>
            </div>
          </li>)}
        </ul>
        <button className="secondary" onClick={() => navigate("home")}>Start a new bear</button>
      </section>}

      {screen === "guide" && design && geometry && <section>
        <h1>Sewing guide</h1>
        <p className="design-title">{design.title}</p>
        <div className="panel guide-layout">
          {photoUrl && <Board design={design} photoUrl={photoUrl} geometry={geometry} />}
          <p>Solid outlines show the stitch lines. Dashed outlines show where to cut.</p>
        </div>
        <ol className="guide">
          {guide.map(([image, title, copy], index) => <li className="panel guide-step" key={image}>
            <img src={art(image)} alt="" />
            <div><h2>{index + 1}. {title}</h2><p>{copy}</p></div>
          </li>)}
        </ol>
        <button className="secondary" onClick={openLibrary}>Back to my designs</button>
      </section>}
    </main>
  </>
}
