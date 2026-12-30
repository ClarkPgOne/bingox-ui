import {
  Affix,
  AspectRatio,
  Avatar,
  Button,
  Checkbox,
  CopyButton,
  Divider,
  Flex,
  Grid,
  Highlight,
  Input,
  Layout,
  Link,
  ScrollArea,
  Segmented,
  Slider,
  Space,
  Splitter,
  Switch,
  Tag,
  Typography,
  Watermark,
} from '../../ui'
import {
  BoltIcon,
  BookIcon,
  ClockIcon,
  CopyIcon,
  DownloadIcon,
  EditIcon,
  ExpandIcon,
  FileIcon,
  FolderIcon,
  LayersIcon,
  ListIcon,
  MailIcon,
  PinIcon,
  ResetIcon,
  SearchIcon,
  UserIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function GridFitExample() {
  let narrow = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={narrow}>{t('窄容器', 'Narrow')}</Switch>
      <div style={{ width: narrow ? '200px' : '100%', maxWidth: '100%' }}>
        <Grid minWidth={145}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              style={{
                padding: '12px',
                textAlign: 'center',
                borderRadius: 'var(--bx-radius)',
                background: 'var(--bx-low)',
                color: 'var(--bx-text)',
              }}
            >
              {i}
            </div>
          ))}
        </Grid>
      </div>
    </div>
  )
}

export function GridGuttersExample() {
  let gap = 6
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider min={0} max={24} bind:value={gap} showValue unit="px" />
      <Grid gap={14} rowGap={gap}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            style={{
              padding: '12px',
              textAlign: 'center',
              borderRadius: 'var(--bx-radius)',
              background: 'var(--bx-low)',
              color: 'var(--bx-text)',
            }}
          >
            {i}
          </div>
        ))}
      </Grid>
    </div>
  )
}

export function GridNestExample() {
  return (
    <Grid columns={2}>
      <div
        style={{
          padding: '12px',
          textAlign: 'center',
          borderRadius: 'var(--bx-radius)',
          background: 'var(--bx-low)',
          color: 'var(--bx-text)',
        }}
      >
        <FolderIcon /> Core
      </div>
      <Grid columns={1}>
        <div
          style={{
            padding: '12px',
            textAlign: 'center',
            borderRadius: 'var(--bx-radius)',
            background: 'var(--bx-low)',
            color: 'var(--bx-text)',
          }}
        >
          {' '}
          UI
        </div>
        <div
          style={{
            padding: '12px',
            textAlign: 'center',
            borderRadius: 'var(--bx-radius)',
            background: 'var(--bx-low)',
            color: 'var(--bx-text)',
          }}
        >
          {' '}
          Motion
        </div>
      </Grid>
    </Grid>
  )
}

export function GridOrderExample() {
  let list = ['Core', 'UI', 'Motion', 'CLI']
  return (
    <Grid columns={2}>
      {list.map((x) => (
        <Button
          variant={x === list[0] ? 'soft' : 'default'}
          icon={PinIcon}
          onClick={() => {
            list = [x, ...list.filter((n) => n !== x)]
          }}
        >
          {x}
        </Button>
      ))}
    </Grid>
  )
}

export function GridSpanRowsExample() {
  return (
    <Grid columns={2}>
      <div
        style={{
          gridRow: 'span 2',
          display: 'grid',
          placeItems: 'center',
          background: 'var(--bx-low)',
        }}
      >
        <LayersIcon size={32} />
      </div>
      <div
        style={{
          padding: '12px',
          textAlign: 'center',
          borderRadius: 'var(--bx-radius)',
          background: 'var(--bx-low)',
          color: 'var(--bx-text)',
        }}
      >
        {' '}
        BingoX UI
      </div>
      <div
        style={{
          padding: '12px',
          textAlign: 'center',
          borderRadius: 'var(--bx-radius)',
          background: 'var(--bx-low)',
          color: 'var(--bx-text)',
        }}
      >
        {' '}
        v0.1
      </div>
    </Grid>
  )
}

