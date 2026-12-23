# 防止悬停等待期间撤回提示导致异常

复查 `acb0b53` 的实时媒体查询时，在紧凑设备标记上复现了一处已有异常。`Overlays.tsx:91–97` 的定时回调始于 `0f1bd05`，只检查按钮是否留在文档中。`Markers.tsx` 自 `4df9fe8` 起会在选中紧凑标记时移除 `data-tip`。鼠标进入已有焦点的标记后，在提示出现前按 Enter 即可触发。此时按钮仍挂载，回调读取已删除的提示长度并抛出 `TypeError`。

仅在定时回调发现提示属性已撤回时清理等待状态。保留有效提示的实时文本、首次悬停 500 毫秒、同组连续切换 400 毫秒、键盘焦点与选中动作。失效提示前后均不显示。没有修改 CSS、控制设备的逻辑或公开接口。

## 证据

- 以 `34703a6` 为修改前基线。Chrome 和 WebKit 各独立运行 3 次，修改前各 3 次抛出 `TypeError`，修改后 6 次均通过。检查了选中状态、焦点保留、无残留提示或读屏关联，以及移向下一个目标后正常显示提示。该问题还在昨日 `acb0b53` 单独复现。
- Apple M6，macOS 27.3，Node.js 26.7.0，Playwright 1.66.0，Chrome 159.0.8154.113 和随 Playwright 安装的 WebKit。使用浏览器虚拟时钟推进定时回调。这里按未处理异常计数，不主张有可感知的性能提升。
- 修改后构建及单元测试 27 项、Chrome 88 项、WebKit 专项 33 项通过。Vite 仍提示站点分块较大。覆盖中英文、鼠标、键盘、连续操作、减弱动态效果和窄屏模拟触控，未测试实体触屏。
- 另在隔离的 Editor `e320766` 依赖副本中加入本次 `Overlays.js`，保留上一项标记优化。三站构建和 `residentLightPin`、`residentTransition`、`homeHeader`、`swapPanes` 的 17 项业务测试通过。未修改业务仓库锁定依赖。

## 复现

在本提交根目录执行。基线预期失败，保留两个浏览器的回归结果。

```sh
baseline=$(mktemp -d)
git archive 34703a6 | tar -x -C "$baseline"
cp tests/interaction.spec.ts "$baseline/tests/"
for dir in "$baseline" .; do
  (cd "$dir" && npm ci --ignore-scripts --no-audit --no-fund && npm run build:site)
  for browser in 0 1; do
    (cd "$dir" && EAVILO_WEBKIT=$browser node_modules/.bin/playwright test tests/interaction.spec.ts -g 'A pending hover' --repeat-each=3 --workers=1)
  done
done
npm run build
npm run e2e
EAVILO_WEBKIT=1 node_modules/.bin/playwright test tests/marker-updates.spec.ts tests/light-pin.spec.ts tests/polish.spec.ts tests/interaction.spec.ts --workers=1
```
