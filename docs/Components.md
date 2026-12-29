# Eavilo UI component reference

Generated from the live TSX examples and catalog. Run `npm run docs` after changing an example or prop.

[Setup](../README.md) · [简体中文](组件用法.md) · [Basic components](https://ui.eavilo.com/?lang=en#/basic) · [Composite components](https://ui.eavilo.com/?lang=en#/composite)

## Get started

Browse 57 components and 29 additional examples. Open a name for props or choose View code for the current source. Press ⌘ K or Ctrl K to search and Escape to exit search.

Examples use temporary state. Import the full stylesheet and mount Tips once in your application shell. For selective imports use the stylesheet lists shown with the examples.

Install the library from [npm](https://www.npmjs.com/package/@eavilo/ui) in your React 19 and React DOM 19 project. Icons and fonts are included as dependencies.

```sh
npm install @eavilo/ui
```

See [Quick start](https://ui.eavilo.com/?lang=en#/guide) for the release archive. Once this version is on npm, you can also run `npm install --save-exact @eavilo/ui@0.3.22`.

```tsx
import { createRoot } from 'react-dom/client'
import { Button, Language, Tips, initLocale, useLocale } from '@eavilo/ui'
import '@eavilo/ui/styles.css'

initLocale()

function App() {
  const { t } = useLocale()
  return (
    <>
      <Language />
      <Button type="button" variant="primary">
        {t('保存草稿', 'Save draft')}
      </Button>
      <Tips />
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
```

### Language and interaction helpers

| API | Use |
| --- | --- |
| `initLocale()` | Read the language preference and set the document language before mounting. |
| `setLocale('zh' \| 'en')` | Set Simplified Chinese or English. |
| `useLocale()` | Read the locale, the zh flag and the translation helper t. Use Language to choose a language. |
| `tr(zh, en)` | Select text by locale outside React. |
| `getLocale()` | Read the locale code for cross-site links. |
| `zhNow()` | Check if the current language is Simplified Chinese. |
| `useIndicator(ref, selector)` | Pass a ref to a positioned selection-track and a selector for its active button. Import layout.css. |

## Index

### Basic components (35)

| Category | Components |
| --- | --- |
| [Actions](https://ui.eavilo.com/?lang=en#/basic/actions) | [Button](#button) · [Icon button](#icon) · [Link button](#link-button) · [Logo](#logo) |
| [Forms](https://ui.eavilo.com/?lang=en#/basic/form) | [Input](#input) · [Code input](#code-input) · [Text area](#textarea) · [Select](#select) · [Choice](#choice) · [Checkbox](#checkbox) · [Toggle](#toggle) · [Slider](#slider) · [Split slider](#split-slider) · [Color input](#color-input) |
| [Layout](https://ui.eavilo.com/?lang=en#/basic/layout) | [Inline](#inline) · [Stack](#stack) · [Surface](#surface) · [Scrollbar](#scrollbar) · [Property row](#row) · [Collapsible section](#fold) |
| [Navigation](https://ui.eavilo.com/?lang=en#/basic/navigation) | [Segments](#segments) · [Popover](#pop) · [Menu button](#menu-button) · [Menu item](#menu-item) · [Focus panel](#focus-panel) |
| [Feedback](https://ui.eavilo.com/?lang=en#/basic/feedback) | [Rolling number](#rolling-number) · [Dialog](#dialog) · [Dialog actions](#dialog-actions) · [Tooltip](#tips) · [Toast](#toast) · [Hint](#hint) · [Inline error](#inline-error) · [Spinner](#spinner) · [Brand loader](#loader) |
| [Motion](https://ui.eavilo.com/?lang=en#/basic/motion) | [Liquid split](#liquid-split) |

### Composite components (22)

| Category | Components |
| --- | --- |
| [Actions](https://ui.eavilo.com/?lang=en#/composite/actions) | [Copy button](#copy-button) · [Language](#language) |
| [Forms](https://ui.eavilo.com/?lang=en#/composite/form) | [AI chat composer](#chat-composer) · [Setting switch](#switch) · [Number field](#num) · [Text field](#text-field) · [Color picker](#color-picker) · [Swatches](#swatches) |
| [Navigation](https://ui.eavilo.com/?lang=en#/composite/navigation) | [Object row](#tree-item) |
| [Feedback](https://ui.eavilo.com/?lang=en#/composite/feedback) | [Waiting](#waiting) · [Load failure](#failed) |
| [Smart home](https://ui.eavilo.com/?lang=en#/composite/devices) | [3D device pin](#device-pin) · [2D device badge](#device-badge) · [Light switch pin](#light-pin) · [Light switch](#light-switch) · [Device row](#device-row) · [Scene button](#scene-button) · [Power row](#power-row) · [Value control](#range-field) · [Thermostat](#thermostat) · [Light tones](#tone-picker) · [Device controls](#device-group) |

## Actions

<a id="button"></a>

### Button

Run an action such as saving a draft or publishing a home.

Give one primary action visual emphasis. Set type="button" for actions that should leave a form unsubmitted.

Accepts common `button` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'primary' \| 'plain' \| 'light'` | `'default'` | Default, primary, transparent or light appearance. |
| `size` | `'default' \| 'small'` | `'default'` | Standard or compact size. |
| `full` | `boolean` | `false` | Fill the available width. |
| `danger` | `boolean` | `false` | Mark a destructive action with warning text. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `type` | `'button' \| 'submit' \| 'reset'` | `submit` | Submits by default inside a form. |
| `onClick` | `MouseEventHandler` | — | Respond to a click or keyboard activation. |
| `children` | `ReactNode` | — | Text, icons or both. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/button)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [saved, setSaved] = useState(false)
  return (
    <Inline>
      <Button type="button" onClick={() => setSaved(false)}>
        {t('取消', 'Cancel')}
      </Button>
      <Button type="button" variant="primary" onClick={() => setSaved(true)}>
        {saved && <Check size={15} />}
        {saved ? t('已保存', 'Saved') : t('保存', 'Save')}
      </Button>
    </Inline>
  )
}
```

#### Types and sizes

[Live example](https://ui.eavilo.com/?lang=en#/components/button/appearance)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { Button, Inline, Stack, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  return (
    <Stack>
      {(['default', 'small'] as const).map((size) => (
        <Inline key={size} style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button type="button" size={size}>
            {t('默认', 'Default')}
          </Button>
          <Button type="button" size={size} variant="primary">
            {t('主要', 'Primary')}
          </Button>
          <Button type="button" size={size} variant="light">
            {t('明亮', 'Light')}
          </Button>
          <Button type="button" size={size} variant="plain">
            {t('简洁', 'Plain')}
          </Button>
          <Button type="button" size={size} danger>
            {t('删除', 'Delete')}
          </Button>
        </Inline>
      ))}
    </Stack>
  )
}
```

#### Disabled and busy

[Live example](https://ui.eavilo.com/?lang=en#/components/button/state)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { useEffect, useState } from 'react'
import { Button, Inline, Spinner, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [busy, set] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => set(false), 1600)
    return () => window.clearTimeout(timer)
  }, [busy])
  return (
    <Inline style={{ flexWrap: 'wrap' }}>
      <Button type="button" disabled>
        {t('不可用', 'Disabled')}
      </Button>
      <Button type="button" disabled={busy} aria-busy={busy} variant="primary" onClick={() => set(true)}>
        {busy && <Spinner aria-hidden />}
        {busy ? t('发布中…', 'Publishing…') : t('发布', 'Publish')}
      </Button>
    </Inline>
  )
}
```

<a id="copy-button"></a>

### Copy button `CopyButton`

Copy text to the clipboard.

Use label to describe what will be copied. The button briefly shows “Copied” on success. If clipboard access fails, a dialog lets the user copy manually. Empty text disables the button.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | Required | Exact text to copy. |
| `label` | `string` | `复制 / Copy` | Button text and accessible name of the icon. |
| `compact` | `boolean` | `false` | Show only the icon. |
| `variant` | `'default' \| 'primary' \| 'plain' \| 'light'` | `'default'` | Default, primary, transparent or light appearance. |
| `size` | `'default' \| 'small'` | `'default'` | Standard or compact size. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/copy-button)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { CopyButton, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Inline>
      <code>K7M 9QF</code>
      <CopyButton text="K7M9QF" label={t('复制短码', 'Copy code')} />
    </Inline>
  )
}
```

<a id="icon"></a>

### Icon button `Icon`

A compact toolbar action with a name and optional shortcut hint.

Describe the action with label and indicate pressed state with active. Register your own key bindings for keys.

Accepts common `button` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `LucideIcon` | Required | Pass the icon component itself. |
| `label` | `string` | Required | Give the control an accessible name. |
| `active` | `boolean` | — | Maps to aria-pressed. |
| `keys` | `string` | — | Shortcut text in the tooltip. |
| `size` | `number` | `18` | Icon size in pixels. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `onClick` | `MouseEventHandler` | — | Respond to a click or keyboard activation. |
| `children` | `ReactNode` | — | Text, icons or both. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/icon)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { MousePointer2, Hand, Pencil, Ruler } from 'lucide-react'
import { Icon, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [active, choose] = useState(0)
  const tools = [
    [MousePointer2, t('选择', 'Select'), 'V'],
    [Hand, t('平移', 'Pan'), 'H'],
    [Pencil, t('绘制', 'Draw'), 'D'],
    [Ruler, t('测量', 'Measure'), 'M'],
  ] as const
  return (
    <Inline data-tools>
      {tools.map(([icon, label, keys], i) => (
        <Icon
          key={keys}
          icon={icon}
          label={label}
          keys={keys}
          active={i === active}
          onClick={() => choose(i)}
        />
      ))}
    </Inline>
  )
}
```

#### Shortcuts

[Live example](https://ui.eavilo.com/?lang=en#/components/icon/tools)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Icon, Inline, useLocale } from '@eavilo/ui'
import { ZoomIn, ZoomOut } from 'lucide-react'
export default function Example() {
  const { t } = useLocale()
  const [zoom, set] = useState(100)
  const step = (n: number) => set((value) => Math.min(200, Math.max(20, value + n)))
  return (
    <Inline
      data-tools
      onKeyDown={(e) => {
        if (e.key === '+' || e.key === '-') {
          e.preventDefault()
          step(e.key === '+' ? 10 : -10)
        }
      }}
    >
      <Icon
        label={t('缩小', 'Zoom out')}
        icon={ZoomOut}
        keys="−"
        disabled={zoom <= 20}
        onClick={() => step(-10)}
      />
      <output className="numeric">{zoom}%</output>
      <Icon
        label={t('放大', 'Zoom in')}
        icon={ZoomIn}
        keys="+"
        disabled={zoom >= 200}
        onClick={() => step(10)}
      />
    </Inline>
  )
}
```

<a id="link-button"></a>

### Link button `LinkButton`

Style a real link as a button so users can copy its address or open a new tab.

Set a destination with href. Add rel="noopener" when opening an external page in a new tab.

Accepts common `a` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `href` | `string` | — | Link destination. |
| `target` | `string` | `_self` | Target browsing context. |
| `variant` | `'default' \| 'primary' \| 'plain' \| 'light'` | `'default'` | Default, primary, transparent or light appearance. |
| `size` | `'default' \| 'small'` | `'default'` | Standard or compact size. |
| `full` | `boolean` | `false` | Fill the available width. |
| `danger` | `boolean` | `false` | Mark a destructive action with warning text. |
| `children` | `ReactNode` | — | Text, icons or both. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/link-button)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { ArrowUpRight } from 'lucide-react'
import { LinkButton, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <LinkButton variant="light" href="#/guide">
      {t('快速开始', 'Quick start')} <ArrowUpRight size={15} />
    </LinkButton>
  )
}
```

<a id="logo"></a>

### Logo

Render the Eavilo wordmark or compact symbol.

Switch to the symbol on narrow screens. Use an empty alt when nearby text already names the brand.

Accepts common `img` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `mark` | `boolean` | `false` | Show the symbol only. |
| `collapseAt` | `number` | — | Switch to the symbol at or below this viewport width in pixels. |
| `alt` | `string` | `Eavilo` | Alternative text. |
| `width` | `number \| string` | — | Rendered width. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/logo)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { Logo } from '@eavilo/ui'

export default function Example() {
  return <Logo width={118} />
}
```

#### Symbol

[Live example](https://ui.eavilo.com/?lang=en#/components/logo/mark)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { Logo } from '@eavilo/ui'
export default function Example() {
  return <Logo mark width={44} />
}
```

<a id="language"></a>

### Language

Choose Simplified Chinese or English from a list that opens in place of its trigger.

Call initLocale() before mounting. This uses Select in replace mode and stores the chosen locale through setLocale(). Escape cancels.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `compact` | `boolean` | `false` | Use an icon for narrow toolbars. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/language)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { Language } from '@eavilo/ui'

export default function Example() {
  return <Language />
}
```

#### Compact trigger

[Live example](https://ui.eavilo.com/?lang=en#/components/language/compact)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { Language } from '@eavilo/ui'

export default function Example() {
  return <Language compact />
}
```

## Forms

<a id="input"></a>

### Input

Enter a single line of text, an email, a password or a search query.

Supply a visible label or aria-label. Update a controlled value in onChange.

Accepts common `input` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `HTMLInputTypeAttribute` | `text` | Choose a browser input type. |
| `name` | `string` | — | Field name for form submission. |
| `value` | `string` | — | Controlled content. Use defaultValue for an initial value. |
| `placeholder` | `string` | — | Hint shown when empty. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `onChange` | `ChangeEventHandler<HTMLInputElement>` | — | Read the current value from the event. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/input)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Input, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, change] = useState('')
  return (
    <Input
      aria-label={t('家庭名称', 'Home name')}
      placeholder={t('请输入家庭名称', 'Enter a home name')}
      value={value}
      onChange={(e) => change(e.currentTarget.value)}
    />
  )
}
```

#### Reveal password

[Live example](https://ui.eavilo.com/?lang=en#/components/input/password)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState, useId } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Icon, Input, Inline, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [show, set] = useState(false)
  const id = useId()
  return (
    <Inline>
      <Input
        id={id}
        autoComplete="off"
        aria-label={t('示例密码', 'Demo password')}
        defaultValue="Eavilo"
        type={show ? 'text' : 'password'}
      />
      <Icon
        icon={show ? EyeOff : Eye}
        aria-controls={id}
        label={show ? t('隐藏密码', 'Hide password') : t('显示密码', 'Show password')}
        onClick={() => set(!show)}
      />
    </Inline>
  )
}
```

<a id="code-input"></a>

### Code input `CodeInput`

Enter a short code one character at a time or paste it in full.

Use a label or aria-label. One text input supports native selection and arrow keys. Spaces and hyphens are removed and letters become uppercase. Pasting a complete code replaces the field. Oversized or invalid input leaves its value unchanged. The application decides when to submit.

Accepts common `input` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | Required | Current code without separators. |
| `onValueChange` | `(value: string) => void` | Required | Update the code synchronously, preserving leading zeros. |
| `length` | `number` | `6` | Required number of characters, a positive integer. |
| `groupSize` | `number` | `3` | Characters per group. Set to 0 for no grouping. |
| `mode` | `'alphanumeric' \| 'numeric'` | `'alphanumeric'` | Accept letters A–Z and digits, or just digits. |
| `onInvalidInput` | `(reason: 'length' \| 'format') => void` | — | Report oversized input or invalid characters. |
| `autoComplete` | `string` | `'one-time-code'` | Browser autofill hint. Set to off to opt out. |
| `name` | `string` | — | Field name for form submission. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/code-input)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/code-input.css`

```tsx
import { useState } from 'react'
import { CodeInput, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [code, change] = useState('')
  const [invalid, warn] = useState(false)
  return (
    <label>
      {t('六位验证码', 'Six-character code')}
      <CodeInput
        value={code}
        aria-invalid={invalid}
        onInvalidInput={() => warn(true)}
        onValueChange={(value) => {
          warn(false)
          change(value)
        }}
      />
      {invalid && (
        <span role="alert" className="error">
          {t(
            '请核对验证码，输入六位英文字母或数字。',
            'Check your code and enter six letters or digits.',
          )}
        </span>
      )}
    </label>
  )
}
```

#### Four digits

[Live example](https://ui.eavilo.com/?lang=en#/components/code-input/numeric)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/code-input.css`

```tsx
import { useState } from 'react'
import { CodeInput, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [code, change] = useState('')
  return (
    <label>
      {t('四位验证码', 'Four-digit code')}
      <CodeInput value={code} onValueChange={change} mode="numeric" length={4} groupSize={0} />
    </label>
  )
}
```

<a id="textarea"></a>

### Text area `Textarea`

Write a description, a note or a design brief.

Set the initial height with rows and cap length with maxLength. Keep the field keyboard accessible.

Accepts common `textarea` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `rows` | `number` | `2` | Initial visible lines. |
| `name` | `string` | — | Field name for form submission. |
| `value` | `string` | — | Controlled content. Use defaultValue for an initial value. |
| `placeholder` | `string` | — | Hint shown when empty. |
| `maxLength` | `number` | — | Maximum length in UTF-16 code units. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `onChange` | `ChangeEventHandler<HTMLTextAreaElement>` | — | Read the latest text. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/textarea)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { Textarea, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Textarea
      rows={2}
      maxLength={160}
      aria-label={t('设计需求', 'Design brief')}
      placeholder={t('描述理想中的客厅…', 'Describe your living room…')}
    />
  )
}
```

<a id="chat-composer"></a>

### AI chat composer `ChatComposer`

Compose a message with attachments, references, a model picker and optional voice dictation.

Type @ to find references, use the arrow keys to choose and press Enter to confirm. Escape dismisses suggestions, then removes the last reference. Enter sends and Shift+Enter adds a line. Choose, drop or paste files. Images and videos appear as thumbnails and audio files as icons. Select one to preview it. Messages and attachments stay in the preview. Click the quote icon to reply to the last message or a selected passage. Clicking the microphone may send audio to your browser’s speech service.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `ChatDraft` | Required | Controlled draft with required text and optional model, references and files. Use a distinct React key per conversation to isolate temporary state. |
| `onChange` | `(draft: ChatDraft) => void` | Required | Store the updated draft synchronously and preserve File identities. |
| `onSend` | `(message: ChatMessage) => void` | Required | Receive the draft, resolved model and uploads with file and id pairs. The caller decides when to clear the draft. |
| `renderInput` | `(props) => ReactNode` | — | Render a custom field with text, label, placeholder, maxLength, disabled, readOnly, onChange(text) and onSend(). Manage focus, selection, composition, shortcuts and references in the field. This turns off built-in references and dictation. Attachments and the toolbar stay available. onSend() applies the same checks as Send. |
| `models` | `readonly SelectOption[]` | — | Supply value, label and optional disabled. The first enabled model is the default if the draft omits one. |
| `references` | `readonly ChatReference[]` | — | Choices with unique id, label and optional text. Set value.references directly to quote an external selection or message. |
| `onOpenReference` | `(item: ChatReference) => void` | — | Open the source when clicked. By default the quote expands in place. |
| `attachments` | `boolean` | `true` | Allow new files. Existing files can still be removed. |
| `accept` | `string` | — | Comma-separated extensions or MIME types. Also validate on the server. |
| `maxFiles` | `number` | — | Limit the number of attachments. |
| `upload` | `ChatUpload` | — | Upload via (file, { signal, onProgress }) returning a Promise<string> with a file ID. Report 0–100 progress and honor abort on removal or unmount. Retry failures before sending. Omit to receive raw files with the message. |
| `dictation` | `boolean \| ChatDictation` | `false` | Use true for browser recognition, subject to support and microphone permission. A custom driver receives lang, onText, onError and onEnd and returns stop and abort. Emit final text in increments. Finishing inserts at the cursor and cancelling keeps the original draft. |
| `busy` | `boolean` | `false` | Lock the draft and replace Send with Stop while generating. |
| `onStop` | `() => void` | — | Request cancellation. Omit to disable Stop. |
| `label` | `string` | `消息 / Message` | Accessible name of the message field. |
| `placeholder` | `string` | — | The default hint mentions @ when references are available. |
| `maxLength` | `number` | — | Limit the message length in UTF-16 code units. |
| `ref` | `Ref<HTMLTextAreaElement>` | — | Focus the default textarea or read the selection. With renderInput, attach a ref to your own field. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/chat-composer)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/chat-composer.css` · `@eavilo/ui/styles/layout.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { useRef, useState } from 'react'
import { Quote } from 'lucide-react'
import { ChatComposer, Hint, Icon, Inline, Stack, useLocale, type ChatDraft } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const references = [
    {
      id: 'reading',
      label: t('阅读角', 'Reading nook'),
      text: t('沙发旁的落地灯要能单独调光。', 'Dim the floor lamp by the sofa separately.'),
    },
    {
      id: 'evening',
      label: t('晚间场景', 'Evening scene'),
      text: t('晚上十点后，走廊灯调至 20%。', 'Dim the hallway lights to 20% after 10 pm.'),
    },
    {
      id: 'kitchen',
      label: t('厨房', 'Kitchen'),
      text: t('吊柜下方增加一条灯带。', 'Add a light strip under the cabinets.'),
    },
  ]
  const field = useRef<HTMLTextAreaElement>(null)
  const message = useRef<HTMLSpanElement>(null)
  const [draft, setDraft] = useState<ChatDraft>({ text: '', model: 'auto' })
  const [preview, setPreview] = useState<{ context: string; text: string }>()

  function quote() {
    const selection = window.getSelection()
    const excerpt =
      selection &&
      message.current?.contains(selection.anchorNode) &&
      message.current.contains(selection.focusNode)
        ? selection.toString().trim()
        : ''
    const reply = {
      id: 'last',
      label: t('上一条消息', 'Previous message'),
      text: excerpt || preview?.text,
    }
    const others = draft.references?.filter((item) => item.id !== reply.id) ?? []
    setDraft({ ...draft, references: [...others, reply] })
    field.current?.focus()
  }
  return (
    <Stack>
      {preview && (
        <Inline between>
          <Hint role="status">
            <span>
              {t('本地预览 · ', 'Local preview · ') + preview.context}
              {preview.text && (
                <>
                  {' '}
                  · <span ref={message}>{preview.text}</span>
                </>
              )}
            </span>
          </Hint>
          {preview.text.trim() && (
            <Icon
              icon={Quote}
              label={t('引用选中内容或整条消息', 'Quote selection or message')}
              onMouseDown={(e) => e.preventDefault()}
              onClick={quote}
            />
          )}
        </Inline>
      )}
      <ChatComposer
        ref={field}
        value={draft}
        onChange={setDraft}
        references={references}
        models={[
          { value: 'auto', label: 'Auto' },
          { value: 'mini', label: 'Eavilo Mini' },
          { value: 'pro', label: 'Eavilo Pro' },
        ]}
        dictation
        maxFiles={4}
        onSend={({ model, text, references, files }) => {
          const context = [
            model,
            ...(references ?? []).map((item) => item.label),
            ...(files ?? []).map((file) => file.name),
          ].join(' · ')
          setPreview({ context, text })
          setDraft({ text: '', model })
        }}
      />
    </Stack>
  )
}
```

#### Quote and retry upload

[Live example](https://ui.eavilo.com/?lang=en#/components/chat-composer/upload)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/chat-composer.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { useState } from 'react'
import { ChatComposer, Hint, Stack, useLocale, type ChatDraft, type ChatUpload } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [draft, setDraft] = useState<ChatDraft>({
    text: '',
    references: [
      {
        id: 'reply',
        label: t('上一条消息', 'Previous message'),
        text: t(
          '请保留客厅现有的书柜，调整沙发的位置。',
          'Keep the living room bookcase and move the sofa.',
        ),
      },
    ],
  })
  const [busy, setBusy] = useState(false)
  const [attempted] = useState(() => new WeakSet<File>())
  const upload: ChatUpload = async (file, { signal, onProgress }) => {
    for (let percent = 10; percent <= 100; percent += 10) {
      await new Promise((resolve) => setTimeout(resolve, 150))
      signal.throwIfAborted()
      onProgress(percent)
      if (percent === 50 && !attempted.has(file)) {
        attempted.add(file)
        throw Error('Simulated upload failure')
      }
    }
    return 'demo-' + file.name
  }
  return (
    <Stack>
      <ChatComposer
        value={draft}
        onChange={setDraft}
        accept="image/*,.txt"
        maxFiles={2}
        upload={upload}
        busy={busy}
        onStop={() => setBusy(false)}
        onSend={() => setBusy(true)}
      />
      <Hint role="status">
        {busy
          ? t('正在模拟生成，点停止可继续编辑。', 'Simulating a response. Press Stop to edit again.')
          : t(
              '选择图片或 TXT 文件试用。点击缩略图可预览图片。首次上传会模拟失败，点击重试即可完成。文件仅保留在本地。',
              'Choose an image or TXT file. Select the thumbnail to preview an image. The first upload simulates a failure. Retry to finish. Files stay on this device.',
            )}
      </Hint>
    </Stack>
  )
}
```

#### Custom single-line input

[Live example](https://ui.eavilo.com/?lang=en#/components/chat-composer/custom)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/chat-composer.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { useRef, useState } from 'react'
import { ChatComposer, Hint, Input, Stack, useLocale, type ChatDraft } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const field = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState<ChatDraft>({ text: '' })
  const [preview, setPreview] = useState('')
  return (
    <Stack>
      <ChatComposer
        value={draft}
        onChange={setDraft}
        maxLength={80}
        label={t('一句话描述需求', 'Short request')}
        placeholder={t('输入一句话，按回车发送…', 'Type a short request and press Enter…')}
        renderInput={({ text, label, onChange, onSend, ...props }) => (
          <Input
            {...props}
            ref={field}
            aria-label={label}
            value={text}
            onChange={(event) => onChange(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.keyCode === 229) return
              event.preventDefault()
              if (!event.repeat) onSend()
            }}
          />
        )}
        onSend={({ text, files }) => {
          setPreview([text, ...(files ?? []).map((file) => file.name)].filter(Boolean).join(' · '))
          setDraft({ text: '' })
          field.current?.focus({ preventScroll: true })
        }}
      />
      <Hint role="status">
        {preview
          ? t('本地预览 · ', 'Local preview · ') + preview
          : t('文字和附件只在本机预览。', 'Text and attachments stay on this device.')}
      </Hint>
    </Stack>
  )
}
```

<a id="select"></a>

### Select

Choose a room, level or language with native options or a controlled picker.

Use option children and onChange for native fields. For a popup supply options, label, value and onValueChange. Set placement="replace" to open over the trigger without shifting nearby controls. Use arrows to browse, Enter to choose and Escape to cancel.

Accepts common `select` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | — | Field name for form submission. |
| `value` | `string \| string[]` | — | Use a single string for the controlled picker. |
| `options` | `readonly SelectOption[]` | — | Items with label, value and optional lang or disabled. Enables the controlled picker. |
| `placement` | `'below' \| 'replace'` | `'below'` | Place the list below or over the trigger. It can open upward near an edge. |
| `onValueChange` | `(value: string) => void` | — | Called when a different option is committed. |
| `label` | `string` | — | Accessible name for the picker and its trigger. |
| `icon` | `LucideIcon` | — | Optional icon on the picker trigger. |
| `compact` | `boolean` | `false` | Show just the trigger icon. |
| `className` | `string` | — | Extra class on the root element. |
| `multiple` | `boolean` | `false` | Allow multiple choices. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `onChange` | `ChangeEventHandler<HTMLSelectElement>` | — | Read the selection from currentTarget. |
| `children` | `ReactNode` | — | Use option or optgroup elements for a native field. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/select)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Select, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [room, choose] = useState('living')
  return (
    <Select
      aria-label={t('选择房间', 'Choose room')}
      value={room}
      onChange={(e) => choose(e.currentTarget.value)}
    >
      <option value="living">{t('客厅', 'Living room')}</option>
      <option value="study">{t('书房', 'Study')}</option>
      <option value="bed">{t('卧室', 'Bedroom')}</option>
    </Select>
  )
}
```

#### In-place picker

[Live example](https://ui.eavilo.com/?lang=en#/components/select/replace)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Layers } from 'lucide-react'
import { Select, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [floor, setFloor] = useState('1')
  return (
    <Select
      label={t('楼层', 'Level')}
      icon={Layers}
      placement="replace"
      value={floor}
      onValueChange={setFloor}
      options={[
        { value: '1', label: t('一层', 'Ground floor') },
        { value: '2', label: t('二层', 'Upper floor') },
        { value: 'roof', label: t('屋顶', 'Roof'), disabled: true },
      ]}
    />
  )
}
```

<a id="choice"></a>

### Choice

Select a plan or file format, or trigger a one-time action with a full-width button.

Keep the selected value in the parent. Set active for selectable options and omit it for one-time actions.

Accepts common `button` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | — | Highlight the current option. Omit to leave aria-pressed unset. |
| `onClick` | `MouseEventHandler` | — | Respond to a click or keyboard activation. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `children` | `ReactNode` | — | Text, icons or both. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/choice)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useState } from 'react'
import { Box, Check, FileJson } from 'lucide-react'
import { Choice, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [model, select] = useState(false)
  return (
    <Stack role="group" aria-label={t('导出格式', 'Export format')} style={{ gap: 8 }}>
      <Choice active={!model} onClick={() => select(false)}>
        <FileJson size={18} />
        {t('住宅工程', 'Project')}
        {!model && <Check size={16} />}
      </Choice>
      <Choice active={model} onClick={() => select(true)}>
        <Box size={18} />
        {t('三维模型', '3D model')}
        {model && <Check size={16} />}
      </Choice>
    </Stack>
  )
}
```

<a id="checkbox"></a>

### Checkbox

Select independent options, such as devices to include in a routine.

Wrap text and input in a label to extend the click target. Read checked for the selection.

Accepts common `input` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | — | Field name for form submission. |
| `checked` | `boolean` | — | Controlled selection. |
| `defaultChecked` | `boolean` | `false` | Initial uncontrolled selection. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `onChange` | `ChangeEventHandler<HTMLInputElement>` | — | Read the current value from the event. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/checkbox)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { Checkbox, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Inline>
      <label className="row">
        <Checkbox defaultChecked />
        {t('灯光', 'Lights')}
      </label>
      <label className="row">
        <Checkbox />
        {t('窗帘', 'Blinds')}
      </label>
    </Inline>
  )
}
```

