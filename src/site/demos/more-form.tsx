import {
  AutoComplete,
  Button,
  Cascader,
  Checkbox,
  CheckboxGroup,
  ColorPicker,
  ConfigProvider,
  CopyButton,
  DatePicker,
  Field,
  Flex,
  Form,
  InputNumber,
  PinInput,
  Radio,
  Rate,
  Slider,
  Space,
  Switch,
  Tag,
  TagInput,
  Textarea,
  TimePicker,
  Transfer,
  Typography,
  Upload,
} from '../../ui'
import { PinIcon, PlusIcon, ResetIcon } from '@bingox/ui/icons'
import { t } from '../state'

export function CheckboxDisabledExample() {
  return (
    <Space vertical>
      <Checkbox disabled defaultValue>
        {t('必要功能', 'Essential')}
      </Checkbox>
      <Checkbox>{t('分析统计', 'Analytics')}</Checkbox>
    </Space>
  )
}

export function CheckboxConsentExample() {
  let ok = false
  let done = false
  return (
    <Space vertical>
      <Checkbox
        value={ok}
        onUpdateValue={(v) => {
          ok = v
          done = false
        }}
      >
        {t('同意条款', 'Accept terms')}
      </Checkbox>
      <Button
        disabled={!ok || done}
        onClick={() => {
          done = true
        }}
      >
        {done ? t('已确认', 'Confirmed') : t('继续', 'Continue')}
      </Button>
    </Space>
  )
}

export function CheckboxSubmitExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = String(data.get('plan') ?? '—')
      }}
    >
      <Checkbox
        onUpdateValue={() => {
          result = ''
        }}
        name="plan"
        inputValue="pro"
        defaultValue
      >
        Pro
      </Checkbox>
      <Button type="submit">{t('读取', 'Read')}</Button>
      <output>{result}</output>
    </Form>
  )
}

export function CheckboxTodoExample() {
  let done = false
  return (
    <Checkbox bind:value={done}>
      <span style={{ textDecoration: done ? 'line-through' : 'none' }}>
        {t('检查设计稿', 'Review designs')}
      </span>
    </Checkbox>
  )
}

export function RadioDisableExample() {
  return (
    <Radio
      name="plans-disabled"
      defaultValue="UI"
      options={['UI', 'Core', 'Motion']
        .map((value) => ({ label: value, value }))
        .map((o) => ({ ...o, disabled: o.value === 'Core' }))}
    />
  )
}

export function RadioFilterExample() {
  let fmt = 'svg'
  return (
    <Space vertical>
      <Radio
        name="asset-fmt"
        bind:value={fmt}
        options={['svg', 'png', 'jpg'].map((value) => ({ value, label: value.toUpperCase() }))}
      />
      <code>icon.{fmt}</code>
    </Space>
  )
}

export function RadioResetExample() {
  let v = 'Core'
  return (
    <Space vertical>
      <Radio
        name="reset-plan"
        options={['UI', 'Core', 'Motion'].map((value) => ({ label: value, value }))}
        bind:value={v}
      />
      <Button
        variant="default"
        size="sm"
        disabled={!v}
        onClick={() => {
          v = ''
        }}
      >
        {t('清除', 'Clear')}
      </Button>
    </Space>
  )
}

export function RadioRequiredExample() {
  let value = ''
  return (
    <Form
      onSubmit={(d) => {
        value = String(d.get('target'))
      }}
    >
      <Radio
        onUpdateValue={() => {
          value = ''
        }}
        required
        options={['UI', 'Core', 'Motion'].map((value) => ({ label: value, value }))}
        name="target"
      />
      <Button type="submit">{t('应用', 'Apply')}</Button>
      <output>{value}</output>
    </Form>
  )
}

export function SwitchLockExample() {
  let lock = true
  return (
    <Space vertical align="start">
      <Checkbox bind:value={lock}>{t('锁定设置', 'Lock preference')}</Checkbox>
      <Switch defaultValue disabled={lock}>
        {t('自动更新', 'Auto update')}
      </Switch>
    </Space>
  )
}

