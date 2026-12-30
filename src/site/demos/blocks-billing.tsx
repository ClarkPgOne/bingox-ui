import { t } from '../state'
import {
  Segmented,
  Grid,
  Card,
  Statistic,
  Button,
  Tag,
  Field,
  InputNumber,
  Dialog,
  Checkbox,
  Space,
  Descriptions,
  Result,
  CopyButton,
  Form,
  Input,
} from '../../ui'
import PinIcon from '@bingox/ui/icons/pin'

export function PricingBlockExample() {
  let cycle = 'month',
    plan = 'Studio'
  const plans = [
    { title: 'Free', price: 0, seats: 1 },
    { title: 'Studio', price: 69, seats: 6 },
    { title: 'Business', price: 199, seats: 20 },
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
        <strong>{t('年付减免两个月', 'Two months off annually')}</strong>
        <Segmented
          label={t('计费周期', 'Cycle')}
          bind:value={cycle}
          options={[
            { value: 'month', label: t('按月', 'Monthly') },
            { value: 'year', label: t('按年', 'Yearly') },
          ]}
        />
      </div>
      <Grid minWidth={176}>
        {plans.map((p) => (
          <Card title={p.title} variant={plan === p.title ? 'flat' : 'default'}>
            <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
              <Statistic
                value={p.price * (cycle === 'year' ? 10 : 1)}
                prefix="¥"
                title={cycle === 'year' ? t('每年', 'Per year') : t('每月', 'Per month')}
              />
              <span>{p.seats + t(' 个席位', ' seats')}</span>
              <Button
                block
                variant={p.title === plan ? 'soft' : 'primary'}
                disabled={p.title === plan}
                onClick={() => (plan = p.title)}
              >
                {p.title === plan ? t('当前选择', 'Selected') : t('选择方案', 'Choose plan')}
              </Button>
            </div>
          </Card>
        ))}
      </Grid>
    </div>
  )
}
export function SubscriptionBlockExample() {
  let valid = true
  let seats = 8,
    draft = 8,
    review = false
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
        <strong>Studio Pro</strong>
        <Tag tone="success" dot>
          {t('订阅中', 'Active')}
        </Tag>
      </div>
      <Grid minWidth={186}>
        <Field
          label={t('席位数', 'Seats')}
          help={t('已占用 5 席，每席 ¥40 / 月', '5 occupied, ¥40 per seat monthly')}
        >
          <InputNumber
            precision={0}
            bind:value={draft}
            min={5}
            max={40}
            onDraftChange={({ state }) => (valid = state === 'valid')}
          />
        </Field>
        <div>
          {valid ? (
            <Statistic title={t('调整后月费', 'New monthly cost')} prefix="¥" value={draft * 40} />
          ) : (
            <span role="status">
              {t('请输入 5 到 40 之间的整数席位数', 'Enter 5 to 40 whole seats')}
            </span>
          )}
        </div>
        <div>
          {valid && (
            <Statistic
              title={t('每月差额', 'Monthly change')}
              value={(draft - seats) * 40}
              suffix=" CNY"
            />
          )}
        </div>
      </Grid>
      <Button disabled={!valid || draft === seats} onClick={() => (review = true)}>
        {t('变更席位', 'Change seats')}
      </Button>
      <Dialog title={t('确认下月席位', 'Confirm seats for next month')} bind:open={review}>
        <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
          <strong>{seats + ' → ' + draft + ' · ¥' + draft * 40}</strong>
          <Button
            onClick={() => {
              seats = draft
              review = false
            }}
          >
            {t('确认调整', 'Confirm change')}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
export function InvoicesBlockExample() {
  const bills = [
    { id: 'INV-050', due: '05-20', paid: false, seats: 6 },
    { id: 'INV-049', due: '04-20', paid: true, seats: 5 },
  ]
  let unpaid = false,
    detail = ''
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <Checkbox bind:value={unpaid}>{t('仅待付款', 'Outstanding only')}</Checkbox>
      {bills
        .filter((b) => !unpaid || !b.paid)
        .map((b) => (
          <Card>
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
                  <strong>{b.id}</strong>
                  <Tag tone={b.paid ? 'success' : 'warning'}>
                    {b.paid ? t('已支付', 'Paid') : t('待付款', 'Due')}
                  </Tag>
                  {'¥' + b.seats * 60}
                </Space>
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => (detail = detail === b.id ? '' : b.id)}
                >
                  {detail === b.id ? t('收起明细', 'Hide items') : t('查看账单', 'View invoice')}
                </Button>
              </div>
              {detail === b.id && (
                <Descriptions
                  bordered
                  columns={1}
                  items={[
                    { label: t('席位服务', 'Team seats'), value: '¥60 × ' + b.seats },
                    { label: t('到期日', 'Due date'), value: b.due },
                  ]}
                />
              )}
            </div>
          </Card>
        ))}
    </div>
  )
}
export function PaymentBlockExample() {
  let state = 'failed'
  return (
    <div>
      {state === 'paid' ? (
        <Result
          tone="success"
          title={t('模拟支付成功', 'Demo payment confirmed')}
          detail="BX-1046 · ¥268"
        >
          <CopyButton text="BX-1046" />
        </Result>
      ) : state === 'pending' ? (
        <Result tone="info" title={t('等待支付结果', 'Payment pending')} detail="BX-1046">
          <Button onClick={() => (state = 'paid')}>{t('查询模拟结果', 'Check demo result')}</Button>
        </Result>
      ) : (
        <Result
          tone="danger"
          title={t('支付未完成', 'Payment incomplete')}
          detail={t('订单已保留，未发生扣款。', 'Order saved. No funds moved.')}
        >
          <Button onClick={() => (state = 'pending')}>{t('模拟重试', 'Simulate retry')}</Button>
        </Result>
      )}
    </div>
  )
}
export function AddressesBlockExample() {
  let items = [
      t('工作室 · 湖滨路 9 号', 'Studio · 9 Lake Road'),
      t('仓库 · 星光街 22 号', 'Depot · 22 Star Street'),
    ],
    primary = items[0],
    draft = ''
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      {items.map((item) => (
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
            <PinIcon />
            {item}
          </Space>
          <Space>
            {item === primary ? (
              <Tag>{t('默认地址', 'Default')}</Tag>
            ) : (
              <Button size="sm" variant="default" onClick={() => (primary = item)}>
                {t('设为默认', 'Make default')}
              </Button>
            )}
            <Button
              size="sm"
              variant="text"
              onClick={() => {
                items = items.filter((x) => x !== item)
                if (primary === item) primary = items[0] || ''
              }}
            >
              {t('删除', 'Delete')}
            </Button>
          </Space>
        </div>
      ))}
      <Form
        layout="inline"
        onSubmit={() => {
          const v = draft.trim()
          if (v && !items.includes(v)) {
            items = [...items, v]
            if (!primary) primary = v
            draft = ''
          }
        }}
      >
        <Input
          label={t('新地址', 'New address')}
          bind:value={draft}
          placeholder={t('输入示例地址', 'Sample address')}
        />
        <Button type="submit" disabled={!draft.trim() || items.includes(draft.trim())}>
          {t('新增地址', 'Add address')}
        </Button>
      </Form>
    </div>
  )
}
export function LedgerBlockExample() {
  const rows = [
    { title: t('项目回款', 'Project income'), value: 2800, date: '12-06' },
    { title: t('云服务', 'Cloud'), value: -120, date: '12-05' },
    { title: t('印刷', 'Printing'), value: -380, date: '12-01' },
  ]
  let kind = 'all'
  const entries = () =>
    rows.filter((r) => kind === 'all' || (kind === 'in' ? r.value > 0 : r.value < 0))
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
        <Statistic
          title={t('净额', 'Net amount')}
          suffix=" CNY"
          value={entries().reduce((n, r) => n + r.value, 0)}
        />
        <Segmented
          label={t('方向', 'Type')}
          bind:value={kind}
          options={[
            { value: 'all', label: t('全部', 'All') },
            { value: 'in', label: t('收入', 'In') },
            { value: 'out', label: t('支出', 'Out') },
          ]}
        />
      </div>
      {entries().map((r) => (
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
            <small>{r.date}</small>
            {r.title}
          </Space>
          <Tag tone={r.value > 0 ? 'success' : 'neutral'}>{(r.value > 0 ? '+' : '') + r.value}</Tag>
        </div>
      ))}
    </div>
  )
}
