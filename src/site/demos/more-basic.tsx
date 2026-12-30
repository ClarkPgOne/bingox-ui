import {
  Avatar,
  Button,
  ButtonGroup,
  Checkbox,
  CopyButton,
  Divider,
  Flex,
  Grid,
  Highlight,
  Icon,
  Input,
  Kbd,
  Link,
  searchIcons,
  Segmented,
  Slider,
  Space,
  Switch,
  Tag,
  Typography,
} from '../../ui'
import {
  BookIcon,
  CompassIcon,
  EditIcon,
  GridIcon,
  LeftIcon,
  ListIcon,
  MailIcon,
  PaletteIcon,
  RightIcon,
  SearchIcon,
  StarIcon,
  TableIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function IconColorExample() {
  return (
    <Space>
      {(['primary', 'success', 'danger'] as const).map((tone) => (
        <Typography tone={tone}>
          <StarIcon size={22} />
        </Typography>
      ))}
    </Space>
  )
}

export function IconFavoriteExample() {
  let on = false
  return (
    <Button
      variant={on ? 'soft' : 'default'}
      onClick={() => {
        on = !on
      }}
    >
      <Icon name={on ? 'check' : 'plus'} />
      {on ? t('已收藏', 'Saved') : t('收藏', 'Save')}
    </Button>
  )
}

export function IconPickerExample() {
  let query = ''
  const matches = () => searchIcons(query).slice(0, 8)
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
      <Input
        label={t('示例图标搜索', 'Example icon search')}
        placeholder="shoppingCart"
        icon={SearchIcon}
        bind:value={query}
        clearable
      />
      <Flex wrap>
        {matches().map(({ name }) => (
          <Space>
            <Icon name={name} />
            <CopyButton label={name} text={name} />
          </Space>
        ))}
      </Flex>
      {!matches().length && (
        <Typography variant="muted">{t('没有匹配项', 'No matches')}</Typography>
      )}
    </div>
  )
}

export function IconScaleExample() {
  let size = 32
  return (
    <Space vertical>
      <CompassIcon size={size} />
      <Slider min={12} max={64} step={4} showValue unit="px" bind:value={size} />
    </Space>
  )
}

export function TypographyToneExample() {
  return (
    <Space vertical align="start">
      <Typography strong>{t('同步结果', 'Sync results')}</Typography>
      <Typography tone="success">{t('12 项已完成', '12 items complete')}</Typography>
      <Typography tone="warning">{t('2 项等待确认', '2 items pending')}</Typography>
      <Typography tone="danger">{t('1 项失败', '1 item failed')}</Typography>
    </Space>
  )
}

export function TypographyExpandExample() {
  let expanded = false
  return (
    <div style={{ maxWidth: '240px', display: 'grid', justifyItems: 'start', gap: '4px' }}>
      <Typography lines={expanded ? undefined : 2}>
        {t(
          '更新组件库后，建议先核对项目中的主题变量，再逐个测试键盘操作、移动端布局和弹层位置，最后更新团队的使用示例。',
          'After updating the library, review theme variables, test keyboard navigation and narrow screens, and check each overlay before updating team examples.',
        )}
      </Typography>
      <Button
        size="sm"
        variant="link"
        onClick={() => {
          expanded = !expanded
        }}
      >
        {expanded ? t('收起', 'Less') : t('展开全文', 'Read more')}
      </Button>
    </div>
  )
}

export function TypographyEditExample() {
  let name = 'BingoX UI'
  let draft = ''
  let edit = false
  return (
    <Space>
      {edit ? (
        <>
          <Input label={t('名称', 'Name')} bind:value={draft} size="sm" />
          <Button
            size="sm"
            disabled={!draft.trim()}
            onClick={() => {
              name = draft.trim()
              edit = false
            }}
          >
            {t('保存', 'Save')}
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => {
              edit = false
            }}
          >
            {t('取消', 'Cancel')}
          </Button>
        </>
      ) : (
        <>
          <Typography strong>{name}</Typography>
          <Button
            size="sm"
            variant="text"
            icon={EditIcon}
            label={t('编辑', 'Edit')}
            onClick={() => {
              draft = name
              edit = true
            }}
          />
        </>
      )}
    </Space>
  )
}