export function SwitchThemeExample() {
  let dark = false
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
      <ConfigProvider theme={dark ? 'dark' : 'light'}>
        <div style={{ padding: '18px' }}>
          <Switch icon={dark ? 'moon' : 'sun'} bind:value={dark}>
            {t('深色外观', 'Dark mode')}
          </Switch>
        </div>
      </ConfigProvider>
    </div>
  )
}

export function SwitchSyncExample() {
  let v = true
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
      {['Desktop', 'Mobile'].map((n) => (
        <Flex justify="space-between">
          {n}
          <Switch label={n} bind:value={v} />
        </Flex>
      ))}
    </div>
  )
}

export function TextareaGrowExample() {
  return (
    <Textarea rows={2} autoSize placeholder={t('写下你的想法，回车换行', 'Type several lines')} />
  )
}

export function TextareaReadonlyExample() {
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
      <Textarea
        label={t('只读内容', 'Read-only text')}
        rows={2}
        readOnly
        defaultValue={t('只读，可复制', 'Read only, selectable')}
      />
      <Textarea
        label={t('禁用内容', 'Disabled text')}
        disabled
        rows={2}
        defaultValue={t('已禁用', 'Disabled')}
      />
    </div>
  )
}

export function TextareaTemplateExample() {
  let s = ''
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
      <Textarea label={t('问题描述', 'Issue description')} rows={3} bind:value={s} />
      <Flex wrap>
        <Button
          variant="default"
          size="sm"
          icon={PlusIcon}
          onClick={() => {
            s += t('问题描述', 'Issue') + '\n' + t('复现步骤', 'Steps') + '\n'
          }}
        >
          {t('模板', 'Template')}
        </Button>
        <Button
          variant="default"
          size="sm"
          disabled={!s}
          onClick={() => {
            s = ''
          }}
        >
          {t('清空', 'Clear')}
        </Button>
      </Flex>
    </div>
  )
}

export function TextareaFeedbackExample() {
  let v = ''
  let sent = false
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
      <Textarea
        placeholder={t('请输入至少 5 个字符', 'Type at least 5 characters')}
        rows={2}
        maxLength={80}
        showCount
        value={v}
        onUpdateValue={(s) => {
          v = s
          sent = false
        }}
      />
      <Button
        disabled={v.trim().length < 5 || sent}
        onClick={() => {
          sent = true
        }}
      >
        {sent ? t('已提交', 'Sent') : t('提交反馈', 'Send feedback')}
      </Button>
    </div>
  )
}

export function InputNumberDecimalExample() {
  let n = 1.25
  return (
    <Space vertical>
      <InputNumber min={0} max={5} step={0.25} bind:value={n} />
      <output>{n.toFixed(2)}</output>
    </Space>
  )
}

export function InputNumberLimitsExample() {
  return <InputNumber min={1} max={5} defaultValue={1} suffix={t('份', 'copies')} />
}

export function InputNumberNegativeExample() {
  let x = -20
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
      <InputNumber min={-60} max={60} step={5} bind:value={x} suffix="px" />
      <div style={{ justifySelf: 'center', transform: 'translateX(' + x + 'px)' }}>
        <PinIcon />
      </div>
    </div>
  )
}

export function InputNumberPresetsExample() {
  let n = 10
  return (
    <Space vertical>
      <InputNumber min={1} max={100} bind:value={n} />
      <Space>
        {[10, 25, 50].map((x) => (
          <Button
            size="sm"
            variant={x === n ? 'soft' : 'default'}
            onClick={() => {
              n = x
            }}
          >
            {x}
          </Button>
        ))}
      </Space>
    </Space>
  )
}

export function SliderVerticalExample() {
  return (
    <Space gap={24}>
      {[35, 75, 50].map((v, i) => (
        <Slider vertical defaultValue={v} label={'Track ' + (i + 1)} unit="%" />
      ))}
    </Space>
  )
}

export function SliderReverseExample() {
  let r = true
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
      <Switch bind:value={r}>{t('从右向左', 'Right to left')}</Switch>
      <Slider reverse={r} defaultValue={30} unit="%" />
    </div>
  )
}

