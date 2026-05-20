import Cube from 'cubejs'

self.onmessage = function ({ data }) {
  try {
    const cube = Cube.fromString(data)
    const solution = cube.solve()
    self.postMessage({ ok: true, solution })
  } catch (e) {
    self.postMessage({ ok: false, error: e.message })
  }
}