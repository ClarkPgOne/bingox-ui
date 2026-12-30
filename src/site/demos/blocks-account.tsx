import { t } from '../state'
import {
  Card,
  Result,
  Button,
  Form,
  Field,
  Input,
  Checkbox,
  Message,
  Space,
  PinInput,
} from '../../ui'
import MailIcon from '@bingox/ui/icons/mail'

export function RegisterBlockExample() {
  let name = '',
    email = '',
    created = ''
  let accepted = false
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <Card title={t('开通团队空间', 'Start a workspace')}>
        {created ? (
          <Result tone="success" title={created} detail={email}>
            <Button variant="default" onClick={() => (created = '')}>
              {t('修改资料', 'Edit details')}
            </Button>
          </Result>
        ) : (
          <Form
            onSubmit={() => {
              if (accepted) created = name.trim()
            }}
          >
            <Field label={t('团队名称', 'Team name')}>
              <Input name="team" required placeholder="Studio 26" bind:value={name} />
            </Field>
            <Field label={t('工作邮箱', 'Work email')}>
              <Input
                type="email"
                name="email"
                required
                placeholder="team@example.com"
                bind:value={email}
              />
            </Field>
            <Checkbox bind:value={accepted}>
              {t('同意示例服务条款', 'Accept the sample terms')}
            </Checkbox>
            <Button type="submit" block disabled={!name.trim() || !accepted}>
              {t('预览注册', 'Preview signup')}
            </Button>
          </Form>
        )}
      </Card>
    </div>
  )
}
export function RecoveryBlockExample() {
  let email = ''
  let sent = 0
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <Card title={t('找回账号', 'Recover account')}>
        {!sent ? (
          <Form onSubmit={() => (sent = 1)}>
            <Field label={t('注册邮箱', 'Account email')}>
              <Input
                type="email"
                name="email"
                required
                icon={MailIcon}
                bind:value={email}
                placeholder="alex@example.com"
              />
            </Field>
            <Button type="submit">{t('模拟发送链接', 'Simulate email')}</Button>
          </Form>
        ) : (
          <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
            <Message tone="success">
              {email + t(' · 模拟发送次数 ', ' · Simulated emails ') + sent}
            </Message>
            <Space>
              <Button variant="default" onClick={() => (sent = 0)}>
                {t('更换邮箱', 'Change email')}
              </Button>
              <Button disabled={sent >= 3} onClick={() => sent++}>
                {sent >= 3 ? t('达到演示上限', 'Demo limit reached') : t('再次发送', 'Resend')}
              </Button>
            </Space>
          </div>
        )}
      </Card>
    </div>
  )
}
export function VerificationBlockExample() {
  let pin = '',
    state = ''
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <Card title={t('确认邮箱', 'Confirm email')}>
        <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
          <span>{t('示例验证码为 2468', 'Demo code is 2468')}</span>
          <PinInput
            length={4}
            label={t('验证码', 'Code')}
            value={pin}
            onUpdateValue={(v) => {
              pin = v
              state = v.length === 4 ? (v === '2468' ? 'ok' : 'invalid') : ''
            }}
          />
          {state && (
            <Message tone={state === 'ok' ? 'success' : 'danger'}>
              {state === 'ok'
                ? t('验证通过', 'Verified')
                : t('验证码有误，请重试', 'Incorrect code. Try again.')}
            </Message>
          )}
          <Button
            variant="default"
            disabled={!pin}
            onClick={() => {
              pin = ''
              state = ''
            }}
          >
            {t('重新输入', 'Clear code')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
