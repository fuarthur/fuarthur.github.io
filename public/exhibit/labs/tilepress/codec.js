const modes = ['raw', 'solid', 'rle', 'delta']

async function loadWasm() {
  const response = await fetch(new URL('tilepress.wasm', import.meta.url))
  if (!response.ok) throw new Error('Cannot load TilePress. Reload the page to try again.')
  return response.arrayBuffer()
}

export async function createCodec(wasm) {
  const { instance } = await WebAssembly.instantiate(wasm ?? await loadWasm())
  const api = instance.exports

  function run(input, width, height, tileSize) {
    if (!(input instanceof Uint8Array || input instanceof Uint8ClampedArray)) {
      throw new TypeError('Expected an RGBA or file byte array.')
    }
    if (input.byteLength > 5 * 1024 * 1024) throw new RangeError('The input exceeds 5 MiB.')
    const ptr = api.tp_begin(input.byteLength)
    if (!ptr) throw new RangeError('The input does not fit in memory.')
    new Uint8Array(api.memory.buffer, ptr, input.byteLength).set(input)
    const mismatches = api.tp_run(width, height, tileSize)
    const buffer = api.memory.buffer
    const file = new Uint8Array(buffer, api.tp_file(), api.tp_bytes())
    if (mismatches < 0) throw new Error(new TextDecoder().decode(file))

    const encoded = file.slice()
    const fields = new Uint32Array(buffer, api.tp_layout(), api.tp_words())
    const [w, h, size] = fields
    const decoded = new Uint8ClampedArray(buffer, api.tp_pixels(), w * h * 4).slice()
    const tiles = []
    for (let i = 3; i < fields.length; i += 6) {
      const [x, y, width, height, offset, bytes] = fields.subarray(i, i + 6)
      tiles.push({ x, y, width, height, offset, bytes, mode: modes[encoded[offset]], rawBytes: width * height * 4 })
    }
    return {
      width: w, height: h, tileSize: size, encoded, decoded,
      rawBytes: decoded.length, encodedBytes: encoded.length,
      headerBytes: tiles[0].offset, mismatches: width === 0 ? null : mismatches, tiles
    }
  }

  return {
    compress(input, width, height, tileSize) {
      for (const n of [width, height, tileSize]) {
        if (!Number.isInteger(n) || n <= 0 || n > 0xffffffff) {
          throw new RangeError('Width, height and tile size must be positive 32-bit integers.')
        }
      }
      return run(input, width, height, tileSize)
    },
    decode(input) {
      return run(input, 0, 0, 0)
    }
  }
}
