# 开关和填充滑块每次拖动只写入一次状态标记

基线 `6e864f7697b27dc57bb2d01871cccc60ef4c3932`，UI 0.3.13。示例站每次拖动已经进入滑动状态后，后续移动仍反复写入相同的 DOM 属性。

- `ad6ec8d` 的 `src/components/useSwitchDrag.ts:84–102` 供普通开关、独立灯光和画布灯光使用。首次横向拖动达到 4 px 时写入 `data-sliding`，随后每次移动照常更新 `--progress`。只在抬起时达到阈值的手势沿用原有提交条件，不添加临时标记。
- 填充滑块的处理可追溯到 `a950ab0`。`d4eba4e` 调整了所在分支。基线 `src/components/Slider.tsx:63–72` 监听整个窗口的移动，同一指针水平距离超过 2 px 后反复写入 `data-dragging`。现在首次匹配即解除这个监听。其他指针、阈值以内的移动不会移除监听。保留原生输入、取消、失焦、组件卸载和抬起清理。
- 使用方包括 Editor 的 `packages/resident/CanvasLight.tsx:35`、`packages/devices/Controls.tsx:116,131,160` 和 Console 的 `src/admin/Controls.tsx:56`。仅修改 UI 内部实现。没有更换业务项目依赖或发布新包。

## 对照

Apple M6，macOS 27.3，Node.js 26.7.0，Playwright 1.66.0，Chrome 159.0.8154.113 与 WebKit 27.2 无头模式。相同的本机生产构建流程和依赖锁，1440 × 920，中文，减弱动态效果。每版每个场景各做三轮。

用 Playwright 从轨道宽度的 75% 移到 25%，分 24 步。MutationObserver 统计抬起前属性写入的记录数。两浏览器每轮计数相同。基线两项计数断言各失败三轮，优化后全部通过。抬起后两版均清除标记，开关为关，滑块值为 25。

| 场景 | 每次拖动写入次数 | 减少 | Chrome 每千次事件 p50（毫秒） | Chrome p95（毫秒） | WebKit p50 / p95（毫秒） |
| --- | ---: | ---: | ---: | ---: | ---: |
| 普通开关 | 21 → 1 | 95.2% | 3.0 → 2.8（降 6.7%） | 3.9 → 3.9 | 3 / 3 → 3 / 3 |
| 填充滑块 | 24 → 1 | 95.8% | 1.9 → 1.7（降 10.5%） | 2.6 → 2.2（降 15.4%） | 1 / 2 → 1 / 2 |

计数后断开观察器，在同一拖动期间分派预建的 1,000 个合成 pointermove 事件。一轮预热 5 批、计时 21 批，p50 和 p95 分别取第 11、20 个值，表中为各轮指标的中位数。Chrome 按基线、优化、优化、基线、基线、优化交错执行。WebKit 每版连续三轮，计时粒度较粗。计时仅涵盖事件分派和同步处理，不含原生滑块输入、硬件采样、布局或绘制。耗时会波动，回归断言只约束状态和次数。没有测得 WebKit 时间收益，也不能将 DOM 写入次数换算成帧率。

## 复现

在本提交的隔离副本根目录执行。需要本机 npm 缓存和现成的浏览器。第一次运行基线会报告上述两项失败。每次查看 `Drag marker` 后的计数和两项耗时。

```sh
baseline=$(mktemp -d)
git archive 6e864f7 | tar -xf - -C "$baseline"
cp tests/drag-state.spec.ts "$baseline/tests/"
for dir in "$baseline" .; do
  (cd "$dir" && npm ci --offline --ignore-scripts --no-audit --no-fund && npm run build:site)
done
for dir in "$baseline" . . "$baseline" "$baseline" .; do
  (cd "$dir" && node_modules/.bin/playwright test tests/drag-state.spec.ts --workers=1)
done
for dir in "$baseline" .; do
  (cd "$dir" && EAVILO_WEBKIT=1 node_modules/.bin/playwright test tests/drag-state.spec.ts --workers=1 --repeat-each=3)
done
npm run build
npm test
npm run e2e
EAVILO_WEBKIT=1 node_modules/.bin/playwright test tests/{slider-background,light-switch,light-pin,toggle,segments,controls,drag-state,split-slider}.spec.ts
```

## 等价性检查

- 两版构建产物 `dist` 仅 `Slider.js` 和 `useSwitchDrag.js` 存在差异，样式、类型、公开入口相同。两版构建都有 Vite 分块体积提醒。
- 对照 Chrome 同一视口下 `switch`、`device-row`、`light-switch`、`device-group` 示例的首个开关或滑块。切换中英文以及正常和减弱动态效果，从 75% 处按下后依次左移 1、2、3、4、5、8、4 px 和半个控件宽度，距离均相对起点。比较初始、按下、8 次移动、落稳和抬起后共 12 个状态的控件几何、值、标记、进度及 CSS 过渡和动画时长，192/192 相同。初始、按住和松开后各等 450 ms，截取控件及周围 5 px，48/48 张 PNG 完全相同。未逐帧比较。
- 覆盖鼠标、键盘、模拟触控、窄屏、快速操作、反向、失焦、Escape、颜色与减弱动态效果。新增填充滑块测试覆盖第二指针、2 px 边界、折返、取消和取消后移动。未测实体触屏、真实设备控制或业务项目端到端性能。
- 基线构建成功，单测 27/27，原有 Chrome 用例 106/106。优化后构建成功，单测 27/27，Chrome 全量 109/109，WebKit 专项 33/33。
