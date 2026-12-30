import { t } from '../state'
import {
  Table,
  Checkbox,
  Tag,
  Space,
  Button,
  Switch,
  Popconfirm,
  Message,
  Segmented,
  Card,
  Result,
} from '../../ui'
import WarningIcon from '@bingox/ui/icons/warning'

export function RolesBlockExample() {
  const roles = [t('管理员', 'Admin'), t('编辑', 'Editor'), t('访客', 'Guest')]
  const fields = [t('查看', 'View'), t('编辑', 'Edit'), t('发布', 'Publish')]
  let saved = ['00', '01', '02', '10', '11', '20'],
    draft = [...saved]
  const dirty = () => draft.length !== saved.length || draft.some((x) => !saved.includes(x))
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <Table
        caption={t('角色与权限', 'Roles and capabilities')}
        columns={[t('角色', 'Role'), ...fields]}
        rows={roles.map((role, i) => [
          role,
          ...fields.map((f, j) => (
            <Checkbox
              label={role + ' · ' + f}
              disabled={!i || !j}
              value={draft.includes('' + i + j)}
              onUpdateValue={(v) =>
                (draft = v ? [...draft, '' + i + j] : draft.filter((x) => x !== '' + i + j))
              }
            />
          )),
        ])}
      />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <Tag tone={dirty() ? 'warning' : 'success'}>
          {dirty() ? t('有未保存更改', 'Unsaved changes') : t('已同步', 'Up to date')}
        </Tag>
        <Space>
          <Button variant="default" disabled={!dirty()} onClick={() => (draft = [...saved])}>
            {t('撤销', 'Discard')}
          </Button>
          <Button disabled={!dirty()} onClick={() => (saved = [...draft])}>
            {t('保存权限', 'Save permissions')}
          </Button>
        </Space>
      </div>
    </div>
  )
}
export function PreferencesBlockExample() {
  let paused = false
  const topics = [
    t('项目更新', 'Project updates'),
    t('每周摘要', 'Weekly summary'),
    t('评审提醒', 'Review reminders'),
  ]
  let mail = [0, 1],
    app = [0, 2]
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <Switch bind:value={paused}>{t('暂停所有通知', 'Pause all delivery')}</Switch>
        <Tag>{paused ? t('已暂停', 'Paused') : t('生效中', 'Active')}</Tag>
      </div>
      <Table
        caption={t('接收渠道', 'Delivery channels')}
        columns={[t('通知类型', 'Topic'), t('邮件', 'Email'), t('站内', 'In-app')]}
        rows={topics.map((topic, i) => [
          topic,
          <Switch
            label={topic + t('邮件', ' email')}
            disabled={paused}
            value={mail.includes(i)}
            onUpdateValue={(v) => (mail = v ? [...mail, i] : mail.filter((x) => x !== i))}
          />,
          <Switch
            label={topic + t('站内', ' in-app')}
            disabled={paused}
            value={app.includes(i)}
            onUpdateValue={(v) => (app = v ? [...app, i] : app.filter((x) => x !== i))}
          />,
        ])}
      />
    </div>
  )
}
export function SessionsBlockExample() {
  let devices = [
    { name: 'Safari · iOS', at: '09:32' },
    { name: 'Firefox · Linux', at: '08:15' },
  ]
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <strong>Chrome · macOS</strong>
        <Tag dot tone="success">
          {t('当前设备', 'Current device')}
        </Tag>
      </div>
      {devices.map((d) => (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <Space>
            <span>{d.name}</span>
            <small>{d.at}</small>
          </Space>
          <Popconfirm
            label={t('移除', 'Remove')}
            danger
            message={t('确认移除这台设备？', 'Remove this device?')}
            onConfirm={() => (devices = devices.filter((x) => x.name !== d.name))}
          />
        </div>
      ))}
      {!devices.length && <Message>{t('没有其他设备', 'No other devices')}</Message>}
    </div>
  )
}
export function ExceptionBlockExample() {
  let code = '404',
    ok = false
  const errors = [
    {
      value: '403',
      label: '403',
      title: t('暂无访问权限', 'Access restricted'),
      action: t('申请权限', 'Request access'),
    },
    {
      value: '404',
      label: '404',
      title: t('找不到该项目', 'Project not found'),
      action: t('返回项目列表', 'Back to projects'),
    },
    {
      value: '500',
      label: '500',
      title: t('服务暂时不可用', 'Service unavailable'),
      action: t('重新加载', 'Retry'),
    },
  ]
  const entry = () => errors.find((e) => e.value === code)!
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <Segmented
        label={t('错误类型', 'Error status')}
        options={errors}
        value={code}
        onUpdateValue={(v) => {
          code = v
          ok = false
        }}
      />
      {ok ? (
        code === '404' ? (
          <Card title={t('项目列表', 'Projects')}>
            <Space>
              <Tag>Studio</Tag>
              <Tag>BingoX UI</Tag>
            </Space>
          </Card>
        ) : (
          <Result
            tone="success"
            title={
              code === '403'
                ? t('已提交模拟申请', 'Demo request submitted')
                : t('服务已恢复', 'Service restored')
            }
          />
        )
      ) : (
        <Result icon={WarningIcon} tone="warning" title={code + ' · ' + entry().title}>
          <Button onClick={() => (ok = true)}>{entry().action}</Button>
        </Result>
      )}
    </div>
  )
}