export function SliderVolumeExample() {
  let off = false
  let v = 60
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
      <Switch bind:value={off}>{t('静音', 'Mute')}</Switch>
      <Slider
        value={off ? 0 : v}
        onUpdateValue={(x) => {
          v = x
        }}
        disabled={off}
        unit="%"
      />
    </div>
  )
}

export function SliderBudgetExample() {
  let lo = 20
  let hi = 80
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
      <Slider label={t('最低', 'Minimum')} max={hi} bind:value={lo} />
      <Slider label={t('最高', 'Maximum')} min={lo} bind:value={hi} />
      <output>
        ¥{lo} – ¥{hi}
      </output>
    </div>
  )
}

export function RateClearExample() {
  let n = 3
  return (
    <Space vertical>
      <Rate bind:value={n} />
      <Button
        variant="default"
        size="sm"
        icon={ResetIcon}
        disabled={!n}
        onClick={() => {
          n = 0
        }}
      >
        {t('清除', 'Clear')}
      </Button>
    </Space>
  )
}

export function RateScaleExample() {
  let short = false
  let n = 4
  return (
    <Space vertical>
      <Switch
        value={short}
        onUpdateValue={(v) => {
          short = v
          if (v) n = Math.min(n, 3)
        }}
      >
        {t('三级评分', 'Three levels')}
      </Switch>
      <Rate count={short ? 3 : 5} bind:value={n} />
    </Space>
  )
}

export function RateLabelsExample() {
  let n = 4
  return (
    <Space vertical>
      <Rate bind:value={n} />
      <output>
        {
          [
            t('很差', 'Poor'),
            t('较差', 'Fair'),
            t('一般', 'Okay'),
            t('满意', 'Good'),
            t('很满意', 'Great'),
          ][n - 1]
        }
      </output>
    </Space>
  )
}

export function RateAverageExample() {
  let a = 4
  let b = 3
  return (
    <Space vertical>
      <Space>
        {t('外观', 'Look')}
        <Rate label={t('外观', 'Look')} bind:value={a} />
      </Space>
      <Space>
        {t('体验', 'Feel')}
        <Rate label={t('体验', 'Feel')} bind:value={b} />
      </Space>
      <output>{((a + b) / 2).toFixed(1)} / 5</output>
    </Space>
  )
}

export function UploadBatchExample() {
  let files: File[] = []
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
      <Upload
        multiple
        onFiles={(v) => {
          files = v
        }}
      />
      <output>
        {files.length} · {(files.reduce((n, f) => n + f.size, 0) / 1024).toFixed(1)} KiB
      </output>
    </div>
  )
}

export function UploadLockExample() {
  let lock = false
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
      <Switch bind:value={lock}>{t('锁定附件', 'Lock')}</Switch>
      <Upload multiple dropzone disabled={lock} />
    </div>
  )
}

export function CheckboxGroupLimitExample() {
  let picked = ['Core']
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
      <CheckboxGroup
        options={['Core', 'UI', 'Motion']
          .map((value) => ({ label: value, value }))
          .map((o) => ({ ...o, disabled: picked.length >= 2 && !picked.includes(o.value) }))}
        bind:value={picked}
      />
      <output>{picked.length} / 2</output>
    </div>
  )
}

export function CheckboxGroupLockedExample() {
  return (
    <CheckboxGroup
      defaultValue={['Core']}
      options={['Core', 'UI', 'Motion']
        .map((value) => ({ label: value, value }))
        .map((o) => ({ ...o, disabled: o.value === 'Core' }))}
      selectAll
    />
  )
}

export function CheckboxGroupInvertExample() {
  const options = ['Core', 'UI', 'Motion'].map((value) => ({ label: value, value }))
  let keys = ['UI']
  return (
    <Space vertical>
      <CheckboxGroup options={options} bind:value={keys} />
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          keys = options.map((o) => o.value).filter((x) => !keys.includes(x))
        }}
      >
        {t('反选', 'Invert')}
      </Button>
    </Space>
  )
}