export function FlexJustifyExample() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      {(['start', 'center', 'end'] as const).map((v) => (
        <Flex justify={v}>
          <Tag>UI</Tag>
          <Tag tone="neutral">Core</Tag>
        </Flex>
      ))}
    </div>
  )
}

export function FlexAlignExample() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      {(['start', 'center', 'end'] as const).map((v) => (
        <Flex align={v}>
          {[18, 40, 26].map((n) => (
            <span
              style={{
                width: '38px',
                height: n + 'px',
                borderRadius: '4px',
                background: 'var(--bx-primary)',
              }}
            />
          ))}
          {v}
        </Flex>
      ))}
    </div>
  )
}

export function FlexColumnExample() {
  let v = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={v}>{t('纵向', 'Vertical')}</Switch>
      <Flex vertical={v} align="start">
        <Tag>UI</Tag>
        <Tag tone="neutral">Core</Tag>
      </Flex>
    </div>
  )
}

export function FlexGrowExample() {
  let q = 'BingoX'
  return (
    <div style={{ width: '100%' }}>
      <Flex>
        <div style={{ flex: '1', minWidth: '0' }}>
          <Input label={t('项目名称', 'Project name')} bind:value={q} />
        </div>
        <Button
          variant="default"
          size="sm"
          disabled={!q}
          onClick={() => {
            q = ''
          }}
        >
          {t('清空', 'Clear')}
        </Button>
      </Flex>
    </div>
  )
}

export function FlexGapExample() {
  let gap = 10
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider max={38} bind:value={gap} showValue unit="px" />
      <Flex gap={gap} wrap>
        {['Core', 'UI', 'Motion', 'Router', 'CLI'].map((x) => (
          <Tag>{x}</Tag>
        ))}
      </Flex>
    </div>
  )
}

export function SpaceAxisExample() {
  let end = false
  return (
    <Space vertical>
      <Switch bind:value={end}>{t('底部对齐', 'Align bottom')}</Switch>
      <Space align={end ? 'end' : 'center'}>
        <Avatar name="Alex" size={48} />
        <MailIcon /> Alex
      </Space>
    </Space>
  )
}

export function SpaceSepExample() {
  return (
    <Space gap={14}>
      <Link href="#/guide">{t('指南', 'Guide')}</Link>
      <Divider vertical />
      <Link href="#/design">{t('规范', 'Design')}</Link>
      <Divider vertical />
      <Link href="#/theme">{t('主题', 'Theme')}</Link>
    </Space>
  )
}

export function SpaceNestExample() {
  return (
    <Space gap={24}>
      <Space gap={4}>
        <UserIcon /> Alex
      </Space>
      <Space gap={4}>
        <ClockIcon /> 10:30
      </Space>
    </Space>
  )
}

export function SpaceWrapExample() {
  let n = 4
  return (
    <div style={{ maxWidth: '210px' }}>
      <Space>
        {Array.from({ length: n }, (_, i) => (
          <Tag>UI {i + 1}</Tag>
        ))}
        <Button
          variant="default"
          size="sm"
          onClick={() => {
            n = n === 9 ? 1 : n + 1
          }}
        >
          {n === 9 ? t('重置', 'Reset') : '+'}
        </Button>
      </Space>
    </div>
  )
}

export function SpaceStretchExample() {
  let active = false
  return (
    <Space vertical align="stretch">
      <Button
        onClick={() => {
          active = true
        }}
      >
        {active ? t('已加入', 'Joined') : t('加入工作区', 'Join workspace')}
      </Button>
      <Button
        variant="default"
        disabled={!active}
        onClick={() => {
          active = false
        }}
      >
        {t('退出', 'Leave')}
      </Button>
    </Space>
  )
}

