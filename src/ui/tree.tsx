import { ChoiceList } from './choice-list'
import { derived, effect, nextTick, onCleanup } from 'bingox'
import { Input, type FieldProps, type Model } from './forms'
import CheckIcon from '@bingox/ui/icons/check'
import FileIcon from '@bingox/ui/icons/file'
import MinusIcon from '@bingox/ui/icons/minus'
import RightIcon from '@bingox/ui/icons/right'
import CloseIcon from '@bingox/ui/icons/close'
import DownIcon from '@bingox/ui/icons/down'
import FolderIcon from '@bingox/ui/icons/folder'
import SearchIcon from '@bingox/ui/icons/search'
import SortIcon from '@bingox/ui/icons/sort'
import { attachMenu } from './popup'
import { internalEdit, useValueModel, bindInputReset, notifyFieldChange } from './model'
import { useConfig } from './config'
export interface TreeNode {
  label: string
  value?: string
  children?: TreeNode[]
  lazy?: boolean
  disabled?: boolean
}
export interface TreeProps {
  nodes: TreeNode[]
  label?: string
  expanded?: boolean
  onSelect?: (node: TreeNode) => void
  searchable?: boolean
  multiple?: boolean
  checkStrictly?: boolean
  showLine?: boolean
  maxCount?: number
  checkedKeys?: string[]
  defaultCheckedKeys?: string[]
  onCheckedChange?: (keys: string[]) => void
  loadChildren?: (node: TreeNode, signal: AbortSignal) => Promise<TreeNode[]>
  draggable?: boolean
  crossLevel?: boolean
  onEdit?: (node: TreeNode) => void
  onContextMenu?: (node: TreeNode, event: MouseEvent) => void
  renderLabel?: (node: TreeNode) => import('bingox').Child
  onReorder?: (nodes: TreeNode[]) => void
}
const key = (n: TreeNode) => n.value ?? n.label
function indexNodes(nodes: TreeNode[]) {
  const index = new Map<string, TreeNode>()
  function visit(list: TreeNode[]) {
    for (const node of list) {
      index.set(key(node), node)
      if (node.children) visit(node.children)
    }
  }
  visit(nodes)
  return index
}

