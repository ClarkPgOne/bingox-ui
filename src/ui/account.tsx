import { derived, effect, nextTick, onCleanup, type Child } from 'bingox'
import { Button } from './basic'
import { useText } from './config'
import { PinInput } from './fields'
import {
  createForm,
  Field,
  Form,
  Input,
  type FieldProps,
  type FormController,
  type Model,
} from './forms'
import { bindModelReset, onFormReset, syncForm, useValueModel } from './model'
import { Segmented } from './routes'
import { Progress } from './status'

// Advisory only. Never use the meter to decide which credentials a service accepts.
function estimate(value: string, minimum: number) {
  if (value.length < minimum || new Set(value).size < 5) return 1
  const groups = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9]/].filter((re) => re.test(value))
  return value.length >= 16 && (groups.length >= 3 || new Set(value).size >= 10) ? 3 : 2
}

export function PasswordStrength(p: {
  value: string
  minLength?: number
  label?: string
  score?: (value: string) => 1 | 2 | 3
}) {
  const t = useText()
  const level = derived(() => p.score?.(p.value) ?? estimate(p.value, p.minLength ?? 8))
  return (
    <Progress
      label={p.label ?? t('密码强度', 'Password strength')}
      value={p.value ? level : 0}
      max={3}
      thickness={4}
      tone={level === 1 ? 'danger' : level === 2 ? 'warning' : 'success'}
      format={() =>
        !p.value
          ? ''
          : level === 1
            ? t('强度较弱', 'Weak')
            : level === 2
              ? t('强度一般', 'Fair')
              : t('强度较高', 'Strong')
      }
    />
  )
}

export function PasswordInput(
  p: Model<string> &
    FieldProps & {
      autocomplete?: 'current-password' | 'new-password'
      minLength?: number
      maxLength?: number
      revealable?: boolean
      readOnly?: boolean
      invalid?: boolean
      strength?: boolean
      help?: string
      placeholder?: string
      size?: 'sm' | 'md' | 'lg'
    },
) {
  const t = useText()
  const model = useValueModel(p, p.defaultValue ?? '')
  const label = derived(() => p.label ?? t('密码', 'Password'))
  return (
    <Field label={label} required={p.required} help={p.help}>
      <Input
        type="password"
        label={label}
        name={p.name}
        required={p.required}
        revealable={p.revealable ?? true}
        autocomplete={p.autocomplete ?? 'current-password'}
        minLength={p.minLength}
        maxLength={p.maxLength}
        disabled={p.disabled}
        readOnly={p.readOnly}
        placeholder={p.placeholder}
        invalid={p.invalid}
        size={p.size}
        value={model.value}
        onUpdateValue={(v) => (model.value = v)}
      />
      <div hidden={!p.strength || !model.value} ref={(el) => bindModelReset(el, model)}>
        {p.strength && <PasswordStrength value={model.value} minLength={p.minLength} />}
      </div>
    </Field>
  )
}

