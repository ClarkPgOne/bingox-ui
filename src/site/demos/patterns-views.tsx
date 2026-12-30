import {
  Avatar,
  Button,
  Card,
  Checkbox,
  ColorPicker,
  ConfigProvider,
  Flex,
  Image,
  Input,
  Masonry,
  QRCode,
  Segmented,
  Select,
  Slider,
  Space,
  Switch,
  Tag,
  Typography,
  VirtualList,
} from '../../ui'
import { CheckIcon, CloseIcon, DownIcon, FolderIcon, PlusIcon, SearchIcon } from '@bingox/ui/icons'
import { t } from '../state'

export function VirtualListFilterExample() {
  const ids = Array.from({ length: 5000 }, (_, i) => 'BX-' + String(i + 1).padStart(4, '0'))
  let rows = ids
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
        icon={SearchIcon}
        clearable
        placeholder={t('搜索编号', 'Find an ID')}
        onUpdateValue={(v) => {
          rows = ids.filter((id) => id.includes(v.toUpperCase()))
        }}
      />
      <VirtualList
        count={rows.length}
        height={164}
        empty={t('未找到记录', 'No records found')}
        renderItem={(i) => rows[i]}
      />
    </div>
  )
}

export function VirtualListAppendExample() {
  let count = 20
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
      <VirtualList
        count={count}
        height={174}
        rowHeight={34}
        striped
        onEndReached={() => {
          count = Math.min(100, count + 20)
        }}
        renderItem={(i) => t('日志 ', 'Log ') + (i + 1)}
      />
      <output>{count} / 100</output>
    </div>
  )
}

export function VirtualListChecksExample() {
  let picked: number[] = [0, 2]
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
      <VirtualList
        count={3000}
        height={178}
        renderItem={(i) => (
          <Checkbox
            value={picked.includes(i)}
            onUpdateValue={(v) => {
              picked = v ? [...picked, i] : picked.filter((n) => n !== i)
            }}
          >
            {t('任务 ', 'Task ')}
            {i + 1}
          </Checkbox>
        )}
      />
      <Flex justify="space-between">
        <output>
          {t('已选 ', 'Selected ')}
          {picked.length}
        </output>
        <Button
          size="sm"
          variant="text"
          onClick={() => {
            picked = []
          }}
        >
          {t('清空', 'Clear')}
        </Button>
      </Flex>
    </div>
  )
}

export function VirtualListRichExample() {
  const names = ['Alex', 'Mia', 'Leo', 'Ana']
  return (
    <VirtualList
      count={2000}
      height={226}
      rowHeight={56}
      renderItem={(i) => (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <Space>
            <Avatar size={28} name={names[i % 4]} />
            {names[i % 4]} #{i + 1}
          </Space>
          <Tag dot tone={i % 3 ? 'success' : 'neutral'}>
            {i % 3 ? t('在线', 'Online') : t('离线', 'Offline')}
          </Tag>
        </div>
      )}
    />
  )
}

export function VirtualListDensityExample() {
  let compact = true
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
      <Switch bind:value={compact}>{t('紧凑行高', 'Compact rows')}</Switch>
      <VirtualList
        count={1000}
        height={185}
        striped
        rowHeight={compact ? 30 : 46}
        renderItem={(i) => 'INV-' + (100001 + i)}
      />
    </div>
  )
}

export function VirtualListCenterExample() {
  let hit = 48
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
      <Button
        variant="default"
        size="sm"
        icon={DownIcon}
        onClick={() => {
          hit = hit === 948 ? 48 : hit + 100
        }}
      >
        {t('下一个匹配项', 'Next match')}
      </Button>
      <VirtualList
        count={1000}
        height={178}
        rowHeight={36}
        scrollToIndex={hit}
        scrollAlign="center"
        renderItem={(i) =>
          i === hit ? <Tag variant="solid">BX-{i + 1}</Tag> : <span>BX-{i + 1}</span>
        }
      />
    </div>
  )
}