export function TypographyCopyExample() {
  const id = 'BX-2026-1021-0032'
  return (
    <Space>
      <Typography variant="code">
        {id.slice(0, 7)}…{id.slice(-4)}
      </Typography>
      <CopyButton text={id} label={t('复制编号', 'Copy ID')} />
    </Space>
  )
}

export function TypographyDecorationExample() {
  return (
    <Typography>
      <del>v1.6</del> → <strong>v1.7</strong> · <mark>{t('已发布', 'Released')}</mark>
    </Typography>
  )
}

export function DividerFoldExample() {
  let open = false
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
      <Input placeholder={t('项目名', 'Project name')} />
      <Divider>
        <Button
          variant="text"
          size="sm"
          icon={open ? 'up' : 'down'}
          onClick={() => {
            open = !open
          }}
        >
          {t('高级设置', 'Advanced')}
        </Button>
      </Divider>
      {open && <Switch>{t('自动备份', 'Auto backup')}</Switch>}
    </div>
  )
}

export function DividerStatusExample() {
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
      <Typography variant="muted">{t('昨天', 'Yesterday')}</Typography>
      <Divider dashed>
        <Space>
          <MailIcon size={14} />
          {t('2 条未读', '2 unread')}
        </Space>
      </Divider>
      <Typography>{t('设计稿已更新', 'Design updated')}</Typography>
    </div>
  )
}

export function DividerBetweenExample() {
  let small = false
  return (
    <Space vertical>
      <Switch bind:value={small}>{t('仅图标', 'Icons only')}</Switch>
      <Space>
        {([['grid', GridIcon], ['list', ListIcon], ['table', TableIcon]] as const).map(([n, glyph], i) => (
          <>
            {i > 0 && <Divider vertical />}
            <Link href={'#/components/' + n} icon={glyph}>
              <span style={{ fontSize: small ? '0' : '13px' }}>{n}</span>
            </Link>
          </>
        ))}
      </Space>
    </Space>
  )
}

export function ButtonGroupSizesExample() {
  let i = 2
  return (
    <Space vertical>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <ButtonGroup label={size}>
          <Button
            size={size}
            variant="default"
            icon={LeftIcon}
            label={t('上一页', 'Previous')}
            disabled={i === 1}
            onClick={() => {
              i--
            }}
          />
          <Button
            variant="default"
            size={size}
            onClick={() => {
              i = 1
            }}
          >
            {i} / 5
          </Button>
          <Button
            size={size}
            variant="default"
            icon={RightIcon}
            label={t('下一页', 'Next')}
            disabled={i === 5}
            onClick={() => {
              i++
            }}
          />
        </ButtonGroup>
      ))}
    </Space>
  )
}

export function ButtonGroupViewsExample() {
  let grid = true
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
      <ButtonGroup label={t('视图', 'View')}>
        <Button
          icon={GridIcon}
          variant={grid ? 'primary' : 'default'}
          onClick={() => {
            grid = true
          }}
        >
          {t('网格', 'Grid')}
        </Button>
        <Button
          icon={ListIcon}
          variant={grid ? 'default' : 'primary'}
          onClick={() => {
            grid = false
          }}
        >
          {t('列表', 'List')}
        </Button>
      </ButtonGroup>
      <Grid columns={grid ? 3 : 1}>
        {['UI', 'Core', 'Motion'].map((n) => (
          <div
            style={{
              padding: '12px',
              textAlign: 'center',
              borderRadius: 'var(--bx-radius)',
              background: 'var(--bx-low)',
              color: 'var(--bx-text)',
            }}
          >
            {n}
          </div>
        ))}
      </Grid>
    </div>
  )
}

