interface Point {
  x: number;
  y: number;
}

interface Circle {
  x: number;
  y: number;
  radius: number;
  color: string;
}

const canvasMaybe = document.getElementById('canvas');
if (!canvasMaybe || !(canvasMaybe instanceof HTMLCanvasElement)) {
  throw new Error('未找到 id 为 canvas 的元素');
}
const canvasEl: HTMLCanvasElement = canvasMaybe;

const ctxMaybe = canvasEl.getContext('2d');
if (!ctxMaybe) {
  throw new Error('无法获取 2D 渲染上下文');
}
const ctx: CanvasRenderingContext2D = ctxMaybe;

const circle: Circle = {
  x: canvasEl.width / 2,
  y: canvasEl.height / 2,
  radius: 50,
  color: '#e94560',
};

let isDragging = false;
let dragRafId = 0;
let pendingDragPos: Point | null = null;

/** 静止时：带光晕，视觉完整 */
function drawIdle(
  context: CanvasRenderingContext2D,
  cv: HTMLCanvasElement,
  c: Circle,
): void {
  context.clearRect(0, 0, cv.width, cv.height);

  context.beginPath();
  context.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
  context.fillStyle = c.color;
  context.fill();
  context.closePath();

  context.shadowColor = c.color;
  context.shadowBlur = 20;
  context.beginPath();
  context.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
}

/** 拖动中：单层填充、无 shadow，减轻每帧开销 */
function drawDragging(
  context: CanvasRenderingContext2D,
  cv: HTMLCanvasElement,
  c: Circle,
): void {
  context.clearRect(0, 0, cv.width, cv.height);
  context.shadowBlur = 0;
  context.beginPath();
  context.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
  context.fillStyle = c.color;
  context.fill();
  context.closePath();
}

function flushPendingDragEnd(): void {
  if (dragRafId !== 0) {
    cancelAnimationFrame(dragRafId);
    dragRafId = 0;
  }
  if (pendingDragPos !== null) {
    circle.x = pendingDragPos.x;
    circle.y = pendingDragPos.y;
    pendingDragPos = null;
  }
}

function scheduleDragFrame(): void {
  if (dragRafId !== 0) {
    return;
  }
  dragRafId = requestAnimationFrame(() => {
    dragRafId = 0;
    if (!isDragging || pendingDragPos === null) {
      return;
    }
    circle.x = pendingDragPos.x;
    circle.y = pendingDragPos.y;
    pendingDragPos = null;
    drawDragging(ctx, canvasEl, circle);
  });
}

/**
 * 将指针位置换算到 canvas 内部坐标（与 arc/clearRect 使用同一套像素）。
 * 仅使用 clientX - rect 会得到 CSS 布局像素；当画布显示尺寸与 width/height 不一致时，
 * 不做换算会导致「圆外仍判在圆内」、光标一直显示 grab。
 */
function getCanvasPos(e: MouseEvent, cv: HTMLCanvasElement): Point {
  const rect = cv.getBoundingClientRect();
  const rw = rect.width || 1;
  const rh = rect.height || 1;
  const sx = cv.width / rw;
  const sy = cv.height / rh;
  return {
    x: (e.clientX - rect.left) * sx,
    y: (e.clientY - rect.top) * sy,
  };
}

function isInsideCircle(pos: Point, c: Circle): boolean {
  const dx = pos.x - c.x;
  const dy = pos.y - c.y;
  return Math.sqrt(dx * dx + dy * dy) <= c.radius;
}

function setCanvasCursor(e: MouseEvent): void {
  if (isDragging) {
    canvasEl.style.cursor = 'grabbing';
    return;
  }
  const pos = getCanvasPos(e, canvasEl);
  canvasEl.style.cursor = isInsideCircle(pos, circle) ? 'grab' : 'default';
}

canvasEl.addEventListener('mousedown', (e: MouseEvent) => {
  const pos = getCanvasPos(e, canvasEl);
  if (isInsideCircle(pos, circle)) {
    isDragging = true;
  }
  setCanvasCursor(e);
});

canvasEl.addEventListener('mousemove', (e: MouseEvent) => {
  if (isDragging) {
    pendingDragPos = getCanvasPos(e, canvasEl);
    scheduleDragFrame();
  }
  setCanvasCursor(e);
});

canvasEl.addEventListener('mouseup', (e: MouseEvent) => {
  const wasDragging = isDragging;
  flushPendingDragEnd();
  isDragging = false;
  if (wasDragging) {
    drawIdle(ctx, canvasEl, circle);
  }
  setCanvasCursor(e);
});

canvasEl.addEventListener('mouseleave', () => {
  const wasDragging = isDragging;
  flushPendingDragEnd();
  isDragging = false;
  if (wasDragging) {
    drawIdle(ctx, canvasEl, circle);
  }
  canvasEl.style.cursor = 'default';
});

drawIdle(ctx, canvasEl, circle);
