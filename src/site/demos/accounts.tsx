import {
  PasswordInput,
  PasswordStrength,
  LoginForm,
  RegisterForm,
  RolePicker,
  UserPicker,
  PermissionTree,
  VerificationCode,
  Space,
  Button,
  Form,
  Input,
  Checkbox,
} from '../../ui'
import { t } from '../state'

export function PasswordInputExample() {
  return (
    <Form>
      <PasswordInput placeholder={t('输入测试密码', 'Enter a test password')} />
    </Form>
  )
}

export function PasswordInputNewExample() {
  return (
    <Form>
      <PasswordInput strength autocomplete="new-password" label={t('新密码', 'New password')} />
    </Form>
  )
}

export function PasswordInputMaskedExample() {
  return (
    <Form>
      <PasswordInput revealable={false} />
    </Form>
  )
}

export function PasswordInputRequiredExample() {
  return (
    <Form>
      <PasswordInput name="password" required />
      <Button type="submit">{t('检查', 'Check')}</Button>
    </Form>
  )
}

export function PasswordInputLengthExample() {
  let value = ''
  return (
    <Form>
      <PasswordInput
        minLength={10}
        maxLength={24}
        help={value.length + ' / 24'}
        value={value}
        onUpdateValue={(v) => (value = v)}
      />
    </Form>
  )
}

export function PasswordInputReadonlyExample() {
  return (
    <Form>
      <PasswordInput readOnly defaultValue="sample" />
    </Form>
  )
}

export function PasswordInputDisabledExample() {
  return (
    <Form>
      <PasswordInput disabled placeholder={t('暂不可用', 'Unavailable')} />
    </Form>
  )
}

export function PasswordInputResetExample() {
  return (
    <Form>
      <PasswordInput name="temporary" />
      <Button type="reset">{t('清空', 'Clear')}</Button>
    </Form>
  )
}

export function PasswordStrengthExample() {
  let sample = ''
  return (
    <Space vertical>
      <PasswordInput
        autocomplete="new-password"
        value={sample}
        onUpdateValue={(v) => (sample = v)}
      />
      <PasswordStrength value={sample} />
    </Space>
  )
}

export function PasswordStrengthShortExample() {
  let sample = 'demo'
  return (
    <Space vertical>
      <PasswordInput
        autocomplete="new-password"
        value={sample}
        onUpdateValue={(v) => (sample = v)}
      />
      <PasswordStrength value={sample} />
    </Space>
  )
}

export function PasswordStrengthMediumExample() {
  let sample = 'demoText1'
  return (
    <Space vertical>
      <PasswordInput
        autocomplete="new-password"
        value={sample}
        onUpdateValue={(v) => (sample = v)}
      />
      <PasswordStrength value={sample} />
    </Space>
  )
}

export function PasswordStrengthLongExample() {
  let sample = 'Example-long-phrase-42'
  return (
    <Space vertical>
      <PasswordInput
        autocomplete="new-password"
        value={sample}
        onUpdateValue={(v) => (sample = v)}
      />
      <PasswordStrength value={sample} />
    </Space>
  )
}

export function PasswordStrengthRepeatedExample() {
  let sample = 'aaaaaaaaaaaa'
  return (
    <Space vertical>
      <PasswordInput
        autocomplete="new-password"
        value={sample}
        onUpdateValue={(v) => (sample = v)}
      />
      <PasswordStrength value={sample} />
    </Space>
  )
}

export function PasswordStrengthMinimumExample() {
  let sample = 'Sample123'
  return (
    <Space vertical>
      <PasswordInput
        autocomplete="new-password"
        value={sample}
        onUpdateValue={(v) => (sample = v)}
      />
      <PasswordStrength value={sample} minLength={12} />
    </Space>
  )
}

export function PasswordStrengthLabelExample() {
  let sample = ''
  return (
    <Space vertical>
      <PasswordInput
        autocomplete="new-password"
        value={sample}
        onUpdateValue={(v) => (sample = v)}
      />
      <PasswordStrength value={sample} label={t('团队账号建议', 'Team account guidance')} />
    </Space>
  )
}

export function PasswordStrengthScorerExample() {
  let sample = ''
  return (
    <Space vertical>
      <PasswordInput
        autocomplete="new-password"
        value={sample}
        onUpdateValue={(v) => (sample = v)}
      />
      <PasswordStrength value={sample} score={(v) => (v.length < 6 ? 1 : v.length < 14 ? 2 : 3)} />
    </Space>
  )
}

