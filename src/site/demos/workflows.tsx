import {
  Table,
  Tag,
  Space,
  Avatar,
  Button,
  Input,
  InputNumber,
  Select,
  Pagination,
  Form,
  FormList,
  TimePicker,
  DatePicker,
  ColorPicker,
  Upload,
  Cascader,
  Dialog,
  Drawer,
  Switch,
  VirtualList,
  Tree,
  Tabs,
  Menu,
} from '../../ui'
import { BoxIcon, SettingsIcon, TableIcon, UploadIcon } from '@bingox/ui/icons'
import { t } from '../state'
export function TableRecordColumnsExample() {
  let rows = [
    { id: 1, name: 'Alex', team: 'Design', score: 84 },
    { id: 2, name: 'Bo', team: 'Core', score: 90 },
    { id: 3, name: 'Ivy', team: 'Design', score: 75 },
  ]
  return (
    <Table
      caption="Team"
      columns={[
        { key: 'name', title: t('姓名', 'Name') },
        { key: 'team', title: t('团队', 'Team'), render: (r) => <Tag>{r.team}</Tag> },
        { key: 'score', title: t('得分', 'Score'), sortable: true },
      ]}
      dataSource={rows}
    />
  )
}
export function TablePersistentSelectionExample() {
  let rows = [
    { id: 1, name: 'Alex', team: 'Design', score: 84 },
    { id: 2, name: 'Bo', team: 'Core', score: 90 },
    { id: 3, name: 'Ivy', team: 'Design', score: 75 },
  ]
  let selected: (number | string)[] = []
  return (
    <Space vertical>
      <Table
        caption="Team"
        columns={[
          { key: 'name', title: t('姓名', 'Name') },
          { key: 'team', title: t('团队', 'Team') },
          { key: 'score', title: t('得分', 'Score'), sortable: true },
        ]}
        dataSource={rows}
        rowSelection
        rowKey={(r) => r.id}
        selectedKeys={selected}
        onSelectionChange={(keys) => (selected = keys)}
        pageSize={2}
      />
      <output>{t('已选 ', 'Selected ') + selected.length}</output>
    </Space>
  )
}
export function TableFiltersAndSummaryExample() {
  let rows = [
    { id: 1, name: 'Alex', team: 'Design', score: 84 },
    { id: 2, name: 'Bo', team: 'Core', score: 90 },
    { id: 3, name: 'Ivy', team: 'Design', score: 75 },
  ]
  return (
    <Table
      caption="Team"
      dataSource={rows}
      columns={[
        { key: 'team', title: t('团队', 'Team'), filters: ['Design', 'Core'] },
        { key: 'name', title: t('姓名', 'Name') },
        { key: 'score', title: t('得分', 'Score') },
      ]}
      summary={(list) => [t('合计', 'Total'), '', list.reduce((sum, r) => sum + r.score, 0)]}
    />
  )
}
export function TableEditableCellsExample() {
  let rows = [
    { id: 1, name: 'Alex', team: 'Design', score: 84 },
    { id: 2, name: 'Bo', team: 'Core', score: 90 },
    { id: 3, name: 'Ivy', team: 'Design', score: 75 },
  ]
  return (
    <Table
      caption="Team"
      dataSource={rows}
      rowKey={(r) => r.id}
      columns={[
        {
          key: 'name',
          title: t('姓名', 'Name'),
          editable: true,
          validate: (v) => (v.trim() ? undefined : t('姓名不能为空', 'Enter a name')),
        },
        { key: 'team', title: t('团队', 'Team') },
      ]}
      onEdit={(item, key, v) =>
        (rows = rows.map((r) => (r.id === item.id ? { ...r, [key]: v } : r)))
      }
    />
  )
}
export function TableExpandedRecordsExample() {
  let rows = [
    { id: 1, name: 'Alex', team: 'Design', score: 84 },
    { id: 2, name: 'Bo', team: 'Core', score: 90 },
    { id: 3, name: 'Ivy', team: 'Design', score: 75 },
  ]
  return (
    <Table
      caption="Team"
      dataSource={rows}
      columns={[
        { key: 'name', title: t('姓名', 'Name') },
        { key: 'team', title: t('团队', 'Team') },
        { key: 'score', title: t('得分', 'Score'), sortable: true },
      ]}
      expandedRow={(r) => (
        <Space>
          <Avatar name={r.name} />
          {r.name + ' · ' + r.team}
        </Space>
      )}
    />
  )
}
export function TableTreeRecordsExample() {
  let rows = [
    { id: 1, name: 'Alex', team: 'Design', score: 84 },
    { id: 2, name: 'Bo', team: 'Core', score: 90 },
    { id: 3, name: 'Ivy', team: 'Design', score: 75 },
  ]
  return (
    <Table
      caption="Team"
      dataSource={[{ id: 0, name: 'BingoX', team: 'All', score: 249 }]}
      columns={[
        { key: 'name', title: t('姓名', 'Name') },
        { key: 'team', title: t('团队', 'Team') },
        { key: 'score', title: t('得分', 'Score'), sortable: true },
      ]}
      childrenOf={(r) => (r.id === 0 ? rows : undefined)}
      rowKey={(r) => r.id}
    />
  )
}
export function TableColumnPreferencesExample() {
  let rows = [
    { id: 1, name: 'Alex', team: 'Design', score: 84 },
    { id: 2, name: 'Bo', team: 'Core', score: 90 },
    { id: 3, name: 'Ivy', team: 'Design', score: 75 },
  ]
  return (
    <Table
      caption="Team"
      dataSource={rows}
      columns={[
        { key: 'name', title: t('姓名', 'Name') },
        { key: 'team', title: t('团队', 'Team') },
        { key: 'score', title: t('得分', 'Score'), sortable: true },
      ]}
      columnSettings
      storageKey="demo-team"
    />
  )
}
export function TableGroupedHeadersExample() {
  return (
    <Table
      caption="Team"
      groups={[
        { title: t('资料', 'Profile'), span: 2 },
        { title: t('结果', 'Result'), span: 1 },
      ]}
      columns={['Name', 'Team', 'Score']}
      rows={[
        ['Alex', 'Design', 84],
        ['Bo', 'Core', 90],
      ]}
      widths={[390, 410, 110]}
      fixedRight={1}
      bordered
    />
  )
}
export function ButtonColorChoicesExample() {
  return (
    <Space>
      <Button variant="solid" color="green">
        {t('通过', 'Approve')}
      </Button>
      <Button color="red" variant="soft">
        {t('驳回', 'Reject')}
      </Button>
      <Button color="purple" variant="outline" highContrast>
        {t('预览', 'Preview')}
      </Button>
    </Space>
  )
}
export function ButtonDelayedSpinnerExample() {
  let busy = false
  return (
    <Button
      loading={busy}
      loadingIcon={UploadIcon}
      loadingDelay={300}
      onClick={() => {
        busy = true
        setTimeout(() => (busy = false), 1500)
      }}
    >
      {t('上传文件', 'Upload file')}
    </Button>
  )
}
export function ButtonExtendedSizesExample() {
  return (
    <Space>
      <Button size="xs" variant="default">
        XS
      </Button>
      <Button size="md">MD</Button>
      <Button size="xl">XL</Button>
    </Space>
  )
}
export function InputReadOnlyFieldExample() {
  return <Input readOnly defaultValue="BX-2048" label={t('订单号', 'Order ID')} />
}
export function InputDigitGroupingExample() {
  return (
    <Input
      label="ID"
      placeholder="1234 5678"
      formatter={(v) =>
        v
          .replace(/[^0-9]/g, '')
          .slice(0, 12)
          .replace(/(\d{4})(?=\d)/g, '$1 ')
      }
    />
  )
}
export function InputNumberCurrencyDisplayExample() {
  return (
    <InputNumber
      label="USD"
      defaultValue={129.5}
      precision={2}
      step={0.5}
      formatter={(v) => '$ ' + v.toFixed(2)}
      parser={(v) => Number(v.replace(/[^0-9.]/g, ''))}
    />
  )
}
export function SelectSelectionLimitsExample() {
  return (
    <Select
      multiple
      defaultValue={['A', 'B', 'C']}
      maxCount={4}
      maxTagCount={2}
      renderTag={(o) => '#' + o.label}
      options={['A', 'B', 'C', 'D', 'E'].map((value) => ({ label: value, value }))}
      label={t('选项', 'Choices')}
    />
  )
}
export function SelectCreateOptionsExample() {
  return (
    <Select
      allowCreate
      searchable
      multiple
      clearable
      label={t('标签', 'Tags')}
      placeholder={t('创建标签', 'Create a tag')}
      options={['Core', 'UI'].map((value) => ({ label: value, value }))}
    />
  )
}
export function PaginationPageSizeChooserExample() {
  return (
    <Pagination total={186} showTotal pageSizes={[10, 20, 50]} showQuickJumper defaultValue={3} />
  )
}
export function FormStructuredValuesExample() {
  let result = ''
  return (
    <Form onValues={(v) => (result = JSON.stringify(v))}>
      <Input name="user.name" label="Name" defaultValue="Alex" />
      <FormList name="members[]" defaultValue={['Bo', 'Ivy']} />
      <Button type="submit">{t('提交', 'Submit')}</Button>
      <output style={{ overflowWrap: 'anywhere' }}>{result}</output>
    </Form>
  )
}
export function FormDirtyTrackingExample() {
  let dirty = false
  return (
    <Form layout="inline" onDirtyChange={(v) => (dirty = v)}>
      <Input name="name" label="Name" defaultValue="Alex" />
      <Button variant="default" type="reset">
        {t('重置', 'Reset')}
      </Button>
      <output>{dirty ? t('未保存', 'Unsaved') : t('无更改', 'Unchanged')}</output>
    </Form>
  )
}
export function FormSubmissionFeedbackExample() {
  let error = '',
    busy = false
  return (
    <Form
      submitting={busy}
      serverError={error}
      onSubmit={(d) => {
        busy = true
        setTimeout(() => {
          error = d.get('name') === 'Alex' ? t('该名称已被使用', 'This name is taken') : ''
          busy = false
        }, 500)
      }}
    >
      <Input name="name" label="Name" defaultValue="Alex" />
      <Button loading={busy} type="submit">
        {t('提交', 'Submit')}
      </Button>
    </Form>
  )
}
export function TimePickerTwelveHourClockExample() {
  return <TimePicker hour12 defaultValue="14:00" minuteStep={15} />
}
export function TimePickerBusinessHoursExample() {
  return (
    <TimePicker
      defaultValue="09:00"
      minuteStep={15}
      disabledHour={(h) => h < 9 || h > 17}
      disabledMinute={(m) => m === 30}
    />
  )
}
export function DatePickerMonthAndYearExample() {
  return (
    <Space>
      <DatePicker picker="year" defaultValue="2026" label={t('年份', 'Year')} />
      <DatePicker picker="month" defaultValue="2026-06" label={t('月份', 'Month')} />
    </Space>
  )
}
export function DatePickerWeekAndQuarterExample() {
  return (
    <Space>
      <DatePicker picker="week" weekStart={1} defaultValue="2026-W20" label={t('周', 'Week')} />
      <DatePicker picker="quarter" defaultValue="2026-Q3" label={t('季度', 'Quarter')} />
    </Space>
  )
}
export function DatePickerSeveralDatesExample() {
  let days = ['2026-06-18', '2026-06-23']
  return (
    <DatePicker
      clearable
      label={t('排班', 'Schedule')}
      dates={days}
      onDatesChange={(v) => (days = v)}
    />
  )
}
export function ColorPickerOpacityAndRGBExample() {
  return <ColorPicker alpha format="rgb" defaultValue="#1d5ecbaa" />
}
export function ColorPickerGradientStopsExample() {
  return <ColorPicker gradient format="hsl" colors={['#0e7490', '#1d5ecb', '#7559ba']} />
}
export function UploadPasteAndValidateExample() {
  let error = ''
  return (
    <Space vertical>
      <Upload
        paste
        multiple
        preview
        maxCount={3}
        accept="image/*"
        label={t('选择或粘贴图片', 'Choose or paste images')}
        beforeUpload={(f) => f.size < 2097152}
        onFiles={() => (error = '')}
        onReject={(f) => (error = f.name + t(' 未通过检查', ' rejected'))}
      />
      <output>{error}</output>
    </Space>
  )
}
export function UploadControlledFilesExample() {
  let files: File[] = []
  return (
    <Space vertical>
      <Upload multiple fileList={files} onFiles={(v) => (files = v)} />
      <Button disabled={!files.length} onClick={() => (files = [])}>
        {t('全部清空', 'Clear files')}
      </Button>
    </Space>
  )
}
export function CascaderMultiplePathsExample() {
  return (
    <Cascader
      multiple
      searchable
      clearable
      options={['A', 'B'].map((value) => ({
        value,
        label: value,
        children: ['North', 'South'].map((v) => ({ value: v, label: v })),
      }))}
    />
  )
}
export function CascaderLoadOnDemandExample() {
  return (
    <Cascader
      options={['A', 'B'].map((value) => ({ value, label: value }))}
      loadChildren={async (n) =>
        n.value.length === 1 ? [{ value: n.value + '1', label: n.label + ' 1' }] : []
      }
    />
  )
}
export function DialogDraggableWindowExample() {
  let open = false
  return (
    <Space>
      <Button onClick={() => (open = true)}>{t('打开', 'Open')}</Button>
      <Dialog
        draggable
        title={t('确认修改', 'Review changes')}
        bind:open={open}
        footer={<Button onClick={() => (open = false)}>{t('确认', 'Confirm')}</Button>}
      >
        {t('拖动标题栏可以移动窗口。', 'Drag the title to move the dialog.')}
      </Dialog>
    </Space>
  )
}
export function DialogFullScreenEditingExample() {
  let open = false
  let title = 'BingoX'
  return (
    <Space>
      <Button onClick={() => (open = true)}>{title}</Button>
      <Dialog fullscreen title={t('编辑标题', 'Edit title')} bind:open={open}>
        <Input label="Title" bind:value={title} />
      </Dialog>
    </Space>
  )
}
export function DrawerNestedDrawersExample() {
  let first = false
  let second = false
  return (
    <Space>
      <Button onClick={() => (first = true)}>{t('打开设置', 'Settings')}</Button>
      <Drawer width={460} resizable bind:open={first} title={t('设置', 'Settings')}>
        <Button onClick={() => (second = true)}>{t('详情', 'Details')}</Button>
        <Drawer bind:open={second} title={t('详情', 'Details')}>
          <Switch>{t('接收通知', 'Notifications')}</Switch>
        </Drawer>
      </Drawer>
    </Space>
  )
}
export function VirtualListVariableRowHeightsExample() {
  return (
    <VirtualList
      count={1200}
      itemHeight={(i) => (i % 5 === 0 ? 68 : 34)}
      renderItem={(i) =>
        i % 5 === 0 ? <strong>{t('分组 ', 'Group ') + (1 + i / 5)}</strong> : '#' + i
      }
    />
  )
}
export function VirtualListRestoreScrollExample() {
  return (
    <VirtualList
      storageKey="docs-list"
      count={1000}
      height={184}
      renderItem={(i) => 'Row ' + (i + 1)}
    />
  )
}
export function TreeCrossLevelDropExample() {
  return (
    <Tree
      expanded
      draggable
      crossLevel
      nodes={[
        { label: 'Core', children: [{ label: 'API' }, { label: 'Store' }] },
        { label: 'UI', children: [{ label: 'Table' }] },
      ]}
    />
  )
}
export function TreeEditActionsExample() {
  let label = 'BingoX',
    editing = false
  return (
    <Space vertical>
      <Tree
        nodes={[{ label }]}
        onEdit={() => (editing = true)}
        onContextMenu={() => (editing = true)}
      />
      {editing && (
        <Space>
          <Input label="Name" bind:value={label} />
          <Button onClick={() => (editing = false)}>{t('完成', 'Done')}</Button>
        </Space>
      )}
    </Space>
  )
}
export function TabsReorderTabsExample() {
  let items = ['Core', 'UI', 'Router', 'Motion']
  return <Tabs items={items} onReorder={(v) => (items = v)} panel={(v) => v} />
}
export function TabsScrollingTabsExample() {
  return (
    <Tabs
      scrollable
      items={Array.from({ length: 12 }, (_, i) => t('页面 ', 'Page ') + (i + 1))}
      panel={(v) => v}
    />
  )
}
export function MenuCollapsedMenuExample() {
  let small = false
  return (
    <Space vertical>
      <Switch bind:value={small}>{t('收起菜单', 'Collapse')}</Switch>
      <Menu
        collapsed={small}
        icons={[BoxIcon, TableIcon, SettingsIcon]}
        items={['Core', 'UI', 'Settings']}
      />
    </Space>
  )
}
export function MenuNestedItemsExample() {
  return (
    <Menu
      items={['Overview', 'Library']}
      submenus={{ Library: ['Core', 'UI', 'Motion'] }}
      defaultValue="Overview"
    />
  )
}