export function ButtonGroupFormatExample() {
  let b = false
  let i = true
  return (
    <Space vertical>
      <ButtonGroup label={t('格式', 'Format')}>
        <Button
          variant={b ? 'soft' : 'default'}
          onClick={() => {
            b = !b
          }}
        >
          <b>B</b>
        </Button>
        <Button
          variant={i ? 'soft' : 'default'}
          onClick={() => {
            i = !i
          }}
        >
          <i>I</i>
        </Button>
      </ButtonGroup>
      <span style={{ fontWeight: b ? '700' : '400', fontStyle: i ? 'italic' : 'normal' }}>
        BingoX UI
      </span>
    </Space>
  )
}

export function ButtonGroupBoundaryExample() {
  let z = 100
  return (
    <ButtonGroup label={t('缩放', 'Zoom')}>
      <Button
        variant="default"
        size="sm"
        disabled={z <= 50}
        onClick={() => {
          z -= 25
        }}
      >
        −
      </Button>
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          z = 100
        }}
      >
        {z}%
      </Button>
      <Button
        variant="default"
        size="sm"
        disabled={z >= 150}
        onClick={() => {
          z += 25
        }}
      >
        +
      </Button>
    </ButtonGroup>
  )
}

export function ButtonGroupPrimaryExample() {
  let saved = 'BingoX'
  let text = saved
  return (
    <Space vertical>
      <Input label={t('文档名', 'Document name')} bind:value={text} />
      <ButtonGroup label={t('编辑操作', 'Editing')}>
        <Button
          disabled={text === saved || !text.trim()}
          onClick={() => {
            saved = text
          }}
        >
          {t('保存', 'Save')}
        </Button>
        <Button
          variant="default"
          disabled={text === saved}
          onClick={() => {
            text = saved
          }}
        >
          {t('撤销', 'Discard')}
        </Button>
      </ButtonGroup>
    </Space>
  )
}

export function LinkStyleExample() {
  let line = true
  return (
    <Space vertical>
      <Switch bind:value={line}>{t('显示下划线', 'Underline')}</Switch>
      <Typography>
        {t('阅读', 'Read ')}
        <Link underline={line} href="#/guide">
          {t('安装指南', 'installation guide')}
        </Link>
      </Typography>
    </Space>
  )
}

export function LinkContextExample() {
  let target = 'button'
  return (
    <Space vertical>
      <Segmented
        label={t('组件', 'Component')}
        options={['button', 'input', 'table'].map((value) => ({ value, label: value }))}
        bind:value={target}
      />
      <Link icon={BookIcon} href={'#/components/' + target}>
        {target} API
      </Link>
    </Space>
  )
}

export function LinkEmailExample() {
  return (
    <Link icon={MailIcon} href="mailto:team@example.com">
      team@example.com
    </Link>
  )
}

export function LinkAccessExample() {
  let ok = false
  return (
    <Space vertical>
      <Checkbox bind:value={ok}>{t('已阅读使用说明', 'I have read the guide')}</Checkbox>
      <Link disabled={!ok} href="#/theme" icon={PaletteIcon}>
        {t('前往主题定制', 'Customize theme')}
      </Link>
    </Space>
  )
}

export function HighlightRepeatExample() {
  return <Highlight query="UI" text="UI Kit · UI Blocks · UI Docs" />
}

export function HighlightFilterExample() {
  let q = 'tsx'
  const files = ['App.tsx', 'main.ts', 'Menu.tsx', 'theme.css']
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
      <Input
        label={t('按文件名筛选', 'Filter by file name')}
        icon={SearchIcon}
        clearable
        bind:value={q}
      />
      {files
        .filter((f) => f.includes(q))
        .map((f) => (
          <Highlight query={q} text={f} />
        ))}
      {!files.some((f) => f.includes(q)) && (
        <Typography variant="muted">{t('没有匹配文件', 'No files found')}</Typography>
      )}
    </div>
  )
}

export function HighlightLiteralExample() {
  let q = '.'
  return (
    <Space vertical>
      <Segmented
        label={t('字符', 'Character')}
        options={['.', '+', '/'].map((value) => ({ label: value, value }))}
        bind:value={q}
      />
      <Highlight text="docs/v1.7.0+ui" query={q} />
    </Space>
  )
}

