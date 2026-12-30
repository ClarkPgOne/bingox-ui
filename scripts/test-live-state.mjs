import assert from 'node:assert/strict'

// Exercise the package with live props. Read the native payload separately from
// the visible controls, proposals to the parent and actual form notifications.
export async function testLiveState(page) {
  const { errors: failures, checks } = await page.evaluate(async () => {
    const {
      mount,
      signal,
      nextTick,
      createForm,
      Form,
      Field,
      Slider,
      Rate,
      TagInput,
      FormList,
      EditableText,
      Upload,
      Mentions,
      Cascader,
      Calendar,
    } = adminUI
    const root = document.querySelector('main')
    const one = (s) => root.querySelector(s)
    const all = (s) => [...root.querySelectorAll(s)]
    const tick = async () => {
      await nextTick()
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
    const key = (el, key) =>
      el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    const input = (el, text) => {
      el.value = text
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
    const errors = []
    let checks = 0
    function check(label, actual, expected) {
      checks++
      if (JSON.stringify(actual) !== JSON.stringify(expected))
        errors.push(
          label + ' got ' + JSON.stringify(actual) + ' expected ' + JSON.stringify(expected),
        )
    }
    const a = { label: 'Alpha', value: 'a' },
      b = { label: 'Beta', value: 'b' },
      locked = { label: 'Locked', value: 'x', disabled: true }
    const data = (name) => new FormData(one('form')).getAll(name)
    for (const component of ['Transfer', 'ToggleGroup', 'PermissionTree']) {
      const items = signal([a, b, locked]),
        disabled = signal(false),
        controlled = signal(undefined)
      const controller = createForm(),
        changes = [],
        proposals = [],
        sent = []
      const props = {
        name: 'choice',
        label: 'Choice',
        defaultValue: ['a', 'a', 'x', 'missing'],
        multiple: true,
        get options() {
          return items.value
        },
        get groups() {
          return items.value.length ? [{ key: 'items', label: 'Items', options: items.value }] : []
        },
        get disabled() {
          return disabled.value
        },
        get value() {
          return controlled.value
        },
        onUpdateValue: (v) => proposals.push(v),
      }
      const dispose = mount(
        () =>
          Form({
            controller,
            onSubmit: (d) => sent.push(d.getAll('choice')),
            onValuesChange: (d) => changes.push(d.getAll('choice')),
            children: Field({
              label: 'Choice',
              required: true,
              children: adminUI[component](props),
            }),
          }),
        root,
      )
      await tick()
      const inspect = async (label, values, valid) => {
        const ok = await controller.validate()
        one('form').requestSubmit()
        await tick()
        check(
          component + ' ' + label,
          [data('choice'), ok, sent.splice(0)],
          [values, valid, valid ? [values] : []],
        )
      }
      await inspect('deduplicated', ['a'], true)
      items.value = [b, locked]
      await tick()
      await inspect('removed', [], false)
      items.value = [locked]
      await tick()
      await inspect('locked only', [], false)
      items.value = []
      await tick()
      await inspect('empty', [], false)
      disabled.value = true
      await tick()
      await inspect('disabled', [], true)
      disabled.value = false
      items.value = [b, locked]
      await tick()
      check(component + ' passive updates', [changes, proposals], [[], []])
      if (component !== 'PermissionTree') {
        one('button:enabled').click()
        await tick()
        await inspect('choose available', ['b'], true)
        check(component + ' one edit', [changes.splice(0), proposals.splice(0)], [[['b']], [['b']]])
        items.value = [a, b, locked]
        await tick()
        controller.setErrors({ choice: 'Wrong item' })
        controller.setValues({ choice: ['a', 'a', 'x', 'invalid'] })
        await tick()
        await inspect('replace', ['a'], true)
        check(
          component + ' replacement',
          [changes.splice(0), proposals.splice(0)],
          [[['a']], [['a']]],
        )
        controlled.value = ['b']
        await tick()
        controller.setValues({ choice: ['a'] })
        await tick()
        await inspect('rejected', ['b'], true)
        check(
          component + ' rejected proposal',
          [changes.splice(0), proposals.splice(0)],
          [[], [['a']]],
        )
        controlled.value = undefined
        await tick()
      }
      controller.reset()
      await tick()
      await inspect(
        'reset with filtered options',
        component === 'PermissionTree' ? [] : ['a'],
        component !== 'PermissionTree',
      )
      dispose()
    }
    {
      const step = signal(10),
        max = signal(100),
        score = signal(5),
        readOnly = signal(false)
      const dispose = mount(
        () =>
          Form({
            children: [
              Slider({
                name: 'size',
                defaultValue: 13,
                get step() {
                  return step.value
                },
                get max() {
                  return max.value
                },
              }),
              Slider({ name: 'fraction', defaultValue: 0.24, min: 0.1, step: 0.1, max: 1 }),
              Rate({
                name: 'rate',
                defaultValue: 5,
                get count() {
                  return score.value
                },
                get readOnly() {
                  return readOnly.value
                },
              }),
            ],
          }),
        root,
      )
      await tick()
      const sliders = () => [
        all('output').map((el) => el.textContent),
        data('size'),
        data('fraction'),
      ]
      check('snap to step', sliders(), [['10', '0.2'], ['10'], ['0.2']])
      step.value = 4
      max.value = 11
      score.value = 3
      await tick()
      check('recompute step and bounds', sliders(), [['8', '0.2'], ['8'], ['0.2']])
      check('removed score', [all('.bx-rate [data-on]').length, data('rate')], [0, []])
      score.value = 5
      await tick()
      one('.bx-rate label').dispatchEvent(new PointerEvent('pointerenter'))
      await tick()
      readOnly.value = true
      await tick()
      check('stop preview on lock', [all('.bx-rate [data-on]').length, data('rate')], [5, ['5']])
      readOnly.value = false
      input(one('[type=range]'), '4')
      await tick()
      one('form').reset()
      await tick()
      check('reset to adjusted step', sliders(), [['8', '0.2'], ['8'], ['0.2']])
      dispose()
    }
    {
      const controller = createForm(),
        changes = []
      const dispose = mount(
        () =>
          Form({
            controller,
            onValuesChange: (d) => changes.push(d.getAll('tags')),
            children: [
              TagInput({ name: 'tags', defaultValue: ['one'] }),
              FormList({ name: 'people', defaultValue: ['A', 'B'] }),
              EditableText({ name: 'title', defaultValue: 'A' }),
            ],
          }),
        root,
      )
      await tick()
      const draft = one('.bx-chip-input input:not([type=hidden])')
      input(draft, 'two')
      await tick()
      check('no tag commit for a draft', changes, [])
      key(draft, 'Enter')
      await tick()
      check('tag committed once', changes.splice(0), [['one', 'two']])
      controller.setErrors({ tags: 'Tags error', people: 'List error', title: 'Title error' })
      await tick()
      one('.bx-chip-input button').click()
      await tick()
      check(
        'clear only edited field',
        all('.bx-rule-error').map((el) => el.textContent),
        ['List error', 'Title error'],
      )
      all('.bx-formlist > div button').at(-1).click()
      await tick()
      check(
        'list structural edit',
        all('.bx-rule-error').map((el) => el.textContent),
        ['Title error'],
      )
      one('.bx-edit-trigger').click()
      await tick()
      const edit = one('.bx-editable input:not([type=hidden])')
      input(edit, 'B')
      key(edit, 'Enter')
      await tick()
      check('clear saved title error', [data('title'), await controller.validate()], [['B'], true])
      dispose()
    }
    {
      const events = [],
        waiting = [],
        disabled = signal(false)
      const dispose = mount(
        () =>
          Form({
            onValuesChange: (d) => events.push('change ' + d.get('photo')?.name),
            children: Upload({
              name: 'photo',
              accept: 'image/*',
              get disabled() {
                return disabled.value
              },
              multiple: true,
              dropzone: true,
              paste: true,
              beforeUpload: (file) =>
                file.name === 'wait.png' ? new Promise((resolve) => waiting.push(resolve)) : true,
              onReject: (file) => events.push('skip ' + file.name),
              onFiles: (list) => events.push('files ' + list.map((f) => f.name).join(',')),
            }),
          }),
        root,
      )
      await tick()
      const field = one('[type=file]')
      async function pick(method, ...names) {
        const dt = new DataTransfer()
        for (const name of names)
          dt.items.add(
            new File(['test'], name, { type: name.endsWith('.txt') ? 'text/plain' : 'image/png' }),
          )
        if (method === 'pick') {
          field.files = dt.files
          field.dispatchEvent(new Event('change', { bubbles: true }))
        } else {
          const event = new Event(method, { bubbles: true, cancelable: true })
          Object.defineProperty(event, method === 'paste' ? 'clipboardData' : 'dataTransfer', {
            value: dt,
          })
          field.dispatchEvent(event)
        }
        await tick()
      }
      for (const method of ['pick', 'drop', 'paste']) {
        const name = method + '.png'
        await pick(method, 'reject.txt', name)
        check(
          method + ' accepts and rejects once',
          [events.splice(0).sort(), data('photo').map((f) => f.name)],
          [['change ' + name, 'files ' + name, 'skip reject.txt'], [name]],
        )
      }
      await pick('pick', 'wait.png')
      check('pending file check', field.validity.valid, false)
      disabled.value = true
      await tick()
      disabled.value = false
      await tick()
      check(
        'cancel busy field',
        [field.validity.valid, field.hasAttribute('aria-busy')],
        [true, false],
      )
      waiting.shift()(true)
      await tick()
      check(
        'ignore result after disable',
        [data('photo').map((f) => f.name), events.splice(0)],
        [['paste.png'], []],
      )
      await pick('drop', 'reject.txt')
      check(
        'all files rejected',
        [data('photo').map((f) => f.name), events],
        [['paste.png'], ['skip reject.txt']],
      )
      dispose()
    }
    {
      const options = signal([a, b]),
        readOnly = signal(false),
        text = signal(''),
        selected = []
      const dispose = mount(
        () =>
          Mentions({
            get value() {
              return text.value
            },
            onUpdateValue: (v) => (text.value = v),
            get options() {
              return options.value
            },
            get readOnly() {
              return readOnly.value
            },
            onSelect: (o) => selected.push(o.value),
          }),
        root,
      )
      await tick()
      const el = one('textarea')
      el.focus()
      input(el, '@')
      await tick()
      key(el, 'ArrowDown')
      await tick()
      options.value = [a]
      await tick()
      check(
        'candidate index follows list',
        el.getAttribute('aria-activedescendant'),
        one('[role=option]')?.id,
      )
      readOnly.value = true
      await tick()
      key(el, 'Enter')
      await tick()
      check(
        'ignore read-only mentions',
        [text.value, selected.slice(), el.hasAttribute('aria-controls')],
        ['@', [], false],
      )
      readOnly.value = false
      await tick()
      check('no stale list on unlock', all('[role=listbox]').length, 0)
      input(el, '@a')
      await tick()
      text.value = 'external'
      await tick()
      key(el, 'Enter')
      await tick()
      check('discard obsolete insertion range', [text.value, selected.slice()], ['external', []])
      input(el, '@a')
      await tick()
      key(el, 'Enter')
      await tick()
      check('fresh insertion', [text.value, selected], ['@a ', ['a']])
      dispose()
    }
    {
      const options = signal([a]),
        disabled = signal(false),
        pending = [],
        sent = []
      const dispose = mount(
        () =>
          Form({
            onSubmit: (d) => sent.push(d.getAll('path')),
            children: Cascader({
              name: 'path',
              required: true,
              defaultValue: ['a', 'b'],
              get options() {
                return options.value
              },
              get disabled() {
                return disabled.value
              },
              loadChildren: (branch, signal) =>
                new Promise((resolve, reject) =>
                  pending.push({ branch: branch.value, resolve, reject, signal }),
                ),
            }),
          }),
        root,
      )
      await tick()
      async function submit(label, expected) {
        one('form').requestSubmit()
        await tick()
        check('path ' + label, sent.splice(0), expected)
      }
      await submit('pending ancestor', [])
      check('load selected parent first', pending[0]?.branch, 'a')
      pending.shift()?.resolve([b])
      await tick()
      check('check selected leaf', pending[0]?.branch, 'b')
      pending.shift()?.resolve([])
      await tick()
      await submit('resolved', [['a', 'b']])
      options.value = [{ ...a, disabled: true }]
      await tick()
      check(
        'no orphaned path on disabled ancestor',
        [all('[role=combobox]').length, data('path')],
        [1, []],
      )
      await submit('unavailable', [])
      options.value = []
      await tick()
      await submit('no choices', [])
      dispose()
    }
    {
      const options = signal([a]),
        requests = []
      const dispose = mount(
        () =>
          Form({
            children: Cascader({
              name: 'path',
              required: true,
              defaultValue: ['a'],
              get options() {
                return options.value
              },
              loadChildren: (branch, signal) =>
                new Promise((resolve, reject) => requests.push({ signal, resolve, reject })),
            }),
          }),
        root,
      )
      await tick()
      requests.shift()?.reject(new Error('no result'))
      await tick()
      check('block partial path after failure', one('form').checkValidity(), false)
      one('.bx-cascade > button')?.click()
      await tick()
      const retry = requests.shift()
      options.value = [b]
      await tick()
      check('cancel orphaned branch', retry?.signal.aborted, true)
      retry?.resolve([b])
      await tick()
      check('ignore late child', all('[role=combobox]').length, 1)
      dispose()
    }
    for (const type of ['ContextMenu', 'Menubar']) {
      const items = signal([{ value: 'parent', label: 'Parent', children: [a] }, b]),
        events = []
      const props = {
        get items() {
          return items.value
        },
        get menus() {
          return [{ label: 'Main', items: items.value }]
        },
        onSelect: (v) => events.push(v),
      }
      const dispose = mount(() => adminUI[type](props), root)
      await tick()
      if (type === 'ContextMenu') key(one('.bx-context'), 'ContextMenu')
      else one('.bx-menubar > button').click()
      await tick()
      one('.bx-actions button[data-index="0"]').click()
      await tick()
      check(type + ' nested panels', all('.bx-actions').length, 2)
      items.value = [{ ...items.value[0], disabled: true }, b]
      await tick()
      check(type + ' hide unavailable submenu', all('.bx-actions').length, 1)
      one('.bx-actions .bx-actions button[data-index]')?.click()
      await tick()
      check(type + ' blocked child', events, [])
      dispose()
    }
    {
      const dispose = mount(() => Calendar({ week: true, defaultValue: '2026-12-08' }), root)
      await tick()
      const day = one('[aria-label="2026-12-11"]')
      day.focus()
      day.click()
      await tick()
      check('keep day focus', document.activeElement.getAttribute('aria-label'), '2026-12-11')
      key(one('[aria-label="2026-12-11"]'), 'PageDown')
      await tick()
      check('page by week', document.activeElement.getAttribute('aria-label'), '2026-12-18')
      dispose()
    }
    {
      const options = signal([a, b]),
        changes = []
      const dispose = mount(
        () =>
          Form({
            onValuesChange: (d) => changes.push(d.getAll('tree')),
            children: [
              adminUI.TreeSelect({
                name: 'tree',
                required: true,
                multiple: true,
                maxCount: 1,
                defaultValue: ['a'],
                get nodes() {
                  return options.value
                },
              }),
              adminUI.Select({
                name: 'pick',
                required: true,
                defaultValue: 'a',
                get options() {
                  return options.value
                },
              }),
            ],
          }),
        root,
      )
      await tick()
      options.value = [{ ...a, disabled: true }, b]
      await tick()
      check(
        'unavailable choices fail native validation',
        [data('tree'), data('pick'), one('form').checkValidity()],
        [[], [], false],
      )
      options.value = [b]
      await tick()
      one('form').reset()
      await tick()
      check('no restored stale key', [data('tree'), one('.bx-tree-select input').value], [[], ''])
      one('.bx-tree-select button').click()
      await tick()
      one('[role=treeitem]').click()
      await tick()
      check('stale key does not consume tree limit', [data('tree'), changes], [['b'], [['b']]])
      dispose()
    }
    {
      const items = signal([
          { title: 'A', content: 'A' },
          { title: 'B', content: 'B' },
        ]),
        calls = []
      const dispose = mount(
        () =>
          adminUI.Collapse({
            defaultValue: [1],
            get items() {
              return items.value
            },
            onUpdateValue: (v) => calls.push(v),
          }),
        root,
      )
      await tick()
      items.value = items.value.slice(0, 1)
      await tick()
      one('button').click()
      await tick()
      check('omit removed panels from next change', calls, [[0]])
      dispose()
    }
    {
      const dispose = mount(
        () =>
          Form({
            children: Field({
              label: 'People',
              required: true,
              children: FormList({ name: 'people', defaultValue: [] }),
            }),
          }),
        root,
      )
      await tick()
      check('empty required list', one('form').checkValidity(), false)
      one('.bx-formlist > button').click()
      await tick()
      check('new row inherits required', one('form').checkValidity(), false)
      input(one('[name=people]'), 'Ada')
      await tick()
      check('complete row', one('form').checkValidity(), true)
      one('.bx-formlist > div button').click()
      await tick()
      check('last row removed', [data('people'), one('form').checkValidity()], [[], false])
      dispose()
    }
    {
      const controller = createForm()
      const dispose = mount(
        () =>
          Form({
            controller,
            children: [
              adminUI.Input({ name: 'code', value: 'kept', onUpdateValue() {} }),
              adminUI.CheckboxGroup({
                name: 'items',
                options: [a, b],
                selectAll: true,
                defaultValue: ['a'],
              }),
              adminUI.TimePicker({ name: 'hour', defaultValue: '10:00' }),
            ],
          }),
        root,
      )
      await tick()
      controller.setErrors({ code: 'Try again', items: 'Choose both', hour: 'Too early' })
      const errorsShown = () => all('.bx-rule-error').map((node) => node.textContent)
      input(one('[name=code]'), 'refused')
      await tick()
      check('keep errors for rejected edits', errorsShown(), [
        'Try again',
        'Choose both',
        'Too early',
      ])
      one('.bx-checks input').click()
      await tick()
      check('select all clears its own error', errorsShown(), ['Try again', 'Too early'])
      input(one('.bx-time select'), '11')
      await tick()
      check('time field clears its own error', errorsShown(), ['Try again'])
      dispose()
    }
    return { errors, checks }
  })
  assert.deepEqual(failures, [], failures.join('\n'))
  return checks
}
