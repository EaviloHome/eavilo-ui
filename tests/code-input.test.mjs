import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement as element } from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { CodeInput } from '../dist/index.js'

test('CodeInput exposes a single native field and hides duplicate display characters from assistive technology', () => {
  const markup = render(
    element(CodeInput, {
      value: 'XP9F28',
      onValueChange() {},
      name: 'code',
      autoComplete: 'off',
      'aria-label': 'Access code',
      'data-autofocus': true,
      required: true,
      disabled: true,
    }),
  )
  assert.equal((markup.match(/<input /g) ?? []).length, 1)
  const input = markup.match(/<input [^>]+>/)?.[0] ?? ''
  for (const attr of [
    'type="text"',
    'name="code"',
    'value="XP9F28"',
    'autoComplete="off"',
    'aria-label="Access code"',
    'data-autofocus="true"',
    'required=""',
    'disabled=""',
  ])
    assert.ok(input.includes(attr), attr)
  assert.doesNotMatch(input, /maxLength/i)
  assert.match(markup, /<span aria-hidden="true">/)
  assert.equal((markup.match(/data-group=/g) ?? []).length, 1)
})