// Hidden branches still count, but removed keys cannot consume maxCount.
// An unresolved lazy branch may contain a preselected key.
function availableKeys(values: string[], nodes: Map<string, TreeNode>, lazy: boolean) {
  const unresolved = lazy && [...nodes.values()].some((n) => n.lazy && !n.children)
  return [...new Set(values)].filter((k) => {
    const node = nodes.get(k)
    return node ? !node.disabled : unresolved
  })
}
type Branch = {
  node: TreeNode
  level: number
  parent?: string
  open: boolean
  folder: boolean
  keys: string[]
}
function leaves(n: TreeNode): string[] {
  if (n.disabled) return []
  if (n.children?.length) return n.children.flatMap(leaves)
  return n.lazy && !n.children ? [] : [key(n)]
}
function flatten(
  nodes: TreeNode[],
  expanded: boolean,
  toggled: string[],
  query: string,
  level = 1,
  parent?: string,
): Branch[] {
  return nodes.flatMap((node) => {
    const children = node.children ?? []
    const folder = !!children.length || !!(node.lazy && !node.children)
    const matches = node.label.toLocaleLowerCase().includes(query)
    const open = !!query || expanded !== toggled.includes(key(node))
    const subtree = open
      ? flatten(children, expanded, toggled, matches ? '' : query, level + 1, key(node))
      : []
    if (!matches && !subtree.length) return []
    return [{ node, level, parent, open, folder, keys: leaves(node) }, ...subtree]
  })
}
function replace(
  nodes: TreeNode[],
  parent: string | undefined,
  change: (children: TreeNode[]) => TreeNode[],
): TreeNode[] {
  if (parent === undefined) return change(nodes)
  return nodes.map((n) =>
    key(n) === parent
      ? { ...n, children: change(n.children ?? []) }
      : n.children
        ? { ...n, children: replace(n.children, parent, change) }
        : n,
  )
}
export function Tree(p: TreeProps) {
  const config = useConfig()
  const zh = derived(() => (config.locale ?? document.documentElement.lang).startsWith('zh'))
  const refs = {} as { root: HTMLDivElement; drag?: Branch }
  let local: TreeNode[] | undefined
  let toggled: string[] = []
  let query = ''
  let current = p.defaultCheckedKeys ?? []
  let error: string[] = []
  let busy: string[] = []
  const pending = new Map<string, AbortController>()
  // Loaded and reordered nodes belong to one parent data set only.
  effect(() => {
    void p.nodes
    local = undefined
    busy = []
    error = []
    refs.drag = undefined
    onCleanup(() => {
      pending.forEach((request) => request.abort())
      pending.clear()
    })
  })
  const indexed = derived(() => indexNodes(local ?? p.nodes))
  const selected = derived(() => availableKeys(p.checkedKeys ?? current, indexed, !!p.loadChildren))
  const rows = derived(() =>
    flatten(local ?? p.nodes, !!p.expanded, toggled, query.trim().toLocaleLowerCase()),
  )
  const rowKeys = (r: Branch) => (p.checkStrictly ? [key(r.node)] : r.keys)
  function atLimit(row: Branch) {
    if (!p.multiple || p.maxCount == null) return false
    const add = rowKeys(row).filter((k) => !selected.includes(k)).length
    return add > 0 && selected.length + add > p.maxCount
  }
  function focus(index: number) {
    nextTick().then(() =>
      refs.root
        ?.querySelectorAll<HTMLElement>('[role=treeitem]')
        [index]?.focus({ preventScroll: true }),
    )
  }
  async function toggle(row: Branch) {
    const k = key(row.node)
    if (row.node.disabled || busy.includes(k)) return
    const index = rows.indexOf(row)
    if (row.node.lazy && !row.node.children && p.loadChildren) {
      const req = new AbortController()
      pending.set(k, req)
      busy = [...busy, k]
      error = error.filter((v) => v !== k)
      try {
        const children = await p.loadChildren(row.node, req.signal)
        if (req.signal.aborted) return
        local = replace(local ?? p.nodes, k, () => children)
      } catch {
        if (!req.signal.aborted) error = [...error, k]
        return
      } finally {
        if (pending.get(k) === req) {
          pending.delete(k)
          busy = busy.filter((v) => v !== k)
        }
      }
      if (row.open) {
        focus(index)
        return
      }
    }
    toggled = toggled.includes(k) ? toggled.filter((v) => v !== k) : [...toggled, k]
    focus(index)
  }
  function state(row: Branch) {
    const count = rowKeys(row).filter((k) => selected.includes(k)).length
    return !count ? 'false' : count === rowKeys(row).length ? 'true' : 'mixed'
  }
  function choose(row: Branch) {
    if (row.node.disabled) return
    if (row.folder && !p.checkStrictly && (!p.multiple || !row.keys.length)) {
      void toggle(row)
      return
    }
    if (atLimit(row)) return
    const next = p.multiple
      ? state(row) === 'true'
        ? selected.filter((k) => !rowKeys(row).includes(k))
        : [...new Set([...selected, ...rowKeys(row)])]
      : [key(row.node)]
    if (p.checkedKeys === undefined) current = next
    p.onCheckedChange?.(next)
    p.onSelect?.(row.node)
  }
  function move(from: Branch, to: Branch) {
    if (
      !p.draggable ||
      query ||
      !from ||
      !to ||
      from === to ||
      (!p.crossLevel && from.parent !== to.parent) ||
      from.node.disabled ||
      to.node.disabled
    )
      return
    if (from.parent !== to.parent) {
      if (flatten([from.node], true, [], '').some((r) => key(r.node) === key(to.node))) return
      const remaining = replace(local ?? p.nodes, from.parent, (list) =>
        list.filter((node) => key(node) !== key(from.node)),
      )
      local = replace(remaining, to.parent, (list) => {
        const copy = list.slice()
        copy.splice(
          list.findIndex((n) => key(n) === key(to.node)),
          0,
          from.node,
        )
        return copy
      })
    } else
      local = replace(local ?? p.nodes, from.parent, (items) => {
        const next = items.slice()
        const index = items.findIndex((n) => key(n) === key(to.node))
        const source = items.findIndex((n) => key(n) === key(from.node))
        if (source < 0 || index < 0) return items
        const [item] = next.splice(source, 1)
        next.splice(index, 0, item)
        return next
      })
    p.onReorder?.(local)
    focus(rows.findIndex((r) => key(r.node) === key(from.node)))
  }
  function keyboard(e: KeyboardEvent, row: Branch, i: number) {
    if (e.key === 'F2' && p.onEdit && !row.node.disabled) {
      e.preventDefault()
      p.onEdit(row.node)
      return
    }
    const delta = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (delta && p.draggable && e.altKey) {
      const siblings = rows.filter((r) => r.parent === row.parent)
      move(row, siblings[siblings.indexOf(row) + delta])
    } else if (delta || e.key === 'Home' || e.key === 'End') {
      const step = delta || (e.key === 'Home' ? 1 : -1)
      let next = delta ? i + delta : step > 0 ? 0 : rows.length - 1
      while (rows[next]?.node.disabled) next += step
      if (rows[next]) focus(next)
    } else if (e.key === 'ArrowRight' && row.folder) row.open ? focus(i + 1) : void toggle(row)
    else if (e.key === 'ArrowLeft')
      row.open && row.folder
        ? void toggle(row)
        : focus(rows.findIndex((r) => key(r.node) === row.parent))
    else if (e.key === ' ' || e.key === 'Enter') choose(row)
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  return (
    <div
      class="bx-branches"
      data-lines={p.showLine ? '' : undefined}
      ref={(el) => {
        refs.root = el
      }}
    >
      {p.searchable && (
        <Input
          icon={SearchIcon}
          clearable
          label={zh ? '搜索节点' : 'Search nodes'}
          placeholder={zh ? '搜索节点' : 'Search nodes'}
          bind:value={query}
        />
      )}
      <div
        role="tree"
        aria-label={p.label ?? (zh ? '树形列表' : 'Tree')}
        aria-multiselectable={!!p.multiple}
      >
        <ChoiceList each={rows} by={(item) => key(item.node)}>
          {(row, i) => (
            <div
              role="treeitem"
              tabindex={row().node.disabled ? -1 : 0}
              aria-level={row().level}
              aria-expanded={row().folder ? row().open : undefined}
              aria-selected={
                !p.multiple && (!row().folder || p.checkStrictly)
                  ? selected.includes(key(row().node))
                  : undefined
              }
              aria-checked={p.multiple ? state(row()) : undefined}
              aria-disabled={!!row().node.disabled || atLimit(row())}
              style={{ paddingInlineStart: (row().level - 1) * 18 + 5 + 'px' }}
              onContextMenu={(e: MouseEvent) => {
                if (p.onContextMenu && !row().node.disabled) {
                  e.preventDefault()
                  p.onContextMenu(row().node, e)
                }
              }}
              onDblClick={() => {
                if (!row().node.disabled) p.onEdit?.(row().node)
              }}
              draggable={!!p.draggable && !query && !row().node.disabled}
              onDragStart={(e: DragEvent) => {
                refs.drag = row()
                e.dataTransfer?.setData('text/plain', key(row().node))
              }}
              onDragOver={(e: DragEvent) => {
                if (p.crossLevel || refs.drag?.parent === row().parent) e.preventDefault()
              }}
              onDrop={(e: DragEvent) => {
                e.preventDefault()
                if (refs.drag) move(refs.drag, row())
                refs.drag = undefined
              }}
              onDragEnd={() => {
                refs.drag = undefined
              }}
              onKeyDown={(e) => keyboard(e, row(), i())}
              onClick={() => choose(row())}
            >
              {row().folder ? (
                <span
                  class="bx-branch-toggle"
                  onClick={(e) => {
                    e.stopPropagation()
                    void toggle(row())
                  }}
                >
                  {busy.includes(key(row().node)) ? (
                    <span class="bx-spinner" />
                  ) : (
                    row().open ? <DownIcon size={14} /> : <RightIcon size={14} />
                  )}
                </span>
              ) : (
                <span class="bx-branch-toggle" />
              )}
              {p.multiple ? (
                <span class="bx-tick">
                  {state(row()) !== 'false' && (
                    state(row()) === 'true' ? <CheckIcon size={13} /> : <MinusIcon size={13} />
                  )}
                </span>
              ) : (
                row().folder ? <FolderIcon size={15} /> : <FileIcon size={15} />
              )}
              <span>{p.renderLabel ? p.renderLabel(row().node) : row().node.label}</span>
              {error.includes(key(row().node)) && (
                <small role="alert">{zh ? '加载失败，点击重试' : 'Load failed. Retry'}</small>
              )}
              {p.draggable && <SortIcon size={14} />}
            </div>
          )}
        </ChoiceList>
      </div>
      {!rows.length && <small role="status">{zh ? '无匹配项' : 'No matches'}</small>}
    </div>
  )
}
export type TreeSelectProps = FieldProps &
  Pick<
    TreeProps,
    'nodes' | 'expanded' | 'searchable' | 'loadChildren' | 'checkStrictly' | 'showLine' | 'maxCount'
  > & {
    placeholder?: string
    maxTagCount?: number
    size?: 'sm' | 'md' | 'lg'
    variant?: 'outline' | 'filled' | 'borderless'
    invalid?: boolean
    placement?: 'top' | 'bottom'
    clearable?: boolean
  } & ((Model<string> & { multiple?: false }) | (Model<string[]> & { multiple: true }))
export function TreeSelect(p: TreeSelectProps) {
  const config = useConfig()
  const zh = derived(() => (config.locale ?? document.documentElement.lang).startsWith('zh'))
  let open = false
  const model = p.multiple
    ? useValueModel(p, p.defaultValue ?? [])
    : useValueModel(p, p.defaultValue ?? '')
  let loaded: Record<string, TreeNode[]> = {}
  effect(() => {
    void p.nodes
    loaded = {}
  })
  const indexed = derived(() => indexNodes([...Object.values(loaded).flat(), ...p.nodes]))
  function project(value: string | string[]) {
    const requested = Array.isArray(value) ? value : value ? [value] : []
    return availableKeys(requested, indexed, !!p.loadChildren)
  }
  const keys = derived(() => project(model.value))
  const title = derived(() => {
    const shown = keys.slice(0, Math.max(1, p.maxTagCount ?? keys.length))
    const more = keys.length - shown.length
    return (
      shown.map((k) => indexed.get(k)?.label ?? k).join(', ') + (more ? '  +' + more : '') ||
      p.placeholder ||
      (zh ? '请选择' : 'Select')
    )
  })
  const refs = {} as { button: HTMLButtonElement; field: HTMLInputElement }
  function close() {
    open = false
    refs.button.focus({ preventScroll: true })
  }
  effect(() => {
    if (p.disabled) open = false
  })
  function set(next: string[]) {
    if (p.disabled) return
    const previous = model.value
    model.value = p.multiple ? next : (next[0] ?? '')
    if (!p.multiple) close()
    notifyFieldChange(refs.field, model, previous)
  }
  function show() {
    if (p.disabled) return
    open = true
    nextTick().then(() =>
      refs.button.parentElement
        ?.querySelector<HTMLElement>('.bx-branches input,[role=treeitem][tabindex="0"]')
        ?.focus({ preventScroll: true }),
    )
  }
  return (
    <div
      class="bx-date bx-tree-select"
      data-size={p.size}
      data-variant={p.variant}
      data-invalid={p.invalid ? '' : undefined}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          close()
        }
      }}
    >
      <input
        ref={(el) => {
          refs.field = el
          bindInputReset<string | string[]>(
            el,
            model,
            (v) => project(v)[0] ?? '',
            () => {
              open = false
            },
          )
        }}
        tabindex="-1"
        aria-hidden="true"
        class="bx-proxy"
        required={p.required}
        value={keys[0] ?? ''}
        disabled={p.disabled}
        onFocus={() => refs.button.focus()}
      />
      {keys.map((k) => (
        <input type="hidden" name={p.name} disabled={p.disabled} value={k} />
      ))}
      <button
        ref={(el) => {
          refs.button = el
        }}
        type="button"
        class="bx-btn bx-btn-default"
        disabled={p.disabled}
        aria-haspopup="tree"
        aria-invalid={p.invalid}
        aria-expanded={open}
        aria-label={p.label}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            show()
          }
        }}
      >
        <FolderIcon size={16} />
        <span title={title}>{title}</span>
        <DownIcon size={15} />
      </button>
      {p.clearable && keys.length > 0 && (
        <button
          type="button"
          class="bx-clear-date"
          disabled={p.disabled}
          aria-label={zh ? '清空' : 'Clear'}
          onClick={() => set([])}
        >
          <CloseIcon size={15} />
        </button>
      )}
      {open && (
        <div
          class="bx-float bx-tree-panel"
          onInput={internalEdit}
          onChange={internalEdit}
          popover="manual"
          ref={(el) =>
            attachMenu(
              el,
              refs.button.parentElement!,
              () => {
                open = false
              },
              undefined,
              330,
              p.placement === 'top',
            )
          }
        >
          {p.multiple && p.maxCount != null && (
            <small class="bx-tree-count" role="status">
              {zh ? '已选 ' : 'Selected '}
              {keys.length} / {p.maxCount}
            </small>
          )}
          <Tree
            nodes={p.nodes}
            multiple={p.multiple}
            showLine={p.showLine}
            maxCount={p.maxCount}
            checkStrictly={p.checkStrictly}
            checkedKeys={keys}
            onCheckedChange={set}
            label={p.label}
            searchable={p.searchable}
            expanded={p.expanded}
            loadChildren={
              p.loadChildren
                ? async (n, signal) => {
                    const list = await p.loadChildren!(n, signal)
                    if (!signal.aborted) loaded = { ...loaded, [key(n)]: list }
                    return list
                  }
                : undefined
            }
          />
        </div>
      )}
    </div>
  )
}
