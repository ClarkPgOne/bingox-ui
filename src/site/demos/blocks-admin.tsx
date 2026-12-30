import { t } from '../state'
import {
  Space,
  Avatar,
  Segmented,
  Grid,
  Card,
  Statistic,
  Progress,
  Checkbox,
  Input,
  Button,
  Table,
  Dialog,
  Form,
  Field,
  Tag,
  Select,
  Drawer,
  Descriptions,
} from '../../ui'
import { PlusIcon, SearchIcon } from '@bingox/ui/icons'

export function WorkspaceBlockExample() {
  const teams = ['Studio', 'BingoX UI']
  const work = [
    [
      t('确认品牌色', 'Confirm palette'),
      t('准备提案', 'Prepare proposal'),
      t('归档素材', 'Archive artwork'),
    ],
    [t('核对示例', 'Review demos'), t('更新文档', 'Update docs')],
  ]
  let project = '0'
  let done = ['0-0']
  const completed = () =>
    work[Number(project)].filter((_, i) => done.includes(project + '-' + i)).length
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
        <Space>
          <Avatar name="Lin" />
          <strong>{t('我的工作台', 'My workspace')}</strong>
        </Space>
        <Segmented
          label={t('项目', 'Project')}
          bind:value={project}
          options={teams.map((label, i) => ({ label, value: String(i) }))}
        />
      </div>
      <Grid minWidth={210}>
        <Card variant="flat">
          <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
            <Statistic
              title={t('已完成', 'Completed')}
              value={completed()}
              suffix={' / ' + work[Number(project)].length}
            />
            <Progress
              label={t('完成进度', 'Completion')}
              value={completed()}
              max={work[Number(project)].length}
            />
          </div>
        </Card>
        <Space vertical>
          {work[Number(project)].map((label, i) => (
            <Checkbox
              value={done.includes(project + '-' + i)}
              onUpdateValue={(v) => {
                const key = project + '-' + i
                done = v ? [...done, key] : done.filter((d) => d !== key)
              }}
            >
              {label}
            </Checkbox>
          ))}
        </Space>
      </Grid>
    </div>
  )
}
export function CustomersBlockExample() {
  let rows = [
    { id: 1, name: 'Lin Yu', company: 'Studio 26' },
    { id: 2, name: 'Alex Li', company: 'Cloud Lab' },
  ]
  let search = '',
    name = '',
    company = ''
  let id = 0
  let open = false
  function edit(i: number) {
    const row = rows.find((r) => r.id === i)
    id = i
    name = row?.name || ''
    company = row?.company || ''
    open = true
  }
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
        <Input
          label={t('查找客户', 'Find customer')}
          placeholder={t('姓名或公司', 'Name or company')}
          icon={SearchIcon}
          clearable
          bind:value={search}
        />
        <Button icon={PlusIcon} onClick={() => edit(0)}>
          {t('新增客户', 'Add customer')}
        </Button>
      </div>
      <Table
        caption={t('客户名单', 'Customers')}
        columns={[t('姓名', 'Name'), t('公司', 'Company'), t('操作', 'Actions')]}
        rows={rows
          .filter((r) => (r.name + r.company).toLowerCase().includes(search.toLowerCase()))
          .map((r) => [
            r.name,
            r.company,
            <Button size="sm" variant="text" onClick={() => edit(r.id)}>
              {t('编辑', 'Edit')}
            </Button>,
          ])}
      />
      <Dialog
        bind:open={open}
        title={id ? t('编辑客户', 'Edit customer') : t('新增客户', 'Add customer')}
      >
        <Form
          onSubmit={() => {
            if (!name.trim() || !company.trim()) return
            const next = { id: id || rows.length + 1, name: name.trim(), company: company.trim() }
            rows = id ? rows.map((r) => (r.id === id ? next : r)) : [next, ...rows]
            open = false
            search = ''
          }}
        >
          <Field label={t('姓名', 'Name')}>
            <Input name="name" required bind:value={name} />
          </Field>
          <Field label={t('公司', 'Company')}>
            <Input name="company" required bind:value={company} />
          </Field>
          <Button type="submit" disabled={!name.trim() || !company.trim()}>
            {t('保存客户', 'Save customer')}
          </Button>
        </Form>
      </Dialog>
    </div>
  )
}
export function BatchBlockExample() {
  const files = ['Brief.pdf', 'Icon kit.zip', 'Guide.md'].map((name, id) => ({ name, id }))
  let selected: (string | number)[] = []
  let archived: (string | number)[] = []
  let last: (string | number)[] = []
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
        <Tag>{t('已选 ', 'Selected ') + selected.length}</Tag>
        <Space>
          <Button
            variant="default"
            disabled={!last.length}
            onClick={() => {
              archived = archived.filter((id) => !last.includes(id))
              last = []
            }}
          >
            {t('撤销', 'Undo')}
          </Button>
          <Button
            disabled={!selected.length}
            onClick={() => {
              last = [...selected]
              archived = [...archived, ...last]
              selected = []
            }}
          >
            {t('归档所选', 'Archive selected')}
          </Button>
        </Space>
      </div>
      <Table
        caption={t('待归档', 'Active files')}
        dataSource={files.filter((f) => !archived.includes(f.id))}
        rowKey={(f) => f.id}
        columns={[{ key: 'name', title: t('文件名', 'File') }]}
        rowSelection
        selectedKeys={selected}
        onSelectionChange={(keys) => (selected = keys)}
      />
    </div>
  )
}
export function AuditBlockExample() {
  const events = [
    { who: 'Alex', time: '14:32', what: t('修改套餐', 'Changed plan'), from: 'Studio', to: 'Pro' },
    {
      who: 'Lin',
      time: '09:15',
      what: t('调整成员上限', 'Updated seat limit'),
      from: '8',
      to: '12',
    },
  ]
  let person = '',
    index = 0
  let open = false
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <Select
        bind:value={person}
        label={t('操作人', 'Operator')}
        options={[
          { label: t('全部操作人', 'All operators'), value: '' },
          ...events.map((e) => ({ value: e.who, label: e.who })),
        ]}
      />
      {events
        .filter((e) => !person || e.who === person)
        .map((e) => (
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
              <Avatar name={e.who} />
              <strong>{e.who}</strong>
              {e.what}
              <small>{e.time}</small>
            </Space>
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                index = events.indexOf(e)
                open = true
              }}
            >
              {t('查看变更', 'View changes')}
            </Button>
          </div>
        ))}
      <Drawer bind:open={open} title={events[index].what}>
        <Descriptions
          bordered
          columns={1}
          items={[
            { label: t('操作人', 'Operator'), value: events[index].who },
            { label: t('变更前', 'Before'), value: events[index].from },
            { label: t('变更后', 'After'), value: events[index].to },
          ]}
        />
      </Drawer>
    </div>
  )
}
