# 减少画布标记更新时的重复图标渲染

基线 `acb0b53`。复查 `331d68d` 的画布灯光和 `9eae13a` 的共享图标时，发现更新坐标、选中项或电源状态会重新执行每个标记的图标组件。旧式标记的相同逻辑可追溯至 `3609b4a`。Editor `e320766` 的 `CanvasLight.tsx:35`、`Blueprint.tsx:659`、`RoomView.tsx:231` 分别使用这些组件。三维相机直接更新 DOM 投影的路径不经过这里。

`LightPin.tsx:198–213` 的三个图标和轨道只依赖图标类型。`Markers.tsx:8–26` 还依赖尺寸和实色选项，`PinDisc.tsx:4–11` 只依赖图标类型。对这些内部组件使用 React 的 `memo`，保留外层位置、动态属性、按钮事件、焦点与手势逻辑。没有自定义比较器或全局缓存。首次渲染和图标替换仍需创建图标，缓存需要 React 保存上次输入并比较属性。

## 对照数据

Apple M6，macOS 27.3，Node.js 26.7.0，Playwright 1.66.0，无头 Chrome 159.0.8154.113，React 19.3.1 生产构建。每批用 `flushSync` 连续更新 48 个标记 20 次。每次更换选中项并改变相关电源状态、标签与回调，二维标记和灯光还改变坐标。每轮预热 3 批、计时 21 批，取排序后第 11 和第 20 个值。两版按前、后、后、前、前、后的顺序运行，表中为三轮中位数。计时阶段直接使用 Lucide 图标。另用带计数的图标组件统计一批，不计首次挂载。

| 每批场景 | 重复图标渲染次数 | p50 毫秒 | p50 降幅 | p95 毫秒 |
| --- | ---: | ---: | ---: | ---: |
| 二维实色设备 | 960 → 0 | 4.0 → 0.8 | 80.0% | 4.8 → 1.1 |
| 三维柔白设备 | 960 → 0 | 3.1 → 0.8 | 74.2% | 3.4 → 1.0 |
| 二维灯光开关 | 2,880 → 0 | 8.5 → 1.3 | 84.7% | 8.9 → 1.7 |

测量包含 React 更新与 DOM 提交，未计入样式、布局、绘制、三维渲染或整页交互，不能据此推断整页帧率。图标、尺寸或外观频繁改变时收益会降低。回归断言约束调用次数、图标换型、跨越 17 单位阈值、尺寸、名称及最新回调，不约束耗时。

## 复现与验证

从本提交根目录执行。两版使用相同测试和依赖锁。基线每轮的三个重复次数断言预期失败，优化后三轮全部通过。每轮查看 `Marker updates` 输出。

```sh
baseline=$(mktemp -d)
git archive acb0b53 | tar -x -C "$baseline"
cp tests/marker-updates.* "$baseline/tests/"
for dir in "$baseline" .; do
  (cd "$dir" && npm ci --ignore-scripts --no-audit --no-fund && npm run build:site)
done
for dir in "$baseline" . . "$baseline" "$baseline" .; do
  (cd "$dir" && node_modules/.bin/playwright test tests/marker-updates.spec.ts --workers=1)
done
npm run build
npm test
npm run e2e
EAVILO_WEBKIT=1 node_modules/.bin/playwright test tests/marker-updates.spec.ts tests/light-pin.spec.ts tests/polish.spec.ts tests/interaction.spec.ts --workers=1
```

- 构建、27 项单元测试、Chrome 87 项和 WebKit 专项 32 项通过。基线 Chrome 原有 86 项均通过。两版均有 Vite 分块体积警告。
- 中英文、窄屏模拟触控、鼠标、键盘、连续点按、拖动取消、按压放大 115%、减弱动态效果及焦点检查通过。未测实体触屏。
- 在 Home `84173d1`、Console `6f90fe4`、Editor `e320766` 的隔离副本中，先验证锁定依赖，再仅替换 Editor 依赖中的 `LightPin.js`、`Markers.js` 与 `PinDisc.js`。两次 `npm run suite:build`、`residentLightPin`、`residentTransition`、`homeHeader`、`swapPanes` 共 17 项业务用例均通过，使用独立测试库。未修改实际业务依赖或发布组件包。
- 另以 1440 × 920 的 Chrome 比较二维标记、三维标记和灯光开关示例。每个示例分别用中英文、默认和减弱动态效果，在初始、点第二项、再点第二项、点第一项四个状态取样。首轮固定等待、禁用动画截图时，标记 DOM 48/48 一致，示例区截图 45/48 一致。改为等待有限过渡结束后重新对照，48/48 的标记 DOM、几何和计算样式、示例区 PNG 均一致。该检查仅验证稳定状态，未逐帧比对动画。
