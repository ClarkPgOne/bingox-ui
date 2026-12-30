import {
  Avatar,
  Button,
  DateRangePicker,
  DateTimePicker,
  Field,
  Form,
  Input,
  Mentions,
  Space,
  Switch,
  Textarea,
  TreeSelect,
} from '../../ui'
import { MailIcon, ResetIcon } from '@bingox/ui/icons'
import { t } from '../state'

export function TreeSelectLooksExample() {
  const nodes = [{ label: 'BingoX', children: [{ label: 'UI' }, { label: 'Motion' }] }]
  return (
    <Space vertical gap={12}>
      <TreeSelect nodes={nodes} expanded placeholder={t('描边', 'Outlined')} />
      <TreeSelect nodes={nodes} expanded variant="filled" placeholder={t('填充', 'Filled')} />
      <TreeSelect
        nodes={nodes}
        expanded
        variant="borderless"
        placeholder={t('无边框', 'Borderless')}
      />
    </Space>
  )
}

export function TreeSelectStrictExample() {
  const nodes = [
    {
      label: t('华东', 'East'),
      value: 'east',
      children: [
        { label: t('上海', 'Shanghai'), value: 'sh' },
        { label: t('杭州', 'Hangzhou'), value: 'hz' },
      ],
    },
    {
      label: t('华南', 'South'),
      value: 'south',
      children: [
        { label: t('深圳', 'Shenzhen'), value: 'sz' },
        { label: t('广州', 'Guangzhou'), value: 'gz' },
      ],
    },
  ]
  let values = ['east', 'sz']
  return (
    <Space vertical>
      <TreeSelect nodes={nodes} multiple checkStrictly expanded showLine bind:value={values} />
      <output>{values.join(' / ') || '—'}</output>
    </Space>
  )
}

export function TreeSelectLimitExample() {
  const nodes = [
    {
      label: t('华东', 'East'),
      value: 'east',
      children: [
        { label: t('上海', 'Shanghai'), value: 'sh' },
        { label: t('杭州', 'Hangzhou'), value: 'hz' },
      ],
    },
    {
      label: t('华南', 'South'),
      value: 'south',
      children: [
        { label: t('深圳', 'Shenzhen'), value: 'sz' },
        { label: t('广州', 'Guangzhou'), value: 'gz' },
      ],
    },
  ]
  return (
    <TreeSelect
      expanded
      nodes={nodes}
      multiple
      maxCount={3}
      maxTagCount={2}
      clearable
      defaultValue={['sh', 'hz', 'sz']}
    />
  )
}

export function TreeSelectLinesExample() {
  return (
    <TreeSelect
      multiple
      expanded
      showLine
      placeholder={t('选择目录', 'Select folders')}
      nodes={[
        {
          label: 'src',
          children: [
            { label: 'packages', children: [{ label: 'ui' }, { label: 'motion' }] },
            { label: 'archive', disabled: true },
          ],
        },
      ]}
    />
  )
}

export function TreeSelectSizesExample() {
  const nodes = [{ label: 'BingoX', children: [{ label: 'UI' }, { label: 'Motion' }] }]
  return (
    <Space vertical>
      <TreeSelect nodes={nodes} expanded size="sm" defaultValue="UI" />
      <TreeSelect nodes={nodes} expanded defaultValue="UI" />
      <TreeSelect nodes={nodes} expanded size="lg" defaultValue="Motion" placement="top" />
    </Space>
  )
}

export function TreeSelectValidationExample() {
  const nodes = [{ label: 'BingoX', children: [{ label: 'UI' }, { label: 'Motion' }] }]
  let project = ''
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
      <Field
        label={t('项目', 'Project')}
        error={!project ? t('请选择项目', 'Choose a project') : ''}
      >
        <TreeSelect expanded nodes={nodes} bind:value={project} invalid={!project} clearable />
      </Field>
      <TreeSelect disabled nodes={nodes} defaultValue="Motion" />
    </div>
  )
}

