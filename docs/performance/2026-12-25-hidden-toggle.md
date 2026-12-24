# 隐藏开关忽略脚本点击 · 2026-12-25

按用户确认的方案 A，`Toggle` 隐藏时忽略脚本点击，不调用 `onChange`，不启动按压计时和动效，重新显示时也不补执行。设置开关和设备行等使用同一个 `Toggle`。可见时保留原生点击、空格、回车、触控、拖动和取消规则。

## 原因与范围

UI 基线 `5868397`。`88d1173` 引入的尺寸读取在 `src/components/Actions.tsx:58–64,117–124` 有两条路径。

- 开关从未激活，祖先为 `display:none` 时，滑钮宽高都为零。`src/components/sliderLens.ts:7,16` 得到非数值宽度，创建画布图像时抛出异常。
- 开关已有透镜，再隐藏后脚本点击会跳过尺寸读取，启动按压效果并意外切换。

点击处理在读取透镜缓存和启动计时器前，先判断脚本事件的目标是否有布局框、CSS 可见性是否为 `visible`。只对非可信事件执行这项检查，鼠标、键盘、触屏的原生激活不增加布局读取。开关准备透镜时另检查宽高，防止空格键预处理等路径把零尺寸交给画布。没有修改公共接口、样式、文案、动画时长、原生事件传播或其他控件的透镜算法。

## 前后对照

本机 Node 26.7.0、Playwright 1.66.0、Chrome 159.0.8154.113、WebKit 27.2。两版采用同一依赖锁、示例和 `tests/toggle.spec.ts`。每种浏览器覆盖英文设置开关和中文紧凑设备开关，分别测试初次使用和已有透镜，每种组合重复 3 次，共 24 次。

| `display:none` 下的脚本点击      |  原版 | 修复后 |
| -------------------------------- | ----: | -----: |
| 初次使用抛出页面异常             | 12/12 |   0/12 |
| 透镜已生成时误切换并出现按压标记 | 12/12 |   0/12 |
| 完整回归通过                     |  0/24 |  24/24 |

原版均在第一步失败。修复版还逐次验证祖先使用 `visibility:hidden` 时不改变开关值、按压标记或透镜状态。恢复显示后，脚本点击一次切换，空格键再切回，焦点仍在开关。另在两种浏览器各模拟一次隐藏状态的空格按下和连续 30 次脚本点击，显示后等待 300 毫秒，未观察到异常、延迟切换、样式或按压标记变化，回车可正常激活。

## 复现

在包含本次修复的 UI 仓库根目录执行。需要离线 npm 缓存、Chrome、Playwright WebKit 和空闲的本机 4386 端口。两个临时副本依次执行。基线应看到每种浏览器 12 个用例失败，修复版应全部通过。

```sh
set -e
work="$(mktemp -d)"
for ref in 5868397 HEAD; do
  mkdir "$work/$ref"
  git archive "$ref" | tar -xf - -C "$work/$ref"
  git show HEAD:tests/toggle.spec.ts > "$work/$ref/tests/toggle.spec.ts"
  (
    cd "$work/$ref"
    npm ci --offline --ignore-scripts --no-audit --no-fund
    npm run build:site
    for wk in 0 1; do
      EAVILO_WEBKIT="$wk" node_modules/.bin/playwright test tests/toggle.spec.ts \
        -g 'ignores scripted clicks' --repeat-each=3 || test "$ref" = 5868397
    done
  )
done
cd "$work/HEAD"
npm run build
npm run e2e
EAVILO_WEBKIT=1 node_modules/.bin/playwright test tests/{slider-background,light-switch,light-pin,toggle,segments,controls,drag-state,split-slider}.spec.ts
```

## 验收

构建、类型检查、双语手册校验和单元测试 27/27 通过。Chrome 全量 113/113、WebKit 控件专项 37/37 通过。首次全量测试临时改用 49362 端口，目录测试的请求过滤器只放行 4386，9 项未能加载。恢复仓库默认端口后全量重跑通过，未调整测试过滤条件。两版均有原有 Vite 分块体积提示。组件库构建目录逐文件比较，只有 `components/Actions.js` 不同。未测实体触屏，未修改业务项目的组件包或发布新版本。