export function HighlightFieldsExample() {
  let q = 'Lin'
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
      <Input label={t('搜索成员或邮箱', 'Search by name or email')} bind:value={q} clearable />
      <Space>
        <Avatar name="Lin Chen" />
        <Space vertical align="start">
          <Highlight text="Lin Chen" query={q} />
          <Highlight text="lin@example.com" query={q} />
        </Space>
      </Space>
    </div>
  )
}

export function HighlightTokensExample() {
  let word = 'UI'
  return (
    <Space vertical>
      <Space>
        {['Core', 'UI', 'Motion'].map((n) => (
          <Tag
            selected={n === word}
            onSelect={() => {
              word = n
            }}
          >
            {n}
          </Tag>
        ))}
      </Space>
      <Highlight text="Core + UI + Motion" query={word} />
    </Space>
  )
}

export function KbdOSExample() {
  let mac = true
  return (
    <Space vertical>
      <Switch bind:value={mac}>macOS</Switch>
      <Kbd keys={[mac ? '⌘' : 'Ctrl', 'Shift', 'P']} separator={mac ? '' : '+'} />
    </Space>
  )
}

export function KbdSequenceExample() {
  return (
    <Space>
      <Kbd keys={['Ctrl', 'K']} separator="+" />
      {t('然后', 'then')}
      <Kbd keys={['Ctrl', 'S']} separator="+" />
    </Space>
  )
}

export function KbdButtonExample() {
  let n = 0
  return (
    <Space>
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          n++
        }}
      >
        {t('运行', 'Run')} · {n}
      </Button>
      <Kbd keys={['Enter']} />
    </Space>
  )
}

export function KbdRecordExample() {
  let key = 'A'
  return (
    <div
      tabindex="0"
      style={{ padding: '16px', border: '1px dashed var(--bx-stroke)', borderRadius: '8px' }}
      onKeyDown={(e) => {
        if (e.key !== 'Tab') {
          key = e.key === ' ' ? 'Space' : e.key
        }
      }}
    >
      {t('当前按键', 'Last key ')} <Kbd keys={[key]} />
    </div>
  )
}

export function KbdArrowsExample() {
  let i = 0
  return (
    <div
      tabindex="0"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') i = (i + 2) % 3
        if (e.key === 'ArrowRight') i = (i + 1) % 3
      }}
    >
      <Space>
        <Kbd keys={['←']} />
        {['Core', 'UI', 'Motion'][i]}
        <Kbd keys={['→']} />
      </Space>
    </div>
  )
}

export function CopyButtonLiveExample() {
  let text = 'BX-1024'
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
      <Input label={t('待复制文本', 'Text to copy')} bind:value={text} />
      <CopyButton text={text} />
    </div>
  )
}

export function CopyButtonCommandExample() {
  let pnpm = false
  return (
    <Space vertical>
      <Switch bind:value={pnpm}>pnpm</Switch>
      <Space>
        <Typography variant="code">{pnpm ? 'pnpm add bingox' : 'npm i bingox'}</Typography>
        <CopyButton iconOnly text={pnpm ? 'pnpm add bingox' : 'npm i bingox'} />
      </Space>
    </Space>
  )
}

export function CopyButtonLabelsExample() {
  return (
    <CopyButton
      text="BX-58"
      label={t('复制工单号', 'Copy ticket ID')}
      copiedLabel={t('已复制 BX-58', 'Copied BX-58')}
    />
  )
}

export function CopyButtonRowsExample() {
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
      {['BX-103', 'BX-104', 'BX-109'].map((id) => (
        <Flex justify="space-between">
          <code>{id}</code>
          <CopyButton text={id} iconOnly label={id} />
        </Flex>
      ))}
    </div>
  )
}

export function CopyButtonPayloadExample() {
  const json = JSON.stringify({ name: 'BingoX', active: true }, null, 2)
  return (
    <Space vertical>
      <pre>{json}</pre>
      <CopyButton text={json} label={t('复制 JSON', 'Copy JSON')} />
    </Space>
  )
}