<a id="toggle"></a>

### Toggle

Switch between on and off in a compact space.

Use label to name what the switch controls. When on, the thumb sits on the right and a short lime line appears on the left. Tap or press Space to toggle. Dragging calls onChange only when you release past the midpoint. Drag back or press Escape to cancel.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Give the control an accessible name. |
| `checked` | `boolean` | Required | Current switch state. |
| `onChange` | `(next: boolean) => void` | Required | Receive the next switch state. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `aria-describedby` | `string` | — | Reference the ID of the element containing instructions for screen reader users. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/toggle)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Inline, Toggle, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [lights, setLights] = useState(true)
  const [fan, setFan] = useState(false)
  return (
    <Inline style={{ gap: 18 }}>
      <Toggle label={t('顶灯', 'Ceiling light')} checked={lights} onChange={setLights} />
      <Toggle label={t('风扇', 'Fan')} checked={fan} onChange={setFan} />
      <Toggle label={t('离线设备', 'Offline device')} disabled checked={false} onChange={() => {}} />
    </Inline>
  )
}
```

<a id="switch"></a>

### Setting switch `Switch`

Align a visible setting name with a switch in an inspector.

Tap the switch or press Space. You can also drag right to turn it on or left to turn it off. Release past the midpoint to switch. Drag back or press Escape to cancel. A short lime line appears to the left of the thumb when on. Use Toggle alone if you already have a label.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Name shown to the user. |
| `on` | `boolean` | Required | Whether the device is on. |
| `change` | `(next: boolean) => void` | Required | Receive the next state. |
| `aria-describedby` | `string` | — | Reference the ID of the element containing instructions for screen reader users. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/switch)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useId, useState } from 'react'
import { Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, change] = useState(true)
  const hint = useId()
  return (
    <div>
      <Switch label={t('智能吸附', 'Snapping')} on={on} change={change} aria-describedby={hint} />
      <small id={hint}>{t('拖动时自动对齐。', 'Align objects as you drag.')}</small>
    </div>
  )
}
```

