import { t } from '../state'
import {
  Button,
  Input,
  Checkbox,
  Switch,
  Form,
  Space,
  Table,
  Card,
  Tag,
  Statistic,
  Grid,
  Chart,
  Steps,
  Avatar,
  EditableText,
  Message,
  Upload,
  FormList,
  Empty,
  Select,
} from '../../ui'
import { PlusIcon, SearchIcon } from '@bingox/ui/icons'
export function OrdersBlockExample() {
  let filter = ''
  let status = ''
  let page = 1
  const orders = [
    { id: 'BX-218', name: 'Studio', amount: 268, status: t('已完成', 'Paid') },
    { id: 'BX-217', name: 'Enterprise', amount: 918, status: t('待付款', 'Pending') },
    { id: 'BX-216', name: 'Starter', amount: 48, status: t('已完成', 'Paid') },
    { id: 'BX-215', name: 'Studio', amount: 268, status: t('已完成', 'Paid') },
  ]
  return (
    <div style={{ display: 'grid', gap: '18px', minWidth: '0' }}>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 195px' }}>
          <Input
            label={t('查找订单', 'Search orders')}
            placeholder={t('订单号或方案', 'Order or plan')}
            icon={SearchIcon}
            clearable
            value={filter}
            onUpdateValue={(v) => {
              filter = v
              page = 1
            }}
          />
        </div>
        <div style={{ flex: '0 1 168px', maxWidth: '100%' }}>
          <Select
            placeholder={t('所有状态', 'All statuses')}
            label={t('订单状态', 'Order status')}
            value={status}
            onUpdateValue={(v) => {
              status = v
              page = 1
            }}
            options={[
              { label: t('所有状态', 'All statuses'), value: '' },
              ...[...new Set(orders.map((o) => o.status))].map((value) => ({
                label: value,
                value,
              })),
            ]}
          />
        </div>
      </div>
      <Table
        caption={t('订单', 'Orders')}
        rowKey={(r) => r.id}
        dataSource={orders.filter(
          (r) =>
            (!status || r.status === status) &&
            (r.id + r.name).toLowerCase().includes(filter.trim().toLowerCase()),
        )}
        columns={[
          { key: 'id', title: t('订单号', 'Order') },
          { key: 'name', title: t('方案', 'Plan') },
          {
            key: 'status',
            title: t('状态', 'Status'),
            render: (r) => (
              <Tag dot tone={r.status === t('已完成', 'Paid') ? 'success' : 'warning'}>
                {r.status}
              </Tag>
            ),
          },
          {
            key: 'amount',
            title: t('金额', 'Amount'),
            sortable: true,
            render: (r) => '¥ ' + r.amount,
          },
        ]}
        pageSize={3}
        bind:page={page}
      />
    </div>
  )
}
export function DashboardBlockExample() {
  let period = '7'
  const daily = [28, 49, 36, 64, 47, 58, 73, 52, 38, 62, 73, 69, 84, 91]
  const payments = [4, 8, 5, 13, 10, 11, 14, 10, 6, 12, 14, 12, 14, 16]
  const recent = (values: number[]) => values.slice(-Number(period))
  const sum = (values: number[]) => recent(values).reduce((a, b) => a + b, 0)
  return (
    <div style={{ display: 'grid', gap: '22px' }}>
      <Grid minWidth={135}>
        <Statistic title={t('访问量', 'Visits')} value={sum(daily)} />
        <Statistic title={t('付费用户', 'Paid users')} value={sum(payments)} />
        <Statistic
          title={t('转化率', 'Conversion')}
          value={(sum(payments) * 100) / sum(daily)}
          precision={1}
          suffix="%"
        />
      </Grid>
      <Select
        label={t('时间范围', 'Period')}
        bind:value={period}
        options={['7', '14'].map((value) => ({ label: value + t(' 天', ' days'), value }))}
      />
      <Chart
        type="area"
        label={t('访问趋势', 'Visits')}
        data={recent(daily).map((value, i) => ({ label: String(i + 1), value }))}
      />
    </div>
  )
}
export function LoginBlockExample() {
  let sent = false
  return (
    <div style={{ maxWidth: '340px', margin: 'auto' }}>
      <Card title={t('登录工作区', 'Sign in to your workspace')}>
        <div style={{ display: 'grid', gap: '12px' }}>
          <Form onSubmit={() => (sent = true)} onValuesChange={() => (sent = false)}>
            <Input
              label={t('邮箱', 'Email')}
              type="email"
              name="email"
              autocomplete="username"
              required
              placeholder="name@example.com"
            />
            <Input
              type="password"
              revealable
              name="password"
              autocomplete="current-password"
              label={t('密码', 'Password')}
              placeholder={t('输入密码', 'Password')}
              required
            />
            <Checkbox name="remember">{t('保持登录', 'Stay signed in')}</Checkbox>
            <Button type="submit" block>
              {t('登录', 'Sign in')}
            </Button>
          </Form>
          {sent && (
            <Message>
              {t('表单校验通过，演示不会提交凭据。', 'Valid form. This demo sends no credentials.')}
            </Message>
          )}
        </div>
      </Card>
    </div>
  )
}
export function ProfileBlockExample() {
  let display = 'Alex Chen'
  let enabled = true
  let charts = false
  return (
    <Grid minWidth={230} gap={18}>
      <Card title={t('个人资料', 'Profile')}>
        <Space>
          <Avatar name={display} />
          <EditableText bind:value={display} />
        </Space>
      </Card>
      <Card title={t('通知偏好', 'Notifications')}>
        <Space vertical>
          <Switch bind:value={enabled}>{t('接收周报', 'Weekly digest')}</Switch>
          <Checkbox
            disabled={!enabled}
            value={enabled && charts}
            onUpdateValue={(value) => (charts = value)}
          >
            {t('附带图表', 'Include charts')}
          </Checkbox>
        </Space>
      </Card>
    </Grid>
  )
}
export function WizardBlockExample() {
  let step = 0
  let project = ''
  let done = false
  return (
    <div style={{ display: 'grid', gap: '24px' }}>
      <Steps
        items={[t('项目', 'Project'), t('确认', 'Review'), t('完成', 'Done')]}
        bind:value={step}
        status={done ? 'success' : 'active'}
      />
      {step === 0 ? (
        <Input
          label={t('项目名', 'Project name')}
          placeholder={t('输入项目名', 'Project name')}
          bind:value={project}
        />
      ) : step === 1 ? (
        <strong>{t('将创建 ', 'Create ') + project}</strong>
      ) : (
        <Message>{project + t(' 已在本地创建', ' created locally')}</Message>
      )}
      <Space>
        {step === 1 && (
          <Button variant="default" onClick={() => (step = 0)}>
            {t('返回', 'Back')}
          </Button>
        )}
        <Button
          disabled={!project.trim()}
          onClick={() => {
            if (step === 2) {
              step = 0
              project = ''
              done = false
            } else {
              step++
              done = step === 2
            }
          }}
        >
          {step === 0
            ? t('下一步', 'Next')
            : step === 1
              ? t('确认', 'Confirm')
              : t('重新开始', 'Restart')}
        </Button>
      </Space>
    </div>
  )
}
export function AssetsBlockExample() {
  let images: File[] = []
  let warning = ''
  function update(list: File[]) {
    // Removing an image returns the remaining files. A new selection is a separate batch.
    if (list.every((file) => images.includes(file))) {
      images = list
      warning = ''
      return
    }
    const next = [...images, ...list]
    warning = next.length > 5 ? t('最多保留 5 张图片', 'Only the first 5 images are kept') : ''
    images = next.slice(0, 5)
  }
  return (
    <div style={{ display: 'grid', gap: '8px', justifyItems: 'center' }}>
      <Upload
        label={t('选择或拖入图片', 'Choose or drop images')}
        dropzone
        preview
        multiple
        accept="image/*"
        fileList={images}
        onReject={() => (warning = t('请选择图片文件', 'Choose image files'))}
        onFiles={update}
      />
      <output>
        {images.length} / 5 · {warning || t('仅本地预览', 'Local preview only')}
      </output>
    </div>
  )
}
export function MembersBlockExample() {
  const valid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
  let members = ['alex@example.com']
  const duplicate = (value: string, index: number) =>
    valid(value) &&
    members.some((other, i) => i !== index && other.toLowerCase() === value.toLowerCase())
  const error = (value: string, index: number) =>
    !valid(value)
      ? t('请输入邮箱', 'Enter an email')
      : duplicate(value, index)
        ? t('邮箱重复', 'Duplicate email address')
        : ''
  const canInvite = () => members.length > 0 && members.every((value, i) => !error(value, i))
  let ready = false
  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      <Form onSubmit={() => (ready = canInvite())}>
        <FormList
          label={t('成员邮箱', 'Member email')}
          value={members}
          onUpdateValue={(list) => {
            members = list
            ready = false
          }}
          min={1}
          max={5}
          name="members[]"
          required
          placeholder="name@example.com"
          validateItem={error}
        />
        <Button type="submit" disabled={!canInvite()}>
          {t('预览邀请', 'Preview invitation')}
        </Button>
      </Form>
      {members.some(duplicate) && (
        <Message tone="warning">{t('请移除重复邮箱', 'Remove duplicate email addresses')}</Message>
      )}
      {ready && <Message>{members.join(', ')}</Message>}
    </div>
  )
}
export function ProjectsBlockExample() {
  let items: string[] = []
  return (
    <>
      {items.length ? (
        <Space vertical>
          {items.map((item) => (
            <Tag onClose={() => (items = items.filter((s) => s !== item))}>{item}</Tag>
          ))}
        </Space>
      ) : (
        <Empty
          title={t('暂无项目', 'No projects')}
          detail={t('先用示例数据体验工作区。', 'Explore this workspace with sample data.')}
        >
          <Button icon={PlusIcon} onClick={() => (items = ['BingoX UI', 'BingoX Motion'])}>
            {t('载入示例', 'Load samples')}
          </Button>
        </Empty>
      )}
    </>
  )
}
export function SettingsBlockExample() {
  let mode = 'team'
  let comments = false
  let saved = ''
  return (
    <Form onSubmit={() => (saved = mode + String(comments))}>
      <Select
        label={t('访问权限', 'Access')}
        options={[
          { label: t('仅自己可见', 'Private'), value: 'private' },
          { label: t('团队可见', 'Team'), value: 'team' },
        ]}
        value={mode}
        onUpdateValue={(v) => {
          mode = v
          if (v === 'private') comments = false
        }}
      />
      <Switch
        disabled={mode === 'private'}
        value={mode !== 'private' && comments}
        onUpdateValue={(v) => (comments = v)}
      >
        {t('允许评论', 'Allow comments')}
      </Switch>
      <Space>
        <Button type="submit">{t('保存设置', 'Save settings')}</Button>
        <Button
          variant="default"
          onClick={() => {
            mode = 'team'
            comments = false
            saved = ''
          }}
        >
          {t('重置', 'Reset')}
        </Button>
        {saved === mode + String(comments) && (
          <Message>{t('已保存到当前预览', 'Saved in preview')}</Message>
        )}
      </Space>
    </Form>
  )
}
