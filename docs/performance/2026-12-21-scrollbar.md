# 滚动列表增删行的测量开销

2026-12-21，基线 `f963857`。原先每次直接子节点变化，`Scrollbar` 都会断开 `ResizeObserver`，重新观察滚动容器、祖先和全部直接子元素。现在按变更顺序单独取消或添加观察，保留其他元素。若发现祖先路径变化，仍完整重建。测量调度、滑块尺寸算法、DOM、样式和操作保持原样。

## 测量结果

在同一台 Apple M6 上使用 macOS 27.3、Node 26.7.0、Playwright 1.66.0 和无头 Chrome 159.0.8154.108，分别构建基线及只替换 `src/components/Scrollbar.tsx` 的预览站。

| 每批指标 | 优化前 | 优化后 |
| --- | ---: | ---: |
| 调用 `observe` | 258,750 次 | 250 次 |
| 调用 `unobserve` | 0 次 | 250 次 |
| 三轮各自的中位耗时 | 30.5、30.9、31.1 ms | 0.5、0.5、0.5 ms |
| 三轮中位数 | 30.9 ms | 0.5 ms |

在“房间面积”示例的 6 行内容外加 500 个空元素。每批插入再移除同一行 250 次，每次操作单独触发一次 `MutationObserver` 微任务。每轮预热 3 批、计时 11 批，另用一批统计注册次数。基线使用整体断开，因此逐项取消次数为零。

这组压力测试的每批耗时约下降 98.4%。计时仅覆盖 DOM 增删及相关微任务，不包含 React 渲染、浏览器布局、绘制或人机操作。不能由此推算实际帧率和整页耗时。回归测试检查注册次数，耗时只作参考。

## 复现与验证

在两个独立的 `f963857` 源码副本中使用相同的依赖和新版 `tests/scrollbar.spec.ts`，仅在第二份放入新版 `src/components/Scrollbar.tsx`。在两份目录中各执行以下命令。

```sh
npm run build:site
npx playwright test tests/scrollbar.spec.ts -g 'Changing one row|Reordered rows' --workers=1 --repeat-each=3
```

查看 `Scrollbar row changes` 输出。基线会因注册次数超出新断言而失败。两版的重排、同批新增后删除、文本与注释节点、切换裁剪父容器及后续高度变化测试都通过。重排行增高后滑块高度均为 24 px，父容器缩短后轨道均从 110 px 缩至 61 px。

优化版通过 `npm run build`（含 27 项单元测试）和 `npm run e2e`（Chrome 78 项）。另用 `EAVILO_WEBKIT=1 npx playwright test tests/scrollbar.spec.ts` 验证滚动条，8 项通过，强制颜色模拟仅在 Chrome 执行。覆盖中英文示例、鼠标拖动、键盘、触屏模拟、快速增删、减弱动态效果与常规动画，未测真机。预览站主脚本的 gzip 体积由 170.49 kB 增至 170.57 kB，两版均有 Vite 分块大小警告。