export function VerificationCodeExample() {
  return <VerificationCode onSend={() => true} />
}

export function VerificationCodeFourExample() {
  return <VerificationCode length={4} onSend={() => true} />
}

export function VerificationCodeCompleteExample() {
  let code = ''
  return (
    <Space vertical>
      <VerificationCode value={code} onUpdateValue={(v) => (code = v)} onSend={() => true} />
      <output>{code.length}/6</output>
    </Space>
  )
}

export function VerificationCodeRetryExample() {
  let tries = 0
  return (
    <VerificationCode
      onSend={() => {
        if (!tries++) throw new Error()
      }}
    />
  )
}

export function VerificationCodeShortExample() {
  return <VerificationCode cooldown={5} onSend={() => true} />
}

export function VerificationCodeRecipientExample() {
  let email = 'demo@example.com'
  return (
    <Form>
      <Input
        type="email"
        label={t('邮箱', 'Email')}
        value={email}
        onUpdateValue={(v) => (email = v)}
      />
      <VerificationCode scope={email} onSend={() => !!email} />
    </Form>
  )
}

export function VerificationCodeCustomExample() {
  return (
    <VerificationCode
      sendLabel={t('发送', 'Send')}
      resendLabel={t('再发一次', 'Send again')}
      onSend={() => true}
    />
  )
}

export function VerificationCodeCancelExample() {
  return (
    <Form>
      <VerificationCode
        onSend={(signal) =>
          new Promise<boolean>((resolve) => {
            const timer = setTimeout(() => resolve(true), 2000)
            signal.addEventListener(
              'abort',
              () => {
                clearTimeout(timer)
                resolve(false)
              },
              { once: true },
            )
          })
        }
      />
      <Button type="reset">{t('重置', 'Reset')}</Button>
    </Form>
  )
}

export function LoginFormExample() {
  let done = false
  return (
    <LoginForm onSubmit={() => (done = true)}>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </LoginForm>
  )
}

export function LoginFormMethodsExample() {
  let method = 'password' as 'password' | 'code'
  let email = ''
  let done = false
  return (
    <LoginForm
      allowCode
      method={method}
      onMethodChange={(v) => (method = v)}
      email={email}
      onEmailChange={(v) => (email = v)}
      onSubmit={() => (done = true)}
    >
      {method === 'code' && (
        <VerificationCode scope={email} required name="code" onSend={() => !!email} />
      )}
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </LoginForm>
  )
}

export function LoginFormIdentifierExample() {
  let id = 'demo.user'
  let done = false
  return (
    <LoginForm identifier={id} onIdentifierChange={(v) => (id = v)} onSubmit={() => (done = true)}>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </LoginForm>
  )
}

export function LoginFormRememberExample() {
  let done = false
  return (
    <LoginForm onSubmit={() => (done = true)}>
      <Checkbox name="remember">{t('记住我', 'Remember me')}</Checkbox>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </LoginForm>
  )
}

export function LoginFormSecondExample() {
  let done = false
  return (
    <LoginForm onSubmit={() => (done = true)}>
      <VerificationCode required name="code" onSend={() => true} />
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </LoginForm>
  )
}

export function LoginFormLabelExample() {
  let done = false
  return (
    <LoginForm
      label={t('团队入口', 'Team access')}
      submitLabel={t('进入工作台', 'Open workspace')}
      onSubmit={() => (done = true)}
    >
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </LoginForm>
  )
}

export function LoginFormBusyExample() {
  let done = false
  return (
    <LoginForm submitting onSubmit={() => (done = true)}>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </LoginForm>
  )
}

export function LoginFormResetExample() {
  let done = false
  return (
    <LoginForm onSubmit={() => (done = true)}>
      <Button type="reset" variant="default">
        {t('重新填写', 'Start over')}
      </Button>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </LoginForm>
  )
}

export function RegisterFormExample() {
  let done = false
  return (
    <RegisterForm onSubmit={() => (done = true)}>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </RegisterForm>
  )
}

export function RegisterFormRecoverExample() {
  let done = false
  return (
    <RegisterForm resetPassword onSubmit={() => (done = true)}>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </RegisterForm>
  )
}

