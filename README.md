# HTML Canvas 拖动圆形

## 简介

在 HTML Canvas 上绘制一个圆形，并支持用鼠标拖动移动它的位置。

## 快速开始

### 运行

直接用浏览器打开 `index.html` 文件即可。

```bash
# macOS
open index.html

# 或使用任意 HTTP 服务器
python -m http.server 8080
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
function isInsideCircle(pos) {
  const dx = pos.x - circle.x;
  const dy = pos.y - circle.y;
  return Math.sqrt(dx * dx + dy * dy) <= circle.radius;
}
```

### 获取鼠标在 Canvas 上的位置

需要考虑 Canvas 在页面中的偏移：

```javascript
function getMousePos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}
```

### 拖动逻辑

1. `mousedown`：检测是否点击在圆形内，设置 `isDragging = true`
2. `mousemove`：如果正在拖动，更新圆形位置并重绘
3. `mouseup` / `mouseleave`：停止拖动

## 完整示例

```javascript
const circle = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: 50,
  isDragging: false
};

canvas.addEventListener('mousedown', (e) => {
  if (isInsideCircle(getMousePos(e))) {
    circle.isDragging = true;
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (circle.isDragging) {
    const pos = getMousePos(e);
    circle.x = pos.x;
    circle.y = pos.y;
    draw();
  }
});

canvas.addEventListener('mouseup', () => {
  circle.isDragging = false;
});
```

## 完整讲解

这个 Demo 演示了 Canvas 的基本交互功能。

实现拖动的关键是三个事件：
1. **mousedown**：当鼠标按下时，检查鼠标位置是否在圆形内，如果是就开始拖动
2. **mousemove**：当鼠标移动时，如果正在拖动，就更新圆心的 x,y 坐标，然后重新绘制
3. **mouseup / mouseleave**：当鼠标松开或离开时，停止拖动状态

核心原理很简单：维护一个 `isDragging` 状态标志，在拖动状态下跟随鼠标移动更新坐标即可。
