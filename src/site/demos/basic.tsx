import {
  Avatar,
  Button,
  ButtonGroup,
  Card,
  CopyButton,
  Divider,
  Flex,
  Highlight,
  Icon,
  Input,
  InputNumber,
  Kbd,
  Link,
  List,
  Message,
  Segmented,
  Select,
  Space,
  Switch,
  Tag,
  Typography,
} from '../../ui'
import {
  ArrowIcon,
  BookIcon,
  CheckIcon,
  ClockIcon,
  CompassIcon,
  DownloadIcon,
  MailIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
  WarningIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function ButtonDemo1Example() {
  let current = 'primary'
  const variants = [
    ['primary', t('主要', 'Primary')],
    ['default', t('默认', 'Default')],
    ['soft', t('柔和', 'Soft')],
    ['outline', t('描边', 'Outline')],
    ['dashed', t('虚线', 'Dashed')],
    ['ghost', t('幽灵', 'Ghost')],
    ['text', t('文字', 'Text')],
    ['link', t('链接', 'Link')],
    ['danger', t('危险', 'Danger')],
  ] as const
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0,1fr))',
        width: 'min(100%,344px)',
        gap: '12px',
      }}
    >
      {variants.map(([value, title]) => (
        <Button
          variant={value}
          onClick={() => {
            current = value
          }}
        >
          {title}
        </Button>
      ))}
      <output style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
        <Typography variant="code">{'variant="' + current + '"'}</Typography>
      </output>
    </div>
  )
}

export function ButtonDemo2Example() {
  let projects = 0
  let appearance = 'primary'
  let size = 'md'
  let round = true
  let icon = true
  const styles = [
    'primary',
    'default',
    'soft',
    'outline',
    'dashed',
    'ghost',
    'text',
    'link',
    'danger',
  ] as const
  const sizes = ['sm', 'md', 'lg'] as const
  return (
    <Space vertical gap={18}>
      <Button
        onClick={() => {
          projects++
        }}
        variant={styles.find((item) => item === appearance)}
        size={sizes.find((item) => item === size)}
        shape={round ? 'round' : 'default'}
        icon={icon ? PlusIcon : undefined}
      >
        {t('新建项目', 'New project')}
        {projects ? ' · ' + projects : ''}
      </Button>
      <Select
        label={t('样式', 'Style')}
        bind:value={appearance}
        options={styles.map((value) => ({ value, label: value }))}
      />
      <Segmented
        bind:value={size}
        label={t('尺寸', 'Size')}
        options={sizes.map((value, i) => ({
          value,
          label: [t('小', 'Small'), t('中', 'Medium'), t('大', 'Large')][i],
        }))}
      />
      <Space>
        <Switch bind:value={round}>{t('圆角', 'Rounded')}</Switch>
        <Switch bind:value={icon}>{t('图标', 'Icon')}</Switch>
      </Space>
    </Space>
  )
}

export function ButtonDemo3Example() {
  let size = 'md'
  return (
    <Space vertical gap={14}>
      <Space gap={10}>
        {(['sm', 'md', 'lg'] as const).map((v, i) => (
          <Button
            size={v}
            onClick={() => {
              size = v
            }}
          >
            {[t('小按钮', 'Small'), t('中按钮', 'Medium'), t('大按钮', 'Large')][i]}
          </Button>
        ))}
      </Space>
      <output>
        <Typography variant="code">{'size="' + size + '"'}</Typography>
      </output>
    </Space>
  )
}

