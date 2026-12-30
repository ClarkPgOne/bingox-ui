import {
  Alert,
  Avatar,
  Button,
  Card,
  CheckboxGroup,
  Dialog,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
  Link,
  Loading,
  Menu,
  Message,
  Notification,
  Popconfirm,
  Popover,
  Progress,
  Result,
  Select,
  Skeleton,
  Space,
  Statistic,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
} from '../../ui'
import {
  BookIcon,
  BoxIcon,
  DownloadIcon,
  EditIcon,
  ExpandIcon,
  FolderIcon,
  MenuIcon,
  PlusIcon,
  ResetIcon,
  SearchIcon,
  SettingsIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function DialogDemo1Example() {
  let open = false
  let removed = false
  return (
    <div>
      <Button
        variant={removed ? 'soft' : 'danger'}
        onClick={() => {
          if (removed) removed = false
          else open = true
        }}
      >
        {removed ? t('撤销', 'Undo') : t('删除草稿', 'Delete draft')}
      </Button>
      <Dialog size="sm" title={t('确认删除草稿？', 'Delete this draft?')} bind:open={open}>
        <Space>
          <Button variant="default" onClick={() => (open = false)}>
            {t('取消', 'Cancel')}
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              removed = true
              open = false
            }}
          >
            {t('删除', 'Delete')}
          </Button>
        </Space>
      </Dialog>
    </div>
  )
}

export function DialogDemo2Example() {
  let open = false
  let name = 'BingoX'
  return (
    <Space>
      <Button onClick={() => (open = true)} variant="outline" icon={EditIcon}>
        {t('改名', 'Rename')}
      </Button>
      <output>{name}</output>
      <Dialog title={t('项目名称', 'Project name')} bind:open={open}>
        <Form
          onSubmit={(data) => {
            name = String(data.get('name'))
            open = false
          }}
        >
          <Input name="name" required defaultValue={name} maxLength={32} />
          <Button type="submit">{t('保存', 'Save')}</Button>
        </Form>
      </Dialog>
    </Space>
  )
}

export function DialogDemo3Example() {
  let open = false
  return (
    <div>
      <Button variant="soft" icon={ExpandIcon} onClick={() => (open = true)}>
        {t('查看详情', 'Details')}
      </Button>
      <Dialog title={t('最近访问', 'Recents')} bind:open={open} size="lg">
        <Table
          columns={[t('项目', 'Project'), t('日期', 'Date')]}
          caption={t('最近访问', 'Recents')}
          rows={[
            ['BingoX UI', '03/18'],
            ['Core', '03/17'],
            ['Motion', '03/16'],
          ]}
        />
      </Dialog>
    </div>
  )
}

export function DrawerDemo1Example() {
  let open = false
  let current = 'UI'
  return (
    <div>
      <Button icon={MenuIcon} onClick={() => (open = true)}>
        {current}
      </Button>
      <Drawer title={t('切换工作区', 'Workspace')} placement="left" size="sm" bind:open={open}>
        <Menu
          items={['UI', 'Core', 'Motion']}
          value={current}
          onUpdateValue={(next) => {
            current = next
            open = false
          }}
        />
      </Drawer>
    </div>
  )
}

export function DrawerDemo2Example() {
  let open = false
  let format = 'SVG'
  return (
    <div>
      <Button icon={DownloadIcon} onClick={() => (open = true)}>
        {format}
      </Button>
      <Drawer placement="bottom" title={t('导出格式', 'Export format')} bind:open={open}>
        <Space>
          {['PNG', 'SVG', 'PDF'].map((item) => (
            <Button
              variant={format === item ? 'primary' : 'default'}
              onClick={() => {
                format = item
                open = false
              }}
            >
              {item}
            </Button>
          ))}
        </Space>
      </Drawer>
    </div>
  )
}

export function DrawerDemo3Example() {
  let open = false
  let filters = ['UI']
  return (
    <div>
      <Button variant="outline" icon={SettingsIcon} onClick={() => (open = true)}>
        {t('筛选', 'Filter')} ({filters.length})
      </Button>
      <Drawer title={t('项目', 'Projects')} bind:open={open}>
        <Space vertical gap={22}>
          <CheckboxGroup
            vertical
            card
            bind:value={filters}
            options={['UI', 'Core', 'Motion'].map((value) => ({ value, label: value }))}
          />
          <Button onClick={() => (open = false)}>{t('完成', 'Done')}</Button>
        </Space>
      </Drawer>
    </div>
  )
}

export function MessageDemo1Example() {
  return (
    <Space vertical>
      <Message>{t('保存成功', 'Saved')}</Message>
      <Message tone="warning">{t('即将过期', 'Expires soon')}</Message>
      <Message tone="danger">{t('提交失败', 'Could not submit')}</Message>
    </Space>
  )
}