export function LayoutTopNavExample() {
  let tab = 'UI'
  return (
    <Layout
      header={
        <Segmented
          label={t('模块', 'Module')}
          options={['UI', 'Core', 'CLI'].map((value) => ({ label: value, value }))}
          bind:value={tab}
        />
      }
    >
      BingoX {tab}
    </Layout>
  )
}

export function LayoutRightExample() {
  let panel = true
  return (
    <Layout header={<Switch bind:value={panel}>{t('属性面板', 'Inspector')}</Switch>}>
      <Flex justify="space-between">
        <FileIcon size={30} />
        {panel && (
          <Space vertical>
            <Tag>SVG</Tag>128 px
          </Space>
        )}
      </Flex>
    </Layout>
  )
}

export function LayoutInnerExample() {
  return (
    <Layout header="BingoX" sidebar={<FolderIcon />}>
      <Layout
        header={
          <Space>
            <EditIcon />
            <CopyIcon />
            <DownloadIcon />
          </Space>
        }
      >
        index.ts
      </Layout>
    </Layout>
  )
}

export function LayoutScrollExample() {
  return (
    <Layout header={t('最近访问', 'Recent')} footer="12 files">
      <ScrollArea height={90} label={t('文件', 'Files')}>
        {Array.from({ length: 12 }, (_, i) => (
          <div>draft-{i + 1}.tsx</div>
        ))}
      </ScrollArea>
    </Layout>
  )
}

export function LayoutFooterExample() {
  let name = 'UI'
  let saved = name
  return (
    <Layout
      header={name === saved ? t('已保存', 'Saved') : t('未保存', 'Unsaved')}
      footer={
        <Button
          size="sm"
          disabled={name === saved}
          onClick={() => {
            saved = name
          }}
        >
          {t('保存', 'Save')}
        </Button>
      }
    >
      <Input label={t('项目名称', 'Project name')} bind:value={name} />
    </Layout>
  )
}

export function AspectRatioPortraitExample() {
  return (
    <AspectRatio ratio={2 / 3} width={112}>
      <Space vertical>
        <BookIcon size={30} />
        <strong>Vol. 04</strong>
      </Space>
    </AspectRatio>
  )
}

export function AspectRatioThumbnailsExample() {
  return (
    <Grid gap={8}>
      {[FolderIcon, FileIcon, LayersIcon].map((Glyph) => (
        <AspectRatio ratio={4 / 3}>
          <Glyph size={22} />
        </AspectRatio>
      ))}
    </Grid>
  )
}

export function AspectRatioFitExample() {
  let w = 240
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider min={120} max={320} step={10} bind:value={w} showValue unit="px" />
      <AspectRatio width={w}>
        <ExpandIcon />
      </AspectRatio>
    </div>
  )
}

export function AspectRatioBannerExample() {
  return (
    <AspectRatio ratio={3.4}>
      <Space>
        <BoltIcon />
        <strong>BingoX Motion</strong>
      </Space>
    </AspectRatio>
  )
}

export function AspectRatioCoverExample() {
  let fit = true
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><rect width="200" height="100" fill="#aed4f8"/><circle cx="100" cy="50" r="40" fill="#3559a4"/></svg>',
    )
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={fit}>{t('裁切填满', 'Cover')}</Switch>
      <AspectRatio ratio={1} width={140}>
        <img
          src={src}
          alt={t('蓝色圆形', 'Blue circle')}
          style={{ objectFit: fit ? 'cover' : 'contain' }}
        />
      </AspectRatio>
    </div>
  )
}

export function ScrollAreaSizeExample() {
  let h = 105
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider min={65} max={210} unit="px" showValue bind:value={h} />
      <ScrollArea label={t('文件', 'Files')} height={h}>
        {Array.from({ length: 12 }, (_, i) => (
          <div style={{ padding: '7px 10px' }}>File {i + 1}.tsx</div>
        ))}
      </ScrollArea>
    </div>
  )
}