export function ButtonDemo4Example() {
  let page = 1
  let total = 3
  let search = false
  function download() {
    const link = document.createElement('a')
    link.download = 'page-' + page + '.txt'
    link.href =
      'data:text/plain;charset=utf-8,' + encodeURIComponent('BingoX UI · ' + page + ' / ' + total)
    link.click()
  }
  return (
    <Space vertical gap={12}>
      <Space gap={8}>
        <Button
          icon={PlusIcon}
          onClick={() => {
            total++
            page = total
          }}
        >
          {t('添加', 'Add')}
        </Button>
        <Button variant="soft" icon={DownloadIcon} shape="round" onClick={download}>
          {t('下载', 'Download')}
        </Button>
        <Button
          variant="outline"
          shape="circle"
          icon={SearchIcon}
          label={t('查找页码', 'Find page')}
          onClick={() => {
            search = !search
          }}
        />
        <Button
          variant="ghost"
          icon={ArrowIcon}
          iconPosition="end"
          onClick={() => {
            page = (page % total) + 1
          }}
        >
          {t('下一步', 'Next')}
        </Button>
      </Space>
      {search ? (
        <InputNumber min={1} max={total} label={t('页码', 'Page')} bind:value={page} />
      ) : (
        <output>
          {page} / {total}
        </output>
      )}
    </Space>
  )
}

export function ButtonDemo5Example() {
  let method = ''
  return (
    <div style={{ width: 'min(100%,280px)', display: 'grid', gap: '10px' }}>
      <Button
        block
        icon={MailIcon}
        onClick={() => {
          method = 'email'
        }}
      >
        {t('使用邮箱继续', 'Continue with email')}
      </Button>
      <Button
        block
        variant="dashed"
        icon={PlusIcon}
        onClick={() => {
          method = 'phone'
        }}
      >
        {t('其他方式', 'More options')}
      </Button>
      {method === 'email' && (
        <Input type="email" icon={MailIcon} placeholder={t('邮箱地址', 'Email address')} />
      )}
      {method === 'phone' && <Input placeholder={t('手机号码', 'Phone number')} />}
    </div>
  )
}

export function ButtonDemo6Example() {
  let saved = false
  return (
    <Button
      variant={saved ? 'soft' : 'outline'}
      shape="round"
      icon={saved ? 'check' : 'star'}
      onClick={() => (saved = !saved)}
    >
      {saved ? t('已收藏', 'Saved') : t('收藏', 'Save')}
    </Button>
  )
}

export function ButtonDemo7Example() {
  let armed = false
  let deleted = false
  return (
    <Space>
      {deleted ? (
        <Message>{t('已移除', 'Removed')}</Message>
      ) : (
        <Button
          variant={armed ? 'danger' : 'outline'}
          onClick={() => {
            if (armed) deleted = true
            else armed = true
          }}
        >
          {armed ? t('确认移除？', 'Confirm removal?') : t('移除成员', 'Remove member')}
        </Button>
      )}
      <Button
        variant="ghost"
        onClick={() => {
          armed = false
          deleted = false
        }}
      >
        {deleted ? t('撤销', 'Undo') : t('取消', 'Cancel')}
      </Button>
    </Space>
  )
}

export function IconDemo1Example() {
  return (
    <Space gap={16}>
      {[16, 20, 24, 32, 40].map((size) => (
        <CompassIcon size={size} label={t('探索', 'Explore')} />
      ))}
    </Space>
  )
}

export function IconDemo2Example() {
  let grid = true
  return (
    <Space>
      <Button
        shape="circle"
        variant="soft"
        label={t('切换视图', 'Change view')}
        onClick={() => (grid = !grid)}
      >
        <Icon name={grid ? 'grid' : 'list'} />
      </Button>
      {grid ? t('网格', 'Grid') : t('列表', 'List')}
    </Space>
  )
}

export function IconDemo3Example() {
  return (
    <Space gap={16}>
      <Typography tone="primary">
        <ClockIcon size={16} /> {t('等待中', 'Pending')}
      </Typography>
      <Typography tone="success">
        <CheckIcon size={16} /> {t('通过', 'Passed')}
      </Typography>
      <Typography tone="warning">
        <WarningIcon size={16} /> {t('异常', 'Warning')}
      </Typography>
    </Space>
  )
}

