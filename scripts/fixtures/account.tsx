import {
  createForm,
  LoginForm,
  RegisterForm,
  PasswordInput,
  PasswordStrength,
  VerificationCode,
  RolePicker,
  UserPicker,
  PermissionTree,
  Button,
  Form,
  type LoginMethod,
} from '@bingox/ui'
import '@bingox/ui/style.css'

// The application supplies the service. Keep requests and credentials out of logs and URLs.
export function SignIn(p: {
  send: (email: string, signal: AbortSignal) => Promise<void>
  submit: (method: LoginMethod, data: FormData) => void
}) {
  const form = createForm()
  let method = 'password' as LoginMethod
  let email = ''
  return (
    <LoginForm
      controller={form}
      allowCode
      method={method}
      onMethodChange={(next) => (method = next)}
      email={email}
      onEmailChange={(next) => (email = next)}
      onSubmit={(data) => p.submit(method, data)}
    >
      {method === 'code' && (
        <VerificationCode
          name="code"
          label="Email code"
          required
          scope={email.trim().toLowerCase()}
          onSend={(signal) => p.send(String(form.getValue('email') ?? ''), signal)}
        />
      )}
    </LoginForm>
  )
}

export function SignUp(p: { submit: (data: FormData) => void }) {
  let mismatch = false
  return (
    <RegisterForm
      minLength={10}
      onSubmit={(data) => {
        mismatch = data.get('new-password') !== data.get('confirm-password')
        if (!mismatch) p.submit(data)
      }}
    >
      {mismatch && <span role="alert">Passwords must match.</span>}
    </RegisterForm>
  )
}

export function ChangePassword(p: { submit: (data: FormData) => void }) {
  let password = ''
  return (
    <Form onSubmit={p.submit}>
      <PasswordInput required autocomplete="current-password" name="password" />
      <PasswordInput
        required
        label="New password"
        autocomplete="new-password"
        name="new-password"
        bind:value={password}
      />
      <PasswordStrength value={password} />
      <Button type="submit">Save</Button>
    </Form>
  )
}

export function EditAccess(p: { submit: (data: FormData) => void }) {
  return (
    <Form onSubmit={p.submit}>
      <UserPicker name="user" required options={[{ value: 'u1', label: 'Alex' }]} />
      <RolePicker name="roles[]" options={[{ value: 'sales', label: 'Sales' }]} />
      <PermissionTree
        name="permissions[]"
        label="Permissions"
        groups={[
          {
            key: 'order',
            label: 'Orders',
            options: [
              { value: 'order:view', label: 'View' },
              { value: 'order:create', label: 'Create' },
            ],
          },
        ]}
      />
      <Button type="submit">Save</Button>
    </Form>
  )
}