export function TreeSelectFormExample() {
  const nodes = [
    {
      label: t('华东', 'East'),
      value: 'east',
      children: [
        { label: t('上海', 'Shanghai'), value: 'sh' },
        { label: t('杭州', 'Hangzhou'), value: 'hz' },
      ],
    },
    {
      label: t('华南', 'South'),
      value: 'south',
      children: [
        { label: t('深圳', 'Shenzhen'), value: 'sz' },
        { label: t('广州', 'Guangzhou'), value: 'gz' },
      ],
    },
  ]
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('city').join(', ')
      }}
    >
      <TreeSelect
        onUpdateValue={() => {
          result = ''
        }}
        nodes={nodes}
        name="city"
        label={t('城市', 'Cities')}
        expanded
        searchable
        multiple
        required
        defaultValue={['sh', 'gz']}
      />
      <Button type="submit">{t('应用筛选', 'Apply filters')}</Button>
      <output>{result}</output>
    </Form>
  )
}

export function DateRangePickerAppearanceExample() {
  return (
    <Space vertical>
      <DateRangePicker size="sm" defaultValue={['2026-06-08', '2026-06-14']} />
      <DateRangePicker variant="filled" defaultValue={['2026-06-08', '2026-06-14']} />
      <DateRangePicker variant="borderless" size="lg" defaultValue={['2026-06-08', '2026-06-14']} />
    </Space>
  )
}

export function DateRangePickerConfirmExample() {
  let period: [] | [string, string] = ['2026-06-01', '2026-06-10']
  return (
    <Space vertical>
      <DateRangePicker
        needConfirm
        bind:value={period}
        presets={[{ label: t('六月下旬', 'Late June'), value: ['2026-06-21', '2026-06-30'] }]}
      />
      <output>
        {t('当前报表 ', 'Report ')}
        {period.join(' → ')}
      </output>
    </Space>
  )
}

export function DateRangePickerSpanExample() {
  return <DateRangePicker maxDays={7} defaultValue={['2026-06-08', '2026-06-14']} clearable />
}

export function DateRangePickerWeekdaysExample() {
  return (
    <DateRangePicker
      disabledDate={(day) => [0, 6].includes(new Date(day + 'T12:00:00').getDay())}
      defaultValue={['2026-06-05', '2026-06-09']}
      clearable
    />
  )
}

export function DateRangePickerDisplayExample() {
  let period: [] | [string, string] = ['2026-06-08', '2026-06-14']
  return (
    <Space vertical>
      <DateRangePicker
        bind:value={period}
        separator={t(' 至 ', ' to ')}
        formatDate={(date) => date.slice(5).replace('-', '/')}
      />
      <output>{period.join(' / ')}</output>
    </Space>
  )
}

export function DateRangePickerMarkersExample() {
  return (
    <DateRangePicker
      weekStart={0}
      marked={['2026-06-03', '2026-06-17', '2026-06-24']}
      defaultValue={['2026-06-08', '2026-06-14']}
      placement="top"
    />
  )
}

export function DateRangePickerStatusExample() {
  let locked = true
  let dates: [] | [string, string] = []
  return (
    <Space vertical>
      <Switch bind:value={locked}>{t('锁定账期', 'Lock billing period')}</Switch>
      <DateRangePicker defaultValue={['2026-06-08', '2026-06-14']} disabled={locked} />
      <DateRangePicker
        invalid={!dates.length}
        placeholder={t('请补全结算区间', 'Set settlement dates')}
        bind:value={dates}
        clearable
      />
    </Space>
  )
}

export function DateRangePickerSubmitExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('period').join(' → ')
      }}
    >
      <DateRangePicker
        onUpdateValue={() => {
          result = ''
        }}
        label={t('结算区间', 'Settlement dates')}
        name="period"
        required
        clearable
        defaultValue={['2026-06-08', '2026-06-14']}
      />
      <Button type="submit">{t('生成报表', 'Run report')}</Button>
      <output>{result}</output>
    </Form>
  )
}

export function DateTimePickerWorkingExample() {
  return (
    <DateTimePicker
      defaultValue="2026-06-08T09:30"
      disabledDate={(day) => [0, 6].includes(new Date(day + 'T12:00:00').getDay())}
      minTime="09:00"
      maxTime="17:30"
      minuteStep={30}
    />
  )
}

export function DateTimePickerNowExample() {
  return <DateTimePicker showNow clearable placeholder={t('记录时间', 'Log time')} />
}

