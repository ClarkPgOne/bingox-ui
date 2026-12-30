import {
  Button,
  ContextMenu,
  DateRangePicker,
  Masonry,
  QRCode,
  Sidebar,
  Tour,
  VirtualList,
} from '../../ui'
import {
  CloseIcon,
  CompassIcon,
  CopyIcon,
  FolderIcon,
  HomeIcon,
  SettingsIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function DateRangePickerPreview() {
  return <DateRangePicker defaultValue={['2026-06-08', '2026-06-15']} />
}
export function VirtualListPreview() {
  return (
    <VirtualList
      count={10000}
      height={112}
      rowHeight={36}
      renderItem={(i) => t('订单 ', 'Order ') + '#' + (10001 + i)}
    />
  )
}
export function ContextMenuPreview() {
  return (
    <ContextMenu
      items={[
        { label: t('打开', 'Open'), value: 'open', icon: FolderIcon },
        { label: t('复制', 'Copy'), value: 'copy', icon: CopyIcon },
        {
          label: t('移除', 'Remove'),
          value: 'remove',
          icon: CloseIcon,
          separator: true,
          danger: true,
        },
      ]}
    >
      <span
        style={{
          display: 'block',
          padding: '18px 22px',
          border: '1px dashed var(--bx-stroke)',
          borderRadius: '8px',
        }}
      >
        {t('在这里右键或长按', 'Right-click or hold here')}
      </span>
    </ContextMenu>
  )
}
export function SidebarPreview() {
  return (
    <Sidebar
      items={[
        { label: t('概览', 'Overview'), value: 'home', icon: HomeIcon },
        { label: t('项目', 'Projects'), value: 'projects', icon: FolderIcon },
        { label: t('设置', 'Settings'), value: 'settings', icon: SettingsIcon },
      ]}
      label={t('工作区', 'Workspace')}
      breakpoint={0}
    />
  )
}
export function TourPreview() {
  let open = false
  return (
    <div>
      <span data-guide="">
        <Button
          icon={CompassIcon}
          onClick={() => {
            open = true
          }}
        >
          {t('开始引导', 'Start tour')}
        </Button>
      </span>
      <Tour
        bind:open={open}
        steps={[
          {
            target: '[data-guide]',
            title: t('快速导览', 'Quick tour'),
            description: t('按 Esc 退出。', 'Press Esc to exit.'),
          },
        ]}
      />
    </div>
  )
}
export function QRCodePreview() {
  return <QRCode value="BingoX UI" size={106} label="BingoX UI" />
}
export function MasonryPreview() {
  return (
    <Masonry
      columns={3}
      minWidth={50}
      gap={6}
      items={[54, 40, 30, 64, 52, 42].map((h, i) => (
        <div
          style={{
            height: h + 'px',
            display: 'grid',
            placeItems: 'center',
            borderRadius: 'var(--bx-radius)',
            color: i % 2 ? 'var(--bx-muted)' : 'var(--bx-primary)',
            background: i % 2 ? 'var(--bx-low)' : 'var(--bx-primary-soft)',
          }}
        >
          {'0' + (i + 1)}
        </div>
      ))}
    />
  )
}
