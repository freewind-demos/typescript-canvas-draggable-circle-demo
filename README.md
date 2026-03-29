# HTML Canvas 拖动圆形

## 简介

在 HTML Canvas 上绘制一个圆形，支持用鼠标拖动；只有指针在圆上时才显示「手型」（`grab`），拖动中为 `grabbing`。使用 Vite 与 TypeScript 构建，逻辑在 `src/main.ts` 中实现。

## 快速开始

### 环境要求

Node.js 与 pnpm（若未安装 pnpm，可先执行 `corepack enable` 或 `npm i -g pnpm`）。

### 安装与运行

```bash
pnpm install
pnpm dev
```

开发服务器会绑定本机所有网络接口并自动打开浏览器。

生产构建与本地预览：

```bash
pnpm build
pnpm preview
```

## 概念讲解

### Canvas 基础

Canvas 是 HTML5 提供的画布元素，通过 JavaScript 可以在上面绘制各种图形。

```javascript
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
```

### 绘制圆形

使用 `arc()` 方法绘制圆形：

```javascript
ctx.beginPath();
ctx.arc(x, y, radius, startAngle, endAngle);
ctx.fillStyle = color;
ctx.fill();
ctx.closePath();
```

- `x, y`：圆心的坐标
- `radius`：圆的半径
- `startAngle, endAngle`：起始和结束角度，0 到 2π 绘制完整圆

### 检测鼠标是否在圆形内

使用勾股定理计算点到圆心的距离：

```javascript
function isInsideCircle(pos, circle) {
  const dx = pos.x - circle.x;
  const dy = pos.y - circle.y;
  return Math.sqrt(dx * dx + dy * dy) <= circle.radius;
}
```

### 获取鼠标在 Canvas 上的位置

既要减去画布在视口中的偏移，也要把 **CSS 显示尺寸** 换算到 **canvas 的 width/height 像素**，否则命中检测和绘图用的不是同一套坐标，会出现「圆外仍显示抓手」等问题：

```javascript
function getCanvasPos(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  const rw = rect.width || 1;
  const rh = rect.height || 1;
  const sx = canvas.width / rw;
  const sy = canvas.height / rh;
  return {
    x: (e.clientX - rect.left) * sx,
    y: (e.clientY - rect.top) * sy
  };
}
```

### 拖动与光标

1. `mousedown`：若点在圆内，设 `isDragging = true`。
2. `mousemove`：若在拖动，更新圆心并重绘；同时根据是否在圆上（及是否拖动）设置 `cursor` 为 `default` / `grab` / `grabbing`。
3. `mouseup` / `mouseleave`：结束拖动；离开画布时把光标恢复为默认。

## 完整示例

```javascript
let isDragging = false;

canvas.addEventListener('mousedown', (e) => {
  if (isInsideCircle(getMousePos(e), circle)) {
    isDragging = true;
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (isDragging) {
    const pos = getMousePos(e);
    circle.x = pos.x;
    circle.y = pos.y;
    draw();
  }
});

canvas.addEventListener('mouseup', () => {
  isDragging = false;
});
```

## 完整讲解

这个 Demo 演示了 Canvas 的基本交互：一个圆、按下在圆内才能拖、移动时跟随鼠标重绘。

实现拖动的关键是三个事件：

1. **mousedown**：判断鼠标是否在圆内，是则进入拖动状态
2. **mousemove**：若在拖动，更新圆心并 `draw`
3. **mouseup / mouseleave**：退出拖动，避免指针离开画布后仍以为在拖

光标只在「悬停圆上」或「正在拖动」时用手型，其它区域为默认箭头，通过 `mousemove` 里对 `isInsideCircle` 与 `isDragging` 的判断设置 `canvas.style.cursor` 即可。

项目侧使用 Vite 打包 TypeScript：`index.html` 通过 `<script type="module" src="/src/main.ts">` 入口加载，便于类型检查与模块化扩展。