export function VerificationCode(
  p: Model<string> &
    FieldProps & {
      length?: number
      scope?: string
      cooldown?: number
      onSend: (signal: AbortSignal) => Promise<boolean | void> | boolean | void
      onError?: (error: unknown) => void
      onClear?: () => void
      onComplete?: (code: string) => void
      sendLabel?: string
      resendLabel?: string
    },
) {
  const t = useText()
  const model = useValueModel(p, p.defaultValue ?? '')
  let pending = false,
    sent = false,
    failed = false,
    remaining = 0
  const state: {
    scope?: string
    request?: AbortController
    timer?: ReturnType<typeof setInterval>
    disposed?: boolean
  } = { scope: p.scope }
  function clear(reset = false) {
    state.request?.abort()
    clearInterval(state.timer)
    pending = sent = failed = false
    remaining = 0
    if (reset) model.reset()
    else model.value = ''
    p.onClear?.()
  }
  function reconcile() {
    if (state.scope === p.scope) return
    state.scope = p.scope
    clear()
  }
  effect(reconcile)
  onCleanup(() => {
    state.disposed = true
    state.request?.abort()
    clearInterval(state.timer)
  })
  function countdown() {
    const seconds = p.cooldown ?? 60
    if (!Number.isFinite(seconds) || seconds <= 0) return
    const until = Date.now() + seconds * 1000
    remaining = Math.ceil(seconds)
    state.timer = setInterval(() => {
      remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      if (!remaining) clearInterval(state.timer)
    }, 1000)
  }
  async function send(e: MouseEvent) {
    const form = (e.currentTarget as HTMLButtonElement).form
    if (form) syncForm(form)
    await nextTick()
    if (state.disposed) return
    reconcile()
    if (remaining || pending || p.disabled) return
    const request = new AbortController()
    state.request = request
    pending = true
    failed = false
    try {
      const ok = await p.onSend(request.signal)
      if (request.signal.aborted || ok === false) return
      sent = true
      model.value = ''
      countdown()
    } catch (error) {
      if (request.signal.aborted) return
      if (p.onError) p.onError(error)
      else failed = true
    } finally {
      if (!request.signal.aborted) pending = false
    }
  }
  const action = derived(() =>
    sent
      ? (p.resendLabel ?? t('重新发送', 'Resend'))
      : (p.sendLabel ?? t('获取验证码', 'Get code')),
  )
  return (
    <div
      class="bx-verification"
      ref={(el) => {
        // Resolve a silent recipient edit before Button checks aria-disabled.
        // Only the sender is observed. Other disabled actions stay inert.
        function prepare(event: MouseEvent) {
          const target = event.target
          if (p.disabled || !(target instanceof Element)) return
          const button = target.closest('button')
          if (button?.form && (pending || remaining > 0)) syncForm(button.form)
        }
        el.addEventListener('click', prepare, true)
        onCleanup(() => el.removeEventListener('click', prepare, true))
        onFormReset(
          el,
          () => {},
          () => clear(true),
        )
      }}
    >
      <div class="bx-verification-row">
        <PinInput
          name={p.name}
          label={p.label}
          length={p.length ?? 6}
          disabled={p.disabled}
          required={p.required}
          value={model.value}
          onUpdateValue={(v) => (model.value = v)}
          onComplete={p.onComplete}
        />
        <Button
          type="button"
          variant="default"
          label={action}
          disabled={p.disabled}
          ariaDisabled={pending || remaining > 0}
          onClick={send}
        >
          {pending ? t('发送中…', 'Sending…') : action}
          {remaining > 0 && ' (' + remaining + 's)'}
        </Button>
      </div>
      {failed && <small role="alert">{t('发送失败，请重试', 'Could not send. Try again.')}</small>}
    </div>
  )
}

interface AccountFormProps {
  controller?: FormController
  label?: string
  submitting?: boolean
  onSubmit: (data: FormData) => void
  submitLabel?: string
  maxLength?: number
  email?: string
  onEmailChange?: (email: string) => void
  children?: Child
}

function EmailField(p: { email: string; update: (email: string) => void }) {
  const t = useText()
  return (
    <Field label={t('邮箱', 'Email')} required>
      <Input
        type="email"
        name="email"
        label={t('邮箱', 'Email')}
        required
        autocomplete="email"
        placeholder="name@example.com"
        icon="mail"
        maxLength={100}
        value={p.email}
        onUpdateValue={p.update}
      />
    </Field>
  )
}

export type LoginMethod = 'password' | 'code'

