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
  ui.swapLocale()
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
  assert.match(html('Segment', { active: true }), /aria-pressed="true"/)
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
test('Segments accepts one option list and still renders composed children', () => {
  const content = html('Segments', {
    value: 'floor',
    onValueChange: noop,
    options: [
      { value: 'floor', label: 'Floor', 'data-tip': 'Plan' },
      { value: 'model', label: 'Model', disabled: true },
    ],
  })
  assert.equal((content.match(/<button /g) || []).length, 2)
  assert.match(content, /<button [^>]*aria-pressed="true"[^>]*data-tip="Plan"[^>]*>Floor/)
  assert.match(content, /<button [^>]*aria-pressed="false"[^>]*disabled=""[^>]*>Model/)
  const child = element(ui.Segment, { active: true }, 'Mine')
  assert.match(html('Segments', { children: child }), /aria-pressed="true">Mine/)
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
