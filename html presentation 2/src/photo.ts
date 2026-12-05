export type Crop = { left: number; right: number; top: number; bottom: number }
export const fullCrop: Crop = { left: 0, right: 0, top: 0, bottom: 0 }

export async function cropPhoto(url: string, crop: Crop): Promise<Blob> {
  const image = new Image()
  image.src = url
  await image.decode()
  const width = image.naturalWidth * (100 - crop.left - crop.right) / 100
  const height = image.naturalHeight * (100 - crop.top - crop.bottom) / 100
  const scale = Math.min(1, 1600 / Math.max(width, height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Photo processing unavailable.")
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, image.naturalWidth * crop.left / 100, image.naturalHeight * crop.top / 100,
    width, height, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Photo conversion failed.")), "image/jpeg", .88)
  })
}