/** Supply the challenge, session options and any service errors as children. */
export function LoginForm(
  p: AccountFormProps & {
    method?: LoginMethod
    onMethodChange?: (method: LoginMethod) => void
    identifier?: string
    onIdentifierChange?: (value: string) => void
    allowCode?: boolean
  },
) {
  const t = useText()
  let selected: LoginMethod = 'password',
    username = '',
    address = ''
  const fallback = createForm()
  const method = derived(() => p.method ?? selected)
  const identifier = derived(() => p.identifier ?? username)
  const email = derived(() => p.email ?? address)
  function updateIdentifier(v: string) {
    username = v
    p.onIdentifierChange?.(v)
  }
  function updateEmail(v: string) {
    address = v
    p.onEmailChange?.(v)
  }
  function switchMethod(next: string) {
    // The browser can fill the outgoing account without dispatching input.
    ;(p.controller ?? fallback).sync()
    if (next === 'code') updateEmail(identifier.includes('@') ? identifier.trim() : '')
    else if (email || identifier.includes('@')) updateIdentifier(email)
    selected = next as LoginMethod
    p.onMethodChange?.(selected)
  }
  return (
    <>
      {p.allowCode && (
        <Segmented
          block
          equalWidth
          wrap={false}
          overflow="truncate"
          disabled={p.submitting}
          label={t('登录方式', 'Sign-in method')}
          options={[
            { value: 'password', label: t('账号密码登录', 'Account & password') },
            { value: 'code', label: t('邮箱验证码登录', 'Email code') },
          ]}
          value={method}
          onUpdateValue={switchMethod}
        />
      )}
      <Form
        controller={p.controller ?? fallback}
        label={p.label ?? t('登录', 'Sign in')}
        onSubmit={p.onSubmit}
        submitting={p.submitting}
      >
        {method === 'password' ? (
          <>
            <Field label={t('用户名或邮箱', 'Username or email')} required>
              <Input
                name="username"
                type="text"
                required
                autocomplete="username"
                icon="user"
                label={t('用户名或邮箱', 'Username or email')}
                maxLength={100}
                placeholder={t('请输入用户名或邮箱', 'Enter your username or email')}
                value={identifier}
                onUpdateValue={updateIdentifier}
              />
            </Field>
            <PasswordInput name="password" required maxLength={p.maxLength} />
          </>
        ) : (
          <EmailField email={email} update={updateEmail} />
        )}
        {p.children}
        <Button type="submit" size="lg" loading={p.submitting} block>
          {p.submitLabel ?? t('登录', 'Sign in')}
        </Button>
      </Form>
    </>
  )
}

export function RegisterForm(
  p: AccountFormProps & {
    profile?: Child
    extra?: Child
    resetPassword?: boolean
    minLength?: number
    passwordHelp?: string
    confirmMessage?: string
  },
) {
  const t = useText()
  let address = ''
  return (
    <Form
      controller={p.controller}
      label={p.label ?? t('注册账号', 'Create account')}
      rules={{
        'confirm-password': (value, data) =>
          value === data.get('new-password')
            ? ''
            : (p.confirmMessage ?? t('两次输入的密码不一致', 'Passwords do not match.')),
      }}
      onSubmit={p.onSubmit}
      submitting={p.submitting}
    >
      {!p.resetPassword &&
        (p.profile ?? (
          <Field label={t('用户名', 'Username')} required>
            <Input
              label={t('用户名', 'Username')}
              name="username"
              required
              autocomplete="username"
            />
          </Field>
        ))}
      <EmailField
        email={p.email ?? address}
        update={(v) => {
          address = v
          p.onEmailChange?.(v)
        }}
      />
      {p.extra}
      <PasswordInput
        name="new-password"
        label={t('新密码', 'New password')}
        required
        autocomplete="new-password"
        minLength={p.minLength}
        maxLength={p.maxLength}
        strength
        help={p.passwordHelp}
      />
      <PasswordInput
        name="confirm-password"
        label={t('确认密码', 'Confirm password')}
        required
        autocomplete="new-password"
        minLength={p.minLength}
        maxLength={p.maxLength}
      />
      {p.children}
      <Button type="submit" size="lg" loading={p.submitting} block>
        {p.submitLabel ??
          (p.resetPassword ? t('更新密码', 'Update password') : t('提交注册', 'Create account'))}
      </Button>
    </Form>
  )
}