export function TypographyDemo1Example() {
  return (
    <Card>
      <Space vertical>
        <Typography variant="heading">{t('版本记录', 'Releases')}</Typography>
        <Typography>
          {t('新增表单校验与键盘导航。', 'Added form validation and keyboard navigation.')}
        </Typography>
        <Typography variant="muted">{t('两分钟前', '2 minutes ago')}</Typography>
      </Space>
    </Card>
  )
}

export function TypographyDemo2Example() {
  return (
    <Typography>
      {t('使用 ', 'Install with ')}
      <Typography variant="code">npm i @bingox/ui</Typography>
    </Typography>
  )
}

export function DividerDemo1Example() {
  return (
    <div style={{ display: 'grid', gap: '18px', width: '100%' }}>
      <Divider align="start">{t('左侧', 'Start')}</Divider>
      <Divider>{t('居中', 'Center')}</Divider>
      <Divider align="end">{t('右侧', 'End')}</Divider>
    </div>
  )
}

export function DividerDashedExample() {
  return (
    <div style={{ display: 'grid', gap: '12px', width: '100%' }}>
      <Flex justify="space-between">
        <Typography>{t('商品小计', 'Subtotal')}</Typography>
        <Typography>¥ 128.00</Typography>
      </Flex>
      <Divider dashed />
      <Flex justify="space-between">
        <Typography>{t('运费', 'Shipping')}</Typography>
        <Typography>¥ 8.00</Typography>
      </Flex>
    </div>
  )
}
export function DividerDemo2Example() {
  let editing = false
  let title = 'BingoX UI'
  let published = ''
  return (
    <Space vertical gap={12}>
      <Space gap={2}>
        <Button
          size="sm"
          variant="text"
          onClick={() => {
            editing = true
          }}
        >
          {t('编辑', 'Edit')}
        </Button>
        <Divider vertical />
        <Button
          size="sm"
          variant="text"
          onClick={() => {
            editing = false
            published = ''
          }}
        >
          {t('预览', 'Preview')}
        </Button>
        <Divider vertical />
        <Button
          size="sm"
          variant="text"
          disabled={!title.trim()}
          onClick={() => {
            published = title
            editing = false
          }}
        >
          {t('发布', 'Publish')}
        </Button>
      </Space>
      {editing ? (
        <Input label={t('标题', 'Title')} bind:value={title} />
      ) : (
        <output>
          {title}{' '}
          {published === title && !!published && (
            <Tag tone="success">{t('已发布', 'Published')}</Tag>
          )}
        </output>
      )}
    </Space>
  )
}

export function DividerDemo3Example() {
  return (
    <div style={{ width: '100%' }}>
      <Card>
        <div style={{ display: 'grid', gap: '14px' }}>
          <Space gap={12}>
            <Avatar name="Li" />
            <strong>Li Chen</strong>
            <Tag tone="success" dot>
              {t('在线', 'Online')}
            </Tag>
          </Space>
          <Divider />
          <Flex wrap justify="space-between">
            <Typography variant="muted">{t('设计团队', 'Design team')}</Typography>
            <Typography>li@example.com</Typography>
          </Flex>
        </div>
      </Card>
    </div>
  )
}

export function ButtonGroupExample() {
  let value = 'BingoX UI'
  let editing = false
  let archived = false
  let copies = 0
  return (
    <Space vertical>
      <ButtonGroup label={t('文档操作', 'Document actions')}>
        <Button
          size="sm"
          variant="default"
          disabled={archived || !value.trim()}
          onClick={() => {
            editing = !editing
          }}
        >
          {editing ? t('保存', 'Save') : t('编辑', 'Edit')}
        </Button>
        <Button
          size="sm"
          variant="default"
          disabled={archived || editing}
          onClick={() => {
            copies++
          }}
        >
          {t('创建副本', 'Duplicate')}
        </Button>
        <Button
          size="sm"
          variant="default"
          disabled={editing}
          onClick={() => {
            archived = !archived
          }}
        >
          {archived ? t('还原', 'Restore') : t('归档', 'Archive')}
        </Button>
      </ButtonGroup>
      {editing ? (
        <Input label={t('文档标题', 'Document title')} bind:value={value} />
      ) : (
        <output>
          {value}{' '}
          {archived ? (
            <Tag>{t('已归档', 'Archived')}</Tag>
          ) : copies > 0 ? (
            t('副本 × ', 'Copies × ') + copies
          ) : (
            ''
          )}
        </output>
      )}
    </Space>
  )
}

