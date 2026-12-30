import { nextTick } from 'bingox'
import {
  Alert,
  Button,
  Dialog,
  Drawer,
  Empty,
  Form,
  Input,
  Popconfirm,
  Popover,
  Progress,
  Result,
  Space,
  Switch,
  Tooltip,
} from '../../ui'
import { BellIcon, CloseIcon, ExpandIcon, FileIcon, ResetIcon } from '@bingox/ui/icons'
import { t } from '../state'

// The small window is a single trigger. Only the expanded panel takes over focus.
export function DialogPreview() {
  let open = false
  let name = 'BingoX UI'
  const title = t('项目名称', 'Project name')
  return (
    <div class="preview-overlay">
      <button
        type="button"
        class="preview-scene"
        aria-label={t('打开对话框', 'Open dialog')}
        aria-haspopup="dialog"
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true })
          open = true
        }}
      >
        <span class="window-surface">
          <strong>
            {title}
            <ExpandIcon size={13} />
          </strong>
          <span>{name}</span>
        </span>
      </button>
      <Dialog size="sm" title={title} bind:open={open} closeLabel={t('关闭', 'Close')}>
        {open && (
          <Form
            onSubmit={(data) => {
              name = String(data.get('project')).trim() || name
              open = false
            }}
          >
            <Input required name="project" label={title} defaultValue={name} maxLength={32} />
            <Button type="submit">{t('保存', 'Save')}</Button>
          </Form>
        )}
      </Dialog>
    </div>
  )
}
export function DrawerPreview() {
  let open = false
  let alerts = true
  let saves = false
  const title = t('偏好设置', 'Preferences')
  const notify = t('通知', 'Alerts')
  const save = t('自动保存', 'Auto-save')
  return (
    <div class="preview-overlay">
      <button
        type="button"
        class="preview-scene"
        aria-label={t('打开抽屉', 'Open drawer')}
        aria-haspopup="dialog"
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true })
          open = true
        }}
      >
        <span class="window-surface">
          <strong>
            {title}
            <ExpandIcon size={13} />
          </strong>
          <span>
            {notify}
            <i data-on={alerts} />
          </span>
          <span>
            {save}
            <i data-on={saves} />
          </span>
        </span>
      </button>
      <Drawer title={title} bind:open={open} closeLabel={t('关闭', 'Close')}>
        <div class="preview-settings">
          <Switch bind:value={alerts} icon={BellIcon}>
            {notify}
          </Switch>
          <Switch bind:value={saves} icon={FileIcon}>
            {save}
          </Switch>
        </div>
      </Drawer>
    </div>
  )
}
export function TooltipPreview() {
  const hint = t('搜索组件  ⌘ K', 'Find components  ⌘ K')
  let touched = false
  return (
    <div
      class="preview-hint"
      onFocusIn={() => (touched = true)}
      onPointerEnter={() => (touched = true)}
    >
      {!touched && (
        <span class="preview-tip" aria-hidden="true">
          {hint}
        </span>
      )}
      <Tooltip text={hint} label={t('搜索', 'Search')} />
    </div>
  )
}

// Keep an initial example inside the tile without opening a page-level popover on load.
function dismiss(e: MouseEvent, close: () => void) {
  const container = (e.currentTarget as HTMLElement).closest('.preview-balloon')
  close()
  nextTick().then(() =>
    container?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true }),
  )
}
export function PopoverPreview() {
  let initial = true
  const info = t('原生界面组件库', 'Native UI components')
  const label = t('项目信息', 'Project info')
  return (
    <div class="preview-balloon">
      {initial ? (
        <div class="preview-bubble">
          <strong>BingoX UI</strong>
          <span>{info}</span>
          <button
            aria-label={t('关闭', 'Close')}
            type="button"
            onClick={(e) => dismiss(e, () => (initial = false))}
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ) : null}
      {initial ? (
        <Button size="sm" variant="default" onClick={(e) => dismiss(e, () => (initial = false))}>
          {label}
        </Button>
      ) : (
        <Popover title="BingoX UI" label={label}>
          {info}
        </Popover>
      )}
    </div>
  )
}
export function PopconfirmPreview() {
  let initial = true
  let done = false
  const label = t('归档', 'Archive')
  const message = t('确认归档此项目？', 'Archive this project?')
  return (
    <div class="preview-balloon">
      {initial ? (
        <div class="preview-bubble">
          <strong>{message}</strong>
          <Space gap={6}>
            <Button
              size="sm"
              variant="default"
              onClick={(e) => dismiss(e, () => (initial = false))}
            >
              {t('取消', 'Cancel')}
            </Button>
            <Button
              size="sm"
              onClick={(e) =>
                dismiss(e, () => {
                  done = true
                  initial = false
                })
              }
            >
              {t('确定', 'Confirm')}
            </Button>
          </Space>
        </div>
      ) : null}
      {initial ? (
        <Button size="sm" variant="default" onClick={(e) => dismiss(e, () => (initial = false))}>
          {label}
        </Button>
      ) : done ? (
        <Button
          variant="soft"
          icon={ResetIcon}
          onClick={(e) =>
            dismiss(e, () => {
              done = false
              initial = true
            })
          }
        >
          {t('撤销归档', 'Undo archive')}
        </Button>
      ) : (
        <Popconfirm label={label} message={message} onConfirm={() => (done = true)} />
      )}
    </div>
  )
}
export function AlertPreview() {
  return (
    <Alert title={t('有新版本可用', 'New version available')} tone="warning">
      {t('更新后重启即可生效。', 'Restart after updating.')}
    </Alert>
  )
}
export function ResultPreview() {
  return (
    <Result
      title={t('提交成功', 'Submitted')}
      detail={t('处理结果将通过邮件发送。', 'Watch your email for the result.')}
    />
  )
}
export function EmptyPreview() {
  return (
    <Empty
      title={t('没有匹配项', 'No matches')}
      detail={t('试试其他关键词。', 'Try another keyword.')}
    />
  )
}
export function ProgressPreview() {
  return (
    <div class="preview-progress">
      <Progress label={t('下载进度', 'Download progress')} value={68} showValue={false} />
      <Progress label={t('下载进度', 'Download progress')} value={68} circle />
    </div>
  )
}
