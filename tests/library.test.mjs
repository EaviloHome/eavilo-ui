import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement as element } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { Lightbulb } from 'lucide-react'
import * as ui from '../dist/index.js'
const noop = () => {}
const html = (name, props) => render(element(ui[name], props))

test('Import is safe without browser globals and locale can be initialized explicitly', () => {
  assert.equal(typeof document, 'undefined')
  ui.initLocale()
  assert.equal(ui.zhNow(), true)
  assert.equal(ui.tr('中文', 'English'), '中文')
  ui.setLocale('en')
  assert.equal(ui.tr('中文', 'English'), 'English')
  assert.equal(ui.getLocale(), 'en')
  ui.setLocale('zh')
  assert.ok(ui.zhNow())
})
test('Buttons keep native form and anchor semantics and forward attributes', () => {
  const normal = html('Button', { variant: 'default', name: 'publish', children: '保存' })
  assert.match(normal, /<button class="btn" name="publish">保存<\/button>/)
  const primary = html('Button', {
    size: 'small',
    variant: 'primary',
    full: true,
    disabled: true,
    'data-action': 'ok',
  })
  assert.ok(primary.includes('class="btn primary small full"'))
  assert.ok(primary.includes('data-action="ok"'))
  assert.ok(primary.includes('disabled'))
  assert.match(
    html('LinkButton', { href: '/demo', variant: 'light' }),
    /<a class="btn light" href="\/demo"/,
  )
  assert.match(html('MenuItem', { children: 'Edit' }), /type="button"/)
  assert.match(html('Stack', { as: 'fieldset', disabled: true }), /<fieldset class="stack" disabled/)
})
test('Control semantics expose checked, expanded and validation states', () => {
  assert.match(
    html('Toggle', { label: 'Light', checked: true, onChange: noop }),
    /role="switch".*aria-checked="true".*aria-label="Light"/,
  )
  assert.match(html('Fold', { initial: true, label: 'Rooms', children: 'A' }), /aria-expanded="true"/)
  assert.match(html('Toast', { error: true, children: 'Error' }), /role="alert"/)
  assert.match(html('Toast', { children: 'Saved' }), /role="status"/)
  for (const [name, type] of [
    ['Checkbox', 'checkbox'],
    ['ColorInput', 'color'],
    ['Slider', 'range'],
  ]) {
    assert.match(html(name, { type: 'text' }), new RegExp('type="' + type + '"'))
  }
})
test('Segments renders accessible buttons with the chosen value and per-option attributes', () => {
  const content = html('Segments', {
    value: 'floor',
    onValueChange: noop,
    options: [
      { value: 'floor', label: 'Floor', 'data-tip': 'Plan' },
      { value: 'model', label: 'Model', disabled: true },
    ],
  })
  const buttons = content.match(/<button [^>]*>[^<]*<\/button>/g) ?? []
  assert.equal(buttons.length, 2)
  assert.match(buttons[0], /aria-pressed="true"/)
  assert.match(buttons[0], /data-tip="Plan"/)
  assert.match(buttons[0], />Floor<\//)
  assert.match(buttons[1], /aria-pressed="false"/)
  assert.match(buttons[1], /disabled=""/)
  assert.match(buttons[1], />Model<\//)
  for (const button of buttons) assert.match(button, /type="button"/)
})
test('Filled sliders preserve native fields and number units are read exactly once', () => {
  const filled = html('Slider', {
    variant: 'filled',
    icon: Lightbulb,
    formatValue: (n) => n + ' lx',
    name: 'light',
    defaultValue: 42,
    'aria-label': 'Lamp',
  })
  assert.match(filled, /class="filled-slider mist"/)
  const input = filled.match(/<input [^>]*>/)?.[0] ?? ''
  for (const attr of ['aria-valuetext="42 lx"', 'name="light"', 'type="range"', 'value="42"'])
    assert.ok(input.includes(attr))
  assert.match(filled, /<output [^>]*>42 lx<\/output>/)
  assert.doesNotMatch(html('Slider', { defaultValue: 40 }), /filled-slider|aria-valuetext/)
  const text = html('RollingNumber', { value: 22.5, suffix: '°' })
  assert.equal(text.replace(/<[^>]+>/g, ''), '22.5°')
  assert.doesNotMatch(text, /data-from/)
})
test('Dimension conversion and representational device state remain separate', () => {
  assert.match(html('Num', { label: 'Height', value: 2.85, change: noop }), /value="2850"/)
  assert.match(html('Num', { label: 'Rotation', unit: '°', value: 30, change: noop }), /value="30"/)
  const pin = html('DevicePin', {
    deviceId: 'a',
    selected: true,
    icon: Lightbulb,
    on: false,
    label: 'Room',
    onClick: noop,
  })
  assert.match(pin, /data-pin="a"/)
  assert.match(pin, /picked/)
  assert.doesNotMatch(pin, /pin on/)
  const make = (size) => html('DeviceBadge', { icon: Lightbulb, label: 'Desk', on: true, size })
  assert.match(make(16), /r="2.4"/)
  assert.match(make(17), /<svg/)
})

test('Select preserves native form props and supports a controlled list with an in-place trigger', () => {
  const select = html('Select', {
    name: 'zone',
    required: true,
    multiple: true,
    children: element('option', { value: 'a' }, 'Room'),
  })
  assert.match(select, /^<select .*required="".*multiple="">/)
  assert.match(select, /<option value="a">Room<\/option>/)
  const options = [
    { label: 'English', value: 'en' },
    { label: '简体中文', value: 'zh' },
  ]
  const props = { label: 'Language', name: 'lang', options, value: 'en', onValueChange: noop }
  const picker = html('Select', { ...props, placement: 'replace' })
  assert.match(picker, /type="hidden".*name="lang".*value="en"/)
  assert.match(picker, /type="button".*data-placement="replace".*aria-expanded="false"/)
  assert.match(picker, /role="listbox"/)
  assert.match(picker, /role="option".*aria-selected="true"/)
  assert.match(html('Select', props), /data-placement="below"/)
  assert.match(html('Select', { ...props, options: [] }), /<button [^>]*disabled/)
  assert.match(html('Language', { compact: true }), /data-placement="replace".*aria-haspopup="listbox"/)
})

test('Brand progress is bounded, resettable and separate from the looping image', () => {
  const at = (progress) => html('Loader', { progress, size: 60, alt: 'Import' })
  const initial = at(0)
  assert.equal(at(-12), initial)
  assert.equal(at(NaN), initial)
  assert.equal(at(101), at(100))
  assert.match(initial, /<svg width="60" height="60".*role="progressbar".*aria-label="Import"/)
  assert.match(initial, /aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"/)
  assert.match(initial, /stroke-width="1.25"/)
  assert.match(at(55.5), /aria-valuenow="55.5"/)
  assert.doesNotMatch(at(100), /clipPath|stroke-width|<img/)
  assert.match(html('Loader', { progress: 12, alt: '' }), /aria-hidden="true"/)
  const pair = render(
    element('div', null, ...[40, 70].map((progress) => element(ui.Loader, { progress }))),
  )
  const cuts = [...pair.matchAll(/<clipPath id="([^"]+)"/g)].map(([, id]) => id)
  assert.equal(new Set(cuts).size, 8)
  for (const id of cuts) assert.ok(pair.includes('clip-path="url(#' + id + ')"'))

  const loop = html('Loader', {})
  assert.match(loop, /<img [^>]*loader\.svg" width="42" height="42"/)
  assert.doesNotMatch(loop, /wordmark|progressbar/)
  const waiting = html('Waiting', { src: '/custom.svg', fullLogo: true })
  assert.match(waiting, /role="status"/)
  assert.match(waiting, /<img src="\/custom.svg"/)
  assert.match(waiting, /<img [^>]*wordmark\.svg" alt="" aria-hidden="true"/)
  assert.doesNotMatch(waiting, /progressbar/)
})

test('ColorPicker preserves the supplied color and disables every control as a group', () => {
  for (const [value, hue, saturation] of [
    ['#ff0000', 0, 100],
    ['#408040', 120, 50],
    ['#0000BB', 240, 100],
    ['#808080', 0, 0],
    ['#000000', 0, 0],
  ]) {
    const markup = html('ColorPicker', { value, onChange: noop, disabled: true })
    const inputs = markup.match(/<input [^>]*>/g)
    assert.match(markup, /<fieldset class="color-picker" disabled/)
    assert.match(markup, /aria-expanded="false"/)
    assert.doesNotMatch(markup, /颜色代码|色相角度|°/)
    assert.equal(inputs.length, 3)
    assert.ok(inputs.every((input) => input.includes('disabled')))
    assert.ok(inputs[0].includes('value="' + value.toLowerCase() + '"'))
    assert.ok(inputs[1].includes('value="' + hue + '"'))
    assert.ok(inputs[2].includes('value="' + saturation + '"'))
  }
})

test('ChatComposer only enables requested capabilities and is safe to render on the server', () => {
  const minimal = { value: { text: '' }, onChange: noop, onSend: noop, attachments: false }
  const plain = html('ChatComposer', minimal)
  assert.doesNotMatch(plain, /type="file"|listbox|语音输入|添加引用/)
  assert.match(plain, /aria-label="发送"[^>]*disabled/)
  const locked = html('ChatComposer', {
    ...minimal,
    attachments: true,
    disabled: true,
    value: { text: 'draft', references: [{ id: 'note', label: 'Details', text: '<b>quote</b>' }] },
    models: [
      { value: 'a', label: 'Unavailable', disabled: true },
      { value: 'b', label: 'Basic' },
    ],
    dictation: () => assert.fail('Dictation requires a click'),
  })
  assert.match(locked, /&lt;b&gt;quote&lt;\/b&gt;/)
  assert.match(locked, /切换模型 · Basic/)
  assert.match(locked, /语音输入/)
  assert.ok(locked.match(/<(?:button|textarea|input) [^>]*>/g).every((el) => el.includes('disabled')))
})

test('Custom chat fields own their references and respect the send and edit guards', () => {
  const reference = { id: 'book', label: 'Bookcase' }
  const edits = []
  const messages = []
  let field
  function preview(props) {
    return html('ChatComposer', {
      references: [reference],
      value: { text: 'move', references: [reference] },
      models: [{ value: 'a', label: 'Alpha' }],
      dictation: true,
      maxLength: 8,
      onChange: (draft) => edits.push(draft),
      onSend: (message) => messages.push(message),
      renderInput: (input) => {
        field = input
        return element('div', { role: 'textbox', 'aria-label': input.label }, input.text)
      },
      ...props,
    })
  }
  const markup = preview({ disabled: true })
  assert.match(markup, /role="textbox" aria-label="消息">move/)
  assert.doesNotMatch(markup, /textarea|添加引用|语音输入|Bookcase/)
  assert.match(markup, /type="file"/)
  assert.match(markup, /切换模型 · Alpha/)
  assert.equal(field.placeholder, '输入消息…')
  assert.equal(field.maxLength, 8)
  assert.ok(field.disabled)
  field.onChange('test')
  field.onSend()
  preview({ busy: true })
  assert.ok(field.readOnly)
  field.onChange('test')
  field.onSend()
  assert.deepEqual(edits, [])
  for (const props of [
    { value: { text: '  ' } },
    { maxLength: 3 },
    { models: [{ value: 'a', label: 'Alpha', disabled: true }] },
  ]) {
    preview(props)
    field.onSend()
  }
  assert.deepEqual(messages, [])
  preview({})
  field.onChange('move up')
  assert.deepEqual(edits, [{ text: 'move up', references: [reference] }])
  field.onSend()
  assert.deepEqual(messages, [{ text: 'move', references: [reference], model: 'a', uploads: [] }])
})

test('SplitSlider clamps each reading and keeps disabled native inputs with distinct names', () => {
  const markup = html('SplitSlider', {
    height: 12,
    disabled: true,
    left: { name: 'west', value: -3, onChange: noop },
    right: { name: 'east', value: 102, onChange: noop },
  })
  assert.match(markup, /--slider-height:12px/)
  const fields = markup.match(/<input [^>]*>/g)
  assert.equal(fields.length, 2)
  for (const field of fields) assert.match(field, /disabled=""/)
  assert.match(fields[0], /aria-valuetext="0%".*dir="ltr".*name="west".*value="0"/)
  assert.match(fields[1], /aria-valuetext="100%".*dir="rtl".*name="east".*value="100"/)
})