export function RegisterFormProfileExample() {
  let done = false
  return (
    <RegisterForm
      profile={
        <>
          <Input name="name" required placeholder={t('姓名', 'Full name')} />
          <Input name="display" placeholder={t('显示名称', 'Display name')} />
        </>
      }
      onSubmit={() => (done = true)}
    >
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </RegisterForm>
  )
}

export function RegisterFormInviteExample() {
  let done = false
  return (
    <RegisterForm
      extra={<Input name="invite" required placeholder={t('邀请码', 'Invitation code')} />}
      onSubmit={() => (done = true)}
    >
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </RegisterForm>
  )
}

export function RegisterFormPolicyExample() {
  let done = false
  return (
    <RegisterForm
      minLength={10}
      maxLength={64}
      passwordHelp={t('请输入 10 至 64 个字符', 'Use 10 to 64 characters')}
      onSubmit={() => (done = true)}
    >
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </RegisterForm>
  )
}

export function RegisterFormVerifyExample() {
  let email = ''
  let done = false
  return (
    <RegisterForm email={email} onEmailChange={(v) => (email = v)} onSubmit={() => (done = true)}>
      <VerificationCode scope={email} required name="code" onSend={() => !!email} />{' '}
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </RegisterForm>
  )
}

export function RegisterFormConsentExample() {
  let done = false
  return (
    <RegisterForm onSubmit={() => (done = true)}>
      <Checkbox name="consent" required>
        {t('同意示例条款', 'Accept demo terms')}
      </Checkbox>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </RegisterForm>
  )
}

export function RegisterFormActionExample() {
  let done = false
  return (
    <RegisterForm submitLabel={t('申请开通', 'Request access')} onSubmit={() => (done = true)}>
      {done && (
        <output role="status">{t('演示完成，未发送数据', 'Demo complete. No data sent.')}</output>
      )}
    </RegisterForm>
  )
}

export function PermissionTreeExample() {
  return (
    <Form>
      <PermissionTree
        label={t('操作权限', 'Actions')}
        groups={[
          {
            key: 'orders',
            label: t('订单', 'Orders'),
            options: [
              { value: 'view', label: t('查看', 'View') },
              { value: 'edit', label: t('编辑', 'Edit') },
            ],
          },
        ]}
      />
    </Form>
  )
}

export function PermissionTreeMixedExample() {
  return (
    <Form>
      <PermissionTree
        label={t('操作权限', 'Actions')}
        groups={[
          {
            key: 'orders',
            label: t('订单', 'Orders'),
            options: [
              { value: 'view', label: t('查看', 'View') },
              { value: 'edit', label: t('编辑', 'Edit') },
            ],
          },
        ]}
        defaultValue={['view']}
      />
    </Form>
  )
}

export function PermissionTreeLockedExample() {
  return (
    <Form>
      <PermissionTree
        label={t('操作权限', 'Actions')}
        groups={[
          {
            key: 'orders',
            label: t('订单', 'Orders'),
            options: [
              { value: 'view', disabled: true, label: t('查看', 'View') },
              { value: 'edit', label: t('编辑', 'Edit') },
            ],
          },
        ]}
        defaultValue={['view']}
      />
    </Form>
  )
}

export function PermissionTreeModulesExample() {
  return (
    <Form>
      <PermissionTree
        label={t('操作权限', 'Actions')}
        groups={[
          {
            key: 'orders',
            label: t('订单', 'Orders'),
            options: [
              { value: 'view', label: t('查看', 'View') },
              { value: 'edit', label: t('编辑', 'Edit') },
            ],
          },
          {
            key: 'stock',
            label: t('库存', 'Stock'),
            options: [
              { value: 'ship', label: t('发货', 'Ship') },
              { value: 'count', label: t('盘点', 'Count') },
            ],
          },
        ]}
      />
    </Form>
  )
}

export function PermissionTreeSummaryExample() {
  let keys: string[] = []
  return (
    <Form>
      <PermissionTree
        label={t('操作权限', 'Actions')}
        groups={[
          {
            key: 'orders',
            label: t('订单', 'Orders'),
            options: [
              { value: 'view', label: t('查看', 'View') },
              { value: 'edit', label: t('编辑', 'Edit') },
            ],
          },
          {
            key: 'stock',
            label: t('库存', 'Stock'),
            options: [
              { value: 'ship', label: t('发货', 'Ship') },
              { value: 'count', label: t('盘点', 'Count') },
            ],
          },
        ]}
        value={keys}
        onUpdateValue={(v) => (keys = v)}
      />
      <output>{keys.length} / 4</output>
    </Form>
  )
}

