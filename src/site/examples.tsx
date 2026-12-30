import {
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  Dialog,
  Divider,
  Drawer,
  Dropdown,
  Flex,
  Form,
  Grid,
  Input,
  Layout,
  Loading,
  Menu,
  Message,
  Notification,
  Pagination,
  Radio,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Tree,
  Typography,
} from '../ui'
import {
  BellIcon,
  HomeIcon,
  MailIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  ShoppingCartIcon,
  StarIcon,
  UserIcon,
} from '@bingox/ui/icons'
import { t } from './state'

export function ButtonExample() {
  let count = 0
  return (
    <Space gap={12}>
      <Button icon={PlusIcon} onClick={() => count++}>
        {t('添加', 'Add')} {count}
      </Button>
      <Button variant="default" onClick={() => (count = 0)}>
        {t('重置', 'Reset')}
      </Button>
      <Button disabled>{t('禁用', 'Disabled')}</Button>
    </Space>
  )
}

export function IconExample() {
  return (
    <Space gap={20}>
      <HomeIcon size={24} />
      <StarIcon size={24} />
      <ShoppingCartIcon size={24} />
      <BellIcon size={24} />
      <SettingsIcon size={24} />
    </Space>
  )
}

export function TypographyExample() {
  return (
    <Space vertical>
      <Typography variant="heading">BingoX UI</Typography>
      <Typography>{t('构建你的第一个组件', 'Build your first component')}</Typography>
      <Typography variant="code">@bingox/ui</Typography>
    </Space>
  )
}

export function DividerExample() {
  return (
    <div style={{ display: 'grid', width: '100%', gap: '12px' }}>
      <Typography>{t('个人资料', 'Profile')}</Typography>
      <Divider />
      <Typography>{t('账号设置', 'Account settings')}</Typography>
    </div>
  )
}

export function GridExample() {
  return (
    <Grid columns={3} gap={12}>
      <Card>01</Card>
      <Card>02</Card>
      <Card>03</Card>
    </Grid>
  )
}

export function FlexExample() {
  return (
    <Flex wrap align="center" gap={16}>
      <Avatar name="BX" />
      <Typography>BingoX UI</Typography>
      <Tag tone="success">{t('在线', 'Online')}</Tag>
    </Flex>
  )
}

export function SpaceExample() {
  return (
    <Space gap={12}>
      <Tag>TypeScript</Tag>
      <Tag tone="info">JSX</Tag>
      <Tag tone="success">CSS</Tag>
    </Space>
  )
}

export function LayoutExample() {
  return (
    <Layout header={<Card>Header</Card>} sidebar={<Card>Aside</Card>}>
      <Card>Content</Card>
    </Layout>
  )
}

export function InputExample() {
  let text = ''
  return (
    <Space vertical>
      <Input
        icon={UserIcon}
        label={t('姓名', 'Name')}
        placeholder={t('输入姓名', 'Your name')}
        bind:value={text}
      />
      <output>
        {t('你好，', 'Hello, ')}
        {text || 'BingoX'}
      </output>
    </Space>
  )
}

export function SelectExample() {
  let city = 'sh'
  const options = [
    { label: t('北京', 'Beijing'), value: 'bj' },
    { label: t('上海', 'Shanghai'), value: 'sh' },
    { label: t('广州', 'Guangzhou'), value: 'gz' },
  ]
  return (
    <div style={{ display: 'grid', gap: '8px', width: 'min(304px,100%)' }}>
      <Flex align="center" justify="space-between">
        <span>{t('城市', 'City')}</span>
        <output>
          <Typography variant="code">{city}</Typography>
        </output>
      </Flex>
      <Select label={t('城市', 'City')} icon={PinIcon} options={options} bind:value={city} />
    </div>
  )
}

export function CheckboxExample() {
  let agreed = false
  return (
    <Space gap={16}>
      <Checkbox bind:value={agreed}>{t('同意条款', 'Accept terms')}</Checkbox>
      <Button disabled={!agreed} onClick={() => (agreed = false)}>
        {t('重置', 'Reset')}
      </Button>
    </Space>
  )
}

export function RadioExample() {
  let mode = 'light'
  const options = [
    { label: t('浅色', 'Light'), value: 'light' },
    { label: t('深色', 'Dark'), value: 'dark' },
  ]
  return (
    <Space vertical>
      <Radio name="mode" label={t('模式', 'Mode')} options={options} bind:value={mode} />
      <Tag>{mode}</Tag>
    </Space>
  )
}

export function SwitchExample() {
  let enabled = true
  return (
    <Switch bind:value={enabled} label={t('通知', 'Notifications')}>
      {enabled ? t('已开启通知', 'Notifications on') : t('已关闭通知', 'Notifications off')}
    </Switch>
  )
}