export function CheckboxGroupStackExample() {
  return (
    <CheckboxGroup
      vertical
      options={['Core', 'UI', 'Motion'].map((value) => ({ label: value, value }))}
      defaultValue={['UI', 'Core']}
    />
  )
}

export function CheckboxGroupSubmitExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('item').join(', ') || '—'
      }}
    >
      <CheckboxGroup
        onUpdateValue={() => {
          result = ''
        }}
        name="item"
        required
        options={['Core', 'UI', 'Motion'].map((value) => ({ label: value, value }))}
        defaultValue={['UI', 'Motion']}
      />
      <Button type="submit" size="sm">
        {t('提交', 'Submit')}
      </Button>
      <output>{result}</output>
    </Form>
  )
}

export function ColorPickerThemeExample() {
  let picked = ''
  let c = '#1555b8'
  return (
    <Space vertical>
      <ColorPicker colors={['#1555b8', '#20654c', '#a32947']} custom={false} bind:value={c} />
      <ConfigProvider primary={c}>
        <Button
          onClick={() => {
            picked = c
          }}
          icon={picked === c ? 'check' : 'palette'}
        >
          {picked === c ? t('已应用', 'Applied') : t('应用主题', 'Apply theme')}
        </Button>
      </ConfigProvider>
      {picked && <output>{picked}</output>}
    </Space>
  )
}

export function ColorPickerPairExample() {
  let fg = '#1555b8'
  let bg = '#eef4ff'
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
      <ColorPicker
        label={t('文字', 'Text')}
        colors={['#1555b8', '#20654c', '#a32947']}
        custom={false}
        bind:value={fg}
      />
      <ColorPicker
        label={t('背景', 'Background')}
        colors={['#eef4ff', '#fef2d5', '#daf5ed']}
        custom={false}
        bind:value={bg}
      />
      <div style={{ background: bg, color: fg, padding: '15px', borderRadius: '8px' }}>
        BingoX UI
      </div>
    </div>
  )
}

export function ColorPickerHistoryExample() {
  let recent = ['#1d5ecb']
  return (
    <Space vertical>
      <ColorPicker
        value={recent[0]}
        onUpdateValue={(v) => {
          recent = [v, ...recent.filter((c) => c !== v)].slice(0, 3)
        }}
      />
      <Space>
        {recent.map((c) => (
          <code>{c}</code>
        ))}
      </Space>
    </Space>
  )
}

export function ColorPickerSubmitExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('item').join(', ') || '—'
      }}
    >
      <ColorPicker
        onUpdateValue={() => {
          result = ''
        }}
        name="item"
        defaultValue="#1d5ecb"
      />
      <Button type="submit" size="sm">
        {t('提交', 'Submit')}
      </Button>
      <output>{result}</output>
    </Form>
  )
}

export function DatePickerVariantsExample() {
  return (
    <Space vertical>
      <DatePicker size="sm" defaultValue="2026-06-08" />
      <DatePicker variant="filled" defaultValue="2026-06-08" />
      <DatePicker size="lg" variant="borderless" defaultValue="2026-06-08" />
    </Space>
  )
}

export function DatePickerWeekdaysExample() {
  return (
    <DatePicker
      defaultValue="2026-06-12"
      disabledDate={(s) => [0, 6].includes(new Date(s + 'T12:00:00').getDay())}
    />
  )
}

export function DatePickerMarkedExample() {
  let day = '2026-06-18'
  const events = ['2026-06-10', '2026-06-18']
  return (
    <Space vertical>
      <DatePicker marked={events} bind:value={day} />
      <Tag>{events.includes(day) ? t('发布会', 'Launch') : t('暂无活动', 'Free')}</Tag>
    </Space>
  )
}

export function DatePickerDisplayExample() {
  let day = '2026-08-10'
  return (
    <Space vertical>
      <DatePicker formatDate={(d) => d.replaceAll('-', '.')} bind:value={day} />
      <code>{day}</code>
    </Space>
  )
}

