# Eavilo UI

[npm](https://www.npmjs.com/package/@eavilo/ui) · [Basic components](https://ui.eavilo.com/?lang=en#/basic) · [Composite components](https://ui.eavilo.com/?lang=en#/composite) · [Quick start](https://ui.eavilo.com/?lang=en#/guide) · [API reference](docs/Components.md) · [Releases](https://github.com/EaviloHome/eavilo-ui/releases) · [简体中文](README.zh-CN.md)

A dark React component library for smart homes, floor plans and spatial editors. Explore buttons, inputs and layouts under Basic components. Composite components combine controls for chat, color selection and devices. Search both pages in English or Simplified Chinese. Each example runs the TSX shown beside it.

[![Eavilo UI basic components](docs/images/overview-en.png)](https://ui.eavilo.com/?lang=en#/basic)

## Try the controls

Run `npm run dev` to use the local catalog. Try the in-place examples for [Pop](https://ui.eavilo.com/?lang=en#/components/pop/replace) and [Select](https://ui.eavilo.com/?lang=en#/components/select/replace). For short menus, `placement="replace"` opens the menu over the button without moving nearby controls. Keep the default `placement="below"` when the button label needs to stay visible. For native forms, pass `option` children and `onChange` to `Select`.

Open Language in the header to switch languages in place. Register locale codes, labels and HTML language tags in `src/languages.ts` and supply translated copy in each application.

- [AI chat composer](docs/Components.md#chat-composer) accepts picked, dropped or pasted files, `@` references, model selection and optional dictation. Supply your own upload and send handlers.
- [Scrollbar](https://ui.eavilo.com/?lang=en#/components/scrollbar) appears when the pointer enters a scrollable area and hides when it leaves. Add `<Scrollbar />` as the last child of the container or mount `<Scrollbar page />` once for the document. The [wide table](https://ui.eavilo.com/?lang=en#/components/scrollbar/horizontal) uses `visibility="always"` to keep the horizontal bar in view as you scroll through the rows.
- [Solid 2D badges](https://ui.eavilo.com/?lang=en#/components/device-badge/plan) and [pearl 3D pins](https://ui.eavilo.com/?lang=en#/components/device-pin) share the light pin palette. Selection preserves the device icon and power state.
- [Light switch pins](https://ui.eavilo.com/?lang=en#/components/light-pin) come in solid 2D and pearl white 3D styles. The selected pin expands into a [light switch](https://ui.eavilo.com/?lang=en#/components/light-switch) in place. Use `LightSwitch` on its own to skip the selection step.
- [Color picker](https://ui.eavilo.com/?lang=en#/components/color-picker) provides color and vividness sliders and a swatch for the system picker. Expand “Fine-tune color” to see the hue angle or enter a color code.
- [Read-only device rows](https://ui.eavilo.com/?lang=en#/components/device-row/inspect) open details from the entire row. Omit `onChange` to hide the power switch and keep `checked` for the icon highlight.
- [Slider backgrounds](https://ui.eavilo.com/?lang=en#/components/slider/background) support solid colors, gradients and motion. Use `height` for the glass track or the entire filled bar.
- [Split slider](https://ui.eavilo.com/?lang=en#/components/split-slider/outward) controls two curtain panels independently. Set `center` to the meeting point measured from the left. With `outward`, drag from the divider (0% open) toward either edge (100% open).
- [Loader](https://ui.eavilo.com/?lang=en#/components/loader) takes a percentage from 0 to 100 with `progress`. Omit it to loop. Both Loader and [Waiting](https://ui.eavilo.com/?lang=en#/components/waiting) accept `fullLogo` to show the stationary Eavilo wordmark.
- [Lighting controls](https://ui.eavilo.com/?lang=en#/components/device-group) use `Slider variant="filled"`. Tap or drag to set brightness. The icon and reading adapt to the fill. Rings mark selected tones and material swatches.
- [Rolling numbers](https://ui.eavilo.com/?lang=en#/components/rolling-number) show temperature and zoom changes. Digits roll and settle independently of their units.
- [Liquid split](https://ui.eavilo.com/?lang=en#/components/liquid-split) reveals an icon button beside the main button. Toggle Split view to see Swap panes separate and merge. With reduced motion, the button fades in and out.
- [Segments](https://ui.eavilo.com/?lang=en#/components/segments) uses `options`, `value` and `onValueChange`. Use text, icons or both in each label.
- [Curtain position](https://ui.eavilo.com/?lang=en#/components/range-field) shows the glass thumb expanding on press and settling on release.
- [Device pins in a home](https://ui.eavilo.com/?lang=en#/components/device-pin/home) lets you change the selected device and toggle power against a sample rendering.
- [Smart home](https://ui.eavilo.com/?lang=en#/composite/devices) includes a thermostat, light colors, scenes, readouts and device rows.
- [Dimensions](https://ui.eavilo.com/?lang=en#/components/num) handles unit conversion, limits and keyboard editing.
- [Foundations](https://ui.eavilo.com/?lang=en#/foundations) shows the current theme, type, radii and interaction timing.

The examples use local state. Your app supplies device communication, data storage, 3D rendering and projection. To review the catalog offline, download [Eavilo-UI.html](https://github.com/EaviloHome/eavilo-ui/releases/latest/download/Eavilo-UI.html) and open it in a browser.

## Install

In a React 19 and React DOM 19 project with CSS and ES module support, use the [Quick start](https://ui.eavilo.com/?lang=en#/guide) command for the catalog version. The following command installs the version tagged `latest` on npm.

```sh
npm install @eavilo/ui
```

The package includes ES modules, TypeScript declarations, CSS, brand assets and both reference guides. npm installs the Lucide icons and Inter font automatically. You can use the components without an Eavilo account.

## A working light switch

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
      label="Living room"
      checked={on}
      value={on ? 'On' : 'Off'}
      onChange={setOn}
    />
  )
}
```

`styles.css` applies the dark theme, fonts and native element styles to the document. To load only the styles used above, import `@eavilo/ui/styles/base.css` followed by `@eavilo/ui/styles/devices.css`. Individual examples list their stylesheet dependencies.

For bilingual UI, run `initLocale()` before mounting React and use `useLocale()` in components. Use `setLocale('en')` for an explicit language. Mount `<Tips />` once at the app root for tooltips. See the [entry point example](docs/Components.md#get-started).

## Develop locally

Use Node.js 24 or newer and npm.

```sh
git clone https://github.com/EaviloHome/eavilo-ui.git
cd eavilo-ui
npm ci
npm run dev
```

Open [the local catalog](http://127.0.0.1:4315/?lang=en#/basic). The project runs independently. For a local package run `npm run build` followed by `npm pack ./dist`. The workspace manifest is private to prevent accidental publication of development files to npm.

| Command | Output |
| --- | --- |
| `npm run build` | Type checks, ESM and types in `dist/`, the site in `site-dist/`, an offline file in `portable/` |
| `npm test` | Export coverage, reference checks and component tests |
| `npm run docs` | Both Markdown references, generated from the catalog and live examples |
| `npm run e2e` | Browser tests, including keyboard, touch, accessibility and both languages |
| `npm run verify:package` | A separate consuming app with strict TSX type checks and a browser smoke test |
| `npm run verify:registry` | A clean install of the published npm version, checked against the current examples |
| `npm run verify:portable` | Offline tests of the single-file catalog |

See [Contributing](CONTRIBUTING.md) for the component structure, browser setup and publishing process.

## License

[MIT](LICENSE.md) covers the source code, documentation and example code. [Separate brand and image terms](BRANDING.md) cover the supplied illustrations, marks and animation. No trademark rights are granted.
