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