export function QRCodeIconExample() {
  let star = true
  return (
    <Space vertical>
      <QRCode value="BingoX UI" icon={star ? 'star' : 'box'} size={168} bordered />
      <Switch bind:value={star}>{t('星标图案', 'Star icon')}</Switch>
    </Space>
  )
}

export function QRCodeExpiryExample() {
  let expired = true
  let serial = 100
  return (
    <Space vertical>
      <QRCode
        value={'BX-' + serial}
        status={expired ? 'expired' : 'active'}
        onRefresh={() => {
          serial++
          expired = false
        }}
      />
      <Button
        size="sm"
        variant="default"
        disabled={expired}
        onClick={() => {
          expired = true
        }}
      >
        {t('模拟失效', 'Expire demo')}
      </Button>
    </Space>
  )
}

export function QRCodeStatusExample() {
  let mode = 'loading'
  return (
    <Space vertical gap={14}>
      <QRCode
        value="BingoX preview"
        status={mode === 'loading' ? 'loading' : mode === 'scanned' ? 'scanned' : 'active'}
      />
      <Segmented
        label={t('二维码状态', 'Code status')}
        options={[
          { value: 'loading', label: t('加载', 'Loading') },
          { value: 'active', label: t('可用', 'Ready') },
          { value: 'scanned', label: t('已扫码', 'Scanned') },
        ]}
        bind:value={mode}
      />
    </Space>
  )
}

export function QRCodeDownloadExample() {
  return <QRCode value="BingoX UI" downloadName="bingox-ui" bordered color="#133761" size={152} />
}

export function QRCodeSizeExample() {
  let size = 120
  let bordered = true
  return (
    <Space vertical gap={14}>
      <QRCode value="BX-018" size={size} bordered={bordered} />
      <Slider label={t('尺寸', 'Size')} unit="px" min={96} max={212} step={4} bind:value={size} />
      <Switch bind:value={bordered}>{t('显示边框', 'Border')}</Switch>
    </Space>
  )
}

export function QRCodeLevelExample() {
  let level = 'M'
  return (
    <Space vertical gap={14}>
      <QRCode
        value="BingoX / Design system / Components / 2026"
        level={level === 'L' ? 'L' : level === 'H' ? 'H' : level === 'Q' ? 'Q' : 'M'}
      />
      <Segmented
        label={t('纠错级别', 'Error correction')}
        options={['L', 'M', 'Q', 'H'].map((value) => ({ value, label: value }))}
        bind:value={level}
      />
    </Space>
  )
}

export function QRCodeColorExample() {
  let color = '#103d87'
  return (
    <Space vertical gap={12}>
      <QRCode value="BingoX" color={color} bordered />
      <ColorPicker
        custom={false}
        colors={['#103d87', '#111827', '#135f47', '#7a2548']}
        bind:value={color}
      />
      <output>{color}</output>
    </Space>
  )
}

export function MasonryAddExample() {
  let ids = [1, 2, 3, 4, 5, 6]
  let next = 7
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
      <Space>
        <Button
          size="sm"
          icon={PlusIcon}
          disabled={ids.length >= 16}
          onClick={() => {
            ids = [...ids, next++]
          }}
        >
          {t('新增', 'Add')}
        </Button>
        <output>{ids.length} / 16</output>
      </Space>
      <Masonry
        columns={3}
        minWidth={112}
        items={ids.map((id) => (
          <div
            style={{
              minHeight: 64 + (id % 3) * 24 + 'px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '4px',
              padding: '8px',
              borderRadius: '8px',
              background: 'var(--bx-low)',
            }}
          >
            <strong>#{id}</strong>
            <Button
              icon={CloseIcon}
              variant="text"
              size="sm"
              label={t('移除', 'Remove')}
              onClick={() => {
                ids = ids.filter((n) => n !== id)
              }}
            />
          </div>
        ))}
      />
    </div>
  )
}