export function DatePickerClearExample() {
  let day = '2026-06-01'
  return (
    <Field
      label={t('交付日', 'Due date')}
      required
      error={day ? '' : t('请选择日期', 'Select a date')}
    >
      <DatePicker placement="top" bind:value={day} invalid={!day} clearable />
    </Field>
  )
}

export function DatePickerShortcutsExample() {
  let day = ''
  function choose(n: number) {
    const d = new Date()
    d.setDate(d.getDate() + n)
    day = [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-')
  }
  return (
    <Space vertical>
      <DatePicker bind:value={day} />
      <Space>
        <Button variant="default" size="sm" onClick={() => choose(0)}>
          {t('今天', 'Today')}
        </Button>
        <Button variant="default" size="sm" onClick={() => choose(1)}>
          {t('明天', 'Tomorrow')}
        </Button>
      </Space>
    </Space>
  )
}

export function TimePickerPairsExample() {
  let a = '09:00'
  let b = '10:00'
  return (
    <Space vertical>
      <TimePicker label={t('开始', 'Start')} bind:value={a} />
      <TimePicker label={t('结束', 'End')} bind:value={b} />
      {a >= b ? (
        <Typography tone="danger">{t('结束须晚于开始', 'End must follow start')}</Typography>
      ) : (
        <output>
          {a} – {b}
        </output>
      )}
    </Space>
  )
}

export function TimePickerQuickExample() {
  let v = '10:00'
  return (
    <Space vertical>
      <TimePicker bind:value={v} />
      <Space>
        {['08:30', '12:00', '17:30'].map((x) => (
          <Button
            variant={x === v ? 'soft' : 'default'}
            size="sm"
            onClick={() => {
              v = x
            }}
          >
            {x}
          </Button>
        ))}
      </Space>
    </Space>
  )
}

export function TimePickerLockExample() {
  let active = false
  return (
    <Space vertical>
      <Switch bind:value={active}>{t('提醒', 'Reminder')}</Switch>
      <TimePicker disabled={!active} defaultValue="08:15" />
    </Space>
  )
}

export function TimePickerSubmitExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('item').join(', ') || '—'
      }}
    >
      <TimePicker
        onUpdateValue={() => {
          result = ''
        }}
        name="item"
        seconds
        defaultValue="12:30:15"
      />
      <Button type="submit" size="sm">
        {t('提交', 'Submit')}
      </Button>
      <output>{result}</output>
    </Form>
  )
}

export function CascaderSearchExample() {
  const paths = [
    {
      label: 'Core',
      value: 'core',
      children: ['API', 'CLI', 'Runtime'].map((value) => ({ label: value, value })),
    },
    {
      label: 'UI',
      value: 'ui',
      children: ['Tabs', 'Table', 'Tree'].map((value) => ({ label: value, value })),
    },
  ]
  return <Cascader searchable options={paths} defaultValue={['ui']} />
}

export function CascaderClearExample() {
  const paths = [
    {
      label: 'Core',
      value: 'core',
      children: ['API', 'CLI', 'Runtime'].map((value) => ({ label: value, value })),
    },
    {
      label: 'UI',
      value: 'ui',
      children: ['Tabs', 'Table', 'Tree'].map((value) => ({ label: value, value })),
    },
  ]
  let path = ['ui', 'Tree']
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
      <Cascader clearable options={paths} bind:value={path} />
      <output>{path.join(' / ') || '—'}</output>
    </div>
  )
}

export function CascaderBlockExample() {
  const paths = [
    {
      label: 'Core',
      value: 'core',
      children: ['API', 'CLI', 'Runtime'].map((value) => ({ label: value, value })),
    },
    {
      label: 'UI',
      value: 'ui',
      children: ['Tabs', 'Table', 'Tree'].map((value) => ({ label: value, value })),
    },
  ]
  return (
    <Cascader
      options={paths.map((o) => ({ ...o, disabled: o.value === 'core' }))}
      placeholder={t('选择模块', 'Choose module')}
    />
  )
}