export function ScrollAreaJumpExample() {
  const r = {} as { end: HTMLDivElement }
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <ScrollArea height={114} label={t('消息', 'Messages')}>
        {Array.from({ length: 12 }, (_, i) => (
          <div style={{ padding: '7px 10px' }}>File {i + 1}.tsx</div>
        ))}
        <div
          ref={(el) => {
            r.end = el
          }}
        >
          <Tag>{t('已到底部', 'End')}</Tag>
        </div>
      </ScrollArea>
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          const el = r.end.parentElement!
          el.scrollTop = el.scrollHeight
        }}
      >
        {t('跳到底部', 'Jump to end')}
      </Button>
    </div>
  )
}

export function ScrollAreaFilterExample() {
  let q = ''
  const list = Array.from({ length: 20 }, (_, i) => 'BX-' + (100 + i))
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Input label={t('搜索文件', 'Find a file')} icon={SearchIcon} clearable bind:value={q} />
      <ScrollArea label={t('结果', 'Results')} height={106}>
        {list
          .filter((n) => n.includes(q))
          .map((n) => (
            <div style={{ padding: '4px 12px' }}>
              <Highlight query={q} text={n} />
            </div>
          ))}
        {!list.some((n) => n.includes(q)) && <span>{t('无匹配项', 'No results')}</span>}
      </ScrollArea>
    </div>
  )
}

export function ScrollAreaSelectExample() {
  let v = 'UI 1'
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <output>{v}</output>
      <ScrollArea label={t('版本', 'Versions')} height={120}>
        {Array.from({ length: 10 }, (_, i) => 'UI ' + (i + 1)).map((n) => (
          <Button
            size="sm"
            block
            variant={v === n ? 'soft' : 'text'}
            onClick={() => {
              v = n
            }}
          >
            {n}
          </Button>
        ))}
      </ScrollArea>
    </div>
  )
}

export function ScrollAreaDualExample() {
  return (
    <Grid columns={2}>
      {['Core', 'UI'].map((n) => (
        <ScrollArea height={134} label={n}>
          <Affix>{n}</Affix>
          {Array.from({ length: 12 }, (_, i) => (
            <div style={{ padding: '7px 10px' }}>File {i + 1}.tsx</div>
          ))}
        </ScrollArea>
      ))}
    </Grid>
  )
}

export function SplitterLimitExample() {
  return <Splitter min={30} first="≥ 30%" second="≥ 30%" />
}

export function SplitterResetExample() {
  let part = 40
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Splitter bind:value={part} first={part + '%'} second={100 - part + '%'} />
      <Button
        variant="default"
        size="sm"
        icon={ResetIcon}
        onClick={() => {
          part = 50
        }}
      >
        {t('等分', 'Equal panes')}
      </Button>
    </div>
  )
}

export function SplitterDirectionExample() {
  let v = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={v}>{t('纵向', 'Vertical')}</Switch>
      <Splitter vertical={v} first={<FileIcon />} second="index.ts" />
    </div>
  )
}

export function SplitterNestedExample() {
  return (
    <Splitter
      height={186}
      label={t('目录宽度', 'Explorer width')}
      defaultValue={30}
      first={<FolderIcon />}
      second={
        <Splitter
          vertical
          label={t('编辑器高度', 'Editor height')}
          height={150}
          first="TSX"
          second="Console"
        />
      }
    />
  )
}

export function SplitterPreviewExample() {
  let s = 'BingoX'
  return (
    <Splitter
      first={<Input label={t('编辑预览文字', 'Edit preview text')} size="sm" bind:value={s} />}
      second={<Typography strong>{s}</Typography>}
    />
  )
}

export function AffixBothExample() {
  return (
    <ScrollArea height={196} label={t('附件', 'Attachments')}>
      <Affix>{t('附件', 'Attachments')}</Affix>
      {Array.from({ length: 12 }, (_, i) => (
        <div style={{ padding: '7px 10px' }}>File {i + 1}.tsx</div>
      ))}
      <Affix bottom>{t('合计', 'Total ')} 12</Affix>
    </ScrollArea>
  )
}