export function MasonryGalleryExample() {
  const heights = [136, 88, 156, 98, 112, 80, 148, 104, 126]
  const photos = heights.map((height, i) => {
    const sky = ['#c4dcff', '#ffe4b8', '#bbe8dd'][i % 3]
    const ridge = ['#23529c', '#a9573e', '#1b635a'][i % 3]
    return (
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 ' +
          height +
          '" width="384" height="' +
          height * 2 +
          '"><rect width="192" height="100%" fill="' +
          sky +
          '"/><circle cx="' +
          (36 + i * 21) +
          '" cy="28" r="14" fill="#fff8ea"/><path d="M0 ' +
          height +
          ' L66 ' +
          height * 0.31 +
          ' L108 ' +
          height * 0.78 +
          ' L165 ' +
          height * 0.36 +
          ' L192 ' +
          height * 0.7 +
          ' V' +
          height +
          ' Z" fill="' +
          ridge +
          '"/></svg>',
      )
    )
  })
  return (
    <Masonry
      minWidth={108}
      columns={3}
      gap={8}
      items={photos.map((src, i) => (
        <Image
          width={240}
          height={heights[i]}
          src={src}
          alt={t('山峦 ', 'Hills ') + (i + 1)}
          preview
        />
      ))}
    />
  )
}

export function MasonryColumnsExample() {
  let columns = '3'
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
      <Segmented
        label={t('列数', 'Columns')}
        options={['2', '3', '4'].map((value) => ({ label: value + t(' 列', ' cols'), value }))}
        bind:value={columns}
      />
      <Masonry
        columns={Number(columns)}
        minWidth={90}
        items={[88, 62, 122, 74, 110, 86, 76, 62, 84].map((h, i) => (
          <div
            style={{
              height: h + 'px',
              display: 'grid',
              placeItems: 'center',
              borderRadius: '8px',
              background: i % 3 ? 'var(--bx-low)' : 'var(--bx-primary-soft)',
              color: i % 3 ? 'var(--bx-muted)' : 'var(--bx-primary)',
            }}
          >
            {i + 1}
          </div>
        ))}
      />
    </div>
  )
}

export function MasonryAxisExample() {
  let rows = 6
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
      <Slider label={t('纵向间距', 'Row gap')} min={0} max={28} unit="px" bind:value={rows} />
      <Masonry
        columns={3}
        minWidth={90}
        gap={12}
        rowGap={rows}
        items={[88, 62, 122, 74, 110, 86, 76, 62, 84].map((h, i) => (
          <div
            style={{
              height: h + 'px',
              display: 'grid',
              placeItems: 'center',
              borderRadius: '8px',
              background: i % 3 ? 'var(--bx-low)' : 'var(--bx-primary-soft)',
              color: i % 3 ? 'var(--bx-muted)' : 'var(--bx-primary)',
            }}
          >
            {i + 1}
          </div>
        ))}
      />
    </div>
  )
}

export function MasonryExpandExample() {
  let active = 1
  const names = ['TreeSelect', 'Field', 'QRCode', 'Masonry', 'Tour', 'Sidebar']
  return (
    <Masonry
      minWidth={155}
      items={names.map((name, i) => (
        <Card>
          <Button
            size="sm"
            variant="text"
            icon={active === i ? 'up' : 'down'}
            onClick={() => {
              active = active === i ? -1 : i
            }}
          >
            {name}
          </Button>
          {active === i && (
            <div style={{ padding: '12px' }}>
              <Typography variant="muted">
                {t(
                  '包含实时预览、可复制示例与键盘说明。',
                  'Includes live previews, copyable samples and keyboard notes.',
                )}
              </Typography>
            </div>
          )}
        </Card>
      ))}
    />
  )
}

export function ConfigProviderNestedExample() {
  let selected = ''
  let teal = false
  return (
    <Space vertical gap={14}>
      <Switch bind:value={teal}>{t('外层使用青色', 'Teal outer accent')}</Switch>
      <ConfigProvider radius={12} primary={teal ? '#10695f' : '#245cbb'}>
        <Space gap={12}>
          <Button
            onClick={() => {
              selected = 'outer'
            }}
          >
            {t('外层', 'Outer')}
          </Button>
          <ConfigProvider primary="#8250a5">
            <Button
              onClick={() => {
                selected = 'inner'
              }}
            >
              {t('内层', 'Inner')}
            </Button>
          </ConfigProvider>
        </Space>
      </ConfigProvider>
      {selected && (
        <output>{selected === 'inner' ? '#8250a5' : teal ? '#10695f' : '#245cbb'}</output>
      )}
    </Space>
  )
}