<a id="slider"></a>

### Slider

Adjust a value with a glass thumb or a filled bar. Choose a height and a solid, gradient or animated background.

Tap, drag or use the arrow keys. Read currentTarget.valueAsNumber for the numeric value. Press and hold to turn the white thumb into a clear lens. The track bends at the edges in browsers that support refraction. The thumb springs back on release and stays the same size with reduced motion. For filled, pair a dark track with a light fill. To reverse the contrast, set --slider-text and --slider-fill-text on a parent for the icon and reading over each surface.

Accepts common `input` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'glass' \| 'filled'` | `glass` | Glass thumb or filled bar. |
| `dir` | `'ltr' \| 'rtl'` | — | With rtl, the minimum is on the right. Drag left or press the left arrow to increase the value. |
| `height` | `number \| string` | `8px / 52px` | Height of the glass track or the entire filled bar, in pixels or a CSS length. Glass keeps a minimum hit area. |
| `background` | `string` | — | CSS background for the whole track. With a custom background, glass shows the value by thumb position alone. |
| `fillBackground` | `string` | — | CSS background for the selected portion of a filled bar, such as a color or gradient. |
| `animated` | `boolean` | `false` | Pan the gradient horizontally. Motion stops when disabled or when reduced motion or forced colors are active. |
| `icon` | `LucideIcon` | — | Icon inside the filled bar. |
| `formatValue` | `(value: number) => string` | — | Format the filled reading. Appends % by default. |
| `value` | `string \| number` | — | Controlled value. |
| `min` | `string \| number` | `0` | Lower bound. |
| `max` | `string \| number` | `100` | Upper bound. |
| `step` | `string \| number` | `1` | Step size or any. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `onChange` | `ChangeEventHandler<HTMLInputElement>` | — | Read the current value from the event. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/slider)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Sun } from 'lucide-react'
import { Slider, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, set] = useState(68)
  return (
    <Slider
      variant="filled"
      icon={Sun}
      aria-label={t('亮度', 'Brightness')}
      value={value}
      onChange={(e) => set(e.currentTarget.valueAsNumber)}
    />
  )
}
```

#### Glass thumb

[Live example](https://ui.eavilo.com/?lang=en#/components/slider/glass)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { Inline, Slider, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, set] = useState(68)
  return (
    <Inline style={{ gap: 12 }}>
      <Volume2 size={17} aria-hidden />
      <Slider
        variant="glass"
        aria-label={t('音量', 'Volume')}
        value={value}
        min={0}
        max={100}
        onChange={(e) => set(e.currentTarget.valueAsNumber)}
      />
      <output className="numeric" style={{ minWidth: '5ch', textAlign: 'end' }}>
        {value}%
      </output>
    </Inline>
  )
}
```

#### Background and height

[Live example](https://ui.eavilo.com/?lang=en#/components/slider/background)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Sun } from 'lucide-react'
import { Segments, Slider, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [mode, setMode] = useState('flow')
  const [value, setValue] = useState(64)
  const light =
    mode === 'solid'
      ? 'var(--aqua)'
      : 'linear-gradient(105deg, var(--blue), var(--aqua), var(--lime3), var(--amber))'
  const dark = mode === 'solid' ? '#234744' : 'linear-gradient(105deg, #263758, #255754, #574125)'
  return (
    <Stack>
      <Segments
        style={{ alignSelf: 'center' }}
        aria-label={t('背景效果', 'Background effect')}
        value={mode}
        onValueChange={setMode}
        options={[
          { value: 'solid', label: t('纯色', 'Solid') },
          { value: 'gradient', label: t('渐变', 'Gradient') },
          { value: 'flow', label: t('流动', 'Flow') },
        ]}
      />
      <Slider
        aria-label={t('亮度（透明滑块）', 'Brightness (glass)')}
        height="0.75rem"
        background={light}
        animated={mode === 'flow'}
        value={value}
        onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
      />
      <Slider
        aria-label={t('亮度（填充条）', 'Brightness (filled)')}
        variant="filled"
        icon={Sun}
        height={60}
        background={dark}
        fillBackground={light}
        animated={mode === 'flow'}
        value={value}
        onChange={(e) => setValue(e.currentTarget.valueAsNumber)}
      />
    </Stack>
  )
}
```

#### Right to left

[Live example](https://ui.eavilo.com/?lang=en#/components/slider/direction)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { RangeField, Slider, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, set] = useState(30)
  const label = t('从右侧收起的宽度', 'Width from the right')
  const props = {
    dir: 'rtl',
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(e.currentTarget.valueAsNumber),
  }
  return (
    <Stack>
      <RangeField label={label} value={value + '%'}>
        <Slider {...props} aria-label={label} aria-valuetext={value + '%'} />
      </RangeField>
      <Slider {...props} variant="filled" aria-label={t('填充宽度', 'Fill width')} />
    </Stack>
  )
}
```

<a id="split-slider"></a>

### Split slider `SplitSlider`

Adjust two percentages independently on a single track. Choose where the two sides meet and which way the values increase.

Values increase toward the divider by default. For curtains, enable outward to go from 0% open at the divider to 100% open at each outer edge. Tap a side to adjust it, press Tab to switch thumbs and use the arrow keys for fine adjustments. Each side accepts its own step and aria-label.

Accepts common `span` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `left` | `SplitSliderSideProps` | Required | Percentage value and onChange handler for the left side. |
| `right` | `SplitSliderSideProps` | Required | Percentage value and onChange handler for the right side. |
| `center` | `number` | `50` | Divider position as a percentage from the left. Each side keeps at least 56 px of drag space when available. |
| `outward` | `boolean` | `false` | Increase values and extend the fill from the divider toward the outer edges. |
| `height` | `number \| string` | `8px` | Track height in pixels or a CSS length. |
| `aria-label` | `string` | — | Accessible name for the group of two thumbs. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/split-slider)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { SplitSlider, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [left, setLeft] = useState(80)
  const [right, setRight] = useState(35)
  return (
    <SplitSlider
      aria-label={t('左右进度', 'Left and right progress')}
      left={{ value: left, onChange: (e) => setLeft(e.currentTarget.valueAsNumber) }}
      right={{ value: right, onChange: (e) => setRight(e.currentTarget.valueAsNumber) }}
    />
  )
}
```