export function PermissionTreeReadonlyExample() {
  return (
    <Form>
      <PermissionTree
        label={t('操作权限', 'Actions')}
        groups={[
          {
            key: 'orders',
            label: t('订单', 'Orders'),
            options: [
              { value: 'view', label: t('查看', 'View') },
              { value: 'edit', label: t('编辑', 'Edit') },
            ],
          },
        ]}
        disabled
        defaultValue={['view', 'edit']}
      />
    </Form>
  )
}

export function PermissionTreeResetExample() {
  return (
    <Form>
      <PermissionTree
        label={t('操作权限', 'Actions')}
        groups={[
          {
            key: 'orders',
            label: t('订单', 'Orders'),
            options: [
              { value: 'view', label: t('查看', 'View') },
              { value: 'edit', label: t('编辑', 'Edit') },
            ],
          },
        ]}
        defaultValue={['edit']}
      />
      <Button type="reset">{t('还原', 'Restore')}</Button>
    </Form>
  )
}

export function PermissionTreeRequiredExample() {
  return (
    <Form>
      <PermissionTree
        label={t('操作权限', 'Actions')}
        groups={[
          {
            key: 'orders',
            label: t('订单', 'Orders'),
            options: [
              { value: 'view', label: t('查看', 'View') },
              { value: 'edit', label: t('编辑', 'Edit') },
            ],
          },
        ]}
        name="permissions[]"
        required
      />
      <Button type="submit">{t('检查', 'Check')}</Button>
    </Form>
  )
}

export function UserPickerExample() {
  return (
    <Form>
      <UserPicker
        options={[
          { value: 'alex', label: t('林知夏', 'Alex') },
          { value: 'maya', label: t('陈思远', 'Maya') },
          { value: 'ken', label: t('吴明月', 'Ken') },
        ]}
      />
    </Form>
  )
}

export function UserPickerAllExample() {
  return (
    <Form layout="inline">
      <UserPicker
        name="creator"
        label={t('创建人', 'Created by')}
        searchable={false}
        options={[
          { value: 'alex', label: t('林知夏', 'Alex') },
          { value: 'maya', label: t('陈思远', 'Maya') },
          { value: 'ken', label: t('吴明月', 'Ken') },
        ]}
        all={t('全部用户', 'All users')}
      />
      <Button type="reset" variant="default">
        {t('重置', 'Reset')}
      </Button>
    </Form>
  )
}

export function UserPickerTeamExample() {
  return (
    <Form>
      <UserPicker
        options={[
          { value: 'alex', label: t('林知夏', 'Alex') },
          { value: 'maya', label: t('陈思远', 'Maya') },
          { value: 'ken', label: t('吴明月', 'Ken') },
        ]}
        multiple
        defaultValue={['maya']}
      />
    </Form>
  )
}

export function UserPickerSameExample() {
  return (
    <Form>
      <UserPicker
        options={[
          { value: 'a1', label: t('小林 · 财务', 'Alex · Finance') },
          { value: 'a2', label: t('小林 · 销售', 'Alex · Sales') },
        ]}
      />
    </Form>
  )
}

export function UserPickerLockedExample() {
  return (
    <Form>
      <UserPicker
        options={[
          { value: 'alex', label: t('林知夏', 'Alex') },
          { value: 'maya', disabled: true, label: t('陈思远', 'Maya') },
          { value: 'ken', label: t('吴明月', 'Ken') },
        ]}
      />
    </Form>
  )
}

export function UserPickerLocalExample() {
  const people = [
    { value: 'alex', label: t('林知夏', 'Alex') },
    { value: 'maya', label: t('陈思远', 'Maya') },
    { value: 'ken', label: t('吴明月', 'Ken') },
  ]
  return (
    <Form>
      <UserPicker
        loadOptions={async (query) =>
          people.filter((person) => person.label.toLowerCase().includes(query.toLowerCase()))
        }
      />
    </Form>
  )
}

