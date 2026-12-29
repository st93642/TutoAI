type Point = { x: number; y: number; cls: 0 | 1 };

// Small full-batch fits for the interactive two-dimensional examples.
export function fitLinearClassifier(points: Point[], kind: 'logistic' | 'svm') {
  let wx = 0;
  let wy = 0;
  let bias = 0;
  if (!points.length) return { wx, wy, bias };
  const regularization = 0.02;
  for (let step = 0; step < 800; step++) {
    let gx = regularization * wx;
    let gy = regularization * wy;
    let gb = 0;
    for (const p of points) {
      const x = (p.x - 50) / 50;
      const y = (p.y - 50) / 50;
      const z = wx * x + wy * y + bias;
      const label = p.cls === 1 ? 1 : -1;
      const derivative = kind === 'logistic'
        ? -label / (1 + Math.exp(label * z))
        : label * z < 1 ? -label : 0;
      gx += derivative * x / points.length;
      gy += derivative * y / points.length;
      gb += derivative / points.length;
    }
    const rate = kind === 'logistic' ? 0.1 : 0.08 / Math.sqrt(1 + step / 20);
    wx -= rate * gx;
    wy -= rate * gy;
    bias -= rate * gb;
  }
  return { wx, wy, bias };
}
