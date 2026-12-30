import {
  Anchor,
  Command,
  Dropdown,
  Link,
  Menu,
  PageHeader,
  Pagination,
  Segmented,
  Space,
  Steps,
  Tabs,
} from '../../ui'
import { ArrowIcon, FileIcon, FolderIcon, GridIcon, ListIcon, SettingsIcon, UserIcon } from '@bingox/ui/icons'
import { pageUrl, t } from '../state'
import { navigate } from '../navigation'

export function SegmentedPreview() {
  let view = 'list'
  return (
    <div class="preview-stack">
      <Segmented
        label={t('视图', 'View')}
        bind:value={view}
        options={[
          { label: t('列表', 'List'), value: 'list', icon: ListIcon },
          { label: t('网格', 'Grid'), value: 'grid', icon: GridIcon },
        ]}
      />
      <div class="preview-view" data-view={view} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  )
}
export function PaginationPreview() {
  let page = 2
  return (
    <div class="preview-stack">
      <output>
        {(page - 1) * 10 + 1} – {page * 10} / 30
      </output>
      <Pagination
        pages={3}
        variant="soft"
        bind:value={page}
        previous={t('上一页', 'Previous')}
        next={t('下一页', 'Next')}
      />
    </div>
  )
}
export function TabsPreview() {
  const items = [t('概览', 'Overview'), t('成员', 'Team'), t('动态', 'Activity')]
  const content = [
    t('3 个项目', '3 projects'),
    t('8 位成员', '8 members'),
    t('本周 12 次更新', '12 updates this week'),
  ]
  return (
    <Tabs
      items={items}
      label={t('项目信息', 'Project details')}
      panel={(name) => content[items.indexOf(name)]}
    />
  )
}
export function MenuPreview() {
  const items = [t('项目', 'Projects'), t('成员', 'Members'), t('设置', 'Settings')]
  let current = items[0]
  return (
    <div class="preview-workspace">
      <Menu label={t('工作区', 'Workspace')} items={items} bind:value={current} />
      <div>
        {current === items[0] ? (
          <FolderIcon size={22} />
        ) : current === items[1] ? (
          <UserIcon size={22} />
        ) : (
          <SettingsIcon size={22} />
        )}
        {current}
      </div>
    </div>
  )
}
export function StepsPreview() {
  return (
    <Steps
      items={[t('填写', 'Details'), t('确认', 'Review'), t('完成', 'Done')]}
      interactive
      defaultValue={1}
    />
  )
}
export function AnchorPreview() {
  return (
    <Anchor
      horizontal
      items={[
        { id: 'components-overview', label: t('总览', 'Overview') },
        { id: 'components-filter', label: t('分类', 'Categories') },
        { id: 'components-list', label: t('列表', 'List') },
      ]}
    />
  )
}
export function DropdownPreview() {
  let format = 'PDF'
  return (
    <div class="preview-stack">
      <Space gap={8}>
        <FileIcon />
        <output>report.{format.toLowerCase()}</output>
      </Space>
      <Dropdown
        label={t('导出格式', 'Export as') + ' · ' + format}
        items={['PDF', 'CSV', 'XLSX']}
        onSelect={(item) => (format = item)}
      />
    </div>
  )
}
export function CommandPreview() {
  const targets = [
    { name: t('快速开始', 'Quick start'), href: pageUrl('guide') },
    { name: t('设计规范', 'Design tokens'), href: pageUrl('design') },
    { name: t('主题定制', 'Theme editor'), href: pageUrl('theme') },
  ]
  return (
    <div class="preview-command">
      <Command
        label={t('查找页面', 'Find a page')}
        items={targets.map((o) => o.name)}
        onSelect={(name) => navigate(targets.find((o) => o.name === name)!.href)}
      />
      <div>
        {targets.slice(0, 2).map((target) => (
          <a href={target.href}>
            {target.name}
            <ArrowIcon size={13} />
          </a>
        ))}
      </div>
    </div>
  )
}
export function PageHeaderPreview() {
  return (
    <PageHeader title={t('设计规范', 'Design')} subtitle="BingoX UI">
      <Link href={pageUrl('design')} icon={ArrowIcon}>
        {t('查看', 'Open')}
      </Link>
    </PageHeader>
  )
}
