# Eavilo UI

[npm](https://www.npmjs.com/package/@eavilo/ui) · [基础组件](https://ui.eavilo.com/?lang=zh#/basic) · [复合组件](https://ui.eavilo.com/?lang=zh#/composite) · [快速开始](https://ui.eavilo.com/?lang=zh#/guide) · [中文组件手册](docs/组件用法.md) · [下载版本](https://github.com/EaviloHome/eavilo-ui/releases) · [English](README.md)

Eavilo UI 是一套面向智能家居、户型平面图和空间编辑器的深色 React 组件库。基础组件提供按钮、表单控件与布局容器。复合组件把多个控件组合成对话输入、调色和设备控制等交互。两个页面共用中英文搜索，详情页展示当前示例使用的 TSX 源码。

[![基础组件预览](docs/images/overview-zh.png)](https://ui.eavilo.com/?lang=zh#/basic)

## 查看组件

本地预览使用 `npm run dev`。在[弹出菜单](https://ui.eavilo.com/?lang=zh#/components/pop/replace)和[选择器](https://ui.eavilo.com/?lang=zh#/components/select/replace)中试用「原位展开」。短菜单适合用 `placement="replace"` 覆盖按钮，周围控件保持原位。需要对照按钮文字时，保留默认的 `placement="below"`。在原生表单中，给 `Select` 传入 `option` 子元素和 `onChange`。

点击顶栏的 `Language` 按钮即可原位切换语言。语言名称、代码和 HTML 语言标记在 `src/languages.ts` 中维护，新增语言时还要补齐应用文案。

- [AI 对话输入框](docs/组件用法.md#chat-composer)支持选择、拖入和粘贴附件，输入 `@` 引用上下文，切换模型和语音听写。上传和消息发送由使用方接入。
- [滚动条](https://ui.eavilo.com/?lang=zh#/components/scrollbar)默认在指针进入滚动区域时显示，移出时隐藏。将 `<Scrollbar />` 放在容器内的末尾，或在应用根部挂载一次 `<Scrollbar page />` 跟随整页滚动。[宽表示例](https://ui.eavilo.com/?lang=zh#/components/scrollbar/horizontal)用 `visibility="always"` 让横向滚动条始终显示在可见区域底部。
- [二维实色标记](https://ui.eavilo.com/?lang=zh#/components/device-badge/plan)和[三维柔白标记](https://ui.eavilo.com/?lang=zh#/components/device-pin)与灯光标记共用配色。选中设备时保留原图标，电源状态不变。
- [画布灯光开关](https://ui.eavilo.com/?lang=zh#/components/light-pin)提供二维实色和三维柔白两种样式。选中的灯光标记在原位展开为[灯具开关](https://ui.eavilo.com/?lang=zh#/components/light-switch)。也可以单独使用 `LightSwitch`，直接开关灯。
- [彩光选择器](https://ui.eavilo.com/?lang=zh#/components/color-picker)提供颜色和鲜艳度滑块，选择色块可打开系统取色器。展开「精细调色」可查看色相角度或输入颜色代码。
- [只读设备行](https://ui.eavilo.com/?lang=zh#/components/device-row/inspect)省略 `onChange` 即可隐藏开关，点击整行查看详情。`checked` 仍控制图标高亮。
- [滑块背景](https://ui.eavilo.com/?lang=zh#/components/slider/background)可切换纯色、渐变和流动渐变。用 `height` 设置玻璃滑块的轨道高度或填充条的整体高度。
- [双句柄滑块](https://ui.eavilo.com/?lang=zh#/components/split-slider/outward)在一条轨道上独立调节左右两幅窗帘。用 `center` 设置从左端算起的中心点。启用 `outward` 后，从分界线向外拖动，开度从 0%（全合）增至 100%（全开）。
- [品牌加载动画](https://ui.eavilo.com/?lang=zh#/components/loader)通过 `progress` 接收 0–100 的百分比。省略时循环播放。它和[等待状态](https://ui.eavilo.com/?lang=zh#/components/waiting)都能通过 `fullLogo` 显示静止的 Eavilo 字标。
- [灯光控制](https://ui.eavilo.com/?lang=zh#/components/device-group)使用 `Slider variant="filled"`，在亮度条上点按或拖动，图标和读数随背景颜色调整。灯光色调和材质色板通过外圈标出选择。
- [滚动数字](https://ui.eavilo.com/?lang=zh#/components/rolling-number)用于温度和浮层缩放百分比。单位留在原处，变化的数字滚入后回弹。
- [水滴分合](https://ui.eavilo.com/?lang=zh#/components/liquid-split)用于在主按钮旁显示一个相关操作。打开和关闭「分屏」，可以看到「交换视图」按钮分离和合拢。开启减少动态效果后，按钮只淡入淡出。
- [分段选择](https://ui.eavilo.com/?lang=zh#/components/segments)通过 `options`、`value` 和 `onValueChange` 管理一组选择。选项可以显示文字、图标或两者的组合。
- [窗帘开合度](https://ui.eavilo.com/?lang=zh#/components/range-field)演示滑块按住放大、松开回弹的透明玻璃效果。
- [住宅中的设备标记](https://ui.eavilo.com/?lang=zh#/components/device-pin/home)可以独立切换设备选中和通电状态。住宅背景为静态渲染图。
- [智能家居](https://ui.eavilo.com/?lang=zh#/composite/devices)提供温控、灯光色调、场景、读数和设备列表。
- [尺寸输入](https://ui.eavilo.com/?lang=zh#/components/num)演示单位换算、范围限制和键盘编辑。
- [设计基础](https://ui.eavilo.com/?lang=zh#/foundations)列出当前主题色、字体、圆角与交互时间。

在总览中直接操作控件，点击组件名称查看参数、事件和源码。按 ⌘ K、Ctrl K 或 / 搜索，按 Esc 退出搜索。也可以下载 [Eavilo-UI.html](https://github.com/EaviloHome/eavilo-ui/releases/latest/download/Eavilo-UI.html)，在浏览器中离线打开。

示例使用临时数据。设备通信、数据存储、三维渲染和投影由使用方提供。组件库无需连接 Eavilo 账户或服务。

## 在项目中使用

在支持 CSS 和 ES 模块的 React 19、React DOM 19 项目中，可从[快速开始](https://ui.eavilo.com/?lang=zh#/guide)复制组件站对应版本的安装命令。以下命令安装 npm 仓库中标记为 `latest` 的版本。

```sh
npm install @eavilo/ui
```

安装包包含 ES 模块、TypeScript 声明、样式、品牌资源和两份 Markdown 手册。npm 会自动安装 Lucide 图标和 Inter 字体。安装完成后可以直接尝试下面的灯光开关。

```tsx
import { useState } from 'react'
import { PowerRow } from '@eavilo/ui'
import { LampFloor } from 'lucide-react'
import '@eavilo/ui/styles.css'

export default function RoomLight() {
  const [on, setOn] = useState(true)
  return (
    <PowerRow
      icon={LampFloor}
      label="客厅落地灯"
      checked={on}
      value={on ? '开启' : '关闭'}
      onChange={setOn}
    />
  )
}
```

`styles.css` 会为整个文档加载深色主题、字体和原生表单样式。如果只用上面的控件，可以依次引入 `@eavilo/ui/styles/base.css` 和 `@eavilo/ui/styles/devices.css`。各示例下方列出了按需加载的样式文件。

使用内置双语界面时，在挂载 React 前调用 `initLocale()`，在组件中使用 `useLocale()`。可以用 `setLocale('zh')` 显式指定中文。工具提示需要在应用根部挂载一次 `<Tips />`。详见[完整入口示例](docs/组件用法.md#开始使用)。

## 本地开发

使用 Node.js 24 或更新版本和 npm。

```sh
git clone https://github.com/EaviloHome/eavilo-ui.git
cd eavilo-ui
npm ci
npm run dev
```

访问[本机组件站](http://127.0.0.1:4315/?lang=zh#/basic)。macOS 也可以双击 `preview.command`。单独打包时使用 `npm run build`，再执行 `npm pack ./dist`。根目录的 `private` 用于避免将开发文件误发布到 npm。

| 命令 | 作用 |
| --- | --- |
| `npm run build` | 检查类型并生成 `dist/`、`site-dist/` 和 `portable/Eavilo-UI.html` |
| `npm test` | 核对公开组件、类型声明、示例和文档 |
| `npm run docs` | 从组件目录和可运行示例生成中英文 Markdown 手册 |
| `npm run e2e` | 检查键盘、触屏、无障碍和中英文布局 |
| `npm run verify:package` | 在空项目中安装组件包，编译示例并验证页面 |
| `npm run verify:registry` | 从 npm 安装已发布的版本，编译全部示例并验证浏览器渲染 |
| `npm run verify:portable` | 在断网环境验证单文件组件站 |

组件维护、测试环境和部署方式见[贡献指南](CONTRIBUTING.md)。

## 授权

源码、文档及示例代码采用 [MIT 许可](LICENSE.md)。品牌标识、加载动画和住宅渲染图适用[单独的素材授权](BRANDING.md)，不授予 Eavilo 商标权。