export function AffixGroupsExample() {
  return (
    <ScrollArea height={165} label={t('文件夹', 'Folders')}>
      {['Core', 'UI'].map((n) => (
        <section>
          <Affix>{n}</Affix>
          {Array.from({ length: 12 }, (_, i) => (
            <div style={{ padding: '7px 10px' }}>File {i + 1}.tsx</div>
          ))}
        </section>
      ))}
    </ScrollArea>
  )
}

export function AffixPickExample() {
  let keys: number[] = []
  return (
    <ScrollArea height={168} label={t('检查项', 'Checklist')}>
      <Affix>{keys.length} / 10</Affix>
      {Array.from({ length: 10 }, (_, i) => (
        <div style={{ padding: '6px' }}>
          <Checkbox
            value={keys.includes(i)}
            onUpdateValue={(v) => {
              keys = v ? [...keys, i] : keys.filter((n) => n !== i)
            }}
          >
            UI {i + 1}
          </Checkbox>
        </div>
      ))}
    </ScrollArea>
  )
}

export function AffixToggleExample() {
  let bottom = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={bottom}>{t('停靠底部', 'Pin to bottom')}</Switch>
      <ScrollArea height={152} label={t('文档', 'Documents')}>
        {bottom && (
          <div>
            {Array.from({ length: 12 }, (_, i) => (
              <div style={{ padding: '7px 10px' }}>File {i + 1}.tsx</div>
            ))}
          </div>
        )}
        <Affix bottom={bottom}>
          <Space>
            <PinIcon />
            BingoX
          </Space>
        </Affix>
        {!bottom && (
          <div>
            {Array.from({ length: 12 }, (_, i) => (
              <div style={{ padding: '7px 10px' }}>File {i + 1}.tsx</div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}

export function AffixDelayExample() {
  return (
    <ScrollArea height={168} label={t('目录', 'Contents')}>
      <AspectRatio ratio={4}>
        <strong>UI Kit</strong>
      </AspectRatio>
      <Affix>
        <Space>
          <ListIcon />
          {t('目录', 'Contents')}
        </Space>
      </Affix>
      {Array.from({ length: 12 }, (_, i) => (
        <div style={{ padding: '7px 10px' }}>File {i + 1}.tsx</div>
      ))}
    </ScrollArea>
  )
}

export function WatermarkAngleExample() {
  let angle = -30
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider min={-60} max={60} step={5} showValue unit="°" bind:value={angle} />
      <Watermark text="BingoX" angle={angle}>
        <Space vertical>
          <FileIcon size={27} />
          BingoX UI
        </Space>
      </Watermark>
    </div>
  )
}

export function WatermarkGapExample() {
  let gap = 90
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider min={72} max={180} showValue unit="px" bind:value={gap} />
      <Watermark gap={gap} text="DRAFT">
        <Space vertical>
          <FileIcon size={27} />
          BingoX UI
        </Space>
      </Watermark>
    </div>
  )
}

export function WatermarkOpacityExample() {
  let v = 15
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider min={0} max={45} showValue unit="%" bind:value={v} />
      <Watermark text="BX-105" opacity={v / 100}>
        <Space vertical>
          <FileIcon size={27} />
          BingoX UI
        </Space>
      </Watermark>
    </div>
  )
}

export function WatermarkInteractiveExample() {
  let name = 'BingoX'
  return (
    <Watermark text="Internal">
      <Space vertical>
        <Input label={t('待复制文本', 'Text to copy')} bind:value={name} />
        <CopyButton text={name} />
      </Space>
    </Watermark>
  )
}

export function WatermarkScopeExample() {
  let draft = true
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={draft}>{t('内部审阅', 'Internal review')}</Switch>
      <Watermark text="Review" opacity={draft ? 0.18 : 0}>
        {t('设计图', 'Design')}
      </Watermark>
      <Typography variant="muted">{t('此说明不含水印', 'Unmarked caption')}</Typography>
    </div>
  )
}