#### Curtain opening

[Live example](https://ui.eavilo.com/?lang=en#/components/split-slider/outward)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { RangeField, Slider, SplitSlider, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [center, setCenter] = useState(35)
  const [left, setLeft] = useState(80)
  const [right, setRight] = useState(35)
  const label = t('中心点', 'Meeting point')
  return (
    <Stack>
      <RangeField label={label} value={center + '%'}>
        <Slider
          aria-label={label}
          aria-valuetext={center + '%'}
          min={1}
          max={99}
          value={center}
          onChange={(e) => setCenter(e.currentTarget.valueAsNumber)}
        />
      </RangeField>
      <SplitSlider
        aria-label={t('窗帘开度', 'Curtain opening')}
        center={center}
        outward
        left={{ value: left, onChange: (e) => setLeft(e.currentTarget.valueAsNumber) }}
        right={{ value: right, onChange: (e) => setRight(e.currentTarget.valueAsNumber) }}
      />
    </Stack>
  )
}
```

<a id="num"></a>

### Number field `Num`

Edit dimensions or angles and commit on blur or Enter.

For mm, value and change use meters. Limits and step use millimeters. Other units pass through unchanged. Escape restores the old value.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Name shown to the user. |
| `value` | `number` | Required | Value in model units. |
| `change` | `(next: number) => void` | Required | Validated, bounded and converted value. |
| `unit` | `string` | `mm` | Unit shown in the field. |
| `min` | `number` | `-500000` | Minimum displayed value. |
| `max` | `number` | `500000` | Maximum displayed value. |
| `step` | `number` | `10` | Step in display units. |
| `disabled` | `boolean` | `false` | Disable interaction. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/num)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useState } from 'react'
import { Num, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [height, set] = useState(2.8)
  return (
    <Num label={t('层高', 'Floor height')} value={height} min={1800} max={6000} unit="mm" change={set} />
  )
}
```

#### Angle limits

[Live example](https://ui.eavilo.com/?lang=en#/components/num/angle)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useState } from 'react'
import { Num, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [angle, set] = useState(30)
  return (
    <Num
      label={t('旋转角度', 'Rotation')}
      value={angle}
      min={-180}
      max={180}
      step={15}
      unit="°"
      change={set}
    />
  )
}
```

<a id="text-field"></a>

### Text field `TextField`

Rename a room or item and commit when editing ends.

The input accepts up to 60 characters. Blur or Enter trims whitespace and commits changes. Escape reverts the draft.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Name shown to the user. |
| `value` | `string` | Required | Last committed text. |
| `placeholder` | `string` | — | Hint shown when empty. |
| `change` | `(value: string) => void` | Required | Commit the edited value. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/text-field)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { TextField, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, change] = useState(t('阅读角', 'Reading nook'))
  return <TextField label={t('物品名称', 'Object name')} value={value} change={change} />
}
```

<a id="color-input"></a>

### Color input `ColorInput`

Open the system color picker to choose a custom device or material color.

Prefer six-digit hexadecimal values. The native picker follows the operating system.

Accepts common `input` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | Controlled color, such as #edce91. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `onChange` | `ChangeEventHandler<HTMLInputElement>` | — | Read the current value from the event. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/color-input)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { ColorInput, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, change] = useState('#edce91')
  return (
    <Inline>
      <ColorInput
        aria-label={t('自选颜色', 'Custom color')}
        value={value}
        onChange={(e) => change(e.currentTarget.value)}
      />
      <output className="numeric">{value.toUpperCase()}</output>
    </Inline>
  )
}
```

<a id="color-picker"></a>

### Color picker `ColorPicker`

Adjust color and vividness with the sliders or select the swatch to open the system color picker. Expand “Fine-tune color” to see the hue angle and enter a color code.

Pass #rrggbb. Fine-tuning starts collapsed. Type six hex digits with or without #. Enter or blur commits the color. Escape or invalid input restores the previous value. The color bands remain visible through the pressed thumbs. The sliders preserve HSV value and remember hue through gray. Increasing vividness from black starts at full value.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | Required | Current hexadecimal color. |
| `onChange` | `(color: string) => void` | Required | Receive a lowercase #rrggbb string. |
| `disabled` | `boolean` | `false` | Disable interaction. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/color-picker)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useState } from 'react'
import { ColorPicker, Stack, Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [color, setColor] = useState('#ff8000')
  const [disabled, setDisabled] = useState(false)
  return (
    <Stack>
      <ColorPicker value={color} onChange={setColor} disabled={disabled} />
      <Switch label={t('禁用', 'Disabled')} on={disabled} change={setDisabled} />
    </Stack>
  )
}
```

<a id="swatches"></a>

### Swatches

Choose a preset material swatch or pick a custom color.

An outline marks the selected color. Presets commit immediately. Custom colors commit on blur. Give each preset a unique value.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string` | Required | Selected hexadecimal value. |
| `colors` | `readonly string[]` | `palette` | Defaults to 12 material colors. |
| `change` | `(value: string) => void` | Required | Commit the edited value. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/swatches)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useState } from 'react'
import { Swatches } from '@eavilo/ui'

export default function Example() {
  const [color, change] = useState('#52766e')
  return <Swatches color={color} change={change} />
}
```

#### Custom palette

[Live example](https://ui.eavilo.com/?lang=en#/components/swatches/custom)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useState } from 'react'
import { Swatches } from '@eavilo/ui'
const colors = ['#efddc9', '#e3bd9c', '#c8a78b', '#99806c', '#957257', '#694d3a']
export default function Example() {
  const [color, set] = useState(colors[2])
  return <Swatches color={color} colors={colors} change={set} />
}
```

## Layout

<a id="inline"></a>

### Inline

Align a row of controls vertically with an 8 px gap.

Use between to separate the two ends. Allow wrapping when content could overflow on small screens.

Accepts common `div` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `between` | `boolean` | `false` | Distribute items across the row. |
| `children` | `ReactNode` | Required | Content inside the container. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/inline)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { LampDesk } from 'lucide-react'
import { Inline, Toggle, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, set] = useState(true)
  const name = t('阅读灯', 'Reading light')
  return (
    <Inline between>
      <Inline>
        <LampDesk size={18} />
        {name}
      </Inline>
      <Toggle checked={on} label={name} onChange={set} />
    </Inline>
  )
}
```

<a id="stack"></a>

### Stack

Stack form fields or settings with a 16 px gap.

Use as="fieldset" with disabled to disable nested form controls as a group.

Accepts common `div / fieldset` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `as` | `'div' \| 'fieldset'` | `'div'` | Choose the root element. |
| `disabled` | `boolean` | `false` | Available for fieldsets only. |
| `children` | `ReactNode` | Required | Content inside the container. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/stack)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useState } from 'react'
import { Stack, Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [grid, setGrid] = useState(true)
  const [dims, setDims] = useState(false)
  return (
    <Stack>
      <Switch label={t('显示网格', 'Grid')} on={grid} change={setGrid} />
      <Switch label={t('尺寸标注', 'Dimensions')} on={dims} change={setDims} />
    </Stack>
  )
}
```

<a id="surface"></a>

### Surface

Apply the shared elevated surface, shadow and radius to panels or toolbars.

Set padding to suit the content. RollingNumber rolls and settles the zoom digits while the percent sign stays upright. Group toolbar tooltips with data-tools.

Accepts common `div` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | Required | Content inside the container. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `CSSProperties` | — | Additional inline styles. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/surface)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Icon, Inline, RollingNumber, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [zoom, set] = useState(100)
  return (
    <Surface style={{ padding: 4 }}>
      <Inline data-tools>
        <Icon
          icon={Minus}
          label={t('缩小', 'Zoom out')}
          disabled={zoom <= 50}
          onClick={() => set(zoom - 10)}
        />
        <output className="numeric" style={{ minWidth: '5ch', textAlign: 'center' }}>
          <RollingNumber value={zoom} suffix="%" />
        </output>
        <Icon
          icon={Plus}
          label={t('放大', 'Zoom in')}
          disabled={zoom >= 200}
          onClick={() => set(zoom + 10)}
        />
      </Inline>
    </Surface>
  )
}
```

<a id="scrollbar"></a>

### Scrollbar

By default, a thin thumb appears when the pointer enters the scrollable area and hides when it leaves. It takes up no layout space. Move near the edge to widen the thumb and reveal the track. The thumb darkens during a drag and stays visible even outside the area.

Place Scrollbar last in a size-constrained container with overflow: auto. Give the container an accessible name and tabIndex={0} for keyboard scrolling. For the whole document, mount it once at the app root with page enabled. The wide table uses visibility="always" only on the inner scrollbar. It stays at the bottom of the visible rows to show that more columns are available.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `page` | `boolean` | `false` | Follow document scrolling. By default the scrollbar follows its parent element. |
| `visibility` | `'hover' \| 'always' \| 'scroll' \| 'system'` | `'hover'` | Use hover to show the bar on pointer entry and briefly during keyboard or touch scrolling. Use always to keep it visible whenever content overflows. Use scroll to show it on scroll or edge hover. The system mode uses always when native scrollbars reserve space and scroll otherwise. |
| `minThumbSize` | `number` | `24` | Minimum thumb length in pixels. Short tracks still leave room to drag. |
| `maxThumbRatio` | `number` | `0.6` | Cap the fraction of the track covered by the thumb when content barely overflows. The minimum length takes priority. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/scrollbar)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { Row, Scrollbar, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const rooms = [
    [t('客厅', 'Living room'), '26.8'],
    [t('餐厅', 'Dining room'), '12.0'],
    [t('主卧', 'Main bedroom'), '17.5'],
    [t('书房', 'Study'), '10.2'],
    [t('厨房', 'Kitchen'), '8.4'],
    [t('阳台', 'Balcony'), '5.6'],
  ]
  return (
    <Surface
      role="region"
      aria-label={t('房间面积', 'Room areas')}
      tabIndex={0}
      style={{ maxHeight: 120, overflowY: 'auto', padding: '8px 20px' }}
    >
      {rooms.map(([name, area]) => (
        <Row key={name} title={name}>
          <span className="numeric">{area} m²</span>
        </Row>
      ))}
      <Scrollbar />
    </Surface>
  )
}
```

#### Horizontal scrolling

[Live example](https://ui.eavilo.com/?lang=en#/components/scrollbar/horizontal)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { Scrollbar, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const readings = [
    { room: t('客厅', 'Living room'), values: [20, 19, 20, 22, 24, 25, 23, 22] },
    { room: t('餐厅', 'Dining room'), values: [21, 20, 21, 22, 23, 24, 23, 22] },
    { room: t('厨房', 'Kitchen'), values: [20, 19, 21, 24, 26, 23, 26, 22] },
    { room: t('主卧', 'Main bedroom'), values: [21, 21, 22, 23, 24, 24, 23, 21] },
    { room: t('书房', 'Study'), values: [19, 18, 19, 22, 24, 24, 23, 22] },
    { room: t('客卧', 'Guest room'), values: [18, 17, 18, 20, 21, 22, 21, 19] },
    { room: t('阳台', 'Balcony'), values: [16, 15, 16, 22, 26, 27, 24, 21] },
  ]
  return (
    <Surface
      role="region"
      aria-label={t('室温记录', 'Temperature log')}
      tabIndex={0}
      style={{ width: '100%', maxHeight: 180, overflowY: 'auto' }}
    >
      <div
        role="group"
        aria-label={t('按时间查看', 'Browse by time')}
        tabIndex={0}
        style={{ overflowX: 'auto', paddingBottom: 12, outlineOffset: -2 }}
      >
        <table
          className="numeric"
          style={{
            width: 832,
            tableLayout: 'fixed',
            borderSpacing: '20px 12px',
            textAlign: 'center',
            fontSize: 'var(--sm)',
          }}
        >
          <thead>
            <tr>
              <th scope="col" style={{ width: 112 }}>
                {t('房间', 'Room')}
              </th>
              {['00', '03', '06', '09', '12', '15', '18', '21'].map((hour) => (
                <th key={hour} scope="col">
                  {hour}:00
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {readings.map(({ room, values }) => (
              <tr key={room}>
                <th scope="row">{room}</th>
                {values.map((value, i) => (
                  <td className="muted" key={i}>
                    {value} °C
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <Scrollbar visibility="always" />
      </div>
      <Scrollbar />
    </Surface>
  )
}
```

<a id="row"></a>

### Property row `Row`

Pair a property name with a value or control on the same row.

