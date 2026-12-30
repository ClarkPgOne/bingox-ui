import { onCleanup } from 'bingox'
import {
  AspectRatio,
  Affix,
  Button,
  ButtonGroup,
  CopyButton,
  Divider,
  Flex,
  Grid,
  Highlight,
  Kbd,
  Layout,
  Link,
  List,
  ScrollArea,
  Segmented,
  Slider,
  Space,
  Splitter,
  Typography,
  Watermark,
} from '../../ui'
import {
  BoxIcon,
  CodeIcon,
  EditIcon,
  EyeIcon,
  FileIcon,
  FolderIcon,
  GridIcon,
  HeartIcon,
  LayersIcon,
  PaletteIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
} from '@bingox/ui/icons'
import { pageUrl, t } from '../state'

export function ButtonPreview() {
  let notice = ''
  let favorite = false
  let timer: ReturnType<typeof setTimeout> | undefined
  function notify(text: string) {
    notice = text
    clearTimeout(timer)
    timer = setTimeout(() => (notice = ''), 1400)
  }
  onCleanup(() => clearTimeout(timer))
  return (
    <div class="button-preview">
      <Button icon={PlusIcon} onClick={() => notify(t('已点击新建', 'Create clicked'))}>
        {t('新建', 'Create')}
      </Button>
      <Button variant="default" onClick={() => notify(t('已点击取消', 'Cancel clicked'))}>
        {t('取消', 'Cancel')}
      </Button>
      <button
        class="preview-heart"
        type="button"
        aria-pressed={favorite}
        aria-label={t('收藏', 'Favorite')}
        onClick={() => {
          favorite = !favorite
          notify(
            favorite
              ? t('已收藏', 'Added to favorites')
              : t('已取消收藏', 'Removed from favorites'),
          )
        }}
      >
        <HeartIcon size={18} />
      </button>
      <output>{notice}</output>
    </div>
  )
}
export function TypographyPreview() {
  return (
    <div class="preview-type">
      <Typography variant="heading">BingoX UI</Typography>
      <Typography>
        {t('开始使用', 'Start with')} <Typography variant="code">@bingox/ui</Typography>
      </Typography>
    </div>
  )
}
export function DividerPreview() {
  return (
    <div class="preview-lines">
      <Divider />
      <Divider>{t('或使用邮箱', 'or use email')}</Divider>
      <Divider dashed />
    </div>
  )
}
export function ButtonGroupPreview() {
  let mode = 'edit'
  const label = t('编辑模式', 'Editor mode')
  return (
    <ButtonGroup label={label}>
      <Button
        variant={mode === 'edit' ? 'primary' : 'default'}
        size="sm"
        icon={EditIcon}
        onClick={() => (mode = 'edit')}
      >
        {t('编辑', 'Edit')}
      </Button>
      <Button
        variant={mode === 'view' ? 'primary' : 'default'}
        size="sm"
        icon={EyeIcon}
        onClick={() => (mode = 'view')}
      >
        {t('预览', 'View')}
      </Button>
      <Button
        variant={mode === 'code' ? 'primary' : 'default'}
        size="sm"
        icon={CodeIcon}
        onClick={() => (mode = 'code')}
      >
        {t('源码', 'Code')}
      </Button>
    </ButtonGroup>
  )
}
export function LinkPreview() {
  return (
    <Space gap={14}>
      <Link href={pageUrl('guide')} underline>
        {t('快速开始', 'Guide')}
      </Link>
      <Divider vertical />
      <Link href={pageUrl('theme')} icon={PaletteIcon}>
        {t('定制主题', 'Themes')}
      </Link>
    </Space>
  )
}
export function HighlightPreview() {
  return (
    <Highlight text={t('使用 BingoX 构建界面', 'Build interfaces with BingoX')} query="BingoX" />
  )
}
export function KbdPreview() {
  return (
    <Space gap={10}>
      <SearchIcon />
      {t('搜索组件', 'Search')}
      <Kbd keys={['⌘', 'K']} />
    </Space>
  )
}
export function CopyButtonPreview() {
  return (
    <div class="preview-copy">
      <code>@bingox/ui</code>
      <CopyButton text="@bingox/ui" />
    </div>
  )
}

export function GridPreview() {
  let columns = '3'
  return (
    <div class="preview-stack">
      <Grid columns={Number(columns)} gap={5}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <span>{n}</span>
        ))}
      </Grid>
      <Segmented
        label={t('栅格列数', 'Grid columns')}
        bind:value={columns}
        options={[
          { label: t('2 列', '2 columns'), value: '2' },
          { label: t('3 列', '3 columns'), value: '3' },
        ]}
      />
    </div>
  )
}
export function FlexPreview() {
  let align = 'center'
  return (
    <div class="preview-stack">
      <div class="preview-alignment">
        <Flex gap={6} justify={align as 'start' | 'center' | 'end'}>
          <span />
          <span />
          <span />
        </Flex>
      </div>
      <Segmented
        label={t('水平对齐', 'Horizontal alignment')}
        bind:value={align}
        options={[
          { label: t('靠左', 'Start'), value: 'start' },
          { label: t('居中', 'Center'), value: 'center' },
          { label: t('靠右', 'End'), value: 'end' },
        ]}
      />
    </div>
  )
}
export function SpacePreview() {
  let gap = 16
  return (
    <div class="preview-stack">
      <Space gap={gap}>
        <BoxIcon size={22} />
        <LayersIcon size={22} />
        <GridIcon size={22} />
      </Space>
      <Slider
        label={t('图标间距', 'Icon spacing')}
        min={4}
        max={52}
        step={4}
        bind:value={gap}
        unit="px"
      />
    </div>
  )
}
export function LayoutPreview() {
  return (
    <Layout header={t('页头', 'Header')} sidebar={t('侧栏', 'Aside')} footer={t('页尾', 'Footer')}>
      {t('内容区', 'Content')}
    </Layout>
  )
}
export function AspectRatioPreview() {
  return (
    <div class="preview-aspects">
      <AspectRatio ratio={16 / 9} width={112}>
        16∶9
      </AspectRatio>
      <AspectRatio ratio={4 / 3} width={84}>
        4∶3
      </AspectRatio>
      <AspectRatio ratio={1} width={63}>
        1∶1
      </AspectRatio>
    </div>
  )
}
const files = [
  'index.ts',
  'app.tsx',
  'style.css',
  'main.tsx',
  'vite.config.ts',
  'icon.svg',
  'README.md',
]
export function ScrollAreaPreview() {
  return (
    <ScrollArea label={t('文件列表', 'Files')} height={96}>
      <List compact items={files.map((title) => ({ title, icon: FileIcon }))} />
    </ScrollArea>
  )
}
export function AffixPreview() {
  return (
    <ScrollArea label={t('项目文件', 'Project files')} height={102}>
      <Affix>
        <PinIcon size={14} /> {t('项目文件', 'Project files')}
      </Affix>
      <List compact items={files.map((title) => ({ title, icon: FileIcon }))} />
    </ScrollArea>
  )
}
export function SplitterPreview() {
  return (
    <Splitter
      height={84}
      min={26}
      label={t('面板宽度', 'Panel width')}
      first={<FolderIcon size={23} />}
      second={<FileIcon size={23} />}
    />
  )
}
export function WatermarkPreview() {
  return (
    <Watermark text="BingoX" gap={78} opacity={0.18}>
      <span>
        <FileIcon size={30} />
      </span>
    </Watermark>
  )
}
