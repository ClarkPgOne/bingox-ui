import {
  AutoComplete,
  Avatar,
  Button,
  Cascader,
  Checkbox,
  CheckboxGroup,
  ColorPicker,
  CopyButton,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  Message,
  PinInput,
  Radio,
  Rate,
  Select,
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
import { BellIcon, CheckIcon, MailIcon, PlusIcon, SearchIcon } from '@bingox/ui/icons'
import { t } from '../state'

export function InputDemo1Example() {
  return (
    <Space vertical gap={14}>
      <Input placeholder={t('默认边框', 'Default')} />
      <Input variant="filled" placeholder={t('填充背景', 'Filled')} />
      <Input variant="plain" placeholder={t('无边框', 'Borderless')} />
    </Space>
  )
}

export function InputDemo2Example() {
  return (
    <Space vertical>
      <Input size="sm" placeholder={t('小号', 'Small')} />
      <Input placeholder={t('中号', 'Medium')} />
      <Input size="lg" placeholder={t('大号', 'Large')} />
    </Space>
  )
}

export function InputDemo3Example() {
  let query = 'BX'
  const projects = ['BX Studio', 'BX UI', 'Core']
  return (
    <Space vertical>
      <Input
        icon={SearchIcon}
        clearable
        bind:value={query}
        placeholder={t('搜索项目', 'Search projects')}
      />
      <output>
        {projects.filter((item) => item.toLowerCase().includes(query.toLowerCase())).join(' · ') ||
          t('没有结果', 'No results')}
      </output>
    </Space>
  )
}

export function InputDemo4Example() {
  return (
    <Input
      type="password"
      revealable
      autocomplete="new-password"
      placeholder={t('请输入密码', 'Enter a password')}
    />
  )
}

export function InputDemo5Example() {
  return (
    <Space vertical gap={14}>
      <Input prefix="https://" placeholder="bingox" suffix=".dev" />
      <Input label={t('人民币金额', 'Amount in CNY')} prefix="¥" defaultValue="199" suffix="CNY" />
    </Space>
  )
}

export function InputDemo6Example() {
  return (
    <Input
      clearable
      maxLength={16}
      showCount
      placeholder={t('项目名', 'Project name')}
      defaultValue="BingoX UI"
    />
  )
}

export function InputDemo7Example() {
  let name = 'BX'
  return (
    <Space vertical>
      <Input
        bind:value={name}
        invalid={name.trim().length < 3}
        label={t('项目名', 'Project name')}
      />
      {name.trim().length < 3 ? (
        <Message tone="danger">{t('至少输入 3 个字符', 'Enter at least 3 characters')}</Message>
      ) : (
        <Message>{t('名称可用', 'Valid name')}</Message>
      )}
      <Input label={t('项目编号', 'Project ID')} disabled defaultValue="ID  #0841" />
    </Space>
  )
}

export function SelectDemo1Example() {
  return (
    <Select
      searchable
      label={t('技术栈', 'Stack')}
      options={[
        { label: 'BingoX', value: 'bx', group: t('框架', 'Framework') },
        { label: 'TypeScript', value: 'ts', group: t('语言', 'Language') },
        { label: 'JavaScript', value: 'js', group: t('语言', 'Language') },
      ]}
    />
  )
}

export function SelectDemo2Example() {
  return (
    <Select
      label={t('负责人', 'Owner')}
      options={['Lin', 'Jo', 'An'].map((value) => ({ value, label: value }))}
      renderOption={(item) => (
        <Space>
          <Avatar name={item.label} size={24} />
          {item.label}
        </Space>
      )}
    />
  )
}

export function SelectDemo3Example() {
  const options = ['TypeScript', 'JavaScript', 'CSS'].map((value) => ({ label: value, value }))
  return (
    <div style={{ width: 'min(304px,100%)', display: 'grid', gap: '12px' }}>
      <Select label={t('小号', 'Small')} options={options} size="sm" />
      <Select label={t('中号', 'Medium')} options={options} defaultValue="JavaScript" />
      <Select label={t('大号', 'Large')} options={options} defaultValue="CSS" size="lg" />
    </div>
  )
}

export function SelectDemo4Example() {
  let group = 'ui'
  let current = ''
  const categories = [
    { label: t('组件', 'Components'), value: 'ui' },
    { label: t('图标', 'Icons'), value: 'icon' },
  ]
  return (
    <div style={{ width: 'min(304px,100%)', display: 'grid', gap: '12px' }}>
      <Select
        label={t('类型', 'Type')}
        value={group}
        options={categories}
        onUpdateValue={(next) => {
          group = next
          current = ''
        }}
      />
      <Select
        bind:value={current}
        label={t('名称', 'Name')}
        placeholder={t('请选择', 'Choose an item')}
        options={(group === 'ui' ? ['Button', 'Input'] : ['star', 'user']).map((value) => ({
          value,
          label: value,
        }))}
      />
    </div>
  )
}

export function SelectDemo5Example() {
  return (
    <div style={{ width: 'min(304px,100%)', display: 'grid', gap: '12px' }}>
      <Select
        disabled
        label={t('禁用', 'Disabled')}
        options={['TypeScript', 'JavaScript', 'CSS'].map((value) => ({ label: value, value }))}
      />
      <Select
        label={t('空列表', 'Empty list')}
        placeholder={t('选择仓库', 'Repository')}
        options={[]}
        emptyText={t('还没有仓库', 'No repositories')}
      />
    </div>
  )
}

export function CheckboxDemo1Example() {
  let a = true
  let b = false
  return (
    <Space vertical>
      <Checkbox
        value={a && b}
        indeterminate={[a, b].filter(Boolean).length === 1}
        onUpdateValue={(next) => {
          a = next
          b = next
        }}
      >
        {t('全选', 'All')}
      </Checkbox>
      <Divider />
      <Space>
        <Checkbox bind:value={a}>UI</Checkbox>
        <Checkbox bind:value={b}>API</Checkbox>
      </Space>
    </Space>
  )
}

export function CheckboxDemo2Example() {
  return (
    <Space>
      <Checkbox card defaultValue>
        <MailIcon /> {t('邮件', 'Mail')}
      </Checkbox>
      <Checkbox card>
        <BellIcon /> {t('推送', 'Push')}
      </Checkbox>
    </Space>
  )
}

export function CheckboxDemo3Example() {
  return (
    <Space vertical>
      <Checkbox disabled defaultValue>
        {t('读取', 'Read')}
      </Checkbox>
      <Checkbox defaultValue>{t('编辑', 'Edit')}</Checkbox>
      <Checkbox disabled>{t('删除', 'Delete')}</Checkbox>
    </Space>
  )
}

export function RadioDemo1Example() {
  return (
    <Radio
      variant="button"
      name="period"
      defaultValue="month"
      options={[
        { label: t('每月', 'Monthly'), value: 'month' },
        { label: t('每年', 'Yearly'), value: 'year' },
      ]}
    />
  )
}

export function RadioDemo2Example() {
  let plan = 'month'
  return (
    <Space vertical>
      <Radio
        variant="card"
        bind:value={plan}
        name="plan"
        options={[
          { label: t('每月', 'Monthly'), value: 'month' },
          { label: t('每年', 'Yearly'), value: 'year' },
        ]}
      />
      <Typography variant="heading">{plan === 'month' ? '¥ 12' : '¥ 99'}</Typography>
    </Space>
  )
}

export function RadioDemo3Example() {
  return (
    <Radio
      vertical
      name="access"
      defaultValue="private"
      options={[
        { label: t('仅自己', 'Private'), value: 'private' },
        { label: t('团队内', 'Team'), value: 'team' },
        { label: t('公开', 'Public'), value: 'public', disabled: true },
      ]}
    />
  )
}

export function SwitchDemo1Example() {
  return (
    <Space gap={20}>
      <Switch size="sm" defaultValue label={t('小号', 'Small')} />
      <Switch defaultValue label={t('中号', 'Medium')} />
      <Switch size="lg" defaultValue label={t('大号', 'Large')} />
    </Space>
  )
}

export function SwitchDemo2Example() {
  return (
    <Space vertical gap={16}>
      <Switch
        checkedText={t('开', 'On')}
        uncheckedText={t('关', 'Off')}
        label={t('声音', 'Audio')}
        defaultValue
      />
      <Switch icon={CheckIcon}>{t('自动更新', 'Auto update')}</Switch>
    </Space>
  )
}

export function SwitchDemo3Example() {
  let busy = false
  let on = false
  function update(next: boolean) {
    busy = true
    setTimeout(() => {
      on = next
      busy = false
    }, 700)
  }
  return (
    <Space vertical>
      <Switch value={on} onUpdateValue={update} loading={busy}>
        {busy ? t('保存中', 'Saving') : t('云同步', 'Cloud sync')}
      </Switch>
      <Switch disabled defaultValue>
        {t('强制更新', 'Mandatory updates')}
      </Switch>
    </Space>
  )
}

export function SwitchDemo4Example() {
  let notify = true
  return (
    <Space vertical>
      <Switch bind:value={notify}>{t('允许通知', 'Allow notifications')}</Switch>
      <Divider />
      <Checkbox disabled={!notify} defaultValue>
        {t('邮件提醒', 'Email reminders')}
      </Checkbox>
      <Checkbox disabled={!notify}>{t('桌面提醒', 'Desktop reminders')}</Checkbox>
    </Space>
  )
}

export function FormDemo1Example() {
  let ready = false
  return (
    <Form
      onSubmit={() => (ready = true)}
      validationMessage={() => t('请填写邮箱和密码', 'Provide an email and password')}
    >
      <Input
        name="email"
        type="email"
        required
        icon={MailIcon}
        placeholder={t('邮箱', 'Email')}
        onUpdateValue={() => (ready = false)}
      />
      <Input
        name="password"
        type="password"
        revealable
        required
        placeholder={t('密码', 'Password')}
        onUpdateValue={() => (ready = false)}
      />
      <Button type="submit" block>
        {t('登录', 'Sign in')}
      </Button>
      {ready && <Message>{t('本地校验通过', 'Local validation passed')}</Message>}
    </Form>
  )
}

export function FormDemo2Example() {
  let picked = ''
  return (
    <Form onSubmit={(data) => (picked = data.getAll('format').join(', ') || t('未选择', 'None'))}>
      <Space>
        {['SVG', 'PNG', 'PDF'].map((value) => (
          <Checkbox
            onUpdateValue={() => {
              picked = ''
            }}
            name="format"
            inputValue={value}
          >
            {value}
          </Checkbox>
        ))}
      </Space>
      <Button type="submit">{t('选择格式', 'Choose formats')}</Button>
      <output>{picked}</output>
    </Form>
  )
}

export function FormDemo3Example() {
  let notify = false
  let saved = ''
  return (
    <Form onSubmit={(data) => (saved = String(data.get('email') ?? t('已关闭', 'Disabled')))}>
      <Switch
        value={notify}
        onUpdateValue={(v) => {
          notify = v
          saved = ''
        }}
      >
        {t('订阅周报', 'Subscribe to weekly updates')}
      </Switch>
      {notify && (
        <Input
          onUpdateValue={() => {
            saved = ''
          }}
          type="email"
          name="email"
          placeholder={t('邮箱', 'Email')}
          required
        />
      )}
      <Button type="submit">{t('保存', 'Save')}</Button>
      <output>{saved}</output>
    </Form>
  )
}

export function TextareaExample() {
  return <Textarea rows={2} placeholder={t('输入备注', 'Write a note')} />
}

export function TextareaDemo2Example() {
  return <Textarea maxLength={120} showCount defaultValue="BingoX" label={t('简介', 'About')} />
}

export function TextareaDemo3Example() {
  let note = ''
  return (
    <Space vertical>
      <Textarea rows={3} bind:value={note} placeholder={t('输入文本', 'Write text')} />
      <output>{note}</output>
    </Space>
  )
}

export function TextareaDemo4Example() {
  return (
    <Textarea
      rows={2}
      resize={false}
      defaultValue={t('已归档', 'Archived')}
      disabled
      label={t('备注', 'Note')}
    />
  )
}

export function InputNumberExample() {
  return <InputNumber min={1} max={10} defaultValue={3} />
}

export function InputNumberDemo2Example() {
  return <InputNumber min={0} step={0.5} suffix="kg" defaultValue={2.5} />
}

export function InputNumberDemo3Example() {
  let n = 2
  return (
    <Space>
      <InputNumber min={1} max={20} bind:value={n} />
      <output>¥{n * 18}</output>
    </Space>
  )
}

export function InputNumberDemo4Example() {
  return <InputNumber controls={false} defaultValue={24} suffix="px" />
}

export function SliderExample() {
  return <Slider defaultValue={64} unit="%" />
}

export function SliderDemo2Example() {
  return <Slider min={10} max={90} step={10} defaultValue={30} unit="px" />
}

export function SliderDemo3Example() {
  let level = 42
  return (
    <div style={{ width: '100%', display: 'grid', gap: '16px' }}>
      <Slider bind:value={level} showValue={false} />
      <InputNumber min={0} max={100} bind:value={level} />
    </div>
  )
}

export function SliderDemo4Example() {
  return <Slider disabled defaultValue={50} showValue={false} />
}

export function RateExample() {
  return <Rate defaultValue={4} />
}

export function RateDemo2Example() {
  let score = 3
  return (
    <Space>
      <Rate heart bind:value={score} />
      <output>{score} / 5</output>
    </Space>
  )
}

export function RateDemo3Example() {
  return <Rate readOnly defaultValue={7} count={10} />
}

export function UploadExample() {
  return <Upload label={t('选择附件', 'Add attachment')} />
}

export function UploadDemo2Example() {
  let count = 0
  return (
    <Space vertical>
      <Upload
        dropzone
        multiple
        accept="image/*"
        label={t('点击或拖入图片', 'Choose or drop images')}
        onFiles={(files) => (count = files.length)}
      />
      <output>
        {count} / {t('张图片', 'images')}
      </output>
    </Space>
  )
}

export function UploadDemo3Example() {
  let name = ''
  return (
    <Form onSubmit={(data) => (name = (data.get('resume') as File).name)}>
      <Upload
        onFiles={() => {
          name = ''
        }}
        name="resume"
        required
        accept=".pdf"
        label={t('选择 PDF', 'Choose PDF')}
      />
      <Button type="submit">{t('检查', 'Check')}</Button>
      <output>{name}</output>
    </Form>
  )
}

export function CheckboxGroupExample() {
  return (
    <CheckboxGroup
      options={[
        { label: t('设计', 'Design'), value: 'a' },
        { label: t('开发', 'Dev'), value: 'b' },
        { label: t('测试', 'QA'), value: 'c' },
      ]}
      defaultValue={['a', 'c']}
    />
  )
}

export function CheckboxGroupDemo2Example() {
  let roles = ['b']
  return (
    <Space vertical>
      <CheckboxGroup
        selectAll
        bind:value={roles}
        options={[
          { label: t('设计', 'Design'), value: 'a' },
          { label: t('开发', 'Dev'), value: 'b' },
          { label: t('测试', 'QA'), value: 'c' },
        ]}
      />
      <output>{roles.length} / 3</output>
    </Space>
  )
}

export function CheckboxGroupDemo3Example() {
  return (
    <CheckboxGroup
      vertical
      card
      options={[
        { label: t('设计', 'Design'), value: 'a' },
        { label: t('开发', 'Dev'), value: 'b' },
        { label: t('测试', 'QA'), value: 'c' },
      ]}
      defaultValue={['a']}
    />
  )
}

export function ColorPickerExample() {
  return <ColorPicker />
}

export function ColorPickerDemo2Example() {
  return <ColorPicker colors={['#172133', '#1d5ecb', '#6195de']} custom={false} />
}

export function ColorPickerDemo3Example() {
  let color = '#1d5ecb'
  return (
    <Space vertical>
      <ColorPicker bind:value={color} />
      <Space>
        <span
          aria-hidden="true"
          style={{
            display: 'inline-block',
            width: '18px',
            height: '18px',
            borderRadius: '4px',
            backgroundColor: color,
            border: '1px solid var(--bx-stroke)',
          }}
        />
        <output>{color}</output>
      </Space>
    </Space>
  )
}

export function DatePickerExample() {
  return <DatePicker label={t('日期', 'Date')} />
}

export function DatePickerDemo2Example() {
  return <DatePicker defaultValue="2027-03-12" min="2027-03-06" max="2027-03-26" clearable />
}

export function DatePickerDemo3Example() {
  let day = '2027-06-08'
  return (
    <Space vertical>
      <DatePicker weekStart={0} bind:value={day} clearable />
      <output>{day}</output>
    </Space>
  )
}

export function TimePickerExample() {
  return <TimePicker defaultValue="09:30" />
}

export function TimePickerDemo2Example() {
  return <TimePicker seconds defaultValue="12:35:18" />
}

export function TimePickerDemo3Example() {
  let time = '14:00'
  return (
    <Space vertical>
      <TimePicker minuteStep={15} bind:value={time} />
      <output>{time}</output>
    </Space>
  )
}

export function CascaderExample() {
  return (
    <Cascader
      options={[
        {
          label: t('浙江', 'Zhejiang'),
          value: 'zj',
          children: [
            { label: t('杭州', 'Hangzhou'), value: 'hz' },
            { label: t('宁波', 'Ningbo'), value: 'nb' },
          ],
        },
        {
          label: t('广东', 'Guangdong'),
          value: 'gd',
          children: [
            { label: t('广州', 'Guangzhou'), value: 'gz' },
            { label: t('深圳', 'Shenzhen'), value: 'sz' },
          ],
        },
      ]}
      defaultValue={['zj', 'hz']}
    />
  )
}

export function CascaderDemo2Example() {
  let path: string[] = []
  return (
    <Space vertical>
      <Cascader
        clearable
        bind:value={path}
        options={[
          {
            label: t('浙江', 'Zhejiang'),
            value: 'zj',
            children: [
              { label: t('杭州', 'Hangzhou'), value: 'hz' },
              { label: t('宁波', 'Ningbo'), value: 'nb' },
            ],
          },
          {
            label: t('广东', 'Guangdong'),
            value: 'gd',
            children: [
              { label: t('广州', 'Guangzhou'), value: 'gz' },
              { label: t('深圳', 'Shenzhen'), value: 'sz' },
            ],
          },
        ]}
      />
      <output>
        {path.length
          ? path.join(' / ')
          : t('选择省份后可选择城市', 'Choose a province, then a city')}
      </output>
    </Space>
  )
}

export function CascaderDemo3Example() {
  return (
    <Cascader
      options={[
        {
          label: 'BingoX',
          value: 'bx',
          children: [
            {
              label: t('浙江', 'Zhejiang'),
              value: 'zj',
              children: [
                { label: t('杭州', 'Hangzhou'), value: 'hz' },
                { label: t('宁波', 'Ningbo'), value: 'nb' },
              ],
            },
            {
              label: t('广东', 'Guangdong'),
              value: 'gd',
              children: [
                { label: t('广州', 'Guangzhou'), value: 'gz' },
                { label: t('深圳', 'Shenzhen'), value: 'sz' },
              ],
            },
          ],
        },
      ]}
      defaultValue={['bx', 'gd']}
    />
  )
}

export function TransferExample() {
  return (
    <Transfer
      options={[
        { label: t('设计', 'Design'), value: 'a' },
        { label: t('开发', 'Dev'), value: 'b' },
        { label: t('测试', 'QA'), value: 'c' },
      ]}
      defaultValue={['b']}
    />
  )
}

export function TransferDemo2Example() {
  let teams = ['b']
  return (
    <Space vertical>
      <Transfer
        options={[
          { label: t('设计', 'Design'), value: 'a' },
          { label: t('开发', 'Dev'), value: 'b' },
          { label: t('测试', 'QA'), value: 'c' },
        ]}
        bind:value={teams}
      />
      <output>{teams.length} / 3</output>
    </Space>
  )
}

export function TransferDemo3Example() {
  return (
    <Transfer
      titles={['Backlog', 'Sprint']}
      options={[
        { label: 'Menu', value: 'm' },
        { label: 'Input', value: 'i', disabled: true },
      ]}
      defaultValue={['i']}
    />
  )
}

export function AutoCompleteExample() {
  return (
    <AutoComplete
      items={['BingoX', 'BingoX UI', 'BingoX Motion']}
      placeholder={t('搜索项目', 'Find project')}
    />
  )
}

export function AutoCompleteDemo2Example() {
  let user = ''
  return (
    <AutoComplete
      bind:value={user}
      items={['example.org', 'example.com'].map(
        (domain) => (user.split('@')[0] || 'team') + '@' + domain,
      )}
      placeholder={t('输入邮箱', 'Email')}
    />
  )
}

export function AutoCompleteDemo3Example() {
  return (
    <AutoComplete
      items={['Input', 'Icon', 'Image', 'InputNumber']}
      limit={2}
      defaultValue="I"
      label={t('查找组件', 'Find component')}
    />
  )
}

export function PinInputExample() {
  return <PinInput />
}

export function PinInputDemo2Example() {
  return <PinInput length={6} mask />
}

export function PinInputDemo3Example() {
  let done = false
  return (
    <Space vertical>
      <PinInput length={5} onUpdateValue={(v) => (done = v.length === 5)} />
      {done && <Tag tone="success">{t('输入完成', 'Complete')}</Tag>}
    </Space>
  )
}

export function TagInputExample() {
  return <TagInput defaultValue={['UI', 'TS']} />
}

export function TagInputDemo2Example() {
  return <TagInput max={3} defaultValue={['BingoX']} placeholder={t('回车添加', 'Press Enter')} />
}

export function TagInputDemo3Example() {
  let tags = ['BingoX', 'Design']
  return (
    <Space vertical>
      <TagInput bind:value={tags} />
      <Button variant="default" onClick={() => (tags = [])}>
        {t('清空', 'Clear')}
      </Button>
    </Space>
  )
}

export function DatePickerRangeExample() {
  let from = '2027-04-12'
  let until = '2027-04-15'
  return (
    <Space gap={16}>
      <div style={{ display: 'grid', gap: '6px' }}>
        <Typography variant="muted">{t('开始日期', 'Start date')}</Typography>
        <DatePicker label={t('开始日期', 'Start date')} bind:value={from} max={until} />
      </div>
      <div style={{ display: 'grid', gap: '6px' }}>
        <Typography variant="muted">{t('结束日期', 'End date')}</Typography>
        <DatePicker label={t('结束日期', 'End date')} bind:value={until} min={from} />
      </div>
    </Space>
  )
}

export function TimePickerScheduleExample() {
  let from = '09:00'
  let to = '18:30'
  return (
    <Space vertical gap={12}>
      <TimePicker label={t('开门', 'Opening time')} minuteStep={30} bind:value={from} />
      <TimePicker label={t('关门', 'Closing time')} minuteStep={30} bind:value={to} />
      {from >= to ? (
        <Message tone="warning">{t('结束时间应晚于开始时间', 'End time must be later')}</Message>
      ) : (
        <Tag tone="success">
          {from} – {to}
        </Tag>
      )}
    </Space>
  )
}

export function RateSurveyExample() {
  let stars = 0
  return (
    <Space vertical gap={14}>
      <Rate bind:value={stars} />
      {stars === 0 ? (
        <Typography variant="muted">{t('体验如何？', 'How was it?')}</Typography>
      ) : stars < 4 ? (
        <Textarea rows={2} placeholder={t('哪里还可以改进？', 'What could be better?')} />
      ) : (
        <Message>{t('谢谢你的评价', 'Thanks for your feedback')}</Message>
      )}
    </Space>
  )
}

export function SliderPreviewExample() {
  let radius = 12
  return (
    <Space vertical gap={18}>
      <div
        style={{
          width: '84px',
          height: '84px',
          background: 'var(--bx-primary)',
          borderRadius: radius + 'px',
        }}
      />
      <Slider unit="px" label={t('圆角', 'Radius')} min={0} max={42} bind:value={radius} />
    </Space>
  )
}

export function ColorPickerPreviewExample() {
  let color = '#1d5ecb'
  return (
    <Space vertical gap={16}>
      <div style={{ background: color, width: '100%', height: '64px', borderRadius: '8px' }} />
      <ColorPicker bind:value={color} />
      <Space>
        <Typography variant="code">{color}</Typography>
        <CopyButton text={color} iconOnly />
      </Space>
    </Space>
  )
}

export function TransferFilterExample() {
  const modules = ['Table', 'Tabs', 'Tree', 'Tag', 'Input', 'Select']
  let selected = ['Tabs']
  let query = ''
  return (
    <div style={{ width: '100%', display: 'grid', gap: '12px' }}>
      <Input
        clearable
        placeholder={t('筛选可选组件', 'Filter available components')}
        bind:value={query}
        icon={SearchIcon}
      />
      <Transfer
        bind:value={selected}
        options={modules
          .filter(
            (name) => selected.includes(name) || name.toLowerCase().includes(query.toLowerCase()),
          )
          .map((value) => ({ label: value, value }))}
      />
    </div>
  )
}

export function UploadSizeExample() {
  let bytes = 0
  return (
    <Space vertical gap={12}>
      <Upload
        label={t('选择文件，最大 2 MB', 'Choose file, up to 2 MB')}
        onFiles={(files) => (bytes = files[0]?.size ?? 0)}
      />
      {bytes > 2097152 ? (
        <Message tone="danger">{t('文件超过 2 MB', 'File exceeds 2 MB')}</Message>
      ) : (
        bytes > 0 && <Tag tone="success">{Math.ceil(bytes / 1024)} KB</Tag>
      )}
    </Space>
  )
}

export function FormBookingExample() {
  let saved = ''
  return (
    <Form
      validationMessage={() => t('请选择预约日期', 'Select a date')}
      onSubmit={(values) =>
        (saved = String(values.get('day')) + ' · ' + String(values.get('hour')))
      }
    >
      <DatePicker
        name="day"
        clearable
        required
        label={t('日期', 'Date')}
        onUpdateValue={() => (saved = '')}
      />
      <TimePicker
        name="hour"
        minuteStep={30}
        defaultValue="10:00"
        onUpdateValue={() => (saved = '')}
      />
      <Button type="submit">{t('确认时间', 'Confirm time')}</Button>
      {saved && <Message>{saved}</Message>}
    </Form>
  )
}

export function TagInputPresetsExample() {
  const all = ['UX', 'TS', 'UI', 'CSS']
  let selected = ['UX']
  return (
    <div style={{ width: 'min(340px,100%)', display: 'grid', gap: '12px' }}>
      <TagInput bind:value={selected} />
      <Space>
        {all.map((item) => (
          <Button
            size="sm"
            icon={PlusIcon}
            variant="soft"
            disabled={selected.includes(item)}
            onClick={() => (selected = [...selected, item])}
          >
            {item}
          </Button>
        ))}
      </Space>
    </div>
  )
}