The title is visible text. Give an interactive child its own label or aria-label.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | Required | Property name on the left. |
| `children` | `ReactNode` | Required | Content inside the container. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/row)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { Row, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Row title={t('套内面积', 'Net area')}>
      <span className="numeric">92.6 m²</span>
    </Row>
  )
}
```

<a id="fold"></a>

### Collapsible section `Fold`

Group related content under a collapsible heading with an optional count.

The button exposes aria-expanded. Children unmount on collapse, so store persistent edits in the parent.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Name shown to the user. |
| `count` | `number` | — | Number alongside the title. |
| `initial` | `boolean` | `false` | Expand on first mount. |
| `children` | `ReactNode` | Required | Content inside the container. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/fold)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { Fold, Row, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Fold label={t('房间', 'Rooms')} count={2} initial>
      <Row title={t('客厅', 'Living room')}>31 m²</Row>
      <Row title={t('卧室', 'Bedroom')}>18 m²</Row>
    </Fold>
  )
}
```

## Navigation

<a id="segments"></a>

### Segments

Group mutually exclusive views such as plan, model and split view.

Give each option a unique value, a label with text or icons and an optional disabled flag. Name icon-only options with aria-label. The selected option shows lime green text and icons on a translucent white background. Text and icons keep their shape when you tap. The glass expands slightly when you tap the selected option, more when you tap another option and most when you press and hold or drag. As you drag, only the parts of the text and icons under the glass turn lime green. Strokes bend outward near the rim. The top and bottom edges of the track curve inward under the glass. Each curve softens at both ends and stays sharp in the middle. Release to select or press Escape to cancel. You can also use the arrow keys, Home and End.

Accepts common `div` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `aria-label` | `string` | — | Accessible name of the group. |
| `options` | `readonly SegmentOption<V>[]` | Required | Ordered options accepting native button attributes. |
| `value` | `V` | Required | The value of the selected option. |
| `onValueChange` | `(value: V) => void` | Required | Receives the newly selected value. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/segments)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Box, PanelsLeftBottom, Columns2 } from 'lucide-react'
import { Segments, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [mode, setMode] = useState('3D')
  return (
    <Segments
      aria-label={t('视图模式', 'View mode')}
      value={mode}
      onValueChange={setMode}
      options={[
        {
          value: '2D',
          label: (
            <>
              <PanelsLeftBottom size={15} />
              2D
            </>
          ),
        },
        {
          value: '3D',
          label: (
            <>
              <Box size={15} />
              3D
            </>
          ),
        },
        { value: 'split', label: <Columns2 size={15} />, 'aria-label': t('分屏', 'Split view') },
      ]}
    />
  )
}
```

#### Text only

[Live example](https://ui.eavilo.com/?lang=en#/components/segments/text)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Segments, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [source, setSource] = useState('mine')
  return (
    <Segments
      aria-label={t('资产来源', 'Asset source')}
      value={source}
      onValueChange={setSource}
      options={[
        { value: 'mine', label: t('我的', 'Mine') },
        { value: 'built-in', label: t('内置', 'Built-in') },
      ]}
    />
  )
}
```

<a id="pop"></a>

### Popover `Pop`

Open a menu or short list of choices below or over its trigger.

Use placement="replace" for short menus such as a scene switcher. If nearby controls or the button label need to stay visible, keep the default dropdown and make sure its container does not clip it. Call close() after choosing. Clicking or focusing outside the menu or pressing Escape also closes it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `button` | `(open: boolean) => ReactNode` | Required | Render the trigger using the open state. |
| `children` | `ReactNode \| ((close: () => void) => ReactNode)` | Required | Use a render function to receive close. |
| `placement` | `'below' \| 'replace'` | `'below'` | The menu opens below the button by default. With replace, it covers the button without shifting nearby controls and can open upward when space is limited. |
| `side` | `'start' \| 'end'` | `'end'` | Align with the start or end of the trigger. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/pop)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Layers, Check } from 'lucide-react'
import { MenuButton, MenuItem, Pop, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [floor, choose] = useState(1)
  const name = (n: number) => t('第 ' + n + ' 层', 'Floor ' + n)
  return (
    <Pop
      side="start"
      button={(open) => <MenuButton expanded={open} icon={Layers} label={name(floor)} />}
    >
      {(close) =>
        [1, 2, 3].map((n) => (
          <MenuItem
            key={n}
            onClick={() => {
              choose(n)
              close()
            }}
          >
            {name(n)} {n === floor && <Check size={15} />}
          </MenuItem>
        ))
      }
    </Pop>
  )
}
```

#### In-place menu

[Live example](https://ui.eavilo.com/?lang=en#/components/pop/replace)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { BookOpen, Check, Clapperboard, Moon } from 'lucide-react'
import { MenuButton, MenuItem, Pop, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [scene, choose] = useState(0)
  const scenes = [
    { icon: BookOpen, label: t('阅读', 'Reading') },
    { icon: Clapperboard, label: t('观影', 'Movie') },
    { icon: Moon, label: t('晚安', 'Bedtime') },
  ]
  return (
    <Pop placement="replace" button={(open) => <MenuButton {...scenes[scene]} expanded={open} />}>
      {(close) =>
        scenes.map(({ icon: Icon, label }, i) => (
          <MenuItem
            key={i}
            aria-pressed={i === scene}
            onClick={() => {
              choose(i)
              close()
            }}
          >
            <Icon size={16} aria-hidden />
            {label}
            {i === scene && <Check size={15} aria-hidden />}
          </MenuItem>
        ))
      }
    </Pop>
  )
}
```

#### Open a dialog

[Live example](https://ui.eavilo.com/?lang=en#/components/pop/dialog)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { MenuButton, MenuItem, Pop, Dialog, Input, useLocale } from '@eavilo/ui'
import { PenLine } from 'lucide-react'
export default function Example() {
  const { t } = useLocale()
  const [open, show] = useState(false)
  const [text, set] = useState('')
  const title = t('重命名', 'Rename')
  return (
    <>
      <Pop
        button={(expanded) => (
          <MenuButton expanded={expanded} label={text || t('我的家庭', 'My household')} />
        )}
      >
        {(close) => (
          <MenuItem
            onClick={() => {
              close()
              show(true)
            }}
          >
            <PenLine size={16} />
            {title}
          </MenuItem>
        )}
      </Pop>
      {open && (
        <Dialog title={title} onClose={() => show(false)}>
          <Input
            data-autofocus
            aria-label={title}
            value={text}
            maxLength={20}
            onChange={(e) => set(e.currentTarget.value)}
          />
        </Dialog>
      )}
    </>
  )
}
```

<a id="menu-button"></a>

### Menu button `MenuButton`

Show the current menu label, icon and expansion indicator.

Use as the button of Pop. Pass the open state to expanded. A long name is truncated with its full title available.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Name shown to the user. |
| `expanded` | `boolean` | Required | Maps to aria-expanded. |
| `icon` | `LucideIcon` | — | Leading icon. |
| `extra` | `ReactNode` | — | Additional content after the label. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/menu-button)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Check, House } from 'lucide-react'
import { MenuButton, MenuItem, Pop, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [home, choose] = useState(0)
  const homes = [t('栖木公寓', 'Grove Apartment'), t('湖畔小屋', 'Lake House')]
  return (
    <Pop
      placement="replace"
      side="start"
      button={(open) => <MenuButton icon={House} label={homes[home]} expanded={open} />}
    >
      {(close) =>
        homes.map((name, i) => (
          <MenuItem
            key={i}
            aria-pressed={i === home}
            onClick={() => {
              choose(i)
              close()
            }}
          >
            {name}
            {i === home && <Check size={15} aria-hidden />}
          </MenuItem>
        ))
      }
    </Pop>
  )
}
```

<a id="menu-item"></a>

### Menu item `MenuItem`

Provide a full-width menu action with an optional leading icon.

The default type is button. To dismiss a popover after selection, call the close function from Pop in onClick.

Accepts common `button` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onClick` | `MouseEventHandler` | — | Respond to a click or keyboard activation. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `children` | `ReactNode` | — | Text, icons or both. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/menu-item)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Star, Check } from 'lucide-react'
import { MenuItem, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [saved, save] = useState(false)
  return (
    <Surface style={{ padding: 6 }}>
      <MenuItem aria-pressed={saved} onClick={() => save(!saved)}>
        {saved ? <Check size={16} /> : <Star size={16} />}
        {saved ? t('已收藏', 'Saved') : t('加入收藏', 'Add to favorites')}
      </MenuItem>
    </Surface>
  )
}
```

<a id="tree-item"></a>

### Object row `TreeItem`

Show a room, furnishing or device with a measurement or status on the right.

Click to select. Optionally handle onDoubleClick to locate an item. Manage hierarchy in a panel or Fold. Omit active for a detail link.

Accepts common `button` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | — | Mark the selected row. Omit for a regular action button. |
| `onClick` | `MouseEventHandler` | — | Respond to a click or keyboard activation. |
| `onDoubleClick` | `MouseEventHandler` | — | Notify the caller on double click. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `children` | `ReactNode` | — | Text, icons or both. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/tree-item)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css`

```tsx
import { useState } from 'react'
import { Bed, Sofa, Utensils } from 'lucide-react'
import { TreeItem, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [selected, select] = useState(0)
  const rooms = [
    { icon: Sofa, name: t('客厅', 'Living room'), area: '26.8' },
    { icon: Utensils, name: t('餐厅', 'Dining room'), area: '12.0' },
    { icon: Bed, name: t('卧室', 'Bedroom'), area: '17.5' },
  ]
  return (
    <div role="group" aria-label={t('房间', 'Rooms')}>
      {rooms.map(({ icon: Glyph, name, area }, index) => (
        <TreeItem key={index} active={selected === index} onClick={() => select(index)}>
          <Glyph size={16} />
          <span className="ellipsis" title={name}>
            {name}
          </span>
          <small className="numeric">{area} m²</small>
        </TreeItem>
      ))}
    </div>
  )
}
```

<a id="focus-panel"></a>

### Focus panel `FocusPanel`

Move focus to an auxiliary panel on open and back to its trigger on close.

The surrounding page stays interactive. Escape requests closure. Use Dialog when interaction with the background must be blocked.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Give the control an accessible name. |
| `close` | `() => void` | Required | Unmount the panel when dismissal is requested. |
| `className` | `string` | Required | Layout and styling class on the aside. |
| `children` | `ReactNode` | Required | Content inside the container. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/focus-panel)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { PanelRight, X } from 'lucide-react'
import { Button, FocusPanel, Icon, Inline, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [open, set] = useState(false)
  const title = t('属性面板', 'Inspector')
  const close = () => set(false)
  return (
    <div>
      <Button type="button" aria-expanded={open} onClick={() => set(!open)}>
        <PanelRight size={16} />
        {title}
      </Button>
      {open && (
        <FocusPanel close={close} label={title} className="surface">
          <Inline between style={{ paddingInline: 8 }}>
            {t('客厅', 'Living room')}
            <Icon icon={X} label={t('关闭', 'Close')} onClick={close} />
          </Inline>
        </FocusPanel>
      )}
    </div>
  )
}
```

## Feedback

<a id="rolling-number"></a>

### Rolling number `RollingNumber`

Digits roll up on increases and down on decreases, then settle with a small rebound.

Keep units in suffix. Only changed digits move when the format stays the same. The first render and reduced motion show the value immediately.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | Required | Current reading. |
| `suffix` | `string` | — | Stationary unit such as ° or %. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/rolling-number)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Icon, Inline, RollingNumber, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [speed, set] = useState(29)
  return (
    <Inline data-tools>
      <Icon
        icon={Minus}
        label={t('降低风速', 'Lower fan speed')}
        disabled={speed === 0}
        onClick={() => set(speed - 1)}
      />
      <output style={{ minWidth: '5ch', textAlign: 'center', fontSize: '1.25rem' }}>
        <RollingNumber value={speed} suffix="%" />
      </output>
      <Icon
        icon={Plus}
        label={t('提高风速', 'Raise fan speed')}
        disabled={speed === 100}
        onClick={() => set(speed + 1)}
      />
    </Inline>
  )
}
```

<a id="dialog"></a>

### Dialog

Collect a short input or confirm an important action in a modal window.

Mount conditionally and add data-autofocus to the initial control. Escape, backdrop clicks and the close button call onClose. For nested dialogs, Escape closes only the top dialog and returns focus to its trigger.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | Required | Dialog heading and accessible name. |
| `subtitle` | `string` | — | Description under the title. |
| `onClose` | `() => void` | Required | Dismiss the dialog in the parent. |
| `children` | `ReactNode` | Required | Content inside the container. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/dialog)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, Dialog, DialogActions, Input, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [open, set] = useState(false)
  const [name, save] = useState('')
  const close = () => set(false)
  return (
    <>
      <Button type="button" onClick={() => set(true)}>
        <Plus size={16} />
        {name || t('新建家庭', 'New home')}
      </Button>
      {open && (
        <Dialog title={t('家庭信息', 'Home details')} onClose={close}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              save(String(new FormData(e.currentTarget).get('home')).trim())
              close()
            }}
          >
            <label>
              {t('家庭名称', 'Home name')}
              <Input name="home" required data-autofocus defaultValue={name} maxLength={24} />
            </label>
            <DialogActions>
              <Button type="button" variant="plain" onClick={close}>
                {t('取消', 'Cancel')}
              </Button>
              <Button type="submit" variant="primary">
                {t('保存', 'Save')}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      )}
    </>
  )
}
```