export function CascaderSizeExample() {
  const paths = [
    {
      label: 'Core',
      value: 'core',
      children: ['API', 'CLI', 'Runtime'].map((value) => ({ label: value, value })),
    },
    {
      label: 'UI',
      value: 'ui',
      children: ['Tabs', 'Table', 'Tree'].map((value) => ({ label: value, value })),
    },
  ]
  let small = true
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
      <Switch bind:value={small}>{t('紧凑', 'Compact')}</Switch>
      <Cascader options={paths} defaultValue={['core', 'API']} size={small ? 'sm' : 'lg'} />
    </div>
  )
}

export function CascaderSubmitExample() {
  const paths = [
    {
      label: 'Core',
      value: 'core',
      children: ['API', 'CLI', 'Runtime'].map((value) => ({ label: value, value })),
    },
    {
      label: 'UI',
      value: 'ui',
      children: ['Tabs', 'Table', 'Tree'].map((value) => ({ label: value, value })),
    },
  ]
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('item').join(' / ') || '—'
      }}
    >
      <Cascader
        onUpdateValue={() => {
          result = ''
        }}
        options={paths}
        placeholder={t('请选择路径', 'Select a path')}
        name="item"
        required
        clearable
      />
      <Button type="submit" size="sm">
        {t('提交', 'Submit')}
      </Button>
      <output>{result}</output>
    </Form>
  )
}

export function TransferAllExample() {
  const options = ['Core', 'UI', 'Motion'].map((value) => ({ label: value, value }))
  let picked: string[] = []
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
      <Transfer options={options} bind:value={picked} />
      <Space>
        <Button
          variant="default"
          size="sm"
          disabled={picked.length === options.length}
          onClick={() => {
            picked = options.map((o) => o.value)
          }}
        >
          {t('全部移入', 'Add all')}
        </Button>
        <Button
          variant="default"
          size="sm"
          disabled={!picked.length}
          onClick={() => {
            picked = []
          }}
        >
          {t('清空', 'Clear')}
        </Button>
      </Space>
    </div>
  )
}

export function TransferLimitExample() {
  let ids = ['UI']
  return (
    <Transfer
      value={ids}
      onUpdateValue={(v) => {
        ids = v
      }}
      options={['Core', 'UI', 'Motion']
        .map((value) => ({ label: value, value }))
        .map((o) => ({ ...o, disabled: ids.length >= 2 && !ids.includes(o.value) }))}
    />
  )
}

export function TransferTitlesExample() {
  let ids = ['UI']
  return (
    <Transfer
      options={['Core', 'UI', 'Motion'].map((value) => ({ label: value, value }))}
      bind:value={ids}
      titles={[t('可用 ', 'Pool ') + (3 - ids.length), t('启用 ', 'Active ') + ids.length]}
    />
  )
}

export function TransferSubmitExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('item').join(', ') || '—'
      }}
    >
      <Transfer
        onUpdateValue={() => {
          result = ''
        }}
        options={['Core', 'UI', 'Motion'].map((value) => ({ label: value, value }))}
        name="item"
        defaultValue={['Core']}
      />
      <Button type="submit" size="sm">
        {t('提交', 'Submit')}
      </Button>
      <output>{result}</output>
    </Form>
  )
}

export function AutoCompleteDomainExample() {
  let v = 'index'
  return (
    <AutoComplete
      label={t('文件名', 'File name')}
      items={['ts', 'tsx', 'css', 'json'].map((ext) => v.split('.')[0] + '.' + ext)}
      bind:value={v}
    />
  )
}

export function AutoCompleteRecentExample() {
  let q = ''
  let list = ['Select', 'Radio']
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
      <AutoComplete items={list} placeholder={t('搜索组件', 'Find components')} bind:value={q} />
      <Button
        variant="default"
        size="sm"
        disabled={!q.trim()}
        onClick={() => {
          list = [q.trim(), ...list.filter((s) => s !== q.trim())].slice(0, 5)
          q = ''
        }}
      >
        {t('保存搜索', 'Save search')}
      </Button>
    </div>
  )
}