export function FormExample() {
  let saved = ''
  return (
    <div style={{ display: 'grid', gap: '8px', width: 'min(288px, 100%)', minWidth: '0' }}>
      <Form
        validationMessage={() => t('请输入有效的邮箱地址', 'Enter a valid email address.')}
        onSubmit={(data) => (saved = String(data.get('email')))}
      >
        <Input
          name="email"
          type="email"
          placeholder={t('邮箱地址', 'Email address')}
          required
          onUpdateValue={() => (saved = '')}
        />
        <Button type="submit">{t('提交', 'Submit')}</Button>
      </Form>
      {saved && (
        <Message>
          <span title={saved}>{saved}</span>
        </Message>
      )}
    </div>
  )
}

export function TableExample() {
  return (
    <Table
      caption={t('项目列表', 'Projects')}
      columns={[t('项目', 'Project'), t('状态', 'Status')]}
      sortable={[0]}
      rows={[
        ['BingoX UI', <Tag>BETA</Tag>],
        ['BingoX', <Tag tone="success">Stable</Tag>],
      ]}
    />
  )
}

export function CardExample() {
  return (
    <Card title="BingoX UI" footer={<Tag>TypeScript</Tag>}>
      {t('原生组件库', 'Native components')}
    </Card>
  )
}

export function TagExample() {
  return (
    <Space>
      <Tag dot tone="success">
        {t('已完成', 'Done')}
      </Tag>
      <Tag dot tone="info">
        {t('进行中', 'Active')}
      </Tag>
      <Tag dot tone="warning">
        {t('待处理', 'Pending')}
      </Tag>
    </Space>
  )
}

export function AvatarExample() {
  return (
    <Space>
      <Avatar name="Li" size={32} />
      <Avatar name="Jo" tone="success" />
      <Avatar name="An" tone="warning" size={48} />
    </Space>
  )
}

export function BadgeExample() {
  return (
    <Space gap={32}>
      <Badge count={5}>
        <BellIcon size={26} />
      </Badge>
      <Badge count={108}>
        <MailIcon size={26} />
      </Badge>
      <Badge label={t('未读', 'Unread')}>
        <Avatar name="BX" size={36} />
      </Badge>
    </Space>
  )
}

export function TreeExample() {
  let file = ''
  const nodes = [{ label: 'src', children: [{ label: 'main.tsx' }, { label: 'style.css' }] }]
  return (
    <Space vertical>
      <Tree nodes={nodes} expanded onSelect={(node) => (file = node.label)} />
      <output>{file}</output>
    </Space>
  )
}

export function DialogExample() {
  let open = false
  let saved = false
  return (
    <div>
      <Button onClick={() => (open = true)}>
        {saved ? t('已保存', 'Saved') : t('打开对话框', 'Open dialog')}
      </Button>
      <Dialog
        title={t('保存修改？', 'Save changes?')}
        bind:open={open}
        closeLabel={t('关闭', 'Close')}
      >
        <Space>
          <Button
            onClick={() => {
              saved = true
              open = false
            }}
          >
            {t('保存', 'Save')}
          </Button>
          <Button variant="default" onClick={() => (open = false)}>
            {t('取消', 'Cancel')}
          </Button>
        </Space>
      </Dialog>
    </div>
  )
}

export function DrawerExample() {
  let open = false
  return (
    <div>
      <Button variant="default" onClick={() => (open = true)}>
        {t('打开抽屉', 'Open drawer')}
      </Button>
      <Drawer title={t('偏好设置', 'Preferences')} bind:open={open} closeLabel={t('关闭', 'Close')}>
        <Switch defaultValue>{t('接收通知', 'Receive notifications')}</Switch>
      </Drawer>
    </div>
  )
}

export function MessageExample() {
  return <Message>{t('更改已保存', 'Changes saved')}</Message>
}

export function NotificationExample() {
  let open = true
  return (
    <div>
      {open ? (
        <Notification
          title={t('导出完成', 'Export complete')}
          closeLabel={t('关闭', 'Close')}
          onClose={() => (open = false)}
        >
          {t('报表已生成', 'Your report is ready')}
        </Notification>
      ) : (
        <Button onClick={() => (open = true)}>{t('显示通知', 'Show notice')}</Button>
      )}
    </div>
  )
}

export function LoadingExample() {
  return <Loading size={24} label={t('正在加载', 'Loading')} />
}

export function MenuExample() {
  const items = [t('项目', 'Projects'), t('成员', 'People'), t('设置', 'Settings')]
  return <Menu items={items} label={t('工作区', 'Workspace')} />
}

export function TabsExample() {
  const items = [t('概览', 'Overview'), t('文档', 'Docs'), 'API']
  return <Tabs items={items} label="BingoX" panel={(item) => 'BingoX · ' + item} />
}

export function PaginationExample() {
  return <Pagination pages={5} defaultValue={2} />
}

