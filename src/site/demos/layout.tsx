import {
  Affix,
  AspectRatio,
  Avatar,
  Button,
  Card,
  Flex,
  Grid,
  Input,
  Layout,
  List,
  Menu,
  ScrollArea,
  Segmented,
  Space,
  Splitter,
  Switch,
  Tag,
  Typography,
  Watermark,
} from '../../ui'
import { BoxIcon, DownloadIcon, FileIcon, MenuIcon } from '@bingox/ui/icons'
import { t } from '../state'

export function GridDemo1Example() {
  let cols = '2'
  return (
    <div style={{ display: 'grid', gap: '16px', width: '100%' }}>
      <Segmented
        label={t('列数', 'Columns')}
        bind:value={cols}
        options={['1', '2', '3'].map((value) => ({ value, label: value }))}
      />
      <Grid columns={Number(cols)}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Card variant="flat">{n}</Card>
        ))}
      </Grid>
    </div>
  )
}

export function GridDemo2Example() {
  return (
    <Grid columns={3}>
      <div style={{ gridColumn: 'span 2' }}>
        <Card variant="flat">2 / 3</Card>
      </div>
      <Card>1 / 3</Card>
      <div style={{ gridColumn: '1 / -1' }}>
        <Card>3 / 3</Card>
      </div>
    </Grid>
  )
}

export function FlexDemo1Example() {
  let following = false

  return (
    <div style={{ width: '100%' }}>
      <Flex justify="space-between">
        <Space>
          <Avatar name="Jo" />
          <strong>Jo</strong>
        </Space>
        <Button
          size="sm"
          variant={following ? 'default' : 'soft'}
          icon={following ? 'check' : 'plus'}
          onClick={() => {
            following = !following
          }}
        >
          {following ? t('已关注', 'Following') : t('关注', 'Follow')}
        </Button>
      </Flex>
    </div>
  )
}

export function FlexDemo2Example() {
  return (
    <div style={{ width: 'min(100%,220px)' }}>
      <Flex wrap gap={8}>
        {['TypeScript', 'CSS', 'BingoX', 'Vite', 'JSX', 'HTML', 'JSON'].map((item) => (
          <Tag>{item}</Tag>
        ))}
      </Flex>
    </div>
  )
}

export function SpaceDemo1Example() {
  return (
    <Space vertical gap={16}>
      <Typography variant="heading">{t('偏好', 'Preferences')}</Typography>
      <Switch defaultValue>{t('邮件', 'Mail')}</Switch>
      <Switch>{t('短信', 'SMS')}</Switch>
    </Space>
  )
}

export function SpaceDemo2Example() {
  let compact = false
  return (
    <Space vertical gap={18}>
      <Switch bind:value={compact}>{t('紧凑', 'Compact')}</Switch>
      <Space gap={compact ? 4 : 22}>
        {['Li', 'Jo', 'Yu'].map((name) => (
          <Avatar name={name} />
        ))}
      </Space>
    </Space>
  )
}

export function LayoutDemo1Example() {
  let confirmed = false
  return (
    <Layout
      header={
        <Card variant="flat">
          {confirmed ? t('已确认', 'Confirmed') : t('核对订单', 'Review order')}
        </Card>
      }
      footer={
        <Button
          block
          icon={confirmed ? 'reset' : 'check'}
          variant={confirmed ? 'default' : 'primary'}
          onClick={() => {
            confirmed = !confirmed
          }}
        >
          {confirmed ? t('重新核对', 'Review again') : t('确认订单', 'Confirm order')}
        </Button>
      }
    >
      <Card>
        <Flex wrap justify="space-between">
          <strong>BingoX Pro × 1</strong>
          <span>¥128</span>
        </Flex>
      </Card>
    </Layout>
  )
}

export function LayoutDemo2Example() {
  let tab = 'UI'

  let shown = true
  return (
    <Layout
      header={
        <Button size="sm" variant="ghost" icon={MenuIcon} onClick={() => (shown = !shown)}>
          {t('菜单', 'Menu')}
        </Button>
      }
      sidebar={
        shown ? <Menu label={t('项目', 'Project')} items={['UI', 'API']} bind:value={tab} /> : null
      }
    >
      <Card title={tab}>
        {tab === 'UI' ? t('组件列表', 'Components') : t('接口文档', 'Reference')}
      </Card>
    </Layout>
  )
}