export function DateTimePickerAppearanceExample() {
  return (
    <Space vertical>
      <DateTimePicker size="sm" defaultValue="2026-06-08T09:30" />
      <DateTimePicker variant="filled" defaultValue="2026-06-08T09:30" />
      <DateTimePicker variant="borderless" size="lg" defaultValue="2026-06-08T09:30" />
    </Space>
  )
}

export function DateTimePickerDefaultExample() {
  return (
    <DateTimePicker
      placement="top"
      defaultTime="18:30"
      minuteStep={30}
      clearable
      placeholder={t('选择下班提醒', 'End-of-day reminder')}
    />
  )
}

export function DateTimePickerDisplayExample() {
  let timestamp = '2026-06-15T16:30'
  return (
    <Space vertical>
      <DateTimePicker
        bind:value={timestamp}
        formatDate={(v) => v.split('-').reverse().join('/')}
        weekStart={0}
      />
      <output>{timestamp}</output>
    </Space>
  )
}

export function DateTimePickerStateExample() {
  let scheduled = false
  let time = ''
  return (
    <Space vertical>
      <Switch bind:value={scheduled}>{t('定时发布', 'Schedule post')}</Switch>
      <DateTimePicker
        disabled={!scheduled}
        invalid={scheduled && !time}
        bind:value={time}
        placeholder={t('选择发布时间', 'Publish at')}
        clearable
        showNow
      />
    </Space>
  )
}

export function DateTimePickerBookingExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = String(data.get('slot'))
      }}
    >
      <DateTimePicker
        onUpdateValue={() => {
          result = ''
        }}
        name="slot"
        label={t('预约时段', 'Appointment')}
        min="2026-06-01"
        max="2026-06-30"
        defaultTime="10:30"
        marked={['2026-06-04', '2026-06-15']}
        required
      />
      <Button type="submit">{t('确认预约', 'Book appointment')}</Button>
      <output>{result}</output>
    </Form>
  )
}

export function MentionsRemoteExample() {
  const people = [
    { label: 'Alex Chen', value: 'alex' },
    { label: 'Mia Wong', value: 'mia' },
    { label: 'Leo Zhang', value: 'leo' },
  ]
  return (
    <Mentions
      placeholder={t('输入 @ 搜索所有成员', 'Search members with @')}
      loadOptions={async (query, signal) => {
        await new Promise((resolve) => setTimeout(resolve, 350))
        signal.throwIfAborted()
        return people.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()))
      }}
    />
  )
}

export function MentionsPeopleExample() {
  let chosen = ''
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
      <Mentions
        placeholder={t('输入 @ 分派任务', 'Type @ to assign')}
        options={[
          { label: 'Alex Chen', value: 'alex' },
          { label: 'Mia Wong', value: 'mia' },
          { label: 'Leo Zhang', value: 'leo' },
        ]}
        renderOption={(o) => (
          <Space>
            <Avatar size={24} name={o.label} />
            {o.label}
          </Space>
        )}
        onSelect={(o) => {
          chosen = o.label
        }}
      />
      <output>{chosen}</output>
    </div>
  )
}

export function MentionsFlexibleExample() {
  return (
    <Mentions
      options={[
        { label: 'Alex Chen', value: 'alex' },
        { label: 'Mia Wong', value: 'mia' },
        { label: 'Leo Zhang', value: 'leo' },
      ]}
      autoSize
      rows={2}
      showCount
      clearable
      maxLength={120}
      defaultValue={t('请 @alex 帮忙复核。', 'Please review, @alex.')}
    />
  )
}

export function MentionsAppearanceExample() {
  const options = [
    { label: 'Alex Chen', value: 'alex' },
    { label: 'Mia Wong', value: 'mia' },
    { label: 'Leo Zhang', value: 'leo' },
  ]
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
      <Mentions
        options={options}
        rows={2}
        variant="filled"
        placeholder={t('内部批注，输入 @ 提及', 'Private note, type @')}
      />
      <Mentions
        options={options}
        rows={2}
        variant="borderless"
        placeholder={t('快速回复…', 'Quick reply…')}
      />
    </div>
  )
}

export function MentionsAboveExample() {
  return (
    <Mentions
      placement="top"
      rows={2}
      options={[
        { label: 'Alex Chen', value: 'alex' },
        { label: 'Mia Wong', value: 'mia' },
        { label: 'Leo Zhang', value: 'leo' },
      ]}
      placeholder={t('输入 @ 邀请同事', 'Type @ to invite')}
    />
  )
}