export function AutoCompleteSourceExample() {
  let dev = true
  let q = ''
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
      <Switch
        value={dev}
        onUpdateValue={(v) => {
          dev = v
          q = ''
        }}
      >
        {t('开发工具', 'Dev tools')}
      </Switch>
      <AutoComplete
        bind:value={q}
        items={dev ? ['Vite', 'TypeScript'] : ['Figma', 'Sketch']}
        placeholder={dev ? 'Vite' : 'Figma'}
      />
    </div>
  )
}

export function AutoCompleteMatchExample() {
  const items = ['Beijing', 'Shanghai', 'Shenzhen']
  let v = ''
  let result = ''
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
      <AutoComplete placeholder="Shanghai" items={items} bind:value={v} />
      <Button
        disabled={!items.includes(v)}
        onClick={() => {
          result = v
        }}
      >
        {t('确认', 'Confirm')}
      </Button>
      <output>{result}</output>
    </div>
  )
}

export function AutoCompleteSubmitExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('item').join(', ') || '—'
      }}
    >
      <AutoComplete
        onUpdateValue={() => {
          result = ''
        }}
        name="item"
        required
        placeholder="UI"
        items={['UI', 'Core', 'Motion']}
      />
      <Button type="submit" size="sm">
        {t('提交', 'Submit')}
      </Button>
      <output>{result}</output>
    </Form>
  )
}

export function PinInputSixExample() {
  return <PinInput length={6} label={t('六位数字', 'Six digits')} />
}

export function PinInputClearExample() {
  let value = '23'
  return (
    <Space vertical>
      <PinInput bind:value={value} />
      <Button
        variant="default"
        size="sm"
        disabled={!value}
        onClick={() => {
          value = ''
        }}
      >
        {t('重填', 'Clear')}
      </Button>
    </Space>
  )
}

export function PinInputRevealExample() {
  let mask = true
  return (
    <Space vertical>
      <PinInput mask={mask} defaultValue="729" />
      <Switch bind:value={mask}>{t('隐藏数字', 'Mask digits')}</Switch>
    </Space>
  )
}

export function PinInputLengthExample() {
  let v = ''
  let done = false
  return (
    <Space vertical>
      <PinInput bind:value={v} disabled={done} />
      <Button
        disabled={v.length < 4}
        onClick={() => {
          if (done) v = ''
          done = !done
        }}
      >
        {done ? t('重新开始', 'Start over') : v.length + ' / 4'}
      </Button>
    </Space>
  )
}

export function PinInputSubmitExample() {
  let sent = false
  return (
    <Form
      onSubmit={() => {
        sent = true
      }}
    >
      <PinInput
        name="code"
        required
        onUpdateValue={() => {
          sent = false
        }}
      />
      <Button type="submit">{t('检查长度', 'Check length')}</Button>
      {sent && <Tag tone="success">{t('长度正确', 'Complete')}</Tag>}
    </Form>
  )
}

export function TagInputPasteExample() {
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
      <CopyButton text="UI, Core, UI, Motion" label={t('复制测试内容', 'Copy sample')} />
      <TagInput splitOnPaste max={6} placeholder={t('在此粘贴', 'Paste here')} />
    </div>
  )
}

export function TagInputFormatExample() {
  let tags = ['ui']
  return (
    <TagInput
      value={tags}
      onUpdateValue={(v) => {
        tags = [...new Set(v.map((x) => x.toLowerCase()))]
      }}
    />
  )
}

export function TagInputLockExample() {
  let lock = true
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
      <Switch bind:value={lock}>{t('锁定', 'Lock')}</Switch>
      <TagInput disabled={lock} defaultValue={['Core', 'Motion']} />
    </div>
  )
}

export function TagInputSubmitExample() {
  let result = ''
  return (
    <Form
      onSubmit={(data) => {
        result = data.getAll('item').join(', ') || '—'
      }}
    >
      <TagInput
        onUpdateValue={() => {
          result = ''
        }}
        name="item"
        required
        defaultValue={['Core']}
      />
      <Button type="submit" size="sm">
        {t('提交', 'Submit')}
      </Button>
      <output>{result}</output>
    </Form>
  )
}
