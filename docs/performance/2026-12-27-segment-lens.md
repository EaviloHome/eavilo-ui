# 分段控件拖动时复用当前透镜 · 2026-12-27

在「2D、3D、分屏」示例上往返拖动 72 步，原版读取 68 次透镜的 CSS 属性，写入 5 次，其中 2 次值没有变化。改动后不再从样式读取这段 SVG，只在按下或透镜实际变化时写入，共 3 次。所有位置、宽度和高光仍在原事件里更新。

## 来源和边界

UI 基线 `65f3ede067ea54e9918771792bb722acc73bca3f`。`8d06132` 引入的 `src/components/useSegmentGesture.ts:68–79` 在每次移动时从内联样式读取 `--segment-lens` 判断是否已初始化，跨到其他按钮又会重新写入。同一光学比例的按钮可使用完全相同的透镜。现在在本次按压期间记录最近一次写入的值。即使两个按钮使用同一透镜，当前命中目标、高度和所在行仍照常更新。松手、打断、取消及清理沿用原逻辑。

`src/components/Primitives.tsx` 的 `Segments` 供 Editor 的 `packages/resident/HomeHeader.tsx:66` 切换视图，以及 `packages/devices/DeviceControls.tsx:146` 选择左右帘控制范围。未修改样式、命中、按压时长、焦点、原生点击或业务依赖。

## 对照

Apple M6、macOS 27.3、Node 26.7.0，Chrome 159.0.8154.113 和 WebKit 27.2 无头模式，1440 × 920，减弱动态效果。两版分别使用同一锁文件离线构建。每个浏览器交替先后运行 5 轮，即第一轮原版先测，第二轮优化版先测，依此类推。

- 在英文示例上按下左端，移到最右端再移回，单程 36 步。只在这次拖动期间记录该控件内联样式的透镜读写次数。两种浏览器每轮都从 68 次读取、5 次写入、2 次重复写入，降到 0、3、0（分别减少 100%、40%、100%）。读写次数是 JavaScript API 调用量，未推断内存分配或 GPU 绘制量。
- 撤掉监测后使用同一手势分派预建的 1,200 个 `pointermove` 事件，每批往返 15 次。每轮预热 5 批，计时 21 批。每个浏览器每版共 105 批计时样本。取每轮排序后第 11、20 个值，再分别取 5 轮中位数。仅测同步事件处理，不含硬件输入采样、浏览器绘制或视图切换耗时。未测真实手机。

| 每 1,200 次移动 | p50 前 → 后（毫秒） |   变化 | p95 前 → 后（毫秒） |   变化 |
| --------------- | ------------------: | -----: | ------------------: | -----: |
| Chrome          |           4.1 → 3.9 |  −4.9% |           5.7 → 4.7 | −17.5% |
| WebKit          |               5 → 4 | −20.0% |               6 → 5 | −16.7% |

Chrome 的 p50 逐轮为 4.0 → 3.1、4.1 → 3.9、4.0 → 3.4、6.0 → 4.1、4.4 → 4.6。最后一轮有小幅反向波动。WebKit 逐轮为 5 → 4、6 → 4、6 → 4、5 → 4、5 → 4，其计时分辨率只有整毫秒。回归断言只检查操作结果和冗余读写，不依赖机器速度。

## 等价性和回归

两浏览器、中英文、普通及减弱动态效果，共 8 组。对比按下、往返拖动、松手和 Escape 中断，每组 90 个采样点的透镜、坐标、宽高、高光、按压标记、选中项、焦点、过渡属性和时长，720/720 一致。每组在按下、移至右端、回到左端、释放和取消后各等 500 毫秒截图，首轮 38/40 对 PNG 完全相同。Chrome 减弱动态效果下两张截图的单通道最大差为 2/255。该组合改为各等 900 毫秒复测，中英文 10/10 对截图逐字节相同。组件库构建目录仅 `components/useSegmentGesture.js` 改变。

新增用例在两种浏览器上各测 5 次，原版 0/10、优化后 10/10 通过。完整构建和单测均通过（27/27）。Chrome 全量从 115/115 到 116/116，WebKit 专项从 47/47 到 48/48。覆盖鼠标、键盘、窄屏模拟触控、快速反向拖动、失焦、取消和禁用项。叠加当前开发副本的独立构建另通过单测 28/28、Chrome 31/31 和 WebKit 31/31 项控件回归，未改动任何开发中的文件。

## 复现

从本提交的 UI 仓库根目录运行。需要本机离线依赖缓存、Chrome、Playwright WebKit 和空闲的 4386 测试端口。原版应在读取次数 68 的断言上失败，具体计数和耗时见 `Segment lens` 输出。

```sh
set -e
work="$(mktemp -d)"
for ref in 65f3ede HEAD; do
  mkdir "$work/$ref"
  git archive "$ref" | tar -xf - -C "$work/$ref"
  git show HEAD:tests/segments.spec.ts > "$work/$ref/tests/segments.spec.ts"
  (cd "$work/$ref" && npm ci --offline --ignore-scripts --no-audit --no-fund && npm run build:site)
done
for wk in 0 1; do
  for n in 1 2 3 4 5; do
    if [ $((n % 2)) = 1 ]; then set -- 65f3ede HEAD; else set -- HEAD 65f3ede; fi
    for ref in "$@"; do
      echo "$wk $n $ref"
      (
        cd "$work/$ref"
        EAVILO_WEBKIT="$wk" EAVILO_SEGMENT_BENCH=1 node_modules/.bin/playwright test \
          tests/segments.spec.ts -g 'rewriting the same SVG' || test "$ref" = 65f3ede
      )
    done
  done
done
cd "$work/HEAD"
npm run build
npm run e2e
EAVILO_WEBKIT=1 node_modules/.bin/playwright test tests/{slider-background,light-switch,light-pin,toggle,segments,controls,drag-state,split-slider,chat-composer}.spec.ts
```
