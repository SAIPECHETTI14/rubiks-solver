var module = { exports: {} };

importScripts('/cubejs.js');

var Cube = module.exports;

Cube.initSolver();

self.onmessage = function (e) {
  try {
    var cube = Cube.fromString(e.data);
    var solution = cube.solve();
    self.postMessage({ ok: true, solution: solution });
  } catch (err) {
    self.postMessage({ ok: false, error: err.message });
  }
};