#### Confirm inside a dialog

[Live example](https://ui.eavilo.com/?lang=en#/components/dialog/confirm)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Button, Dialog, DialogActions, Input, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [open, show] = useState(false)
  const [confirm, ask] = useState(false)
  const [text, edit] = useState('')
  function close() {
    show(false)
    ask(false)
    edit('')
  }
  function leave() {
    if (text.trim()) ask(true)
    else close()
  }
  return (
    <>
      <Button onClick={() => show(true)}>{t('写备注', 'Write a note')}</Button>
      {open && (
        <Dialog title={t('备注', 'Note')} onClose={leave}>
          <Input
            data-autofocus
            aria-label={t('备注内容', 'Note text')}
            value={text}
            placeholder={t('输入备注', 'Enter a note')}
            onChange={(e) => edit(e.target.value)}
          />
          <DialogActions>
            <Button onClick={leave}>{t('退出', 'Exit')}</Button>
          </DialogActions>
          {confirm && (
            <Dialog title={t('放弃这条备注？', 'Discard this note?')} onClose={() => ask(false)}>
              <p>
                {t('退出后，刚才输入的内容会丢失。', 'If you exit, the text you entered will be lost.')}
              </p>
              <DialogActions>
                <Button data-autofocus onClick={() => ask(false)}>
                  {t('继续编辑', 'Keep editing')}
                </Button>
                <Button onClick={close}>{t('放弃备注', 'Discard note')}</Button>
              </DialogActions>
            </Dialog>
          )}
        </Dialog>
      )}
    </>
  )
}
```

<a id="dialog-actions"></a>

### Dialog actions `DialogActions`

Align secondary and primary actions at the foot of a dialog, wrapping as needed.

Place confirmation last. Set type="button" on a cancel action inside a form.

Accepts common `div` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | Required | Content inside the container. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/dialog-actions)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button, DialogActions, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [ok, set] = useState(false)
  return (
    <DialogActions>
      <Button type="button" variant="plain" onClick={() => set(false)}>
        {t('取消', 'Cancel')}
      </Button>
      <Button type="button" variant="primary" onClick={() => set(true)}>
        {ok && <Check size={14} />}
        {ok ? t('已确认', 'Confirmed') : t('确认', 'Confirm')}
      </Button>
    </DialogActions>
  )
}
```

<a id="tips"></a>

### Tooltip `Tips`

Provide hover and keyboard hints for a group of controls.

Mount Tips once near the root to show hints on the page and inside modal dialogs. The first hover takes 500 ms and switching within 400 ms is immediate in the same group. Keyboard focus shows hints immediately. Touch actions work without hovering.

Pass reflections to Tips and add data-* attributes to the trigger or its container.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `reflections` | `boolean` | `true` | Set to false on Tips to stop pointer highlights while keeping hover and keyboard hints. |
| `data-tip` | `string` | Required | Hint text on the trigger. |
| `data-keyhint` | `string` | — | Key hint on the trigger. |
| `data-tools` | `string` | — | Grouping attribute on a container. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/tips)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css`

```tsx
import { useState } from 'react'
import { Button, Inline, Tips, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [side, set] = useState(0)
  return (
    <Inline data-tools>
      <Button
        type="button"
        variant={side === 0 ? 'default' : 'plain'}
        data-tip={t('切换到平面图', 'Switch to plan')}
        data-keyhint="1"
        onClick={() => set(0)}
      >
        2D
      </Button>
      <Button
        type="button"
        variant={side === 1 ? 'default' : 'plain'}
        data-tip={t('切换到三维视图', 'Switch to model')}
        data-keyhint="2"
        onClick={() => set(1)}
      >
        3D
      </Button>
    </Inline>
  )
}
// Mount once in the application shell.
export function TooltipRoot({ reflections = true }: { reflections?: boolean }) {
  return <Tips reflections={reflections} />
}
```

<a id="toast"></a>

### Toast

Announce a result near the top of the screen without moving focus.

Control duration and dismissal in the parent. Use status for routine updates and error for urgent failures.

Accepts common `div` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `error` | `boolean` | `false` | Use error styling and switch the default role from status to alert. |
| `children` | `ReactNode` | Required | Content inside the container. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/toast)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { useState, useEffect } from 'react'
import { Check, X } from 'lucide-react'
import { Button, Icon, Toast, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [notice, set] = useState(0)
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => set(0), 3000)
    return () => window.clearTimeout(timer)
  }, [notice])
  return (
    <>
      <Button type="button" onClick={() => set((n) => n + 1)}>
        {t('显示提示', 'Show message')}
      </Button>
      {!!notice && (
        <Toast>
          <Check size={16} />
          {t('草稿已保存', 'Draft saved')}
          <Icon icon={X} label={t('关闭', 'Close')} size={14} className="small" onClick={() => set(0)} />
        </Toast>
      )}
    </>
  )
}
```

#### Retry a failure

[Live example](https://ui.eavilo.com/?lang=en#/components/toast/error)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { useState } from 'react'
import { Button, Toast, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [failure, set] = useState(false)
  return (
    <>
      <Button type="button" onClick={() => set(true)}>
        {t('模拟失败', 'Simulate failure')}
      </Button>
      {failure && (
        <Toast error>
          {t('保存失败', 'Save failed')}
          <Button type="button" size="small" onClick={() => set(false)}>
            {t('重试', 'Retry')}
          </Button>
        </Toast>
      )}
    </>
  )
}
```

<a id="hint"></a>

### Hint

Add short contextual help near a field, action or amount.

Give the hint an id and reference it with aria-describedby on its control.

Accepts common `p` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Text, icons or both. |
| `id` | `string` | — | A unique identifier for associated controls. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/hint)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { Info } from 'lucide-react'
import { Hint, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Hint>
      <Info size={15} aria-hidden />
      {t('发布后，家庭成员就能看到更新。', 'Publish to share updates with your household.')}
    </Hint>
  )
}
```

<a id="inline-error"></a>

### Inline error `InlineError`

Place an error and a recovery step next to the affected action or field.

Mount on error and remove after recovery. Use an id with aria-describedby to connect the message to its field.

Accepts common `p / small / div` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `as` | `'p' \| 'small' \| 'div'` | `'p'` | Choose a root element that fits the page. |
| `children` | `ReactNode` | Required | Content inside the container. |
| `id` | `string` | — | Identifier for an associated control. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/inline-error)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useId, useState } from 'react'
import { InlineError, Input, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [name, change] = useState('')
  const id = useId()
  const invalid = !name.trim()
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <Input
        aria-label={t('设备名称', 'Device name')}
        aria-invalid={invalid}
        aria-describedby={invalid ? id : undefined}
        value={name}
        placeholder={t('设备名称', 'Device name')}
        onChange={(e) => change(e.currentTarget.value)}
      />
      {invalid && <InlineError id={id}>{t('请填写设备名称。', 'Enter a device name.')}</InlineError>}
    </div>
  )
}
```

<a id="spinner"></a>

### Spinner

Indicate progress in a button or a small region.

For a standalone spinner, set role="status" and aria-label. Hide the decoration with aria-hidden when a visible label is present.

Accepts common `span / i` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `as` | `'span' \| 'i'` | `'span'` | Choose the inline root element. |
| `className` | `string` | — | Extra class on the root element. |
| `aria-label` | `string` | — | Accessible progress description. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/spinner)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { Inline, Spinner, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <Inline role="status">
      <Spinner aria-hidden />
      {t('正在保存…', 'Saving…')}
    </Inline>
  )
}
```

<a id="loader"></a>

### Brand loader `Loader`

Build the Eavilo symbol as a task advances, or loop the animation when progress is unknown.

Pass the task percentage to progress. The outline at 0% fills to a solid symbol at 100%. You can seek back or reset to zero. Omit progress to loop. With reduced motion, the symbol follows the supplied value and the built-in loop shows a still logo.

Accepts common `svg / img` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `progress` | `number` | — | Task percentage, clamped to 0–100. Fractions are supported. |
| `fullLogo` | `boolean` | `false` | Show the stationary Eavilo wordmark to the right of the symbol. |
| `size` | `number` | `42` | Symbol height in pixels. The full logo widens proportionally. |
| `src` | `string` | `loader.svg` | Custom image for looping mode only. Omit progress to use it. |
| `alt` | `string` | `自动 / Auto` | Localized loading label. Pass an empty string for decorative artwork. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/loader)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { Loader, RangeField, Slider, Stack, Switch, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [progress, setProgress] = useState(58)
  const [fullLogo, setFullLogo] = useState(true)
  const label = t('加载进度', 'Loading progress')
  return (
    <Stack>
      <div style={{ display: 'grid', placeItems: 'center', height: 56 }}>
        <Loader size={56} progress={progress} fullLogo={fullLogo} alt={label} />
      </div>
      <RangeField label={label} value={progress + '%'}>
        <Slider
          aria-label={label}
          value={progress}
          onChange={(e) => setProgress(e.currentTarget.valueAsNumber)}
        />
      </RangeField>
      <Switch label={t('完整 Logo', 'Full logo')} on={fullLogo} change={setFullLogo} />
    </Stack>
  )
}
```

<a id="waiting"></a>

### Waiting

Center the looping symbol or full logo on the page while the wait time is unknown.

The component reserves 70dvh. The catalog reduces the preview height. Use Loader with progress when you know the percentage.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `fullLogo` | `boolean` | `false` | Show the stationary Eavilo wordmark to the right of the symbol. |
| `src` | `string` | `loader.svg` | Alternative loading image. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/waiting)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/fields.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { useState } from 'react'
import { Stack, Switch, Waiting, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [fullLogo, setFullLogo] = useState(false)
  return (
    <Stack>
      <Waiting fullLogo={fullLogo} />
      <Switch label={t('完整 Logo', 'Full logo')} on={fullLogo} change={setFullLogo} />
    </Stack>
  )
}
```

<a id="failed"></a>

### Load failure `Failed`

Explain a loading problem and offer a retry action.

Keep the message clear. The caller handles retrying, loading state and network requests.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `message` | `string` | Required | User-facing error message. |
| `retry` | `() => void` | Required | Called when Retry is pressed. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/failed)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/feedback.css`

```tsx
import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button, Failed, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [ready, set] = useState(false)
  return ready ? (
    <Button type="button" onClick={() => set(false)}>
      <Check size={16} />
      {t('已恢复，重置演示', 'Restored · Reset')}
    </Button>
  ) : (
    <Failed message={t('暂时无法载入家庭。', 'Unable to load homes.')} retry={() => set(true)} />
  )
}
```

## Motion

<a id="liquid-split"></a>

### Liquid split `LiquidSplit`

A second button splits off the main button like a droplet. Select Split view, then Swap panes to switch the left and right views.

Place LiquidSplit to the right of the main button and pass one icon button as its child. In a segmented control, only the selected option is highlighted. The action keeps a dark background. Keep it mounted and toggle visible to reserve its space. You can reverse the motion at any point. With reduced motion, the button simply fades in and out.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `visible` | `boolean` | Required | Show the icon button. It stops accepting input as soon as it starts to merge. |
| `anchor` | `RefObject<HTMLElement \| null>` | Required | Ref to the main button where the droplet starts and returns. |
| `children` | `ReactElement` | Required | One icon button with an accessible name. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/liquid-split)

For selective styling, import `@eavilo/ui/styles/base.css`

```tsx
import { useRef, useState } from 'react'
import { ArrowLeftRight, Columns2 } from 'lucide-react'
import { Button, Icon, LiquidSplit, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const anchor = useRef<HTMLButtonElement>(null)
  const [split, setSplit] = useState(false)
  const [swapped, setSwapped] = useState(false)
  return (
    <Stack>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Button
          ref={anchor}
          type="button"
          variant="primary"
          aria-pressed={split}
          onClick={() => setSplit(!split)}
        >
          <Columns2 size={16} aria-hidden />
          {t('分屏', 'Split view')}
        </Button>
        <LiquidSplit visible={split} anchor={anchor}>
          <Icon
            icon={ArrowLeftRight}
            label={t('交换视图', 'Swap panes')}
            onClick={() => setSwapped(!swapped)}
          />
        </LiquidSplit>
      </div>
      <output className="muted numeric" style={{ textAlign: 'center', fontSize: 'var(--sm)' }}>
        {!split
          ? t('单屏 · 2D', '2D only')
          : swapped
            ? t('左侧 3D · 右侧 2D', '3D left · 2D right')
            : t('左侧 2D · 右侧 3D', '2D left · 3D right')}
      </output>
    </Stack>
  )
}
```

## Smart home

<a id="device-pin"></a>

### 3D device pin `DevicePin`

Mark a device in a 3D view and distinguish off, on and selected states.

The container projects and positions each pin. The pearl finish matches 3D light pins. Selection preserves the device icon and power state.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `deviceId` | `string` | Required | Stable device identifier. |
| `icon` | `LucideIcon` | Required | Pass the icon component itself. |
| `label` | `string` | Required | Give the control an accessible name. |
| `on` | `boolean` | Required | Whether the device is on. |
| `selected` | `boolean` | `false` | Highlight the selected device. |
| `appearance` | `'default' \| 'pearl'` | `'default'` | The pearl finish uses warm amber for on, charcoal for off and pearl white for selection. |
| `compact` | `boolean` | `false` | Show a dot regardless of appearance. Selection reveals the label and keeps the full hit target. |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | Required | Handle click or keyboard activation. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `style` | `CSSProperties` | — | Additional inline styles. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/device-pin)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/markers.css`