export function MessageDemo2Example() {
  let sent = false
  function send() {
    sent = true
    setTimeout(() => (sent = false), 2400)
  }
  return (
    <Space vertical>
      <Button disabled={sent} onClick={send}>
        {t('模拟发送', 'Simulate sending')}
      </Button>
      {sent && <Message>{t('发送成功', 'Sent')}</Message>}
    </Space>
  )
}

export function NotificationDemo1Example() {
  let accepted = false
  return (
    <Notification title={t('团队邀请', 'Team invite')}>
      {accepted ? (
        <Tag tone="success">{t('已接受', 'Accepted')}</Tag>
      ) : (
        <Button size="sm" variant="soft" onClick={() => (accepted = true)}>
          {t('接受邀请', 'Accept')}
        </Button>
      )}
    </Notification>
  )
}

export function NotificationDemo2Example() {
  let messages = ['BingoX', 'BingoX UI']
  return (
    <Space vertical>
      {messages.map((name) => (
        <Notification
          title={name}
          onClose={() => (messages = messages.filter((item) => item !== name))}
        >
          {t('构建完成', 'Build complete')}
        </Notification>
      ))}
      {messages.length === 0 && <Message>{t('已全部读完', 'All caught up')}</Message>}
    </Space>
  )
}

export function LoadingDemo1Example() {
  return (
    <Space gap={22}>
      {[14, 20, 28, 36].map((size) => (
        <Loading size={size} />
      ))}
    </Space>
  )
}

export function LoadingDemo2Example() {
  let busy = false
  let n = 0
  function reload() {
    busy = true
    setTimeout(() => {
      busy = false
      n++
    }, 900)
  }
  return (
    <Space vertical>
      <Button variant="default" onClick={reload} disabled={busy} icon={ResetIcon}>
        {t('刷新', 'Refresh')}
      </Button>
      {busy ? (
        <Loading label={t('同步中', 'Syncing')} />
      ) : (
        <output>
          {t('版本 ', 'Version ')}
          {n + 1}
        </output>
      )}
    </Space>
  )
}

export function TooltipExample() {
  return (
    <Tooltip
      label={t('悬停提示', 'Hover here')}
      text={t('可以使用快捷键', 'Keyboard shortcut available')}
    />
  )
}

export function TooltipDemo2Example() {
  return (
    <Tooltip
      placement="bottom"
      label={t('发布', 'Publish')}
      text={t('发布前请检查内容', 'Check the content first')}
    />
  )
}

export function TooltipDemo3Example() {
  return (
    <Space>
      <Tooltip label={t('搜索', 'Search')} text="⌘ K" />
      <Tooltip label={t('保存', 'Save')} text="⌘ S" />
    </Space>
  )
}

export function PopoverExample() {
  return (
    <Popover label={t('查看详情', 'Details')} title="BingoX UI">
      {t('原生组件库', 'Native components')}
    </Popover>
  )
}

export function PopoverDemo2Example() {
  return (
    <Popover label={t('查看成员', 'Team member')} placement="bottom">
      <Space>
        <Avatar name="Li" />
        <Typography>Li · Design</Typography>
      </Space>
    </Popover>
  )
}

export function PopoverDemo3Example() {
  return (
    <Popover label={t('偏好设置', 'Preferences')} title={t('通知', 'Notifications')}>
      <Switch defaultValue>{t('接收更新', 'Updates')}</Switch>
    </Popover>
  )
}

export function PopconfirmExample() {
  let done = false
  return (
    <Popconfirm
      label={done ? t('已归档', 'Archived') : t('归档', 'Archive')}
      message={t('确认归档此项目？', 'Archive this project?')}
      onConfirm={() => (done = true)}
    />
  )
}

export function PopconfirmDemo2Example() {
  let visible = true
  return visible ? (
    <Popconfirm
      danger
      label={t('删除示例', 'Delete example')}
      message={t('移除此示例？', 'Remove this example?')}
      onConfirm={() => (visible = false)}
    />
  ) : (
    <Button variant="text" onClick={() => (visible = true)}>
      {t('撤销', 'Undo')}
    </Button>
  )
}

export function PopconfirmDemo3Example() {
  let n = 0
  return (
    <Space>
      <Popconfirm
        label={t('申请', 'Apply')}
        placement="bottom"
        confirmLabel={t('提交', 'Submit')}
        cancelLabel={t('稍后', 'Later')}
        message={t('提交申请？', 'Submit request?')}
        onConfirm={() => n++}
      />
      <output>{n}</output>
    </Space>
  )
}

export function AlertExample() {
  return <Alert title={t('有新版本可用', 'Update available')} />
}

export function AlertDemo2Example() {
  let visible = true
  return visible ? (
    <Alert tone="warning" title={t('空间不足', 'Storage low')} onClose={() => (visible = false)}>
      {t('请清理临时文件', 'Remove unused files')}
    </Alert>
  ) : (
    <Button onClick={() => (visible = true)}>{t('重新显示', 'Show again')}</Button>
  )
}