export function MentionsLockedExample() {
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
      <Mentions
        rows={2}
        readOnly
        defaultValue={t('@mia 已确认，记录只读', '@mia confirmed, read only')}
      />
      <Mentions
        rows={2}
        disabled
        defaultValue={t('@leo 已归档，禁止编辑', '@leo archived, disabled')}
      />
    </div>
  )
}

export function MentionsFormExample() {
  let sent = ''
  const options = [
    { label: 'Alex Chen', value: 'alex' },
    { label: 'Mia Wong', value: 'mia' },
    { label: 'Leo Zhang', value: 'leo' },
  ]
  return (
    <Form
      rules={{
        note: (v) =>
          options.some((o) => v.split(/\s+/).includes('@' + o.value))
            ? ''
            : t('请从 @ 列表中选择成员', 'Choose a member with @'),
      }}
      onSubmit={(data) => {
        sent = String(data.get('note'))
      }}
    >
      <Field label={t('交接留言', 'Handoff note')}>
        <Mentions
          onUpdateValue={() => {
            sent = ''
          }}
          name="note"
          options={options}
          placeholder={t('输入 @ 选择成员', 'Type @ for people')}
        />
      </Field>
      <Button type="submit">{t('提交', 'Submit')}</Button>
      <output>{sent}</output>
    </Form>
  )
}

export function FieldHorizontalExample() {
  return (
    <Field
      orientation="horizontal"
      label={t('显示名称', 'Display name')}
      help={t('团队成员可见', 'Visible to your team')}
    >
      <Input defaultValue="BingoX" />
    </Field>
  )
}

export function FieldResponsiveExample() {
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
      <Switch bind:value={narrow}>{t('窄容器', 'Narrow container')}</Switch>
      <div style={{ width: narrow ? '260px' : '100%', maxWidth: '100%' }}>
        <Field
          orientation="responsive"
          label={t('联系人', 'Contact')}
          help={t('自动适配容器宽度', 'Adapts to the container')}
        >
          <Input icon={MailIcon} placeholder="team@example.com" />
        </Field>
      </div>
    </div>
  )
}

export function FieldExtraExample() {
  let code = ''
  let count = 0
  return (
    <Field
      label={t('项目代号', 'Project code')}
      extra={
        <Button
          variant="text"
          size="sm"
          icon={ResetIcon}
          onClick={() => {
            count++
            code = 'BX-' + String(count).padStart(3, '0')
          }}
        >
          {t('生成', 'Generate')}
        </Button>
      }
    >
      <Input bind:value={code} placeholder="BX-001" clearable />
    </Field>
  )
}

export function FieldOptionalExample() {
  return (
    <Field
      label={t('备注', 'Notes')}
      optional
      help={t('请勿填写敏感信息', 'Leave out sensitive details')}
    >
      <Textarea
        rows={2}
        maxLength={80}
        showCount
        placeholder={t('补充信息', 'Additional details')}
      />
    </Field>
  )
}

export function FieldSettingExample() {
  let enabled = true
  return (
    <Field
      orientation="horizontal"
      label={t('周报', 'Digest')}
      help={enabled ? t('每周一发送', 'Sent every Monday') : t('已暂停发送', 'Delivery paused')}
    >
      <Switch bind:value={enabled} />
    </Field>
  )
}

export function FieldFormExample() {
  let saved = ''
  return (
    <Form
      rules={{
        name: (v) => (v.trim() ? '' : t('请输入姓名', 'Enter a name')),
        mail: (v) => (v.includes('@') ? '' : t('请输入邮箱', 'Enter an email')),
      }}
      onSubmit={(data) => {
        saved = String(data.get('name'))
      }}
    >
      <Field label={t('姓名', 'Name')}>
        <Input
          onUpdateValue={() => {
            saved = ''
          }}
          name="name"
        />
      </Field>
      <Field label={t('邮箱', 'Email')}>
        <Input
          onUpdateValue={() => {
            saved = ''
          }}
          name="mail"
          icon={MailIcon}
        />
      </Field>
      <Button type="submit">{t('保存', 'Save')}</Button>
      <output>{saved}</output>
    </Form>
  )
}