```tsx
import { useState } from 'react'
import { Bot, Camera, ToggleRight } from 'lucide-react'
import { DevicePin, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [choice, choose] = useState(2)
  const pins = [
    [Bot, t('扫地机器人', 'Robot vacuum'), true],
    [Camera, t('摄像头', 'Camera'), false],
    [ToggleRight, t('智能开关', 'Wall switch'), true],
  ] as const
  return (
    <div data-tools="" style={{ position: 'relative', width: 168, height: 44 }}>
      {pins.map(([icon, label, on], i) => (
        <DevicePin
          key={i}
          appearance="pearl"
          deviceId={'demo-' + i}
          icon={icon}
          label={label + ' · ' + (on ? t('开', 'On') : t('关', 'Off'))}
          on={on}
          selected={choice === i}
          style={{ left: i * 62, width: 44, height: 44 }}
          onClick={() => choose(i)}
        />
      ))}
    </div>
  )
}
```

#### In a home

[Live example](https://ui.eavilo.com/?lang=en#/components/device-pin/home)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/markers.css` · `@eavilo/ui/styles/devices.css`

This example uses a [static rendering](https://ui.eavilo.com/examples/grove.webp). Pass your own image URL through image. Pins and controls only change local state.

```tsx
import { useState } from 'react'
import { LampFloor, Lightbulb, LampCeiling, Fan } from 'lucide-react'
import { DevicePin, PowerRow, Surface, useLocale } from '@eavilo/ui'
export default function Example({ image = './examples/grove.webp' }: { image?: string }) {
  const { t } = useLocale()
  const [selected, select] = useState(0)
  const [power, set] = useState([true, true, false, true])
  const pins = [
    { label: t('客厅落地灯', 'Floor lamp'), icon: LampFloor, left: '54%', top: '67%' },
    { label: t('餐厅吊灯', 'Dining light'), icon: LampCeiling, left: '61%', top: '35%' },
    { label: t('卧室风扇', 'Bedroom fan'), icon: Fan, left: '32%', top: '23%' },
    { label: t('厨房主灯', 'Kitchen light'), icon: Lightbulb, left: '73%', top: '48%' },
  ]
  const current = pins[selected]
  return (
    <div style={{ display: 'grid', justifyItems: 'center', width: '100%' }}>
      <div style={{ position: 'relative', width: '100%', maxWidth: 540 }}>
        <img width="100%" alt={t('示例住宅', 'Sample home')} src={image} />
        {pins.map(({ label, icon, left, top }, i) => (
          <DevicePin
            key={i}
            compact
            deviceId={'pin-' + i}
            label={label}
            icon={icon}
            on={power[i]}
            selected={i === selected}
            style={{ left, top, translate: '-50% -50%' }}
            onClick={() => select(i)}
          />
        ))}
      </div>
      <Surface style={{ padding: 12, width: '100%', maxWidth: 300 }}>
        <PowerRow
          label={current.label}
          icon={current.icon}
          checked={power[selected]}
          value={power[selected] ? t('开启', 'On') : t('关闭', 'Off')}
          onChange={(checked) => set((values) => values.map((v, i) => (i === selected ? checked : v)))}
        />
      </Surface>
    </div>
  )
}
```

<a id="device-badge"></a>

### 2D device badge `DeviceBadge`

Mark device locations and states on an SVG floor plan.

The solid finish matches 2D light pins. Selection preserves the device icon and power state. Sizes below 17 use a dot. The canvas handles positioning, scaling and selection.

Accepts common `g` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `LucideIcon` | Required | Pass the icon component itself. |
| `label` | `string` | Required | Name shown to the user. |
| `on` | `boolean` | Required | Whether the device is on. |
| `selected` | `boolean` | `false` | Highlight the selected device. |
| `appearance` | `'default' \| 'solid'` | `'default'` | The solid finish uses warm amber for on, charcoal for off and white for selection. |
| `size` | `number` | Required | Disc diameter in SVG user units. |
| `transform` | `string` | — | Transformation of the SVG group. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/device-badge)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/markers.css`

```tsx
import { Bot, Camera, ToggleRight } from 'lucide-react'
import { DeviceBadge, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  return (
    <svg
      width={178}
      height={54}
      viewBox="0 0 178 54"
      role="img"
      aria-label={t('设备图例', 'Device legend')}
    >
      <DeviceBadge
        appearance="solid"
        icon={Bot}
        label={t('扫地机器人 · 开', 'Robot vacuum · On')}
        on
        size={32}
        transform="translate(27 27)"
      />
      <DeviceBadge
        appearance="solid"
        icon={Camera}
        label={t('摄像头 · 关', 'Camera · Off')}
        on={false}
        size={32}
        transform="translate(89 27)"
      />
      <DeviceBadge
        appearance="solid"
        icon={ToggleRight}
        label={t('智能开关 · 开', 'Wall switch · On')}
        on
        selected
        size={32}
        transform="translate(151 27)"
      />
    </svg>
  )
}
```

#### Zoom levels

[Live example](https://ui.eavilo.com/?lang=en#/components/device-badge/size)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/markers.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { LampDesk } from 'lucide-react'
import { DeviceBadge, RangeField, Slider, Stack, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [size, set] = useState(20)
  const label = t('直径', 'Diameter')
  return (
    <Stack>
      <svg width={196} height={52} viewBox="0 0 196 52" role="img" aria-label={t('书桌灯', 'Desk lamp')}>
        <DeviceBadge
          label={t('桌灯', 'Lamp')}
          transform="translate(98 26)"
          size={size}
          on
          icon={LampDesk}
        />
      </svg>
      <RangeField label={label} value={size}>
        <Slider
          aria-label={label}
          min={10}
          max={42}
          value={size}
          onChange={(e) => set(e.currentTarget.valueAsNumber)}
        />
      </RangeField>
    </Stack>
  )
}
```

#### On a floor plan

[Live example](https://ui.eavilo.com/?lang=en#/components/device-badge/plan)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/markers.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { AirVent, Blinds, LampCeiling, LampDesk } from 'lucide-react'
import { DeviceBadge, PowerRow, Surface, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [selected, select] = useState(0)
  const [power, set] = useState([true, false, false, true])
  const devices = [
    { icon: LampCeiling, label: t('客厅吊灯', 'Living room light'), x: 154, y: 115 },
    { icon: Blinds, label: t('客厅窗帘', 'Curtains'), x: 97, y: 222 },
    { icon: AirVent, label: t('卧室空调', 'Bedroom AC'), x: 379, y: 61 },
    { icon: LampDesk, label: t('床头灯', 'Bedside lamp'), x: 427, y: 202 },
  ]
  const current = devices[selected]
  return (
    <div style={{ width: '100%', display: 'grid', justifyItems: 'center', gap: 20 }}>
      <svg
        viewBox="0 0 480 266"
        width="100%"
        style={{ maxWidth: 510 }}
        role="group"
        aria-label={t('住宅平面图', 'Floor plan')}
      >
        <g aria-hidden fill="#303237" stroke="#65676c" strokeWidth={1.2}>
          <path d="M9 9H471V257H9Z" fill="#222429" />
          <rect x={60} y={42} width={177} height={141} rx={8} fill="#2a2c31" />
          <rect x={24} y={52} width={59} height={127} rx={9} />
          <path d="M36 52V179M36 94H83M36 136H83" fill="none" />
          <rect x={122} y={94} width={66} height={42} rx={20} fill="#3b3938" />
          <rect x={258} y={44} width={14} height={142} rx={3} />
          <rect x={308} y={25} width={34} height={94} rx={2} />
          <rect x={349} y={90} width={109} height={88} rx={5} />
          <path d="M419 90V178M427 90V178" />
          <rect x={432} y={96} width={20} height={34} rx={5} />
          <rect x={432} y={138} width={20} height={34} rx={5} />
          <rect x={413} y={187} width={29} height={29} rx={4} />
          <path d="M289 181H344A55 55 0 0 1 289 236M193 256V198A58 58 0 0 1 251 256" fill="none" />
          <path
            d="M193 257H9V9H471V257H251M289 9V181M289 236V257"
            fill="none"
            stroke="#d8d7d6"
            strokeWidth={7}
          />
          <path d="M43 257H151M333 9H426" stroke="#7a8995" strokeWidth={7} />
          <path d="M43 257H151M333 9H426" stroke="#181b20" strokeWidth={3} />
        </g>
        {devices.map(({ icon, label, x, y }, i) => (
          <DeviceBadge
            key={i}
            appearance="solid"
            label={label}
            icon={icon}
            on={power[i]}
            selected={selected === i}
            size={40}
            transform={`translate(${x} ${y})`}
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={selected === i}
            style={{ cursor: 'pointer' }}
            onClick={() => select(i)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                select(i)
              }
            }}
          />
        ))}
      </svg>
      <Surface style={{ padding: 12, width: '100%', maxWidth: 300 }}>
        <PowerRow
          icon={current.icon}
          label={current.label}
          checked={power[selected]}
          value={power[selected] ? t('开启', 'On') : t('关闭', 'Off')}
          onChange={(on) => set((values) => values.map((v, i) => (i === selected ? on : v)))}
        />
      </Surface>
    </div>
  )
}
```

<a id="light-pin"></a>

### Light switch pin `LightPin`

Select a light pin to expand it into a LightSwitch in place.

The canvas positions each pin and tracks selection separately from power. Select the round pin, then tap or drag the oval thumb to switch the light. Keyboard input also works. Escape cancels a drag. The thumb grows to 115% on press and keeps its original size with reduced motion. This example simulates both lights.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `LucideIcon` | Required | Pass the icon component itself. |
| `label` | `string` | Required | Tooltip and accessible name containing only the light name and current state. |
| `on` | `boolean` | Required | Whether the device is on. |
| `selected` | `boolean` | Required | Expand the switch in place when selected. |
| `variant` | `'plan' \| 'room'` | Required | Use plan for a solid white thumb in 2D or room for a pearl white thumb in 3D. The oval thumb turns to clear glass on press and returns to white on release. |
| `onSelect` | `() => void` | Required | Select the light on the first tap and preserve its power state. |
| `onChange` | `(next: boolean) => void` | Required | Receive the next switch state. |
| `disabled` | `boolean` | `false` | Allow selection for inspection and disable power changes. |
| `deviceId` | `string` | — | Light identifier for the button’s data-pin attribute. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `CSSProperties` | — | Additional inline styles. |
| `ref` | `Ref<HTMLButtonElement>` | — | Reference to the native button. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/light-pin)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/light-pin.css`

```tsx
import { useState } from 'react'
import { LampDesk, LampFloor } from 'lucide-react'
import { LightPin, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [selected, select] = useState<'plan' | 'room' | null>(null)
  const [power, setPower] = useState({ plan: true, room: false })
  const lights = [
    ['plan', t('2D · 实色', '2D · Solid'), LampDesk, t('台灯', 'Desk lamp')],
    ['room', t('3D · 柔白', '3D · Pearl'), LampFloor, t('落地灯', 'Floor lamp')],
  ] as const
  return (
    <Stack style={{ textAlign: 'center', fontSize: 'var(--sm)' }}>
      <div data-tools="" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)' }}>
        {lights.map(([variant, view, icon, name]) => {
          const active = selected === variant
          const on = power[variant]
          const label = name + ' · ' + (on ? t('开', 'On') : t('关', 'Off'))
          return (
            <Stack key={variant} style={{ alignItems: 'center', gap: 6 }}>
              <span>{view}</span>
              <LightPin
                variant={variant}
                icon={icon}
                label={label}
                selected={active}
                on={on}
                onSelect={() => select(variant)}
                onChange={(next) => setPower((prev) => ({ ...prev, [variant]: next }))}
              />
              <span className="muted" style={{ fontSize: 'var(--xs)' }}>
                {label}
              </span>
            </Stack>
          )
        })}
      </div>
    </Stack>
  )
}
```

