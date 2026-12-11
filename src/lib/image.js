const MAX_COVER_SIZE = 500
const QUALITY = 0.82

// Cover images go into localStorage, so shrink them to a thumbnail-sized data URL.
export async function fileToCover(file) {
  if (!file || !file.type.startsWith('image/')) throw new Error('Choose an image file.')

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_COVER_SIZE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()

  return canvas.toDataURL('image/jpeg', QUALITY)
}
