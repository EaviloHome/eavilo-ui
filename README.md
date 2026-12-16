# Eavilo UI

[Live catalog](https://ui.eavilo.com/?lang=en#/components) · [Quick start](https://ui.eavilo.com/?lang=en#/guide) · [API reference](docs/Components.md) · [Releases](https://github.com/EaviloHome/eavilo-ui/releases) · [简体中文](README.zh-CN.md)

A dark React component library for smart homes, floor plans and spatial editors. Try **48 components and 62 interactive examples** in English or Simplified Chinese. Each example runs the TSX shown beside it.

[![Interactive controls in the Eavilo UI catalog](docs/images/overview-en.png)](https://ui.eavilo.com/?lang=en#/components)

## Try the controls

- [Device pins in a home](https://ui.eavilo.com/?lang=en#/components/device-pin/home) lets you change the selected device and toggle power against a sample rendering.
- [Smart home](https://ui.eavilo.com/?lang=en#/group/devices) includes a thermostat, light colors, scenes, readouts and device rows.
- [Dimensions](https://ui.eavilo.com/?lang=en#/components/num) handles unit conversion, limits and keyboard editing.
- [Foundations](https://ui.eavilo.com/?lang=en#/foundations) shows the current theme, type, radii and interaction timing.

The examples use local state. Your app supplies device communication, data storage, 3D rendering and projection. To review the catalog offline, download [Eavilo-UI.html](https://github.com/EaviloHome/eavilo-ui/releases/latest/download/Eavilo-UI.html) and open it in a browser.

## Install

In an existing React 19 and React DOM 19 project with a bundler that supports CSS and ES modules, install the versioned package from GitHub Releases.

```sh
npm install lucide-react@^1.92.0 https://github.com/EaviloHome/eavilo-ui/releases/download/v0.1.0/eavilo-ui-0.1.0.tgz
```

The archive includes ESM, TypeScript declarations, CSS, brand assets and both reference guides. Import the library as `@eavilo/ui`. The release URL is the package source. No npm registry account or GitHub sign-in is required for installation.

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

Open [the local catalog](http://127.0.0.1:4315/?lang=en#/components). The project runs independently. For a local package run `npm run build` followed by `npm pack ./dist`. The workspace manifest is private to prevent accidental publication of development files to npm.

| Command | Output |
| --- | --- |
| `npm run build` | Type checks, ESM and types in `dist/`, the site in `site-dist/`, an offline file in `portable/` |
| `npm test` | Export coverage, reference checks and component tests |
| `npm run docs` | Both Markdown references, generated from the catalog and live examples |
| `npm run e2e` | Browser tests, including keyboard, touch, accessibility and both languages |
| `npm run verify:package` | A separate consuming app with strict TSX type checks and a browser smoke test |
| `npm run verify:portable` | Offline tests of the single-file catalog |

See [Contributing](CONTRIBUTING.md) for the component structure, browser setup and publishing process.

## License

[MIT](LICENSE.md) covers the source code, documentation and example code. [Separate brand and image terms](BRANDING.md) cover the supplied illustrations, marks and animation. No trademark rights are granted.