<a id="light-switch"></a>

### Light switch `LightSwitch`

Use the switch from a selected light pin on its own. Tap or drag it to turn the light on or off.

Drag right or press the right arrow to turn the light on. Drag left or press the left arrow to turn it off. Escape cancels a drag. Use LightPin when the first tap should select the light. This example simulates both lights.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `LucideIcon` | Required | Pass the icon component itself. |
| `label` | `string` | Required | Use the light name for the tooltip and accessible name. Screen readers announce the switch state separately. |
| `on` | `boolean` | Required | Whether the device is on. |
| `variant` | `'plan' \| 'room'` | Required | Use plan for a solid white thumb in 2D or room for a pearl white thumb in 3D. The oval thumb turns to clear glass on press and returns to white on release. |
| `onChange` | `(next: boolean) => void` | Required | Receive the next switch state. |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `CSSProperties` | — | Additional inline styles. |
| `ref` | `Ref<HTMLButtonElement>` | — | Reference to the native button. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/light-switch)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/light-switch.css`

```tsx
import { useState } from 'react'
import { LampDesk, LampFloor } from 'lucide-react'
import { LightSwitch, Stack, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [power, setPower] = useState({ plan: true, room: false })
  const lights = [
    ['plan', t('2D · 实色', '2D · Solid'), LampDesk, t('台灯', 'Desk lamp')],
    ['room', t('3D · 柔白', '3D · Pearl'), LampFloor, t('落地灯', 'Floor lamp')],
  ] as const
  return (
    <div
      data-tools=""
      style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', fontSize: 'var(--sm)' }}
    >
      {lights.map(([variant, view, icon, name]) => (
        <Stack key={variant} style={{ alignItems: 'center', gap: 4 }}>
          <span>{view}</span>
          <LightSwitch
            variant={variant}
            icon={icon}
            label={name}
            on={power[variant]}
            onChange={(on) => setPower((prev) => ({ ...prev, [variant]: on }))}
          />
          <span className="muted" style={{ fontSize: 'var(--xs)' }}>
            {name} · {power[variant] ? t('开', 'On') : t('关', 'Off')}
          </span>
        </Stack>
      ))}
    </div>
  )
}
```

<a id="device-row"></a>

### Device row `DeviceRow`

Show a device name, room and reading with an optional switch.

Select the device name for details. Pass onChange to show a separate switch. The disabled prop affects only that switch. Omit onChange for sensors and other read-only devices to open details from anywhere on the row. Long names truncate.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `deviceId` | `string` | Required | Stable device identifier. |
| `icon` | `LucideIcon` | Required | Pass the icon component itself. |
| `label` | `string` | Required | Name shown to the user. |
| `location` | `string` | Required | Room containing the device. |
| `value` | `string` | Required | Readable state or measurement. |
| `checked` | `boolean` | Required | Highlight the icon and set the switch state. The highlight also works without a switch. |
| `onChange` | `(next: boolean) => void` | — | Receive the next switch state. Omit to hide the switch. |
| `onInspect` | `MouseEventHandler<HTMLButtonElement>` | Required | Open details. Store e.currentTarget to restore focus. |
| `disabled` | `boolean` | `false` | Disable only the switch. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/device-row)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/resident.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { LampCeiling } from 'lucide-react'
import { DeviceRow, Dialog, PowerRow, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, set] = useState(true)
  const [open, show] = useState(false)
  const label = t('吸顶灯', 'Ceiling light')
  const value = on ? '80%' : t('关闭', 'Off')
  return (
    <>
      <DeviceRow
        deviceId="light"
        icon={LampCeiling}
        label={label}
        location={t('客厅', 'Lounge')}
        value={value}
        checked={on}
        onChange={set}
        onInspect={() => show(true)}
      />
      {open && (
        <Dialog title={label} onClose={() => show(false)}>
          <PowerRow
            icon={LampCeiling}
            label={t('电源', 'Power')}
            value={value}
            checked={on}
            onChange={set}
          />
        </Dialog>
      )}
    </>
  )
}
```

#### Offline device

[Live example](https://ui.eavilo.com/?lang=en#/components/device-row/offline)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/resident.css`

```tsx
import { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { DeviceRow, Dialog, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [open, set] = useState(false)
  const label = t(
    '二楼书房窗边阅读区的嵌入式调光灯',
    'Dimmable reading light by the upstairs study window',
  )
  return (
    <>
      <DeviceRow
        deviceId="reading"
        label={label}
        icon={Lightbulb}
        location={t('书房', 'Study')}
        value={t('离线', 'Offline')}
        checked={false}
        disabled
        onChange={() => {}}
        onInspect={() => set(true)}
      />
      {open && (
        <Dialog title={label} onClose={() => set(false)}>
          <p>{t('设备离线，暂时无法操作。', 'The device is offline. Controls are unavailable.')}</p>
        </Dialog>
      )}
    </>
  )
}
```

#### Details only

[Live example](https://ui.eavilo.com/?lang=en#/components/device-row/inspect)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/resident.css`

```tsx
import { useState } from 'react'
import { Thermometer } from 'lucide-react'
import { DeviceRow, Dialog, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [open, setOpen] = useState(false)
  const label = t('温湿度传感器', 'Climate sensor')
  const room = t('卧室', 'Bedroom')
  return (
    <>
      <DeviceRow
        deviceId="bedroom-climate"
        icon={Thermometer}
        label={label}
        location={room}
        value="23.5 °C · 48%"
        checked
        onInspect={() => setOpen(true)}
      />
      {open && (
        <Dialog title={label} subtitle={room} onClose={() => setOpen(false)}>
          <p>{t('温度 23.5 °C，相对湿度 48%。', 'Temperature 23.5 °C, relative humidity 48%.')}</p>
        </Dialog>
      )}
    </>
  )
}
```

<a id="scene-button"></a>

### Scene button `SceneButton`

Run a scene and show confirmation when it succeeds.

Set active on success. The caller runs the scene and decides when to clear confirmation. This example changes only local presentation.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `LucideIcon` | Required | Pass the icon component itself. |
| `label` | `string` | Required | Name shown to the user. |
| `active` | `boolean` | `false` | Show a checkmark and success styling. |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | Required | Handle click or keyboard activation. |
| `disabled` | `boolean` | `false` | Disable interaction. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/scene-button)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/layout.css` · `@eavilo/ui/styles/resident.css`

```tsx
import { useState, useEffect } from 'react'
import { House, Moon } from 'lucide-react'
import { Inline, SceneButton, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [active, set] = useState('')
  useEffect(() => {
    if (!active) return
    const id = window.setTimeout(() => set(''), 1850)
    return () => window.clearTimeout(id)
  }, [active])
  return (
    <Inline>
      <SceneButton
        label={t('回家', 'Home')}
        icon={House}
        active={active === 'home'}
        onClick={() => set('home')}
      />
      <SceneButton
        label={t('晚安', 'Sleep')}
        icon={Moon}
        active={active === 'night'}
        onClick={() => set('night')}
      />
    </Inline>
  )
}
```

<a id="power-row"></a>

### Power row `PowerRow`

Pair an icon, power label, live reading and toggle in one row.

The icon shares its glass disc and power highlight with DeviceRow. Set checked to highlight it. Supply units and offline text in the calling view.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `icon` | `LucideIcon` | Required | Pass the icon component itself. |
| `label` | `string` | Required | Name shown to the user. |
| `value` | `ReactNode` | Required | Current reading to display. |
| `checked` | `boolean` | Required | Current switch state. |
| `onChange` | `(next: boolean) => void` | Required | Receive the next switch state. |
| `disabled` | `boolean` | `false` | Disable interaction. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/power-row)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { PowerRow, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, set] = useState(true)
  return (
    <PowerRow
      icon={Lightbulb}
      label={t('客厅主灯', 'Living room light')}
      checked={on}
      onChange={set}
      value={on ? '75%' : t('关闭', 'Off')}
    />
  )
}
```

<a id="range-field"></a>

### Value control `RangeField`

Align a label and formatted reading above a control.

Give the child an accessible name. Format units in value while passing numbers to the control.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | Required | Name shown to the user. |
| `value` | `ReactNode` | Required | Current reading to display. |
| `children` | `ReactNode` | Required | Content inside the container. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/range-field)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { RangeField, Slider, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [value, set] = useState(62)
  const label = t('开合度', 'Curtain position')
  return (
    <RangeField label={label} value={value + '%'}>
      <Slider aria-label={label} value={value} onChange={(e) => set(e.currentTarget.valueAsNumber)} />
    </RangeField>
  )
}
```

<a id="thermostat"></a>

### Thermostat

Set a target temperature in steps with plus and minus buttons.

Digits roll up or down and rebound as the temperature changes. Set a positive step and a range. Buttons disable at the limits. Reduced motion shows the new reading immediately.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | Required | Current temperature. |
| `onChange` | `(next: number) => void` | Required | Receive the next temperature within bounds. |
| `min` | `number` | `16` | Minimum temperature. |
| `max` | `number` | `30` | Maximum temperature. |
| `step` | `number` | `1` | Degrees per step. |
| `disabled` | `boolean` | `false` | Disable interaction. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/thermostat)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { Thermostat } from '@eavilo/ui'

export default function Example() {
  const [temp, set] = useState(24)
  return <Thermostat value={temp} min={16} max={30} step={1} onChange={set} />
}
```

#### Step and limits

[Live example](https://ui.eavilo.com/?lang=en#/components/thermostat/step)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { Thermostat } from '@eavilo/ui'
export default function Example() {
  const [value, set] = useState(22)
  return <Thermostat min={20} max={24} step={0.5} value={value} onChange={set} />
}
```

<a id="tone-picker"></a>

### Light tones `TonePicker`

Choose one of six light presets including amber, warm and neutral.

An outline marks the selected color. The callback returns a lowercase hex color. Device logic decides whether to turn on the light or restore brightness.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | Required | Current hexadecimal color. |
| `onChange` | `(hex: string) => void` | Required | Receive the selected preset. |
| `disabled` | `boolean` | `false` | Disable interaction. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/tone-picker)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { TonePicker } from '@eavilo/ui'

export default function Example() {
  const [tone, set] = useState('#ffdfac')
  return <TonePicker value={tone} onChange={set} />
}
```

<a id="device-group"></a>

### Device controls `DeviceGroup`

Group a device’s power, brightness and tone controls in one fieldset.

This example retains the last brightness. Handle device state, transport and retries in the application.

Accepts common `fieldset` attributes and events.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | Disable interaction. |
| `aria-label` | `string` | — | Accessible name of the group. |
| `children` | `ReactNode` | Required | Content inside the container. |
| `className` | `string` | — | Extra class on the root element. |

#### Basic usage

[Live example](https://ui.eavilo.com/?lang=en#/components/device-group)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { LampDesk, Sun } from 'lucide-react'
import { DeviceGroup, PowerRow, Slider, TonePicker, useLocale } from '@eavilo/ui'

export default function Example() {
  const { t } = useLocale()
  const [on, power] = useState(true)
  const [value, set] = useState(42)
  const [tone, choose] = useState('#ffdfac')
  const brightness = t('亮度', 'Brightness')
  const lamp = t('书桌灯', 'Desk lamp')
  return (
    <DeviceGroup aria-label={lamp}>
      <PowerRow
        label={lamp}
        icon={LampDesk}
        checked={on}
        onChange={power}
        value={on ? t('书房', 'Study') : t('关闭', 'Off')}
      />
      <Slider
        variant="filled"
        icon={Sun}
        aria-label={brightness}
        value={on ? value : 0}
        disabled={!on}
        onChange={(e) => set(e.currentTarget.valueAsNumber)}
      />
      <TonePicker value={tone} disabled={!on} onChange={choose} />
    </DeviceGroup>
  )
}
```

#### Climate control

[Live example](https://ui.eavilo.com/?lang=en#/components/device-group/climate-group)

For selective styling, import `@eavilo/ui/styles/base.css` · `@eavilo/ui/styles/devices.css`

```tsx
import { useState } from 'react'
import { AirVent } from 'lucide-react'
import { DeviceGroup, PowerRow, RangeField, Thermostat, useLocale } from '@eavilo/ui'
export default function Example() {
  const { t } = useLocale()
  const [on, power] = useState(true)
  const [temp, set] = useState(24)
  const label = t('空调', 'Air conditioning')
  return (
    <DeviceGroup aria-label={label}>
      <PowerRow
        icon={AirVent}
        label={label}
        checked={on}
        onChange={power}
        value={on ? t('制冷', 'Cooling') : t('关闭', 'Off')}
      />
      <RangeField label={t('目标温度', 'Target temperature')} value={temp + ' °C'}>
        <Thermostat value={temp} onChange={set} disabled={!on} />
      </RangeField>
    </DeviceGroup>
  )
}
```
