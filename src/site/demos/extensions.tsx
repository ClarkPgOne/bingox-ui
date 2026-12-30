import {
  createToasts,
  InputGroup,
  Input,
  Space,
  Button,
  Select,
  CopyButton,
  Toggle,
  Typography,
  ToggleGroup,
  Form,
  Toolbar,
  Dropdown,
  Toast,
  NavigationMenu,
  FormList,
  TimeRangePicker,
  EditableText,
  OverflowList,
  Marquee,
  Tag,
  Switch,
  InfiniteScroll,
  List,
  VisuallyHidden,
  Table,
  ImagePreviewGroup,
  AspectRatioGallery,
  Chart,
} from '../../ui'
import {
  BellIcon,
  BookIcon,
  EditIcon,
  HeartIcon,
  MinusIcon,
  PaletteIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
} from '@bingox/ui/icons'
import { t } from '../state'
export function InputGroupExample() {
  return (
    <InputGroup label="URL" start="https://">
      <Input label="Host" defaultValue="bingox.tech" />
    </InputGroup>
  )
}
export function InputGroupUnitsExample() {
  return (
    <InputGroup label="Width" end="px">
      <Input label="Width" defaultValue="320" />
    </InputGroup>
  )
}
export function InputGroupCurrencyExample() {
  return (
    <InputGroup label="Price" start="¥" end="CNY">
      <Input label="Price" defaultValue="159.00" />
    </InputGroup>
  )
}
export function InputGroupSearchActionExample() {
  let q = 'BingoX',
    result = ''
  return (
    <Space vertical>
      <InputGroup label={t('搜索', 'Search')}>
        <Input label={t('项目', 'Project')} bind:value={q} clearable />
        <Button icon={SearchIcon} label={t('搜索', 'Search')} onClick={() => (result = q)} />
      </InputGroup>
      <output>{result}</output>
    </Space>
  )
}
export function InputGroupSelectPrefixExample() {
  return (
    <InputGroup label="API">
      <Select label="Method" options={['GET', 'POST'].map((value) => ({ value, label: value }))} />
      <Input label="Endpoint" defaultValue="/items" />
    </InputGroup>
  )
}
export function InputGroupCopyLinkExample() {
  let v = 'ui.dev'
  return (
    <InputGroup label="URL" start="https://">
      <Input label="Host" bind:value={v} />
      <CopyButton text={'https://' + v} iconOnly />
    </InputGroup>
  )
}
export function InputGroupStackedExample() {
  return (
    <InputGroup label={t('联系信息', 'Contact')} vertical>
      <Input placeholder={t('姓名', 'Name')} />
      <Input type="email" placeholder={t('邮箱', 'Email')} />
    </InputGroup>
  )
}
export function InputGroupValidationExample() {
  let v = 'bx'
  return (
    <Space vertical>
      <InputGroup label="ID" start="@" invalid={v.length < 3}>
        <Input label="ID" bind:value={v} />
      </InputGroup>
      {v.length < 3 && <small role="alert">{t('至少三位', 'Use 3 or more characters')}</small>}
    </Space>
  )
}
export function ToggleExample() {
  return <Toggle icon={HeartIcon}>{t('收藏', 'Favorite')}</Toggle>
}
export function TogglePressedExample() {
  return (
    <Toggle icon={PinIcon} defaultValue>
      {t('置顶', 'Pin')}
    </Toggle>
  )
}
export function ToggleOutlineExample() {
  return (
    <Toggle outline icon={StarIcon}>
      {t('星标', 'Star')}
    </Toggle>
  )
}
export function ToggleIconOnlyExample() {
  return <Toggle outline label={t('关注', 'Watch')} icon={BellIcon} />
}
export function ToggleSizesExample() {
  return (
    <Space>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Toggle size={size} outline>
          {size}
        </Toggle>
      ))}
    </Space>
  )
}
export function ToggleDisabledExample() {
  return (
    <Space>
      <Toggle disabled outline>
        Off
      </Toggle>
      <Toggle disabled defaultValue>
        On
      </Toggle>
    </Space>
  )
}
export function ToggleControlledExample() {
  let bold = false
  return (
    <Space vertical>
      <Toggle bind:value={bold} outline>
        {t('加粗', 'Bold')}
      </Toggle>
      <Typography strong={bold}>BingoX UI</Typography>
    </Space>
  )
}
export function ToggleExternalResetExample() {
  let active = true
  return (
    <Space>
      <Toggle bind:value={active}>{t('仅未读', 'Unread')}</Toggle>
      <Button variant="text" disabled={!active} onClick={() => (active = false)}>
        {t('重置', 'Reset')}
      </Button>
    </Space>
  )
}
export function ToggleGroupExample() {
  return (
    <ToggleGroup
      label="Size"
      options={['S', 'M', 'L'].map((value) => ({ label: value, value }))}
      defaultValue={['M']}
    />
  )
}
export function ToggleGroupMultipleExample() {
  return (
    <ToggleGroup
      label="Type"
      multiple
      options={['B', 'I', 'U'].map((value) => ({ label: value, value }))}
      defaultValue={['B', 'I']}
    />
  )
}
export function ToggleGroupKeepOneExample() {
  return (
    <ToggleGroup
      outline
      label="Size"
      allowEmpty={false}
      options={['S', 'M', 'L'].map((value) => ({ label: value, value }))}
      defaultValue={['M']}
    />
  )
}
export function ToggleGroupVerticalExample() {
  return (
    <ToggleGroup
      vertical
      outline
      label="Size"
      options={['S', 'M', 'L'].map((value) => ({ label: value, value }))}
    />
  )
}
export function ToggleGroupDisabledOptionExample() {
  return (
    <ToggleGroup
      label="Size"
      options={['S', 'M', 'L'].map((value) => ({ label: value, value, disabled: value === 'M' }))}
    />
  )
}
export function ToggleGroupCompactExample() {
  return (
    <ToggleGroup
      label="Type"
      multiple
      outline
      size="sm"
      options={['B', 'I', 'U'].map((value) => ({ label: value, value }))}
    />
  )
}
export function ToggleGroupSelectionExample() {
  let a = ['S']
  return (
    <Space vertical>
      <ToggleGroup
        multiple
        label="Size"
        options={['S', 'M', 'L'].map((value) => ({ label: value, value }))}
        bind:value={a}
      />
      <output>{a.join(' / ') || '—'}</output>
    </Space>
  )
}
export function ToggleGroupSubmitExample() {
  let v = ''
  return (
    <Form onSubmit={(d) => (v = d.getAll('sizes').join(' / ') || '—')}>
      <ToggleGroup
        name="sizes"
        multiple
        options={['S', 'M', 'L'].map((value) => ({ label: value, value }))}
        defaultValue={['M']}
      />
      <Button type="submit">{t('提交', 'Submit')}</Button>
      <output>{v}</output>
    </Form>
  )
}
export function ToolbarExample() {
  return (
    <Toolbar label="Actions">
      <Toggle icon={HeartIcon} label="Favorite" />
      <Toggle icon={StarIcon} label="Star" />
      <Toggle icon={PinIcon} label="Pin" />
    </Toolbar>
  )
}
export function ToolbarFormattingExample() {
  return (
    <Toolbar label="Format">
      <Toggle>B</Toggle>
      <Toggle>I</Toggle>
      <Toggle>U</Toggle>
    </Toolbar>
  )
}
export function ToolbarVerticalExample() {
  return (
    <Toolbar vertical label="Tools">
      <Toggle icon={EditIcon} label="Edit" />
      <Toggle icon={PaletteIcon} label="Colors" />
    </Toolbar>
  )
}
export function ToolbarCompactExample() {
  return (
    <Toolbar compact label="Tools">
      <Toggle>H1</Toggle>
      <Toggle>H2</Toggle>
      <Toggle>P</Toggle>
    </Toolbar>
  )
}
export function ToolbarPlainExample() {
  return (
    <Toolbar plain label="Type">
      <Toggle outline>A</Toggle>
      <Toggle outline>B</Toggle>
    </Toolbar>
  )
}
export function ToolbarSkipDisabledExample() {
  return (
    <Toolbar label="Tools">
      <Toggle>A</Toggle>
      <Toggle disabled>B</Toggle>
      <Toggle>C</Toggle>
    </Toolbar>
  )
}
export function ToolbarCommandsExample() {
  let type = 'PNG',
    v = ''
  return (
    <Space vertical>
      <Toolbar label="File">
        <Dropdown label={type} items={['PNG', 'SVG']} onSelect={(s) => (type = s)} />
        <Button size="sm" onClick={() => (v = 'ui.' + type.toLowerCase())}>
          {t('生成', 'Create')}
        </Button>
      </Toolbar>
      <output>{v}</output>
    </Space>
  )
}
export function ToolbarZoomExample() {
  let v = 100
  return (
    <Toolbar label="Zoom">
      <Button icon={MinusIcon} label="−" variant="text" disabled={v <= 50} onClick={() => (v -= 10)} />
      <Button variant="soft" onClick={() => (v = 100)}>
        {v}%
      </Button>
      <Button icon={PlusIcon} label="+" variant="text" disabled={v >= 150} onClick={() => (v += 10)} />
    </Toolbar>
  )
}
export function ToastExample() {
  const queue = createToasts()
  let n = 0
  return (
    <Space vertical>
      <Space>
        <Button
          onClick={() => {
            queue.push(t('更改已保存', 'Changes saved'), { tone: 'success', duration: 3200 })
          }}
        >
          {t('保存', 'Save')}
        </Button>
      </Space>
      <Toast queue={queue} />
    </Space>
  )
}
export function ToastErrorExample() {
  const queue = createToasts()
  let n = 0
  return (
    <Space vertical>
      <Space>
        <Button
          onClick={() => {
            queue.push(t('连接失败，请重试', 'Connection failed. Retry.'), {
              tone: 'danger',
              duration: 6000,
            })
          }}
        >
          {t('显示提示', 'Notify')}
        </Button>
      </Space>
      <Toast queue={queue} />
    </Space>
  )
}
export function ToastTopCenterExample() {
  const queue = createToasts()
  let n = 0
  return (
    <Space vertical>
      <Space>
        <Button
          onClick={() => {
            queue.push(t('更改已保存', 'Changes saved'), { tone: 'success', duration: 3200 })
          }}
        >
          {t('显示提示', 'Notify')}
        </Button>
      </Space>
      <Toast queue={queue} position="top" />
    </Space>
  )
}
export function ToastPersistentExample() {
  const queue = createToasts()
  let n = 0
  return (
    <Space vertical>
      <Space>
        <Button
          onClick={() => {
            queue.push(t('更改已保存', 'Changes saved'), { tone: 'success', duration: 0 })
          }}
        >
          {t('显示提示', 'Notify')}
        </Button>
      </Space>
      <Toast queue={queue} position="bottom" />
    </Space>
  )
}
export function ToastInlineExample() {
  const queue = createToasts()
  let n = 0
  return (
    <Space vertical>
      <Space>
        <Button
          onClick={() => {
            queue.push(t('更改已保存', 'Changes saved'), { tone: 'success', duration: 3200 })
          }}
        >
          {t('显示提示', 'Notify')}
        </Button>
      </Space>
      <Toast queue={queue} inline />
    </Space>
  )
}
export function ToastQueueExample() {
  const queue = createToasts()
  let n = 0
  return (
    <Space vertical>
      <Space>
        <Button
          onClick={() => {
            for (let i = 1; i <= 4; i++) queue.push('File ' + i, { duration: 1600 })
          }}
        >
          {t('显示提示', 'Notify')}
        </Button>
      </Space>
      <Toast queue={queue} limit={2} position="top-right" />
    </Space>
  )
}
export function ToastUndoExample() {
  const queue = createToasts()
  let n = 0
  return (
    <Space vertical>
      <Space>
        <Button
          disabled={n === 1}
          onClick={() => {
            n = 1
            queue.push(t('已归档', 'Archived'), {
              action: t('撤销', 'Undo'),
              onAction: () => {
                n = 0
              },
              duration: 6000,
            })
          }}
        >
          {n ? t('已归档', 'Archived') : t('归档', 'Archive')}
        </Button>
      </Space>
      <Toast queue={queue} />
    </Space>
  )
}
export function ToastClearAllExample() {
  const queue = createToasts()
  let n = 0
  return (
    <Space vertical>
      <Space>
        <Button
          onClick={() => {
            queue.push('Task ' + ++n, { duration: 0 })
          }}
        >
          {t('显示提示', 'Notify')}
        </Button>
        <Button variant="default" onClick={() => queue.clear()}>
          {t('清空', 'Clear')}
        </Button>
      </Space>
      <Toast queue={queue} />
    </Space>
  )
}
export function NavigationMenuExample() {
  const links = [
    { label: t('指南', 'Guide'), href: '#/guide' },
    { label: t('设计', 'Design'), href: '#/design' },
  ]
  return (
    <NavigationMenu
      items={[
        { label: t('总览', 'Home'), href: '#/' },
        { label: t('文档', 'Docs'), links },
      ]}
    />
  )
}
export function NavigationMenuTwoColumnsExample() {
  const links = [
    { label: t('指南', 'Guide'), href: '#/guide' },
    { label: t('设计', 'Design'), href: '#/design' },
  ]
  return (
    <NavigationMenu
      columns={2}
      items={[
        { label: t('总览', 'Home'), href: '#/' },
        { label: t('文档', 'Docs'), links },
      ]}
    />
  )
}
export function NavigationMenuWithIconsExample() {
  const links = [
    { label: t('指南', 'Guide'), href: '#/guide', icon: BookIcon },
    { label: t('设计', 'Design'), href: '#/design', icon: PaletteIcon },
  ]
  return (
    <NavigationMenu
      items={[
        { label: t('总览', 'Home'), href: '#/' },
        { label: t('文档', 'Docs'), links },
      ]}
    />
  )
}
export function NavigationMenuDescriptionsExample() {
  const links = [
    {
      label: t('指南', 'Guide'),
      href: '#/guide',
      description: t('安装与首次使用', 'Install and get started'),
    },
    {
      label: t('设计', 'Design'),
      href: '#/design',
      description: t('颜色与排版', 'Color and type'),
    },
  ]
  return (
    <NavigationMenu
      items={[
        { label: t('总览', 'Home'), href: '#/' },
        { label: t('文档', 'Docs'), links },
      ]}
    />
  )
}
export function NavigationMenuActiveLinkExample() {
  const links = [
    { label: t('指南', 'Guide'), href: '#/guide' },
    { label: t('设计', 'Design'), href: '#/design' },
  ]
  return (
    <NavigationMenu
      active="#/components/navigationmenu"
      items={[
        { label: t('网站导航', 'Navigation'), href: '#/components/navigationmenu' },
        { label: t('文档', 'Docs'), links },
      ]}
    />
  )
}
export function NavigationMenuUnavailableExample() {
  const links = [
    { label: t('指南', 'Guide'), href: '#/guide' },
    { label: t('设计', 'Design'), href: '#/design' },
  ]
  return (
    <NavigationMenu
      items={[
        { label: t('总览', 'Home'), href: '#/', disabled: true },
        { label: t('文档', 'Docs'), links },
      ]}
    />
  )
}
export function NavigationMenuVerticalExample() {
  const links = [
    { label: t('指南', 'Guide'), href: '#/guide' },
    { label: t('设计', 'Design'), href: '#/design' },
  ]
  return (
    <NavigationMenu
      vertical
      items={[
        { label: t('总览', 'Home'), href: '#/' },
        { label: t('文档', 'Docs'), links },
      ]}
    />
  )
}
export function NavigationMenuSectionsExample() {
  const links = [
    { label: t('指南', 'Guide'), href: '#/guide' },
    { label: t('设计', 'Design'), href: '#/design' },
  ]
  return (
    <NavigationMenu
      items={[
        {
          label: t('组件', 'Components'),
          links: [
            { label: 'Button', href: '#/components/button' },
            { label: 'Form', href: '#/components/form' },
          ],
        },
        { label: t('文档', 'Docs'), links },
      ]}
    />
  )
}
export function FormListExample() {
  return <FormList defaultValue={['Li', 'Jo']} label={t('联系人', 'Contact')} />
}
export function FormListMinimumExample() {
  return <FormList defaultValue={['UI', 'Core']} min={1} />
}
export function FormListMaximumExample() {
  return <FormList defaultValue={['Alpha', 'Beta']} max={3} />
}
export function FormListReorderExample() {
  return <FormList reorder defaultValue={['Design', 'Build', 'Ship']} />
}
export function FormListLabelsExample() {
  return (
    <FormList
      placeholder="name@example.com"
      addLabel={t('添加邮箱', 'Add email')}
      label={t('邮箱', 'Email')}
    />
  )
}
export function FormListControlledExample() {
  let names = ['Alex']
  return (
    <Space vertical>
      <FormList bind:value={names} />
      <output>{names.filter(Boolean).join(', ')}</output>
    </Space>
  )
}
export function FormListRowValidationExample() {
  let ok = false
  return (
    <Form onSubmit={() => (ok = true)}>
      <FormList
        min={1}
        required
        name="mail"
        placeholder="name@example.com"
        validateItem={(s) => (s.includes('@') ? '' : t('请输入邮箱', 'Enter an email'))}
        onUpdateValue={() => (ok = false)}
      />
      <Button type="submit">{ok ? t('已通过', 'Valid') : t('检查', 'Check')}</Button>
    </Form>
  )
}
export function FormListSubmitAndResetExample() {
  let v = ''
  return (
    <Form onSubmit={(d) => (v = d.getAll('member').join(' / '))}>
      <FormList
        min={1}
        name="member"
        required
        defaultValue={['Alex']}
        onUpdateValue={() => (v = '')}
      />
      <Space>
        <Button type="submit">{t('提交', 'Submit')}</Button>
        <Button variant="default" type="reset" onClick={() => (v = '')}>
          {t('重置', 'Reset')}
        </Button>
      </Space>
      <output>{v}</output>
    </Form>
  )
}
export function TimeRangePickerExample() {
  return <TimeRangePicker />
}
export function TimeRangePickerHalfHoursExample() {
  return <TimeRangePicker minuteStep={30} defaultValue={['08:30', '17:30']} />
}
export function TimeRangePickerSecondsExample() {
  return <TimeRangePicker seconds defaultValue={['10:00:15', '10:01:30']} />
}
export function TimeRangePickerOvernightExample() {
  return <TimeRangePicker allowOvernight defaultValue={['22:00', '06:00']} separator="→" />
}
export function TimeRangePickerTwelveHourClockExample() {
  return <TimeRangePicker hour12 />
}
export function TimeRangePickerBusinessHoursExample() {
  return <TimeRangePicker disabledHour={(h) => h < 9 || h > 18} />
}
export function TimeRangePickerControlledExample() {
  let v: [string, string] = ['09:00', '11:00']
  return (
    <Space vertical>
      <TimeRangePicker bind:value={v} />
      <Button variant="soft" onClick={() => (v = ['14:00', '16:00'])}>
        {t('下午', 'Afternoon')}
      </Button>
    </Space>
  )
}
export function TimeRangePickerSubmitExample() {
  let result = ''
  return (
    <Form onSubmit={(d) => (result = d.getAll('time').join(' → '))}>
      <TimeRangePicker name="time" onUpdateValue={() => (result = '')} />
      <Button type="submit">{t('确认', 'Confirm')}</Button>
      <output>{result}</output>
    </Form>
  )
}
export function EditableTextExample() {
  return <EditableText defaultValue="BingoX UI" />
}
export function EditableTextPlaceholderExample() {
  return <EditableText placeholder={t('填写签名', 'Add a bio')} />
}
export function EditableTextLengthLimitExample() {
  return <EditableText maxLength={8} defaultValue="BingoX" />
}
export function EditableTextSaveOnBlurExample() {
  return <EditableText commitOnBlur defaultValue="Roadmap" />
}
export function EditableTextMultilineExample() {
  return <EditableText multiline defaultValue={t('本周更新', 'Weekly updates')} />
}
export function EditableTextValidationExample() {
  return (
    <EditableText
      defaultValue="Alex"
      validate={(v) => (v.length < 3 ? t('至少三位', 'Minimum 3 characters') : '')}
    />
  )
}
export function EditableTextReadOnlyExample() {
  return <EditableText disabled defaultValue="Release 0.5" />
}
export function EditableTextControlledExample() {
  let v = 'Sprint 3'
  return (
    <Space vertical>
      <EditableText required bind:value={v} />
      <output>{v}</output>
    </Space>
  )
}
export function OverflowListExample() {
  return <OverflowList items={['Core', 'UI', 'Motion', 'Router', 'Compiler', 'Store']} />
}
export function OverflowListLimitExample() {
  return <OverflowList max={2} items={['Core', 'UI', 'Motion', 'Router', 'Compiler', 'Store']} />
}
export function OverflowListKeepLastExample() {
  return (
    <OverflowList
      max={2}
      fromStart
      items={['Core', 'UI', 'Motion', 'Router', 'Compiler', 'Store']}
    />
  )
}
export function OverflowListCounterExample() {
  return <OverflowList items={['Core', 'UI', 'Motion', 'Router', 'Compiler', 'Store']} max={0} />
}
export function OverflowListSelectExample() {
  let v = ''
  return (
    <Space vertical>
      <OverflowList
        max={2}
        items={['Core', 'UI', 'Motion', 'Router', 'Compiler', 'Store']}
        onSelect={(s) => (v = s)}
      />
      <output>{v}</output>
    </Space>
  )
}
export function OverflowListResizeExample() {
  let w = 190
  return (
    <div style={{ width: '100%' }}>
      <div style={{ width: w + 'px', maxWidth: '100%' }}>
        <OverflowList items={['Core', 'UI', 'Motion', 'Router', 'Compiler', 'Store']} />
      </div>
      <Button variant="text" onClick={() => (w = w === 190 ? 360 : 190)}>
        {t('改变宽度', 'Resize')}
      </Button>
    </div>
  )
}
export function OverflowListAddItemsExample() {
  let items = ['UI']
  return (
    <Space vertical>
      <OverflowList items={items} max={3} />
      <Button onClick={() => (items = [...items, 'V' + items.length])}>{t('添加', 'Add')}</Button>
    </Space>
  )
}
export function OverflowListLongLabelsExample() {
  return (
    <OverflowList
      label={t('其余文件', 'Other files')}
      items={['API', 'component-library', 'src', 'example.tsx']}
    />
  )
}
export function MarqueeExample() {
  return (
    <Marquee>
      {t('组件库更新 · 新增图表与工具栏', 'Library update · Charts and toolbars are available')}
    </Marquee>
  )
}
export function MarqueeReverseExample() {
  return <Marquee reverse>BingoX UI · Core · Motion · Router</Marquee>
}
export function MarqueeSlowExample() {
  return (
    <Marquee duration={30}>
      {t('维护窗口为每周六 09:00 至 11:00', 'Weekly maintenance on Saturday from 09:00 to 11:00')}
    </Marquee>
  )
}
export function MarqueeFastExample() {
  return (
    <Marquee duration={7}>{t('构建已完成，准备预览', 'Build complete · Preview ready')}</Marquee>
  )
}
export function MarqueePausedExample() {
  return <Marquee defaultValue={false}>BingoX · Release notes · v0.5</Marquee>
}
export function MarqueeManualPauseExample() {
  return <Marquee pauseOnHover={false}>BingoX UI · 119 components</Marquee>
}
export function MarqueeWithTagExample() {
  return (
    <Marquee>
      <Tag tone="success">Ready</Tag> · {t('最新文档可用', 'New documentation is online')}
    </Marquee>
  )
}
export function MarqueeControlledExample() {
  let running = true
  return (
    <Space vertical>
      <Marquee bind:value={running}>BingoX UI · Components and patterns</Marquee>
      <Switch bind:value={running}>{t('自动滚动', 'Play')}</Switch>
    </Space>
  )
}
export function InfiniteScrollExample() {
  let n = 5
  return (
    <div style={{ width: '100%' }}>
      <InfiniteScroll
        hasMore={n < 12}
        onLoad={async () => {
          n = Math.min(12, n + 4)
        }}
      >
        <List items={Array.from({ length: n }, (_, i) => ({ title: 'Module ' + (i + 1) }))} />
      </InfiniteScroll>
    </div>
  )
}
export function InfiniteScrollThresholdExample() {
  let n = 5
  return (
    <div style={{ width: '100%' }}>
      <InfiniteScroll
        threshold={80}
        hasMore={n < 12}
        onLoad={async () => {
          n = Math.min(12, n + 4)
        }}
      >
        <List items={Array.from({ length: n }, (_, i) => ({ title: 'Module ' + (i + 1) }))} />
      </InfiniteScroll>
    </div>
  )
}
export function InfiniteScrollManualExample() {
  let n = 5
  return (
    <div style={{ width: '100%' }}>
      <InfiniteScroll
        manual
        hasMore={n < 12}
        onLoad={async () => {
          n = Math.min(12, n + 4)
        }}
      >
        <List items={Array.from({ length: n }, (_, i) => ({ title: 'Module ' + (i + 1) }))} />
      </InfiniteScroll>
    </div>
  )
}
export function InfiniteScrollAsyncExample() {
  let n = 5
  return (
    <div style={{ width: '100%' }}>
      <InfiniteScroll
        hasMore={n < 12}
        onLoad={async () => {
          await new Promise((r) => setTimeout(r, 650))
          n = Math.min(12, n + 4)
        }}
      >
        <List items={Array.from({ length: n }, (_, i) => ({ title: 'Module ' + (i + 1) }))} />
      </InfiniteScroll>
    </div>
  )
}
export function InfiniteScrollRetryExample() {
  let n = 5
  let fail = true
  return (
    <div style={{ width: '100%' }}>
      <InfiniteScroll
        hasMore={n < 12}
        onLoad={async () => {
          if (fail) {
            fail = false
            throw Error('Offline')
          }
          n = Math.min(12, n + 4)
        }}
      >
        <List items={Array.from({ length: n }, (_, i) => ({ title: 'Module ' + (i + 1) }))} />
      </InfiniteScroll>
    </div>
  )
}
export function InfiniteScrollEndMessageExample() {
  let n = 12
  return (
    <div style={{ width: '100%' }}>
      <InfiniteScroll
        endText={t('已看完本周动态', 'All updates read')}
        hasMore={n < 12}
        onLoad={async () => {
          n = Math.min(12, n + 4)
        }}
      >
        <List items={Array.from({ length: n }, (_, i) => ({ title: 'Module ' + (i + 1) }))} />
      </InfiniteScroll>
    </div>
  )
}
export function InfiniteScrollShortViewportExample() {
  let n = 5
  return (
    <div style={{ width: '100%' }}>
      <InfiniteScroll
        height={112}
        hasMore={n < 12}
        onLoad={async () => {
          n = Math.min(12, n + 4)
        }}
      >
        <List items={Array.from({ length: n }, (_, i) => ({ title: 'Module ' + (i + 1) }))} />
      </InfiniteScroll>
    </div>
  )
}
export function InfiniteScrollRestartExample() {
  let n = 5
  return (
    <div style={{ width: '100%' }}>
      <InfiniteScroll
        hasMore={n < 12}
        onLoad={async () => {
          n = Math.min(12, n + 4)
        }}
      >
        <List items={Array.from({ length: n }, (_, i) => ({ title: 'Module ' + (i + 1) }))} />
      </InfiniteScroll>
      <Button variant="text" onClick={() => (n = 5)}>
        {t('重新开始', 'Restart')}
      </Button>
    </div>
  )
}
export function VisuallyHiddenExample() {
  let visible = false
  return (
    <Space vertical>
      <Button icon={SearchIcon} onClick={() => (visible = !visible)}>
        <VisuallyHidden>{t('搜索', 'Search')}</VisuallyHidden>
      </Button>
      {visible && <Input placeholder="BingoX" />}
    </Space>
  )
}
export function VisuallyHiddenFocusRevealExample() {
  return (
    <Space vertical>
      <span>{t('按 Tab 显示指南链接', 'Tab to reveal the guide link')}</span>
      <VisuallyHidden focusable>
        <a href="#/guide">{t('打开指南', 'Open guide')}</a>
      </VisuallyHidden>
    </Space>
  )
}
export function VisuallyHiddenStatusExample() {
  let n = 0
  return (
    <Space>
      <Button onClick={() => n++}>+ {n}</Button>
      <VisuallyHidden>
        <span role="status">
          {t('已添加', 'Added')} {n}
        </span>
      </VisuallyHidden>
    </Space>
  )
}
export function VisuallyHiddenUnitExample() {
  return (
    <span>
      36 <span aria-hidden="true">ms</span>
      <VisuallyHidden>{t('毫秒', 'milliseconds')}</VisuallyHidden>
    </span>
  )
}
export function VisuallyHiddenPrefixExample() {
  return (
    <Tag>
      <VisuallyHidden>{t('订单号', 'Order number')}</VisuallyHidden>BX-2035
    </Tag>
  )
}
export function VisuallyHiddenLinkContextExample() {
  return (
    <a href="#/design">
      {t('了解更多', 'Learn more')}
      <VisuallyHidden>{t('设计规范', ' about design')}</VisuallyHidden>
    </a>
  )
}
export function VisuallyHiddenToggleNameExample() {
  return (
    <Toggle outline icon={HeartIcon}>
      <VisuallyHidden>{t('收藏', 'Favorite')}</VisuallyHidden>
    </Toggle>
  )
}
export function VisuallyHiddenTableCaptionExample() {
  return (
    <Table
      caption={t('概览', 'Summary')}
      columns={['API', 'P95']}
      rows={[
        [
          'UI',
          <span>
            <VisuallyHidden>{t('耗时', 'Latency')}</VisuallyHidden>15 ms
          </span>,
        ],
      ]}
    />
  )
}
export function ImagePreviewGroupExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <ImagePreviewGroup images={images} />
}
export function ImagePreviewGroupBoundariesExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <ImagePreviewGroup images={images} loop={false} />
}
export function ImagePreviewGroupDownloadExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <ImagePreviewGroup images={images} download />
}
export function ImagePreviewGroupZoomExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <ImagePreviewGroup images={images} initialZoom={1.5} />
}
export function ImagePreviewGroupCaptionsExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <ImagePreviewGroup images={images} captions />
}
export function ImagePreviewGroupTwoColumnsExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <ImagePreviewGroup images={images} columns={2} />
}
export function ImagePreviewGroupPortraitExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <ImagePreviewGroup images={images} ratio={0.8} />
}
export function ImagePreviewGroupControlledExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  let i = 0
  return (
    <Space vertical>
      <ImagePreviewGroup images={images} bind:value={i} />
      <output>{images[i].alt}</output>
    </Space>
  )
}
export function AspectRatioGalleryExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <AspectRatioGallery images={images} />
}
export function AspectRatioGallerySquareExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <AspectRatioGallery images={images} ratio={1} />
}
export function AspectRatioGalleryLandscapeExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <AspectRatioGallery images={images} ratio={16 / 9} />
}
export function AspectRatioGalleryPortraitExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <AspectRatioGallery images={images} ratio={3 / 4} />
}
export function AspectRatioGalleryContainExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <AspectRatioGallery images={images} ratio={1} fit="contain" />
}
export function AspectRatioGalleryGaplessExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <AspectRatioGallery images={images} gap={0} />
}
export function AspectRatioGalleryCaptionsExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  return <AspectRatioGallery images={images} captions columns={2} />
}
export function AspectRatioGallerySelectionExample() {
  const images = ['#3574ca', '#298777', '#ba603a'].map((fill, i) => ({
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" fill="' +
          fill +
          '"/><circle cx="' +
          (50 + 40 * i) +
          '" cy="40" r="18" fill="#ffe6b2"/><path fill="#fff" opacity=".45" d="M0 102L50 55 130 130H0Z"/><path fill="#0c2747" opacity=".62" d="M0 130L119 50 180 106V130Z"/></svg>',
      ),
    alt: ['Alps', 'Forest', 'Mesa'][i],
  }))
  let i = 0
  return (
    <Space vertical>
      <AspectRatioGallery images={images} onSelect={(n) => (i = n)} />
      <output>{images[i].alt}</output>
    </Space>
  )
}
export function ChartExample() {
  return (
    <div style={{ width: '100%' }}>
      <Chart
        label={t('访问量', 'Visits')}
        data={[12, 26, 18, 32, 27].map((value, i) => ({ value, label: '0' + (i + 1) }))}
      />
    </div>
  )
}
export function ChartLineExample() {
  return (
    <div style={{ width: '100%' }}>
      <Chart
        label={t('访问量', 'Visits')}
        type="line"
        data={[12, 26, 18, 32, 27].map((value, i) => ({ value, label: '0' + (i + 1) }))}
      />
    </div>
  )
}
export function ChartAreaExample() {
  return (
    <div style={{ width: '100%' }}>
      <Chart
        label={t('访问量', 'Visits')}
        type="area"
        data={[12, 26, 18, 32, 27].map((value, i) => ({ value, label: '0' + (i + 1) }))}
      />
    </div>
  )
}
export function ChartDonutExample() {
  return (
    <div style={{ width: '100%' }}>
      <Chart
        label={t('访问量', 'Visits')}
        type="donut"
        data={[12, 26, 18, 32, 27].map((value, i) => ({ value, label: '0' + (i + 1) }))}
      />
    </div>
  )
}
export function ChartSignedValuesExample() {
  return (
    <div style={{ width: '100%' }}>
      <Chart
        label={t('访问量', 'Visits')}
        data={[8, -4, 6, -2, 9].map((value, i) => ({ value, label: '0' + (i + 1) }))}
      />
    </div>
  )
}
export function ChartCustomColorExample() {
  return (
    <div style={{ width: '100%' }}>
      <Chart
        label={t('访问量', 'Visits')}
        color="#10856e"
        unit="k"
        data={[12, 26, 18, 32, 27].map((value, i) => ({ value, label: '0' + (i + 1) }))}
      />
    </div>
  )
}
export function ChartSwitchDatasetExample() {
  let alt = false
  return (
    <div style={{ width: '100%' }}>
      <Chart
        label={t('访问量', 'Visits')}
        data={(alt ? [4, 6, 8, 5, 3] : [9, 6, 4, 7, 8]).map((value, i) => ({
          value,
          label: '0' + (i + 1),
        }))}
      />
      <Button variant="text" onClick={() => (alt = !alt)}>
        {t('切换', 'Switch')}
      </Button>
    </div>
  )
}
export function ChartEmptyDataExample() {
  return (
    <div style={{ width: '100%' }}>
      <Chart label={t('访问量', 'Visits')} data={[]} />
    </div>
  )
}