export function BreadcrumbExample() {
  const items = [
    { label: t('指南', 'Guide'), href: '#/guide' },
    { label: t('组件', 'Components'), href: '#/' },
    { label: t('面包屑', 'Breadcrumb') },
  ]
  return <Breadcrumb items={items} />
}

export function DropdownExample() {
  let action = t('更多操作', 'Actions')
  const items = [t('编辑', 'Edit'), t('复制', 'Copy'), t('归档', 'Archive')]
  return <Dropdown label={action} items={items} onSelect={(item) => (action = item)} />
}

export function SelectSearchExample() {
  let city = ''
  const options = [
    { value: 'bj', label: t('北京', 'Beijing') },
    { value: 'sh', label: t('上海', 'Shanghai') },
    { value: 'gz', label: t('广州', 'Guangzhou') },
    { value: 'sz', label: t('深圳', 'Shenzhen'), disabled: true },
    { value: 'hz', label: t('杭州', 'Hangzhou') },
  ]
  return (
    <div style={{ width: 'min(304px,100%)' }}>
      <Select
        searchable
        clearable
        icon={SearchIcon}
        options={options}
        bind:value={city}
        label={t('搜索城市', 'Search cities')}
        placeholder={t('输入城市或缩写', 'City name or code')}
      />
    </div>
  )
}

export function SelectMultipleExample() {
  let result = ''
  const options = [
    { value: 'design', label: t('设计', 'Design') },
    { value: 'frontend', label: t('前端', 'Frontend') },
    { value: 'backend', label: t('后端', 'Backend') },
    { value: 'test', label: t('测试', 'Testing') },
  ]
  return (
    <div style={{ width: 'min(304px,100%)' }}>
      <Form
        onSubmit={(data) => (result = data.getAll('team').join(', '))}
        validationMessage={() => t('请至少选择一个团队', 'Choose at least one team')}
      >
        <Select
          name="team"
          label={t('团队', 'Teams')}
          placeholder={t('选择团队', 'Choose teams')}
          multiple
          searchable
          clearable
          required
          defaultValue={['design', 'frontend']}
          options={options}
          onUpdateValue={() => (result = '')}
        />
        <Space>
          <Button type="submit">{t('提交', 'Submit')}</Button>
          <Button type="reset" variant="default" onClick={() => (result = '')}>
            {t('重置', 'Reset')}
          </Button>
        </Space>
        <output aria-live="polite">{result}</output>
      </Form>
    </div>
  )
}

export function SelectRemoteExample() {
  const projects = ['BingoX UI', 'BingoX Motion', 'BingoX Core', 'BingoX Docs']
  async function load(query: string, signal: AbortSignal) {
    // Local data with simulated network latency.
    await new Promise<void>((resolve) => setTimeout(resolve, 350))
    if (signal.aborted) return []
    return projects
      .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
      .map((name) => ({ label: name, value: name }))
  }
  return (
    <div style={{ width: 'min(304px,100%)' }}>
      <Select
        clearable
        icon={SearchIcon}
        label={t('搜索项目', 'Search projects')}
        placeholder={t('搜索项目', 'Search projects')}
        loadOptions={load}
        emptyText={t('没有找到项目', 'No projects found')}
      />
    </div>
  )
}

export function ButtonStatesExample() {
  let pending = false
  let saved = false
  function save() {
    if (pending) return
    pending = true
    setTimeout(() => {
      saved = true
      pending = false
    }, 1000)
  }
  return (
    <Space gap={12}>
      <Button loading={pending} onClick={save} icon={saved ? 'check' : 'download'}>
        {pending ? t('导出中', 'Exporting') : saved ? t('已导出', 'Exported') : t('导出', 'Export')}
      </Button>
      <Button variant="default" disabled={pending} onClick={() => (saved = false)}>
        {t('重置', 'Reset')}
      </Button>
      <Button variant="text" disabled>
        {t('禁用', 'Disabled')}
      </Button>
    </Space>
  )
}

export function TableStatesExample() {
  let status = 'ready'
  return (
    <Space vertical gap={16}>
      <Radio
        name="status"
        label={t('表格状态', 'Table state')}
        bind:value={status}
        options={[
          { label: t('数据', 'Rows'), value: 'ready' },
          { label: t('加载', 'Loading'), value: 'loading' },
          { label: t('空状态', 'Empty'), value: 'empty' },
        ]}
      />
      <Table
        caption={t('组件用量', 'Component usage')}
        columns={[t('组件', 'Component'), t('使用次数', 'Uses')]}
        rows={
          status === 'empty'
            ? []
            : [
                ['Button', 23],
                ['Select', 8],
                ['Input', 14],
              ]
        }
        loading={status === 'loading'}
        sortable={[0, 1]}
      />
    </Space>
  )
}