export function AlertDemo3Example() {
  return (
    <Space vertical>
      <Alert tone="danger" variant="outline" title={t('文件损坏', 'Invalid file')} />
      <Alert variant="plain" tone="success" title={t('已修复', 'Recovered')} />
    </Space>
  )
}

export function ResultExample() {
  return <Result title={t('提交成功', 'Submitted')} />
}

export function ResultDemo2Example() {
  let done = false
  return done ? (
    <Result title={t('已同步', 'Synced')} />
  ) : (
    <Result tone="danger" title={t('同步失败', 'Sync failed')}>
      <Button onClick={() => (done = true)}>{t('重试', 'Retry')}</Button>
    </Result>
  )
}

export function ResultDemo3Example() {
  return (
    <Result
      tone="info"
      icon={BookIcon}
      title={t('项目已创建', 'Project created')}
      detail={t('可继续配置主题', 'Continue to theme settings')}
    >
      <Link href="#/theme">{t('主题定制', 'Theme editor')}</Link>
    </Result>
  )
}

export function ProgressExample() {
  return <Progress value={68} label={t('进度', 'Progress')} />
}

export function ProgressDemo2Example() {
  return <Progress circle tone="success" value={9} max={12} label={t('任务', 'Tasks')} />
}

export function ProgressDemo3Example() {
  let n = 25
  return (
    <div style={{ width: '100%', display: 'grid', gap: '18px' }}>
      <Progress value={n} label={t('导入', 'Import')} />
      <Space>
        <Button size="sm" onClick={() => (n = Math.min(100, n + 15))} disabled={n >= 100}>
          +15
        </Button>
        <Button size="sm" variant="default" onClick={() => (n = 0)}>
          {t('重置', 'Reset')}
        </Button>
      </Space>
    </div>
  )
}

export function SkeletonExample() {
  return <Skeleton avatar />
}

export function SkeletonDemo2Example() {
  return <Skeleton rows={5} width={400} animated={false} />
}

export function SkeletonDemo3Example() {
  let loading = true
  return (
    <div style={{ width: '100%', display: 'grid', gap: '16px' }}>
      <Switch bind:value={loading}>{t('加载中', 'Loading')}</Switch>
      {loading ? (
        <Skeleton avatar />
      ) : (
        <Space>
          <Avatar name="BX" />
          BingoX UI
        </Space>
      )}
    </div>
  )
}

export function EmptyExample() {
  return <Empty />
}

export function EmptyDemo2Example() {
  return (
    <Empty
      icon={SearchIcon}
      title={t('没有匹配的内容', 'No matches')}
      detail={t('试试其他关键词', 'Try another keyword')}
    />
  )
}

export function EmptyDemo3Example() {
  let created = false
  return created ? (
    <Tag>New Project</Tag>
  ) : (
    <Empty icon={FolderIcon} title={t('暂无项目', 'No projects')}>
      <Button icon={PlusIcon} onClick={() => (created = true)}>
        {t('创建项目', 'Create project')}
      </Button>
    </Empty>
  )
}

export function ProgressChecklistExample() {
  let done = ['UI']
  return (
    <div style={{ width: 'min(320px,100%)', display: 'grid', gap: '18px' }}>
      <Progress
        label={t('完成率', 'Completion')}
        value={done.length}
        max={3}
        tone={done.length === 3 ? 'success' : 'primary'}
      />
      <CheckboxGroup
        bind:value={done}
        vertical
        options={['UI', 'API', 'Docs'].map((value) => ({ label: value, value }))}
      />
    </div>
  )
}

export function DialogNestedExample() {
  let open = false
  let role = 'Editor'
  let draft = role
  return (
    <Space>
      <Tag dot>{role}</Tag>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          draft = role
          open = true
        }}
      >
        {t('修改权限', 'Change role')}
      </Button>
      <Dialog size="sm" title={t('成员权限', 'Member role')} bind:open={open}>
        <div style={{ display: 'grid', gap: '16px' }}>
          <Select
            label={t('角色', 'Role')}
            bind:value={draft}
            options={['Viewer', 'Editor', 'Admin'].map((value) => ({ value, label: value }))}
          />
          <Button
            onClick={() => {
              role = draft
              open = false
            }}
          >
            {t('保存', 'Save')}
          </Button>
        </div>
      </Dialog>
    </Space>
  )
}

export function DrawerCartExample() {
  let open = false
  let qty = 2
  return (
    <div>
      <Button icon={BoxIcon} onClick={() => (open = true)}>
        {t('购物车', 'Cart')} ({qty})
      </Button>
      <Drawer placement="right" title={t('购物车', 'Cart')} bind:open={open}>
        <Space vertical gap={18}>
          <Card title="BingoX Tee">
            <InputNumber min={1} max={10} bind:value={qty} />
          </Card>
          <Statistic title={t('小计', 'Subtotal')} value={qty * 89} prefix="¥" />
          <Button variant="soft" onClick={() => (open = false)}>
            {t('继续浏览', 'Continue browsing')}
          </Button>
        </Space>
      </Drawer>
    </div>
  )
}