export function AspectRatioExample() {
  return (
    <AspectRatio width={154}>
      <Tag>16 ∶ 9</Tag>
    </AspectRatio>
  )
}

export function AspectRatioDemo2Example() {
  return (
    <AspectRatio ratio={1} width={150}>
      <BoxIcon size={44} />
    </AspectRatio>
  )
}

export function AspectRatioDemo3Example() {
  let square = false
  return (
    <Space vertical>
      <Switch bind:value={square}>{t('方形', 'Square')}</Switch>
      <AspectRatio ratio={square ? 1 : 1.5} width={180}>
        <Typography>BingoX</Typography>
      </AspectRatio>
    </Space>
  )
}

export function ScrollAreaExample() {
  return (
    <ScrollArea height={88} label={t('模块列表', 'Modules')}>
      <List
        compact
        items={Array.from({ length: 12 }, (_, i) => ({ title: 'Module ' + (i + 1), icon: FileIcon }))}
      />
    </ScrollArea>
  )
}

export function ScrollAreaDemo2Example() {
  return (
    <ScrollArea horizontal label={t('文件', 'Files')}>
      {Array.from({ length: 10 }, (_, i) => (
        <Tag>{'file-' + i + '.tsx'}</Tag>
      ))}
    </ScrollArea>
  )
}

export function ScrollAreaDemo3Example() {
  return (
    <ScrollArea label="BingoX" height={148}>
      <Affix>BingoX UI</Affix>
      <List
        compact
        items={Array.from({ length: 12 }, (_, i) => ({ title: 'Module ' + (i + 1), icon: FileIcon }))}
      />
    </ScrollArea>
  )
}

export function SplitterExample() {
  return <Splitter height={90} first="A" second="B" />
}

export function SplitterDemo2Example() {
  return (
    <Splitter vertical height={240} first={t('代码区', 'Editor')} second={t('预览区', 'Preview')} />
  )
}

export function SplitterDemo3Example() {
  let ratio = 30
  return (
    <div style={{ width: '100%' }}>
      <Splitter
        min={20}
        bind:value={ratio}
        first={t('导航', 'Menu')}
        second={t('内容', 'Content')}
      />
      <Button variant="text" onClick={() => (ratio = 50)}>
        {t('等分', 'Split equally')} · {ratio}%
      </Button>
    </div>
  )
}

export function AffixExample() {
  return (
    <ScrollArea height={90} label="BingoX">
      <Affix>{t('项目', 'Projects')}</Affix>
      <List
        compact
        items={Array.from({ length: 12 }, (_, i) => ({ title: 'Module ' + (i + 1), icon: FileIcon }))}
      />
    </ScrollArea>
  )
}

export function AffixDemo2Example() {
  const files = Array.from({ length: 12 }, (_, i) => 'Module ' + (i + 1))
  function download() {
    const link = document.createElement('a')
    link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(files.join('\n'))
    link.download = 'modules.txt'
    link.click()
  }
  return (
    <ScrollArea height={172} label={t('文件', 'Files')}>
      <List compact items={files.map((title) => ({ title, icon: FileIcon }))} />
      <Affix bottom>
        <Flex justify="space-between">
          <Typography variant="muted">
            {files.length} {t('个文件', 'files')}
          </Typography>
          <Button icon={DownloadIcon} size="sm" onClick={download}>
            {t('导出清单', 'Export list')}
          </Button>
        </Flex>
      </Affix>
    </ScrollArea>
  )
}

export function AffixDemo3Example() {
  return (
    <ScrollArea height={180} label="Modules">
      <Affix offset={8}>
        <Tag>Modules</Tag>
      </Affix>
      <List
        compact
        items={Array.from({ length: 12 }, (_, i) => ({ title: 'Module ' + (i + 1), icon: FileIcon }))}
      />
    </ScrollArea>
  )
}

export function WatermarkExample() {
  return (
    <Watermark text="BingoX">
      <FileIcon size={24} />
    </Watermark>
  )
}

export function WatermarkDemo2Example() {
  return (
    <Watermark text="Draft" angle={0} gap={88}>
      <Typography>{t('合同草稿', 'Draft agreement')}</Typography>
    </Watermark>
  )
}

export function WatermarkDemo3Example() {
  let name = 'Design'
  return (
    <div style={{ width: '100%' }}>
      <Input bind:value={name} label={t('水印文本', 'Watermark text')} />
      <Watermark text={name} opacity={0.2}>
        BingoX UI
      </Watermark>
    </div>
  )
}
