import assert from 'node:assert/strict'
import { build } from 'esbuild'

// Exercise the same compiled controls a package consumer imports.
export async function testModels(page) {
  const { outputFiles } = await build({
    stdin: {
      contents: `
        export { mount, signal, nextTick } from 'bingox'
        export { Checkbox, Form, Input, Radio, Select, Switch, Textarea } from './lib/index.js'
      `,
      resolveDir: process.cwd(),
    },
    format: 'iife',
    globalName: 'ui',
    bundle: true,
    write: false,
  })
  await page.setContent('<form></form>')
  await page.addScriptTag({ content: outputFiles[0].text })
  const result = await page.evaluate(async () => {
    const { mount, signal, nextTick, Input, Textarea, Checkbox, Switch, Radio, Select } = ui
    const form = document.querySelector('form')
    const data = () => Object.fromEntries(new FormData(form))
    const edits = []
    const notify = (value) => edits.push(value)
    const text = signal('kept')
    const options = ['a', 'b', 'c'].map((value) => ({ value, label: value }))
    const ready = signal(false)
    const dispose = mount(
      () => [
        Input({
          name: 'text',
          clearable: true,
          get value() {
            return text.value
          },
          onUpdateValue(value) {
            notify(value)
            if (value && value !== 'refused') text.value = value.toUpperCase()
          },
        }),
        Textarea({ name: 'notes', defaultValue: 'local', onUpdateValue: notify }),
        Checkbox({ name: 'box', value: false, onUpdateValue: notify }),
        Switch({ name: 'toggle', value: false, onUpdateValue: notify }),
        Checkbox({
          name: 'always',
          value: true,
          inputValue: 'x',
          indeterminate: true,
          onUpdateValue: notify,
        }),
        Checkbox({ name: 'saved', defaultValue: true, inputValue: 'yes', onUpdateValue: notify }),
        Radio({ name: 'radio', value: 'a', options, onUpdateValue: notify }),
        Select({ name: 'pick', value: 'a', options, onUpdateValue: notify }),
        Select({ name: 'many', multiple: true, value: ['b'], options, onUpdateValue: notify }),
        Select({
          name: 'late',
          value: 'c',
          get options() {
            return ready.value ? options : []
          },
          onUpdateValue: notify,
        }),
      ],
      form,
    )
    await nextTick()
    const { text: input, notes, box, toggle, always, saved, radio, pick, many } = form.elements
    const type = (el, value, isComposing = false) => {
      el.value = value
      el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing }))
    }
    const compose = (el, phase) =>
      el.dispatchEvent(new CompositionEvent('composition' + phase, { bubbles: true }))
    const during = []
    form.addEventListener('input', (e) => {
      during.push(new FormData(form).getAll(e.target.name))
    })
    type(input, 'refused')
    box.click()
    toggle.click()
    always.click()
    radio[1].click()
    pick.value = 'c'
    pick.dispatchEvent(new Event('input', { bubbles: true }))
    pick.dispatchEvent(new Event('change', { bubbles: true }))
    many.options[0].selected = true
    many.dispatchEvent(new Event('change', { bubbles: true }))
    form.querySelector('.bx-input button').click()
    const refused = [data(), new FormData(form).getAll('many'), always.indeterminate]
    ready.value = true
    await nextTick()
    type(input, 'edit')
    const accepted = data()
    compose(input, 'start')
    type(input, '草稿', true)
    type(input, '测试a')
    const draft = [input.value, text.value]
    compose(input, 'end')
    type(input, '测试a')
    const committed = [input.value, text.value]
    compose(input, 'start')
    input.value = 'refused'
    compose(input, 'end')
    input.value = 'refused'
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }))
    compose(notes, 'start')
    type(notes, '拼', true)
    notes.value = '拼音'
    compose(notes, 'end')
    type(notes, '拼音')
    type(notes, '拼音!')
    saved.click()
    await nextTick()
    form.addEventListener('reset', (e) => e.preventDefault(), { once: true })
    form.reset()
    await nextTick()
    const canceled = data()
    compose(notes, 'start')
    type(notes, '待选', true)
    form.reset()
    await nextTick()
    notes.value = '迟到'
    compose(notes, 'end')
    type(notes, '迟到')
    const reset = data()
    dispose()
    type(input, 'disposed')
    return {
      refused,
      accepted,
      draft,
      committed,
      canceled,
      reset,
      edits,
      during: during.slice(0, 8),
    }
  })
  const initial = {
    text: 'kept',
    notes: 'local',
    always: 'x',
    saved: 'yes',
    radio: 'a',
    pick: 'a',
    many: 'b',
  }
  const after = { ...initial, late: 'c', text: '测试A' }
  const { saved, ...withoutSaved } = after
  assert.deepEqual(result, {
    refused: [initial, ['b'], true],
    accepted: { ...initial, late: 'c', text: 'EDIT' },
    draft: ['测试a', 'EDIT'],
    committed: ['测试A', '测试A'],
    canceled: { ...withoutSaved, notes: '拼音!' },
    reset: after,
    edits: [
      'refused',
      true,
      true,
      false,
      'b',
      'c',
      ['b', 'a'],
      '',
      'edit',
      '测试a',
      'refused',
      'refused',
      '拼音',
      '拼音!',
      false,
    ],
    during: [['kept'], [], [], ['x'], ['a'], ['a'], ['kept'], ['EDIT']],
  })

  // While a controlled option is absent, restoring the DOM projects only
  // available keys. The paired change event must not submit that projection.
  const late = await page.evaluate(async () => {
    const { mount, nextTick, Select, signal } = ui
    const form = document.querySelector('form')
    const options = signal(['a', 'b'])
    const edits = []
    const field = (name, value, multiple = false) =>
      Select({
        name,
        value,
        multiple,
        get options() {
          return options.value.map((value) => ({ value, label: value }))
        },
        onUpdateValue(value) {
          edits.push(value)
        },
      })
    const dispose = mount(() => [field('one', 'x'), field('many', ['x', 'a'], true)], form)
    await nextTick()
    const { one, many } = form.elements
    for (const field of [one, many]) {
      Array.from(field.options).find((option) => option.value === 'b').selected = true
      field.dispatchEvent(new Event('input', { bubbles: true }))
      field.dispatchEvent(new Event('change', { bubbles: true }))
    }
    const pending = Array.from(new FormData(form))
    one.value = 'a'
    one.dispatchEvent(new Event('change', { bubbles: true }))
    options.value = ['a', 'b', 'x']
    await nextTick()
    const restored = Array.from(new FormData(form))
    dispose()
    return { edits, pending, restored }
  })
  assert.deepEqual(late, {
    edits: ['b', ['a', 'b'], 'a'],
    pending: [['many', 'a']],
    restored: [
      ['one', 'x'],
      ['many', 'a'],
      ['many', 'x'],
    ],
  })

  // Chromium can finish composition without another input. Other IMEs send
  // a trailing input with the raw value or the reconciled DOM value.
  await page.setContent('<main></main>')
  const validations = await page.evaluate(async () => {
    const { mount, nextTick, signal, Form, Input, Textarea } = ui
    const calls = []
    const text = signal('')
    const dispose = mount(
      () =>
        Form({
          validateOn: 'input',
          rules: {
            text(value, data) {
              calls.push([value, data.get('notes')])
            },
          },
          onSubmit() {},
          children: [
            Input({
              name: 'text',
              get value() {
                return text.value
              },
              onUpdateValue(value) {
                text.value = value.toUpperCase()
              },
            }),
            Textarea({ name: 'notes' }),
          ],
        }),
      'main',
    )
    await nextTick()
    const { text: input, notes } = document.querySelector('form').elements
    function compose(el, value, isComposing = true) {
      el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
      el.value = value
      el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing }))
      el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }))
    }
    compose(input, '测试a')
    await nextTick()
    compose(input, '测试b', false)
    input.value = '测试b'
    input.dispatchEvent(
      new InputEvent('input', { bubbles: true, inputType: 'insertFromComposition' }),
    )
    compose(notes, '拼音')
    notes.dispatchEvent(new InputEvent('input', { bubbles: true }))
    notes.value = '拼音!'
    notes.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }))
    await nextTick()
    dispose()
    return calls
  })
  assert.deepEqual(validations, [
    ['测试A', ''],
    ['测试B', ''],
    ['测试B', '拼音'],
    ['测试B', '拼音!'],
  ])

  // Real reset clicks can run microtasks earlier than a scripted form.reset().
  await page.setContent('<form><main></main><button type="reset">Reset</button></form>')
  await page.evaluate(() => {
    const { mount, Input, Select } = ui
    mount(
      () => [
        Input({ name: 'secret', type: 'password', value: 'kept', onUpdateValue() {} }),
        Select({
          name: 'virtual',
          options: [{ value: 'a', label: 'A' }],
          defaultValue: ['a'],
          virtual: true,
          multiple: true,
        }),
      ],
      'main',
    )
  })
  await page.locator('button[type=reset]').click()
  await page.waitForFunction(() => {
    const data = new FormData(document.querySelector('form'))
    return data.get('secret') === 'kept' && data.get('virtual') === 'a'
  })
  assert.equal(await page.locator('input[type=password]').getAttribute('value'), null)
}