export function ButtonGroupDemo2Example() {
  let zoom = 100
  return (
    <Space>
      <ButtonGroup label={t('缩放', 'Zoom')}>
        <Button
          icon={MinusIcon}
          label={t('缩小', 'Zoom out')}
          variant="default"
          disabled={zoom <= 50}
          onClick={() => (zoom -= 10)}
        />
        <Button variant="default" onClick={() => (zoom = 100)}>
          {zoom}%
        </Button>
        <Button
          variant="default"
          icon={PlusIcon}
          label={t('放大', 'Zoom in')}
          disabled={zoom >= 200}
          onClick={() => (zoom += 10)}
        />
      </ButtonGroup>
    </Space>
  )
}

export function ButtonGroupDemo3Example() {
  let count = 1
  return (
    <Space gap={16}>
      <ButtonGroup vertical label={t('调整数量', 'Adjust count')}>
        <Button
          icon={PlusIcon}
          variant="default"
          disabled={count >= 5}
          onClick={() => {
            count++
          }}
        >
          {t('增加', 'Add')}
        </Button>
        <Button
          icon={MinusIcon}
          variant="default"
          disabled={count <= 0}
          onClick={() => {
            count--
          }}
        >
          {t('减少', 'Remove')}
        </Button>
      </ButtonGroup>
      <output>{count} / 5</output>
    </Space>
  )
}

export function LinkExample() {
  return <Link href="#/guide">{t('快速开始', 'Get started')}</Link>
}

export function LinkDemo2Example() {
  return (
    <Link icon={BookIcon} underline href="#/design">
      {t('设计规范', 'Design')}
    </Link>
  )
}

export function LinkDemo3Example() {
  return (
    <Link external href="#/theme">
      {t('主题定制', 'Theme editor')}
    </Link>
  )
}

export function LinkDemo4Example() {
  return (
    <Link disabled href="#/guide">
      {t('暂未开放', 'Unavailable')}
    </Link>
  )
}

export function HighlightExample() {
  return <Highlight text="BingoX UI" query="BingoX" />
}

export function HighlightDemo2Example() {
  let key = 'UI'
  return (
    <Space vertical>
      <Input bind:value={key} label={t('查找', 'Find')} />
      <Highlight text="BingoX UI · UI toolkit" query={key} />
    </Space>
  )
}

export function HighlightDemo3Example() {
  return <Highlight text="Button · button · Button" query="Button" caseSensitive />
}

export function KbdExample() {
  return <Kbd keys={['⌘', 'K']} />
}

export function KbdDemo2Example() {
  return (
    <Kbd keys={['Ctrl', 'Shift', 'P']} separator="+" label={t('命令面板', 'Command palette')} />
  )
}

export function KbdDemo3Example() {
  return (
    <List
      items={[
        { title: t('搜索', 'Search'), extra: <Kbd keys={['⌘', 'K']} /> },
        { title: t('关闭', 'Dismiss'), extra: <Kbd keys={['Esc']} /> },
      ]}
    />
  )
}

export function CopyButtonExample() {
  return <CopyButton text="npm install @bingox/ui" />
}

export function CopyButtonDemo2Example() {
  return (
    <Space>
      <Typography variant="code">BingoX UI</Typography>
      <CopyButton iconOnly text="BingoX UI" />
    </Space>
  )
}

export function CopyButtonDemo3Example() {
  let status = ''
  return (
    <Space>
      <CopyButton
        label={t('复制名称', 'Copy name')}
        text="BingoX"
        onCopy={(ok) => (status = ok ? t('复制成功', 'Success') : t('请手动复制', 'Copy manually'))}
      />
      <output>{status}</output>
    </Space>
  )
}
