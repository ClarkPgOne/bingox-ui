import { For } from 'bingox'
import { t } from '../state'
import {
  Input,
  Space,
  InputNumber,
  Button,
  Statistic,
  Message,
  Card,
  Result,
  DatePicker,
  Tag,
  Descriptions,
  Timeline,
  Textarea,
  Rate,
  Field,
  Grid,
  Select,
  Checkbox,
} from '../../ui'
import PlusIcon from '@bingox/ui/icons/plus'

export function ExpenseBlockExample() {
  let nextId = 2
  let invalid: Record<number, boolean> = {}
  let items = [
    { id: 1, name: t('高铁', 'Train'), cents: 32000 },
    { id: 2, name: t('住宿', 'Hotel'), cents: 48000 },
  ]
  let sent = false
  const valid = () => !items.some((r) => invalid[r.id])
  const total = () => items.reduce((sum, r) => sum + r.cents, 0) / 100
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <For each={items} by={(item) => item.id}>
        {(read, index) => (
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
              label={t('费用项目', 'Expense') + (index() + 1)}
              placeholder={t('费用名称', 'Item')}
              disabled={sent}
              value={read().name}
              onUpdateValue={(name) =>
                (items = items.map((x, j) => (index() === j ? { ...x, name } : x)))
              }
            />
            <Space>
              <InputNumber
                label={t('金额', 'Amount') + (index() + 1)}
                min={0.01}
                max={50000}
                step={0.01}
                suffix="¥"
                disabled={sent}
                value={read().cents / 100}
                onDraftChange={({ state }) =>
                  (invalid = { ...invalid, [read().id]: state !== 'valid' })
                }
                onUpdateValue={(amount) =>
                  (items = items.map((x, j) =>
                    index() === j ? { ...x, cents: Math.round(amount * 100) } : x,
                  ))
                }
              />
              <Button
                variant="text"
                disabled={sent || items.length === 1}
                onClick={() => (items = items.filter((_, j) => j !== index()))}
              >
                {t('移除', 'Remove')}
              </Button>
            </Space>
          </div>
        )}
      </For>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        {valid() ? (
          <Statistic
            title={t('报销总额', 'Claim total')}
            value={total()}
            precision={2}
            prefix="¥"
          />
        ) : (
          <Message tone="warning">
            {t(
              '请检查报销金额，最多保留两位小数',
              'Check amounts and use up to two decimal places',
            )}
          </Message>
        )}
        <Space>
          <Button
            icon={PlusIcon}
            variant="default"
            disabled={sent || items.length >= 6}
            onClick={() => (items = [...items, { id: ++nextId, name: '', cents: 100 }])}
          >
            {t('添加明细', 'Add item')}
          </Button>
          <Button
            disabled={!valid() || items.some((r) => !r.name.trim() || !r.cents)}
            onClick={() => (sent = !sent)}
          >
            {sent ? t('继续编辑', 'Edit claim') : t('确认报销', 'Confirm claim')}
          </Button>
        </Space>
      </div>
      {sent && <Message tone="success">{t('报销单已生成', 'Claim prepared')}</Message>}
    </div>
  )
}
export function BookingBlockExample() {
  let date = '',
    time = '',
    booked = ''
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <Card title={t('松林会议室 · 6 人', 'Pine room · 6 seats')}>
        {booked ? (
          <Result title={booked} detail={t('已在本页预约', 'Booked in this preview')}>
            <Button variant="default" onClick={() => (booked = '')}>
              {t('取消预约', 'Cancel booking')}
            </Button>
          </Result>
        ) : (
          <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
            <DatePicker
              label={t('开会日期', 'Meeting date')}
              placeholder={t('选择日期', 'Select date')}
              value={date}
              onUpdateValue={(v) => {
                date = v
                time = ''
              }}
            />
            <Space>
              {['09:30', '11:00', '14:00', '16:30'].map((slot, i) => (
                <Button
                  size="sm"
                  variant={time === slot ? 'primary' : 'default'}
                  disabled={!date || Number(date.slice(-2)) % 4 === i}
                  onClick={() => (time = slot)}
                >
                  {slot}
                </Button>
              ))}
            </Space>
            <Button block disabled={!time || !date} onClick={() => (booked = date + ' · ' + time)}>
              {t('确认预约', 'Book room')}
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
export function ApprovalBlockExample() {
  let status = '',
    reason = ''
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
        <strong>{t('设备采购', 'Equipment')} · PO-208</strong>
        <Tag dot tone={!status ? 'warning' : status === 'ok' ? 'success' : 'danger'}>
          {!status
            ? t('待我审批', 'Needs review')
            : status === 'ok'
              ? t('已通过', 'Approved')
              : t('已退回', 'Returned')}
        </Tag>
      </div>
      <Descriptions
        bordered
        columns={2}
        items={[
          { label: t('申请人', 'Requester'), value: 'Alex Chen' },
          { label: t('金额', 'Amount'), value: '¥ 4,600' },
        ]}
      />
      <Timeline
        items={[
          { title: t('提交采购申请', 'Purchase submitted'), time: '09:20', tone: 'success' },
          { title: t('财务复核', 'Finance review'), time: '10:15', tone: 'success' },
          {
            title:
              status === 'ok'
                ? t('采购已批准', 'Approved')
                : status
                  ? t('修改后重提', 'Revision required')
                  : t('等待负责人', 'Manager review'),
            detail: status === 'back' ? reason : '',
          },
        ]}
      />
      {!status && (
        <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
          <Textarea
            label={t('退回原因', 'Return reason')}
            rows={2}
            placeholder={t('退回时请填写原因', 'A reason is required to return this request')}
            bind:value={reason}
          />
          <Space>
            <Button onClick={() => (status = 'ok')}>{t('通过申请', 'Approve')}</Button>
            <Button variant="default" disabled={!reason.trim()} onClick={() => (status = 'back')}>
              {t('退回修改', 'Send back')}
            </Button>
          </Space>
        </div>
      )}
    </div>
  )
}
export function SurveyBlockExample() {
  let score = 0,
    comment = '',
    done = false
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <Card title={t('这次服务体验如何？', 'How was the service?')}>
        <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
          <Rate label={t('满意度', 'Satisfaction')} readOnly={done} bind:value={score} />
          {done ? (
            <Message tone="success">{t('感谢反馈', 'Thanks for your feedback')}</Message>
          ) : (
            <Field label={t('改进建议', 'Suggestions')} required={score > 0 && score < 4}>
              <Textarea
                label={t('改进建议', 'Suggestions')}
                rows={3}
                bind:value={comment}
                maxLength={160}
                showCount
              />
            </Field>
          )}
          <Button
            disabled={!score || (score < 4 && !comment.trim())}
            onClick={() => (done = !done)}
          >
            {done ? t('修改评价', 'Edit feedback') : t('提交评价', 'Submit feedback')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
export function QuoteBlockExample() {
  let valid = true
  let plan = '800',
    days = 4,
    extra = true
  return (
    <Grid minWidth={225}>
      <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
        <Field label={t('服务项目', 'Service')}>
          <Select
            label={t('服务', 'Service')}
            bind:value={plan}
            options={[
              { value: '800', label: t('界面设计', 'UI design') },
              { value: '1200', label: t('交互原型', 'Interactive prototype') },
            ]}
          />
        </Field>
        <Field label={t('工作日', 'Days')}>
          <InputNumber
            precision={0}
            min={1}
            max={60}
            bind:value={days}
            onDraftChange={({ state }) => (valid = state === 'valid')}
          />
        </Field>
        <Checkbox bind:value={extra}>{t('附加交付文档', 'Handoff docs')} + ¥500</Checkbox>
      </div>
      <Card variant="flat">
        <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
          {valid ? (
            <>
              <Tag>{t('估算', 'Estimate')}</Tag>
              <strong>{'¥' + plan + ' × ' + days + (extra ? ' + ¥500' : '')}</strong>
              <Statistic
                title={t('含税报价', 'Total incl. tax')}
                value={Number(plan) * days + (extra ? 500 : 0)}
                prefix="¥"
              />
            </>
          ) : (
            <span role="status">
              {t('请输入 1 到 60 之间的整数天数', 'Enter 1 to 60 whole days')}
            </span>
          )}
        </div>
      </Card>
    </Grid>
  )
}
