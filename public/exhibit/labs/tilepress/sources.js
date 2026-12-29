import { t } from '../locale.js'

const pixelLimit = 1_048_576
const edgeLimit = 2_048
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10]

function validateSize(width, height) {
  if (!width || !height || width > edgeLimit || height > edgeLimit || width * height > pixelLimit) {
    throw new Error(t('Choose a smaller image, up to 2,048 pixels per side and 1,048,576 pixels in total.',
      '请选择小一点的图片。每边最多 2,048 像素，总计最多 1,048,576 像素。'))
  }
}

function checkImage(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (bytes.length >= 33 && pngSignature.every((v, i) => bytes[i] === v)) {
    validateSize(view.getUint32(16), view.getUint32(20))
    for (let i = 8; i + 12 <= bytes.length; i += 12 + view.getUint32(i)) {
      const chunk = view.getUint32(i + 4)
      if (chunk === 0x6163544c) throw new Error(t('Animated PNGs are unsupported. Open a still image instead.', '暂不支持动态 PNG，请打开静态图片。'))
      if (chunk === 0x49444154) return 'image/png'
    }
  } else if (bytes[0] === 255 && bytes[1] === 216) {
    for (let i = 2; bytes[i] === 255 && i + 8 < bytes.length;) {
      while (bytes[i] === 255) i++
      if (i + 8 > bytes.length) break
      const marker = bytes[i++]
      const length = view.getUint16(i)
      if (length < 2 || i + length > bytes.length) break
      if ([0xc0, 0xc1, 0xc2].includes(marker)) {
        validateSize(view.getUint16(i + 5), view.getUint16(i + 3))
        return 'image/jpeg'
      }
      i += length
    }
  }
  throw new Error(t('Choose a valid still PNG, JPEG or .tp file.', '请选择有效的静态 PNG、JPEG 或 .tp 文件。'))
}

async function pixels(image) {
  try {
    await image.decode()
  } catch {
    throw new Error(t('The browser could not read that image. Try a different PNG or JPEG.', '浏览器无法读取这张图片。请换一张 PNG 或 JPEG 图片。'))
  }
  const width = image.naturalWidth
  const height = image.naturalHeight
  validateSize(width, height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  context.drawImage(image, 0, 0)
  return context.getImageData(0, 0, width, height)
}

export async function fromFile(file, codec) {
  if (file.size > 5 * 1024 * 1024) throw new Error(t('Choose a file up to 5 MiB.', '请选择不超过 5 MiB 的文件。'))
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (/\.tp$/i.test(file.name)) {
    const archive = codec.decode(bytes)
    return { data: archive.decoded, width: archive.width, height: archive.height, archive }
  }
  const type = checkImage(bytes)
  const image = new Image()
  image.src = URL.createObjectURL(new Blob([bytes], { type }))
  try {
    return await pixels(image)
  } finally {
    URL.revokeObjectURL(image.src)
  }
}

export function pattern(name, width, height) {
  const image = new ImageData(width, height)
  const data = image.data
  let state = 42
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 4) {
      if (name === 'noise') {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0
        data[i] = state >>> 24
        data[i + 1] = (state >>> 16) & 255
        data[i + 2] = (state >>> 8) & 255
      } else {
        const u = x / width, v = y / height
        data[i] = 60 + 190 * u
        data[i + 1] = 42 + 176 * v
        data[i + 2] = 211 + 42 * v - 110 * u * v
      }
      data[i + 3] = 255
    }
  }
  return image
}

export function sample(name) {
  return name === 'observatory'
    ? pixels(document.querySelector('[data-sample="observatory"] img'))
    : pattern(name, 512, 320)
}
