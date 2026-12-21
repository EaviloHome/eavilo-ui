# 水滴分合的 SVG 属性写入

2026-12-22 复查 `1ee6717` 引入的水滴分合，基线为 `fd5f348`。原实现每帧都写入整组位置、两条路径和椭圆的三个属性。即使主按钮静止、连接已经断开或水滴已经收回，仍会反复写入相同数值。现在仅在一次动效的连续帧之间比较这些属性，反向时重新初始化，仍逐帧读取分段选择器的位置和宽度。动画曲线、时长、DOM 结构、样式和操作不变。

## 实测

在 Apple M6、macOS 27.3、Node 26.7.0、Playwright 1.66.0、无头 Chrome 159.0.8154.108 上，用组件库英文示例的固定主按钮，按 Enter 分离、再按 Enter 合拢。每次按键后前进 560 毫秒的 Playwright 虚拟时间。通过 MutationObserver 记录图形组及子元素的属性写入。不含渐变和 CSS 变量。

| 一次分离加合拢 | 优化前 | 优化后 | 降幅 |
| --- | ---: | ---: | ---: |
| SVG 属性写入 | 366 次 | 238 次 | 35.0% |
| 其中写入值未变化 | 131 次 | 3 次 | 97.7% |

每版独立运行三轮，同一版本各轮结果一致。合拢开始时重新写入几何初值，因此可能与上一帧部分相同。以上只衡量写入次数，未测实际帧率或整页耗时。预览站主脚本 gzip 体积由 170.66 kB 增至 170.75 kB，两版均有 Vite 分块大小警告。

## 复现

在 UI 根目录运行。基线使用相同测试，预期重复写入断言失败。比较两次输出的 `Liquid split SVG writes`。

```sh
baseline=$(mktemp -d)
git archive fd5f348 | tar -x -C "$baseline"
cp tests/liquid-split.spec.ts "$baseline/tests/"
(cd "$baseline" && npm ci --ignore-scripts --no-audit --no-fund)
for dir in "$baseline" .; do
  (cd "$dir" && npm run build:site && node_modules/.bin/playwright test tests/liquid-split.spec.ts -g 'A fixed anchor' --workers=1 --repeat-each=3)
done
```

## 行为核对

- 优化版通过 `npm run build`（含 27 项单元测试）、`npm run e2e`（Chrome 80 项）和 `EAVILO_WEBKIT=1 node_modules/.bin/playwright test tests/liquid-split.spec.ts`（5 项）。包含中英文、键鼠、模拟触屏、减弱动态、长帧和连续反转。
- 另在两份离线预览中分别使用固定按钮和模拟移动的分段底板，每种条件采样 168 帧。两版图形路径、椭圆、位置、动效状态、图标位移与透明度均一致。正常结束、调整窗口尺寸和中途离开示例后，动效标记、临时样式与本次注册的窗口尺寸监听均已清除。
- 在 Editor `b810614` 的隔离副本中替换本轮构建的组件库，三站构建和 `e2e/swapPanes.spec.ts`、`e2e/splitTransition.spec.ts` 共 7 项通过。未发布组件包，未修改业务项目的锁定依赖，未测真机。