export function UserPickerControlledExample() {
  let user = 'ken'
  return (
    <Form>
      <UserPicker
        options={[
          { value: 'alex', label: t('林知夏', 'Alex') },
          { value: 'maya', label: t('陈思远', 'Maya') },
          { value: 'ken', label: t('吴明月', 'Ken') },
        ]}
        value={user}
        onUpdateValue={(v) => (user = v)}
      />
      <output>{user}</output>
    </Form>
  )
}

export function UserPickerResetExample() {
  return (
    <Form>
      <UserPicker
        options={[
          { value: 'alex', label: t('林知夏', 'Alex') },
          { value: 'maya', label: t('陈思远', 'Maya') },
          { value: 'ken', label: t('吴明月', 'Ken') },
        ]}
        defaultValue="maya"
        searchable={false}
      />
      <Button type="reset">{t('还原', 'Restore')}</Button>
    </Form>
  )
}

export function RolePickerExample() {
  return (
    <Form>
      <RolePicker
        options={[
          { value: 'sales', label: t('业务员', 'Sales') },
          { value: 'review', label: t('审核员', 'Reviewer') },
          { value: 'stock', label: t('仓管员', 'Stock clerk') },
        ]}
      />
    </Form>
  )
}

export function RolePickerChecksExample() {
  return (
    <Form>
      <RolePicker
        options={[
          { value: 'sales', label: t('业务员', 'Sales') },
          { value: 'review', label: t('审核员', 'Reviewer') },
          { value: 'stock', label: t('仓管员', 'Stock clerk') },
        ]}
        display="checkbox"
        defaultValue={['sales']}
      />
    </Form>
  )
}

export function RolePickerMaxExample() {
  return (
    <Form>
      <RolePicker
        options={[
          { value: 'sales', label: t('业务员', 'Sales') },
          { value: 'review', label: t('审核员', 'Reviewer') },
          { value: 'stock', label: t('仓管员', 'Stock clerk') },
        ]}
        maxCount={2}
        defaultValue={['review']}
      />
    </Form>
  )
}

export function RolePickerOneExample() {
  return (
    <Form>
      <RolePicker
        options={[
          { value: 'sales', label: t('业务员', 'Sales') },
          { value: 'review', label: t('审核员', 'Reviewer') },
          { value: 'stock', label: t('仓管员', 'Stock clerk') },
        ]}
        display="checkbox"
        maxCount={1}
      />
    </Form>
  )
}

export function RolePickerMinimumExample() {
  return (
    <Form>
      <RolePicker
        options={[
          { value: 'sales', label: t('业务员', 'Sales') },
          { value: 'review', label: t('审核员', 'Reviewer') },
          { value: 'stock', label: t('仓管员', 'Stock clerk') },
        ]}
        minCount={2}
        display="checkbox"
        name="roles[]"
      />
      <Button type="submit">{t('检查', 'Check')}</Button>
    </Form>
  )
}

export function RolePickerFilterExample() {
  return (
    <Form layout="inline">
      <RolePicker
        name="roles"
        options={[
          { value: 'sales', label: t('业务员', 'Sales') },
          { value: 'review', label: t('审核员', 'Reviewer') },
          { value: 'stock', label: t('跨区域仓储与配送管理员', 'Regional warehouse and delivery manager') },
        ]}
        searchable
        placeholder={t('查找角色', 'Find roles')}
      />
      <Button type="reset" variant="default">
        {t('重置', 'Reset')}
      </Button>
    </Form>
  )
}

export function RolePickerCompareExample() {
  let checks = false
  return (
    <Form>
      <RolePicker
        options={[
          { value: 'sales', label: t('业务员', 'Sales') },
          { value: 'review', label: t('审核员', 'Reviewer') },
          { value: 'stock', label: t('仓管员', 'Stock clerk') },
        ]}
        display={checks ? 'checkbox' : 'select'}
        maxCount={2}
        defaultValue={['stock']}
      />
      <Button onClick={() => (checks = !checks)}>{t('切换显示', 'Switch display')}</Button>
    </Form>
  )
}

export function RolePickerSummaryExample() {
  let selected: string[] = []
  return (
    <Form>
      <RolePicker
        options={[
          { value: 'sales', label: t('业务员', 'Sales') },
          { value: 'review', label: t('审核员', 'Reviewer') },
          { value: 'stock', label: t('仓管员', 'Stock clerk') },
        ]}
        value={selected}
        onUpdateValue={(v) => (selected = v)}
      />
      <output>{selected.length} / 3</output>
    </Form>
  )
}