export function ConfigProviderRadiusExample() {
  let name = 'BingoX'
  let saved = ''
  let radius = 8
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
      <Slider label={t('圆角', 'Radius')} min={0} max={19} unit="px" bind:value={radius} />
      <ConfigProvider radius={radius}>
        <Flex>
          <Input bind:value={name} label={t('名称', 'Name')} />
          <Button
            icon={CheckIcon}
            label={t('保存', 'Save')}
            disabled={!name.trim() || saved === name}
            onClick={() => {
              saved = name
            }}
          />
        </Flex>
      </ConfigProvider>
      {saved && (
        <output>
          {t('已保存', 'Saved')} · {saved}
        </output>
      )}
    </div>
  )
}

export function ConfigProviderAccentExample() {
  let published = ''
  let show = true
  let color = '#1d5ecb'
  return (
    <Space vertical gap={16}>
      <ColorPicker
        bind:value={color}
        custom={false}
        colors={['#1d5ecb', '#147053', '#8e3663', '#2c3546']}
      />
      <ConfigProvider primary={color}>
        <Space>
          <Button
            onClick={() => {
              published = color
            }}
          >
            {published === color ? t('已发布', 'Published') : t('发布', 'Publish')}
          </Button>
          <Button
            variant="soft"
            onClick={() => {
              show = !show
            }}
          >
            {show ? t('隐藏标签', 'Hide tag') : t('预览标签', 'Preview tag')}
          </Button>
          {show && <Tag dot>UI</Tag>}
        </Space>
      </ConfigProvider>
      <output>{color}</output>
    </Space>
  )
}

export function ConfigProviderDirectionExample() {
  let files = 1
  let visible = false
  let rtl = false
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
      <Switch bind:value={rtl}>{t('从右向左', 'Right to left')}</Switch>
      <ConfigProvider direction={rtl ? 'rtl' : 'ltr'}>
        <Flex wrap>
          <Button
            icon={PlusIcon}
            onClick={() => {
              files++
              visible = true
            }}
          >
            {t('新建', 'Create')}
          </Button>
          <Button
            variant="default"
            icon={FolderIcon}
            onClick={() => {
              visible = !visible
            }}
          >
            {visible ? t('收起', 'Close') : t('打开', 'Open')}
          </Button>
        </Flex>
        {visible && (
          <output>
            {files} {t('份文档', 'documents')}
          </output>
        )}
      </ConfigProvider>
    </div>
  )
}

export function ConfigProviderOverlayExample() {
  let dark = true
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
      <Switch bind:value={dark}>{t('深色面板', 'Dark panel')}</Switch>
      <ConfigProvider theme={dark ? 'dark' : 'light'}>
        <div style={{ padding: '16px' }}>
          <Select
            label={t('项目', 'Project')}
            defaultValue="UI"
            options={['UI', 'Motion', 'Core'].map((value) => ({ label: value, value }))}
          />
        </div>
      </ConfigProvider>
    </div>
  )
}

export function ConfigProviderDensityToggleExample() {
  let compact = false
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
      <Switch bind:value={compact}>{t('紧凑模式', 'Compact controls')}</Switch>
      <ConfigProvider compact={compact}>
        <div
          style={{
            display: 'grid',
            gap: '12px',
            width: '100%',
            minWidth: '0',
            gridTemplateColumns: 'minmax(0,1fr)',
          }}
        >
          <Input defaultValue="BingoX" label={t('名称', 'Name')} />
          <Select
            label={t('版本', 'Version')}
            options={[
              { label: t('稳定版', 'Stable'), value: 'stable' },
              { label: t('预览版', 'Preview'), value: 'preview' },
            ]}
          />
        </div>
      </ConfigProvider>
    </div>
  )
}
