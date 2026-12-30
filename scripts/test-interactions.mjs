import assert from 'node:assert/strict'
import { build } from 'esbuild'

// Bind signals through getters so a parent can accept, normalize or refuse an edit.
export async function testInteractions(page) {
  const { outputFiles } = await build({
    stdin: {
      contents: "export {mount, signal, nextTick} from 'bingox'; export * from './lib/index.js'",
      resolveDir: process.cwd(),
    },
    format: 'iife',
    globalName: 'kit',
    bundle: true,
    write: false,
  })
  await page.setContent('<!doctype html><main></main>')
  await page.addStyleTag({ path: 'lib/style.css' })
  await page.addScriptTag({ content: outputFiles[0].text })
  const checks = await page.evaluate(async () => {
    const { mount, signal, nextTick } = kit
    const root = document.querySelector('main')
    let dispose
    const render = async (view) => {
      dispose?.()
      dispose = mount(view, root)
      await tick()
    }
    const tick = async () => {
      await nextTick()
      await nextTick()
    }
    const find = (s) => root.querySelector(s)
    const all = (s) => Array.from(root.querySelectorAll(s))
    const key = async (el, code, opts = {}) => {
      el.focus()
      el.dispatchEvent(
        new KeyboardEvent('keydown', { key: code, bubbles: true, cancelable: true, ...opts }),
      )
      await tick()
    }
    const checks = []
    const check = (name, actual, expected) =>
      checks.push([name, JSON.parse(JSON.stringify(actual)), expected])
    const selected = () => all('[aria-current=page]').map((el) => el.textContent.trim())
    async function testSelectionAndTree() {
      for (const mode of ['reject', 'accept', 'normalize']) {
        const value = signal('a'),
          keys = signal([1]),
          calls = []
        const options = ['a', 'b', 'c'].map((value) => ({ label: value, value }))
        await render(() => [
          kit.Segmented({
            label: 'Level',
            options,
            get value() {
              return value.value
            },
            onUpdateValue(v) {
              calls.push(v)
              if (mode !== 'reject') value.value = mode === 'accept' ? v : 'c'
            },
          }),
          kit.Table({
            columns: [{ key: 'id', title: 'ID' }],
            dataSource: [{ id: 1 }, { id: 2 }, { id: 3 }],
            rowKey: (o) => o.id,
            rowSelection: true,
            get selectedKeys() {
              return keys.value
            },
            onSelectionChange(v) {
              calls.push(v)
              if (mode !== 'reject') keys.value = mode === 'accept' ? v : [3]
            },
          }),
        ])
        all('[type=radio]')[1].click()
        all('tbody input')[1].click()
        await tick()
        check(
          'Segmented ' + mode,
          all('[type=radio]:checked').map((n) => n.value),
          [value.value],
        )
        check(
          'Table ' + mode,
          all('tbody input').flatMap((n, i) => (n.checked ? [i + 1] : [])),
          keys.value,
        )
        check('One event for each edit ' + mode, calls, ['b', [1, 2]])
      }

      {
        const current = signal(1)
        const changes = []
        await render(() =>
          kit.Table({
            caption: 'Orders',
            columns: [{ key: 'title', title: 'Title', sortable: true }],
            dataSource: [{ title: 'First' }, { title: 'Second' }],
            pageSize: 1,
            get page() {
              return current.value
            },
            onUpdatePage: (next) => changes.push(next),
          }),
        )
        all('button')
          .find((b) => b.textContent.trim() === '2')
          .click()
        await tick()
        check(
          'Table refused page',
          [changes, selected(), find('tbody').textContent.trim()],
          [[2], ['1'], 'First'],
        )
        current.value = 2
        await tick()
        check(
          'Table applies external page without notifying',
          [changes, selected(), find('tbody').textContent.trim()],
          [[2], ['2'], 'Second'],
        )
        find('thead button').click()
        await tick()
        check('Table sort requests first page once', [changes, selected()], [[2, 1], ['2']])
      }
      {
        const highlight = signal(0)
        const changes = []
        await render(() =>
          kit.Chart({
            label: 'Channels',
            data: [
              { label: 'A', value: 5 },
              { label: 'B', value: 9 },
            ],
            get activeIndex() {
              return highlight.value
            },
            onSelect: (point, i) => changes.push([point.label, i]),
          }),
        )
        find('svg g:last-of-type').dispatchEvent(new Event('pointerenter'))
        all('button')[1].click()
        await tick()
        check(
          'Chart ignores hover and refused selection when controlled',
          [changes, find('[aria-pressed=true]').textContent.trim()],
          [[['B', 1]], 'A'],
        )
        highlight.value = 1
        await tick()
        check(
          'Chart reflects external selection without notifying',
          [changes, find('[aria-pressed=true]').textContent.trim()],
          [[['B', 1]], 'B'],
        )
      }
      {
        const changes = []
        await render(() =>
          kit.Menu({
            items: ['Home', 'More'],
            submenus: { More: ['Left', 'Right'] },
            onUpdateValue: (v) => changes.push(v),
          }),
        )
        all('button')[1].click()
        await tick()
        find('.bx-submenu').click()
        await tick()
        check('Menu nested current item', selected(), ['Left'])
        check('Menu selection', changes, ['Left'])
      }
      {
        const calls = [],
          disabled = signal(false)
        await render(() =>
          kit.Dropdown({
            label: 'Actions',
            items: ['New', 'Edit', 'Remove'],
            disabledItems: ['Edit'],
            get disabled() {
              return disabled.value
            },
            onSelect: (s) => calls.push(s),
          }),
        )
        await key(find('button'), 'ArrowDown')
        await key(document.activeElement, 'ArrowDown')
        check('Dropdown skips disabled', document.activeElement.textContent.trim(), 'Remove')
        disabled.value = true
        await tick()
        find('.bx-dropdown-panel button')?.click()
        await tick()
        check('Dropdown disabled while open', [!!find('.bx-dropdown-panel'), calls], [false, []])
      }
      {
        const items = signal(['Old A', 'Old B', 'Old C']),
          calls = []
        await render(() =>
          kit.Command({
            label: 'Search',
            get items() {
              return items.value
            },
            onSelect: (s) => calls.push(s),
          }),
        )
        find('button').click()
        await tick()
        const input = find('input')
        await key(input, 'ArrowUp')
        items.value = ['New']
        await tick()
        check(
          'Command active result after shrinking list',
          document
            .getElementById(input.getAttribute('aria-activedescendant'))
            ?.textContent.trim() ?? null,
          'New',
        )
        await key(input, 'Enter')
        check('Command selects current result once', calls, ['New'])
      }
      {
        const calls = [],
          tabs = signal(['A', 'B', 'C'])
        await render(() =>
          kit.Tabs({
            get items() {
              return tabs.value
            },
            value: 'B',
            panel: (v) => v,
            onUpdateValue: (v) => calls.push(v),
          }),
        )
        await key(all('[role=tab]')[1], 'ArrowRight')
        check(
          'Tabs refused selection',
          [find('[aria-selected=true]')?.textContent, find('[role=tabpanel]')?.textContent, calls],
          ['B', 'B', ['C']],
        )
        tabs.value = ['A', 'C']
        await tick()
        check(
          'Tabs removed active item',
          [all('[role=tab][tabindex="0"]').length, find('[role=tabpanel]')?.textContent],
          [1, 'A'],
        )
      }
      {
        const calls = []
        await render(() =>
          kit.Carousel({ items: ['a', 'b'], loop: false, onUpdateValue: (v) => calls.push(v) }),
        )
        const next = all('button')[1]
        await key(next, 'ArrowLeft')
        await key(next, 'ArrowRight')
        await key(all('button')[0], 'ArrowRight')
        check('Carousel change only inside bounds', calls, [1])
      }
      {
        const items = signal([{ label: 'Root', value: 'root', lazy: true }])
        let resolve, request
        await render(() =>
          kit.Tree({
            get nodes() {
              return items.value
            },
            loadChildren: (_, s) => {
              request = s
              return new Promise((r) => {
                resolve = r
              })
            },
          }),
        )
        find('.bx-branch-toggle').click()
        await tick()
        items.value = [{ label: 'Updated', value: 'root', children: [{ label: 'New' }] }]
        await tick()
        resolve([{ label: 'Stale' }])
        await tick()
        if (find('[role=treeitem]').getAttribute('aria-expanded') === 'false')
          find('.bx-branch-toggle').click()
        await tick()
        check(
          'Tree obsolete lazy data',
          [request.aborted, all('[role=treeitem]').map((el) => el.textContent.trim())],
          [true, ['Updated', 'New']],
        )
      }
      {
        const nodes = signal([{ label: 'Before', lazy: true }])
        await render(() =>
          kit.Tree({
            get nodes() {
              return nodes.value
            },
            loadChildren: async () => [{ label: 'Child' }],
          }),
        )
        find('.bx-branch-toggle').click()
        await tick()
        nodes.value = [{ label: 'After' }]
        await tick()
        check(
          'Tree parent replacement after lazy load',
          all('[role=treeitem]').map((el) => el.textContent.trim()),
          ['After'],
        )
      }
    }
    async function testOverlaysAndNavigation() {
      {
        const events = [],
          steps = signal([{ title: 'First' }, { title: 'Second' }])
        await render(() =>
          kit.Tour({
            open: true,
            get steps() {
              return steps.value
            },
            onStepChange: (i) => events.push(i),
            onUpdateOpen: (v) => events.push(v),
          }),
        )
        await key(find('dialog'), 'ArrowLeft')
        await key(find('dialog'), 'ArrowRight')
        steps.value = [{ title: 'New' }]
        await tick()
        check(
          'Tour shrink and previous boundary',
          [events, find('strong').textContent, find('small').getAttribute('aria-label')],
          [[1], 'New', '1 / 1'],
        )
      }
      for (const component of ['Dialog', 'Drawer']) {
        for (const accepted of [true, false]) {
          const value = signal(true),
            events = []
          await render(() =>
            kit[component]({
              title: 'Settings',
              get open() {
                return value.value
              },
              onUpdateOpen: (v) => {
                events.push(v)
                if (accepted) value.value = v
              },
            }),
          )
          const el = find('dialog')
          await new Promise((r) => {
            el.addEventListener('close', r, { once: true })
            el.close()
          })
          await tick()
          check(
            component + ' native close ' + accepted,
            [events, el.open, value.value],
            [[false], !accepted, !accepted],
          )
          value.value = false
          await tick()
        }
      }
      for (const component of ['Popover', 'Popconfirm', 'Tooltip', 'ContextMenu']) {
        const disabled = signal(false),
          events = []
        await render(() =>
          kit[component]({
            label: 'Popup',
            items: [{ label: 'A', value: 'a' }],
            text: 'Info',
            message: 'Sure?',
            children: 'trigger',
            get disabled() {
              return disabled.value
            },
            onSelect: (v) => events.push(v),
            onConfirm: () => events.push('ok'),
          }),
        )
        if (component === 'ContextMenu') await key(find('.bx-context'), 'ContextMenu')
        else find('button').click()
        await tick()
        check(component + ' open', !!find('[popover]'), true)
        disabled.value = true
        await tick()
        check(component + ' disabled closes', !!find('[popover]'), false)
      }
      {
        const menus = signal([
          { label: 'A', items: [{ label: 'Action', value: 'a' }] },
          { label: 'B', items: [{ label: 'Other', value: 'b' }] },
        ])
        await render(() =>
          kit.Menubar({
            get menus() {
              return menus.value
            },
          }),
        )
        find('button').click()
        await tick()
        menus.value = [{ ...menus.value[0], disabled: true }, menus.value[1]]
        await tick()
        check(
          'Menubar replacement',
          [!!find('[role=menu]'), find('button:enabled[tabindex="0"]')?.textContent ?? null],
          [false, 'B'],
        )
      }
      {
        const options = signal([
          { label: 'A', value: 'a', disabled: true },
          { label: 'B', value: 'b' },
          { label: 'C', value: 'c' },
        ])
        await render(() => [
          kit.Sidebar({
            label: 'Workspace',
            get items() {
              return options.value
            },
          }),
          kit.Segmented({
            label: 'Switch',
            get options() {
              return options.value
            },
          }),
        ])
        check('Sidebar initial selection skips disabled', selected(), ['B'])
        options.value = options.value.slice(2)
        await tick()
        check(
          'Sidebar and Segmented repair removed selection',
          [selected(), find('input:checked')?.value ?? null],
          [['C'], 'c'],
        )
      }
      {
        const clicks = [],
          first = { label: 'Home', href: '#home' },
          second = { label: 'More', links: [{ label: 'Docs', href: '#docs' }] },
          items = signal([first, second])
        await render(() =>
          kit.NavigationMenu({
            get items() {
              return items.value
            },
            vertical: true,
            onNavigate: (v) => clicks.push(v),
          }),
        )
        await key(find('a'), 'ArrowDown')
        check(
          'Vertical navigation moves between entries',
          document.activeElement === find('button'),
          true,
        )
        find('button').click()
        await tick()
        items.value = [first]
        await tick()
        check('Navigation submenu lost its trigger', [!!find('[popover]'), clicks], [false, []])
      }
      {
        const events = [],
          images = signal(
            ['A', 'B'].map((alt) => ({
              alt,
              src: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>',
            })),
          )
        await render(() =>
          kit.ImagePreviewGroup({
            get images() {
              return images.value
            },
            value: 0,
            onUpdateValue: (v) => events.push(['request', v]),
            onSelect: (v) => events.push(['selected', v]),
          }),
        )
        all('.bx-photos button')[1].click()
        await tick()
        check(
          'Rejected preview cannot report or open a different image',
          [events, !!find('dialog[open]')],
          [[['request', 1]], false],
        )
        all('.bx-photos button')[0].click()
        await tick()
        check('Open current preview', !!find('dialog[open]'), true)
        const old = images.value
        images.value = []
        await tick()
        images.value = old
        await tick()
        check('Image preview stays closed on refill', !!find('dialog[open]'), false)
      }
      {
        const events = []
        await render(() =>
          kit.VirtualList({
            count: 40,
            rowHeight: 20,
            height: 100,
            overscan: 0,
            renderItem: (i) => 'Item ' + i,
            onRangeChange: (a, b) => events.push([a, b]),
          }),
        )
        const box = find('[role=list]')
        for (const top of [1, 2, 21, 22]) {
          box.scrollTop = top
          box.dispatchEvent(new Event('scroll'))
          await tick()
        }
        check('VirtualList emits once per distinct range', events, [
          [0, 6],
          [1, 7],
        ])
      }
      {
        const events = []
        await render(() =>
          kit.Tree({
            nodes: [{ label: 'A' }, { label: 'B', disabled: true }, { label: 'C' }],
            onSelect: (s) => events.push(s.label),
          }),
        )
        await key(find('[role=treeitem]'), 'ArrowDown')
        await key(document.activeElement, 'Enter')
        check('Tree keyboard bypasses disabled entries', events, ['C'])
      }
      {
        const calls = [],
          data = signal(['One', 'Two', 'Three'])
        await render(() =>
          kit.Steps({
            get items() {
              return data.value
            },
            interactive: true,
            defaultValue: 2,
            onUpdateValue: (v) => calls.push(v),
          }),
        )
        all('button')[2].click()
        await tick()
        data.value = ['First', 'Last']
        await tick()
        check(
          'Steps repeat and shrink',
          [calls, all('li').findIndex((el) => el.getAttribute('aria-current') === 'step')],
          [[], 1],
        )
      }
    }
    async function testCallbacksAndEditing() {
      // Handlers can be replaced without replacing the component.
      for (const [component, event] of Object.entries({
        Tag: 'onSelect',
        Alert: 'onClose',
        Notification: 'onClose',
        PageHeader: 'onBack',
        FileCard: 'onRemove',
        Button: 'onClick',
      })) {
        const fn = signal(() => events.push('stale')),
          events = []
        await render(() =>
          kit[component]({
            name: 'file',
            title: 'Sample',
            children: 'Text',
            get [event]() {
              return fn.value
            },
          }),
        )
        fn.value = () => events.push('current')
        await tick()
        find('button').click()
        check(component + ' uses current handler', events, ['current'])
      }
      {
        const calls = [],
          options = ['A', 'B', 'C'].map((value) => ({ label: value, value })),
          selected = signal(['A'])
        await render(() =>
          kit.ToggleGroup({
            options,
            get value() {
              return selected.value
            },
            onUpdateValue: (v) => calls.push(v),
          }),
        )
        selected.value = ['B']
        await tick()
        await new Promise((resolve) => queueMicrotask(resolve))
        check(
          'ToggleGroup keyboard entry follows the selected button',
          find('button[tabindex="0"]')?.textContent.trim() ?? null,
          'B',
        )
        all('button')[2].click()
        await tick()
        check(
          'ToggleGroup rejected update',
          [find('button[aria-pressed=true]').textContent.trim(), calls],
          ['B', [['C']]],
        )
      }
      {
        const events = [],
          disabled = signal(false)
        await render(() =>
          kit.EditableText({
            value: 'Saved',
            get disabled() {
              return disabled.value
            },
            onUpdateValue: (v) => events.push(v),
          }),
        )
        find('button').click()
        await tick()
        const input = find('input')
        input.value = 'draft'
        input.dispatchEvent(new Event('input', { bubbles: true }))
        disabled.value = true
        await tick()
        if (input.isConnected) await key(input, 'Enter')
        check('EditableText disabled mid-edit', [input.isConnected, events], [false, []])
      }
      {
        const actions = []
        await render(() =>
          kit.Splitter({
            defaultValue: 15,
            min: 15,
            first: 'A',
            second: 'B',
            onUpdateValue: (v) => actions.push(v),
          }),
        )
        await key(find('[role=separator]'), 'ArrowLeft')
        await key(find('[role=separator]'), 'Home')
        await key(find('[role=separator]'), 'ArrowRight')
        check('Splitter minimum emits no change', actions, [20])
      }
      {
        await render(() =>
          kit.Table({
            columns: [
              { key: 'name', title: 'Name', sortable: true },
              { key: 'rank', title: 'Rank', sortable: true },
            ],
            dataSource: [
              { name: 'B', rank: 1 },
              { name: 'A', rank: 2 },
            ],
            columnSettings: true,
            rowKey: (r) => r.name,
          }),
        )
        find('th button').click()
        await tick()
        find('details').open = true
        all('details button')[1].click()
        await tick()
        check(
          'Table sorted field follows column reorder',
          [
            find('th[aria-sort]')?.textContent.trim() ?? null,
            all('tbody tr:first-child td').map((el) => el.textContent.trim()),
          ],
          ['Name', ['2', 'A']],
        )
        all('th button')[1].click()
        await tick()
        check(
          'Table same column cycles sort after reorder',
          find('th[aria-sort]')?.getAttribute('aria-sort') ?? null,
          'descending',
        )
      }
      {
        const calls = [],
          requests = [],
          size = signal(10)
        await render(() =>
          kit.Table({
            columns: ['User'],
            get pageSize() {
              return size.value
            },
            requestPage: (_, limit, signal) =>
              new Promise((resolve) => {
                calls.push(limit)
                requests.push({ resolve, signal })
              }),
          }),
        )
        size.value = 20
        await tick()
        requests.at(-1).resolve({ rows: [['Latest']], total: 1 })
        await tick()
        requests[0].resolve({ rows: [['Old']], total: 1 })
        await tick()
        check(
          'Table aborts stale pages',
          [calls, requests[0].signal.aborted, find('tbody').textContent.trim()],
          [[10, 20], true, 'Latest'],
        )
      }
      {
        const calls = [],
          opts = signal(true)
        await render(() =>
          kit.Button({
            loadingDelay: 500,
            get loading() {
              return opts.value
            },
            onClick: () => calls.push('ok'),
          }),
        )
        find('button').click()
        opts.value = false
        await tick()
        find('button').click()
        check('Loading button blocks duplicate click', calls, ['ok'])
      }
      {
        const calls = [],
          active = signal(true)
        await render(() =>
          kit.Marquee({
            children: 'News',
            get value() {
              return active.value
            },
            onUpdateValue: (v) => calls.push(v),
          }),
        )
        find('button').click()
        await tick()
        check(
          'Marquee ignores rejected pause',
          [calls, find('.bx-marquee').hasAttribute('data-playing')],
          [[false], true],
        )
      }
      {
        const events = []
        let resolve
        await render(() =>
          kit.InfiniteScroll({
            manual: true,
            hasMore: true,
            children: 'test',
            onLoad: () => {
              events.push('load')
              return new Promise((r) => {
                resolve = r
              })
            },
          }),
        )
        find('button').click()
        find('button').click()
        await tick()
        check(
          'InfiniteScroll locks while loading',
          [events.length, find('button').disabled],
          [1, true],
        )
        resolve()
        await tick()
        check('InfiniteScroll unlocks after resolving', find('button').disabled, false)
      }
      {
        const events = [],
          queue = kit.createToasts()
        queue.push('Notify', { duration: 0, action: 'Read', onAction: () => events.push('read') })
        await render(() => kit.Toast({ queue, inline: true }))
        find('button').click()
        await tick()
        check('Toast action dismisses once', [events, queue.items.length], [['read'], 0])
      }
      {
        const events = []
        await render(() =>
          kit.Carousel({
            items: [document.createElement('input'), 'B'],
            onUpdateValue: (v) => events.push(v),
          }),
        )
        await key(find('input'), 'ArrowRight')
        check('Carousel preserves input caret navigation', events, [])
      }
      {
        const calls = [],
          items = signal(['A', 'B', 'C'])
        await render(() =>
          kit.Tabs({
            get items() {
              return items.value
            },
            onReorder: (next) => calls.push(next),
          }),
        )
        await key(find('[role=tab]'), 'ArrowRight', { altKey: true })
        check(
          'Tabs rejected reorder preserves focused item',
          [calls, document.activeElement.textContent.trim()],
          [[['B', 'A', 'C']], 'A'],
        )
      }
      {
        const events = [],
          rows = signal([{ label: 'A' }, { label: 'B' }])
        await render(() =>
          kit.Tree({
            get nodes() {
              return rows.value
            },
            draggable: true,
            onReorder: (items) => events.push(items.map((x) => x.label)),
          }),
        )
        await key(find('[role=treeitem]'), 'ArrowDown', { altKey: true })
        rows.value = [{ label: 'Latest' }]
        await tick()
        check(
          'Tree receives fresh nodes after local reorder',
          [events, all('[role=treeitem]').map((n) => n.textContent.trim())],
          [[['B', 'A']], ['Latest']],
        )
      }
    }
    async function testLiveUpdates() {
      const frame = () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      {
        const target = signal('left')
        const one = document.createElement('div'),
          two = document.createElement('div')
        one.id = 'left'
        two.id = 'right'
        for (const box of [one, two]) {
          box.style.cssText = 'height:40px;overflow:auto'
          const inner = document.createElement('div')
          inner.style.height = '500px'
          box.append(inner)
        }
        await render(() => [
          one,
          two,
          kit.BackTop({
            get target() {
              return target.value
            },
            threshold: 20,
            smooth: false,
          }),
        ])
        one.scrollTop = 100
        await frame()
        check('BackTop initial target', find('button').disabled, false)
        target.value = 'right'
        await tick()
        await frame()
        check('BackTop switched target', find('button').disabled, true)
      }
      {
        const items = signal(['a', 'b', 'c'])
        await render(() =>
          kit.OverflowList({
            get items() {
              return items.value
            },
            max: 1,
            onSelect() {},
          }),
        )
        await frame()
        find('button[aria-expanded]').click()
        await tick()
        check('Overflow list opens', !!find('[popover]'), true)
        items.value = ['a']
        await tick()
        items.value = ['a', 'b', 'c']
        await tick()
        check('Overflow list stays closed when refilled', !!find('[popover]'), false)
      }
      {
        const open = signal(true)
        await render(() =>
          kit.Image({
            alt: 'test',
            src: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>',
            get preview() {
              return open.value
            },
          }),
        )
        find('button').click()
        await tick()
        open.value = false
        await tick()
        open.value = true
        await tick()
        check('Image preview stays closed after being disabled', !!find('dialog[open]'), false)
      }
      {
        const actions = [],
          disabled = signal(false)
        await render(() =>
          kit.HoverCard({
            trigger: 'About',
            children: 'Info',
            get disabled() {
              return disabled.value
            },
            onUpdateOpen: (v) => actions.push(v),
          }),
        )
        find('button').focus()
        await tick()
        disabled.value = true
        await tick()
        disabled.value = false
        await tick()
        check(
          'HoverCard cannot reopen on enable',
          [!!find('[popover]'), actions],
          [false, [true, false]],
        )
      }
      {
        const events = []
        await render(() =>
          kit.Pagination({
            pages: 12,
            value: 4,
            showQuickJumper: true,
            onUpdateValue: (n) => events.push(n),
          }),
        )
        const input = find('input')
        input.value = '9'
        await key(input, 'Enter')
        check('Pagination refused jump', [selected(), input.value, events], [['4'], '4', [9]])
      }
      {
        const calls = []
        await render(() =>
          kit.Calendar({
            value: '2026-01-06',
            disabledDate: (v) => v === '2026-01-07',
            onUpdateValue: (v) => calls.push(v),
          }),
        )
        await key(find('section button[tabindex="0"]'), 'ArrowRight')
        document.activeElement.click()
        await tick()
        check(
          'Calendar skips disabled date and respects controlled value',
          [calls, find('[aria-pressed=true]')?.textContent.trim()],
          [['2026-01-08'], '6'],
        )
      }
      {
        const calls = []
        await render(() =>
          kit.Collapse({
            items: [
              { title: 'A', content: 'One' },
              { title: 'B', content: 'Two', disabled: true },
            ],
            value: [],
            onUpdateValue: (v) => calls.push(v),
          }),
        )
        all('button')[0].click()
        all('button')[1].click()
        await tick()
        check(
          'Collapse rejects edit and ignores disabled button',
          [calls, all('[aria-expanded=true]').length],
          [[[0]], 0],
        )
      }
      {
        const calls = []
        await render(() =>
          kit.FloatButton({
            inline: true,
            label: 'Actions',
            actions: [{ value: 'add', label: 'Add' }],
            onSelect: (v) => calls.push(v),
            onUpdateOpen: (v) => calls.push(v),
          }),
        )
        find('button').click()
        await tick()
        find('[popover] button').click()
        await tick()
        check('FloatButton selection and visibility emit once', calls, [true, false, 'add'])
      }
      {
        const calls = []
        await render(() =>
          kit.Chart({
            label: 'Points',
            data: [
              { label: 'A', value: 1 },
              { label: 'B', value: 2 },
            ],
            onSelect: (v, i) => calls.push([v.label, i]),
          }),
        )
        all('button')[1].click()
        await tick()
        check(
          'Chart selection',
          [calls, find('[aria-pressed=true]').textContent.trim()],
          [[['B', 1]], 'B'],
        )
      }
      {
        const jobs = [],
          calls = [],
          value = signal('First')
        const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: (text) =>
              new Promise((resolve, reject) => jobs.push({ text, resolve, reject })),
          },
        })
        try {
          await render(() =>
            kit.CopyButton({
              get text() {
                return value.value
              },
              label: 'Copy',
              copiedLabel: 'Done',
              onCopy: (ok) => calls.push(ok),
            }),
          )
          find('button').click()
          value.value = 'Second'
          await tick()
          find('button').click()
          jobs[1].resolve()
          await tick()
          jobs[0].reject(new Error('stale'))
          await tick()
          check('Latest clipboard status wins', find('button').getAttribute('aria-label'), 'Done')
          value.value = 'Third'
          await tick()
          check('CopyButton resets on new text', find('button').getAttribute('aria-label'), 'Copy')
          check('CopyButton reports each attempt', calls, [true, false])
        } finally {
          if (original) Object.defineProperty(navigator, 'clipboard', original)
          else delete navigator.clipboard
        }
      }
    }
    try {
      await testSelectionAndTree()
      await testOverlaysAndNavigation()
      await testCallbacksAndEditing()
      await testLiveUpdates()
    } finally {
      dispose?.()
    }

    return checks
  })
  const errors = []
  for (const [name, actual, expected] of checks) {
    try {
      assert.deepEqual(actual, expected, name)
    } catch {
      errors.push({ name, actual, expected })
    }
  }
  assert.deepEqual(errors, [])
  return checks.length
}
