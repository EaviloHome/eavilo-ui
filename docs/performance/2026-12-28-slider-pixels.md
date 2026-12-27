# 固定滑杆截图测试的栅格化路径 · 2026-12-28

## 现象与范围

`d4eba4e` 引入的 `tests/slider-background.spec.ts` 第 6–64 行在 3 倍像素密度下比较色相滑杆按下前后的轨道。玻璃和阴影 48 CSS 像素以外，每个通道必须完全相等。基线 `458fd00` 的 Chrome 全套 124/125 通过，唯一失败为这个像素断言。分段控件改动的两轮全套也都只在此处失败，分别为 125/126。两版各自串行单独运行 6 次均通过。

用原版页面重复诊断，失败样本里截取的画面为 960 × 99，中心色带高 12 CSS 像素，边缘约 17.67 CSS 像素。原版全套出现 8,732 个色彩通道值差异，单通道最多相差 2 级，分布从截图顶部到底部。单纯给父容器加纯色背景或尝试分层也能复现。对照支持该差异受栅格化方式影响，未确定浏览器内部成因。

仅对这份测试文件的 Chromium 启动参数追加 `--disable-gpu-rasterization`。两项测试都会采样原生轨道。保留浏览器合成、真实渐变、玻璃折射和像素比较，未改 WebKit、其他文件、产品代码、阈值或重试次数。这个测试对比的是固定栅格化条件下的渲染，无法验证所有显卡和驱动。

## 对照与复现

本机 macOS arm64，Chrome 159，原版同一生产构建、相同脚本与视口，每版运行 12 次，两个 worker。同版输入仅改变启动选项。旧设置 11/12 通过，固定栅格化后 12/12 通过。另用同一文件内依次跑 12 个用例的诊断版本，原设置 10/12，通过固定路径后 12/12。失败概率受机器负载影响，不保证每次都会触发。负对照在测试副本按下后刻意修改轨道渐变，仍会在原逐像素断言失败。

从包含本次修改、依赖已就绪的 UI 隔离副本执行。临时测试文件放在该副本中，单独的临时目录供原版构建使用。

```sh
base="$(mktemp -d)"
git archive 458fd00 | tar -xf - -C "$base"
cp tests/slider-background.spec.ts "$base/tests/fixed-hue.spec.ts"
(
 cd "$base"
 npm ci --offline --ignore-scripts --no-audit --no-fund
 npm run build:site
 node_modules/.bin/playwright test slider-background.spec.ts fixed-hue.spec.ts \
   -g 'reveals the selected hue' --workers=2 --repeat-each=12
)
npm run build
npm run e2e
EAVILO_WEBKIT=1 node_modules/.bin/playwright test slider-background.spec.ts --workers=1
```

复现负对照时，仅在临时 `fixed-hue.spec.ts` 的 `await page.mouse.down()` 后加入以下语句，再运行该用例。正式测试不含这项注入。

```ts
await hue.evaluate((el) =>
  el.style.setProperty('--slider-background', 'linear-gradient(90deg, #f00, #0ff, #00f)'),
)
```

最终组合版本构建通过，单测 29/29、Chrome 全套 126/126，WebKit 的滑杆背景和分段控件专项 14/14。Chrome 其他测试仍用默认栅格化路径，包含普通滑杆的轻点、拖动、键盘和端点检查。
