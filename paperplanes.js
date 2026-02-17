function randomCorners(opts = {}) {
  const { width = 100, height = 120, minDist = 50, minArea = 1500 } = opts;

  while (true) {
    const pts = [
      { x: Math.random() * width, y: Math.random() * height },
      { x: Math.random() * width, y: Math.random() * height },
      { x: Math.random() * width, y: Math.random() * height },
    ];
    const d01 = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const d02 = Math.hypot(pts[0].x - pts[2].x, pts[0].y - pts[2].y);
    const d12 = Math.hypot(pts[1].x - pts[2].x, pts[1].y - pts[2].y);
    const area =
      Math.abs(
        (pts[1].x - pts[0].x) * (pts[2].y - pts[0].y) -
          (pts[2].x - pts[0].x) * (pts[1].y - pts[0].y)
      ) / 2;
    if (d01 >= minDist && d02 >= minDist && d12 >= minDist && area >= minArea) {
      return pts;
    }
  }
}

function buildSvg(cursorX, cursorY, corners, opts) {
  const { foldDepth, foldFill, fill, stroke, viewBox } = opts;

  let minDist = Infinity;
  let closestIdx = 0;
  for (let i = 0; i < corners.length; i++) {
    const dx = cursorX - corners[i].x;
    const dy = cursorY - corners[i].y;
    const dist = dx * dx + dy * dy;
    if (dist < minDist) {
      minDist = dist;
      closestIdx = i;
    }
  }

  const c1x = corners[closestIdx].x;
  const c1y = corners[closestIdx].y;
  const c2x = corners[(closestIdx + 1) % 3].x;
  const c2y = corners[(closestIdx + 1) % 3].y;
  const c3x = corners[(closestIdx + 2) % 3].x;
  const c3y = corners[(closestIdx + 2) % 3].y;

  const pointX = (c2x + c3x) / 2;
  const pointY = (c2y + c3y) / 2;
  const dx = pointX - c1x;
  const dy = pointY - c1y;
  const len = Math.hypot(dx, dy);

  const foldCornerX = pointX + (dx / len) * foldDepth;
  const foldCornerY = pointY + (dy / len) * foldDepth;

  const leftDx = pointX - c2x;
  const leftDy = pointY - c2y;
  const leftLen = Math.hypot(leftDx, leftDy);
  const leftCornerX = pointX + (leftDx / leftLen) * foldDepth;
  const leftCornerY = pointY + (leftDy / leftLen) * foldDepth;

  const rightDx = pointX - c3x;
  const rightDy = pointY - c3y;
  const rightLen = Math.hypot(rightDx, rightDy);
  const rightCornerX = pointX + (rightDx / rightLen) * foldDepth;
  const rightCornerY = pointY + (rightDy / rightLen) * foldDepth;

  return `<svg viewBox="${viewBox}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
  <path d="
    M ${c1x} ${c1y}
    L ${leftCornerX} ${leftCornerY}
    L ${foldCornerX} ${foldCornerY}
    L ${rightCornerX} ${rightCornerY}
    L ${c1x} ${c1y}
    L ${foldCornerX} ${foldCornerY}
  " stroke="${stroke}" fill="${foldFill}"/>
  <path d="
    M ${c1x} ${c1y}
    L ${c2x} ${c2y}
    L ${rightCornerX} ${rightCornerY}
    Z
  " stroke="${stroke}" fill="${fill}"/>
  <path d="
    M ${c1x} ${c1y}
    L ${c3x} ${c3y}
    L ${leftCornerX} ${leftCornerY}
    Z
  " stroke="${stroke}" fill="${fill}"/>
</svg>`;
}

/**
 * Create a paper plane with its own random geometry.
 *
 *   const plane = Plane();
 *   plane.point()        // SVG string at rest
 *   plane.point(x, y)    // SVG string pointed toward (x, y)
 *
 * @param {object} [opts]
 * @param {string} [opts.fill="#E8DEF8"]            Fill colour of the plane body
 * @param {string} [opts.foldFill="#D0BCFE"]        Fill colour of the fold
 * @param {number} [opts.foldDepth=12]              How far the fold extends
 * @param {string} [opts.stroke="black"]            Stroke colour
 * @param {string} [opts.viewBox="-15 -15 130 150"] SVG viewBox
 * @returns {{ point: (x?: number, y?: number) => string }}
 */
export function Plane(opts = {}) {
  const {
    fill = "#E8DEF8",
    foldFill = "#D0BCFE",
    foldDepth = 12,
    stroke = "black",
    viewBox = "-15 -15 130 150",
  } = opts;

  const corners = randomCorners();
  const svgOpts = { fill, foldDepth, foldFill, stroke, viewBox };

  return {
    point(x = 50, y = 0) {
      return buildSvg(x, y, corners, svgOpts);
    },
  };
}
