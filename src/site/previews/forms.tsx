import {
  LoginForm,
  RegisterForm,
  Dialog,
  Button,
  PasswordStrength,
  Checkbox,
  CheckboxGroup,
  ColorPicker,
  DatePicker,
  Input,
  InputNumber,
  PinInput,
  Radio,
  Rate,
  Select,
  Slider,
  Space,
  Switch,
  TagInput,
  Textarea,
  Upload,
} from '../../ui'
import { BellIcon, BoxIcon, FolderIcon, MailIcon, PinIcon } from '@bingox/ui/icons'
import { t } from '../state'

export function SwitchPreview() {
  return (
    <div class="preview-settings">
      <Switch defaultValue icon={BellIcon}>
        {t('消息提醒', 'Notifications')}
      </Switch>
      <Switch icon={MailIcon}>{t('邮件订阅', 'Email updates')}</Switch>
    </div>
  )
}
export function InputPreview() {
  return (
    <div class="preview-field">
      <span>{t('项目名称', 'Project name')}</span>
      <Input
        icon={FolderIcon}
        defaultValue="BingoX UI"
        label={t('项目名称', 'Project name')}
        clearable
        placeholder={t('输入项目名称', 'Enter a project name')}
      />
    </div>
  )
}
export function SelectPreview() {
  return (
    <div class="preview-field">
      <span>{t('所在城市', 'City')}</span>
      <Select
        label={t('所在城市', 'City')}
        icon={PinIcon}
        searchable
        clearable
        placeholder={t('选择城市', 'Choose a city')}
        defaultValue="sh"
        options={[
          { label: t('北京', 'Beijing'), value: 'bj' },
          { label: t('上海', 'Shanghai'), value: 'sh' },
          { label: t('广州', 'Guangzhou'), value: 'gz' },
          { label: t('杭州', 'Hangzhou'), value: 'hz' },
        ]}
      />
    </div>
  )
}
export function CheckboxPreview() {
  return (
    <Space gap={18}>
      <Checkbox defaultValue>{t('邮件', 'Email')}</Checkbox>
      <Checkbox defaultValue>{t('短信', 'SMS')}</Checkbox>
      <Checkbox>{t('推送', 'Push')}</Checkbox>
    </Space>
  )
}
export function RadioPreview() {
  return (
    <Radio
      name="preview-delivery"
      label={t('配送方式', 'Delivery method')}
      defaultValue="standard"
      options={[
        { label: t('普通快递', 'Standard'), value: 'standard' },
        { label: t('加急', 'Express'), value: 'fast' },
        { label: t('自提', 'Pickup'), value: 'pickup' },
      ]}
    />
  )
}
export function CheckboxGroupPreview() {
  return (
    <CheckboxGroup
      label={t('文件权限', 'Permissions')}
      selectAll
      defaultValue={['read', 'write']}
      options={[
        { label: t('查看', 'Read'), value: 'read' },
        { label: t('编辑', 'Edit'), value: 'write' },
        { label: t('分享', 'Share'), value: 'share' },
      ]}
    />
  )
}
export function TextareaPreview() {
  return (
    <Textarea
      label={t('备注', 'Note')}
      placeholder={t('输入备注', 'Add a note')}
      defaultValue={t('更新组件文档', 'Update component docs')}
      rows={2}
      resize={false}
      maxLength={80}
      showCount
    />
  )
}
export function InputNumberPreview() {
  let qty = 2
  return (
    <div class="preview-stack">
      <InputNumber label={t('数量', 'Quantity')} min={1} max={99} bind:value={qty} />
      <output>
        {t('单价 ¥16 · 小计', '¥16 each · Total')} ¥ {(qty * 16).toFixed(2)}
      </output>
    </div>
  )
}
export function SliderPreview() {
  let size = 30
  return (
    <div class="preview-stack">
      <span class="preview-resize">
        <BoxIcon size={size} />
      </span>
      <Slider
        label={t('图标尺寸', 'Icon size')}
        min={14}
        max={48}
        step={2}
        bind:value={size}
        unit="px"
      />
    </div>
  )
}
export function RatePreview() {
  let score = 4
  return (
    <Space gap={12}>
      <Rate bind:value={score} />
      <output>{score} / 5</output>
    </Space>
  )
}
export function UploadPreview() {
  return <Upload dropzone multiple label={t('点击选择或拖入文件', 'Choose or drop files')} />
}
export function ColorPickerPreview() {
  let hex = '#1d5ecb'
  return (
    <div class="preview-stack">
      <ColorPicker bind:value={hex} />
      <output>
        <code>{hex.toUpperCase()}</code>
      </output>
    </div>
  )
}
export function DatePickerPreview() {
  return <DatePicker label={t('日期', 'Date')} defaultValue="2027-03-16" clearable />
}
export function PinInputPreview() {
  return <PinInput length={4} defaultValue="28" label={t('四位数字', 'Four digits')} />
}
export function TagInputPreview() {
  return <TagInput defaultValue={['UI', 'TS']} placeholder={t('新标签', 'New tag')} />
}

export function PasswordStrengthPreview() {
  return (
    <div class="preview-field">
      <PasswordStrength value="Example2026" />
    </div>
  )
}

export function LoginFormPreview() {
  let open = false
  const label = () => t('登录', 'Sign in')
  return (
    <div class="preview-field">
      <Button onClick={() => (open = true)}>{label()}</Button>
      <Dialog title={label()} open={open} onUpdateOpen={(v) => (open = v)}>
        {open && <LoginForm onSubmit={() => (open = false)} />}
      </Dialog>
    </div>
  )
}

export function RegisterFormPreview() {
  let open = false
  const label = () => t('注册', 'Create account')
  return (
    <div class="preview-field">
      <Button onClick={() => (open = true)}>{label()}</Button>
      <Dialog title={label()} open={open} onUpdateOpen={(v) => (open = v)}>
        {open && <RegisterForm onSubmit={() => (open = false)} />}
      </Dialog>
    </div>
  )
}
