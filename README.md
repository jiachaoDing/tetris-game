# Gesture Controlled Tetris Demo

纯前端 `Next.js + React + TypeScript` MVP，包含：

- 键盘可玩的 Tetris
- MediaPipe Hand Landmarker 摄像头识别
- 左移 / 右移 / pinch 旋转 / 向下挥手快速下落
- webcam preview 和 debug 状态面板

## 目录结构

```text
src/
  app/
  components/
  game/
  gesture/
  hooks/
  lib/
tests/
public/
```

## 模块职责

- `src/components/tetris-demo.tsx`: 页面总装配，连接游戏与手势控制
- `src/game/*`: Tetris 核心逻辑、渲染和键盘输入映射
- `src/gesture/*`: MediaPipe 封装、手势特征提取、分类与状态机
- `src/hooks/*`: 游戏循环、键盘事件、摄像头与手势识别驱动
- `tests/*`: 手势分类器与状态机的纯逻辑单测

## 参考迁移 / 改写标注

以下模块是按参考仓库思路重新改写的，不是逐字拷贝：

- 参考 `santirodriguez/Tetristeza` 改写：
  - `src/game/pieces.ts`
  - `src/game/board.ts`
  - `src/game/collision.ts`
  - `src/game/rotation.ts`
  - `src/game/engine.ts`
  - `src/game/render.ts`
- 参考 `sanderdesnaijer/map-gesture-controls` 的“摄像头输入 -> landmarks -> 手势动作映射”架构改写：
  - `src/gesture/hand-landmarker.ts`
  - `src/gesture/hand-metrics.ts`
  - `src/gesture/classifier.ts`
  - `src/gesture/gesture-state-machine.ts`
  - `src/gesture/gesture-controller.ts`

## 运行命令

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run start
```

测试：

```bash
npm test
```
