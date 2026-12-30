import { For } from 'bingox'
import { t } from '../state'
import {
  Segmented,
  Switch,
  Grid,
  Card,
  Icon,
  Button,
  Empty,
  Tag,
  InputNumber,
  Message,
  Checkbox,
  Space,
  Statistic,
  Result,
  Field,
  Input,
  Timeline,
  Select,
} from '../../ui'
import { HeartIcon, PlusIcon } from '@bingox/ui/icons'

export function ProductsBlockExample() {
  const products = [
    { name: 'Note A5', category: 'paper', price: 49 },
    { name: 'Dot Pen', category: 'pen', price: 28 },
    { name: 'Grid B6', category: 'paper', price: 32 },
  ]
  let filter = '',
    only = false
  let liked = ['Note A5']
  const visible = () =>
    products.filter((p) => (!filter || p.category === filter) && (!only || liked.includes(p.name)))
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
        <Segmented
          label={t('分类', 'Category')}
          bind:value={filter}
          options={[
            { label: t('全部', 'All'), value: '' },
            { label: t('纸品', 'Paper'), value: 'paper' },
            { label: t('笔具', 'Pens'), value: 'pen' },
          ]}
        />
        <Switch bind:value={only}>{t('只看收藏', 'Saved only') + ' · ' + liked.length}</Switch>
      </div>
      {visible().length ? (
        <Grid minWidth={175}>
          {visible().map((p) => (
            <Card>
              <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
                <div
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    background: 'var(--bx-low)',
                    minHeight: '92px',
                    borderRadius: '8px',
                    color: 'var(--bx-primary)',
                  }}
                >
                  <Icon size={36} name={p.category === 'pen' ? 'edit' : 'book'} />
                </div>
                <strong>{p.name}</strong>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <span>{'¥ ' + p.price}</span>
                  <Button
                    size="sm"
                    icon={HeartIcon}
                    color={liked.includes(p.name) ? 'red' : 'gray'}
                    variant="soft"
                    onClick={() =>
                      (liked = liked.includes(p.name)
                        ? liked.filter((n) => n !== p.name)
                        : [...liked, p.name])
                    }
                  >
                    {liked.includes(p.name) ? t('已收藏', 'Saved') : t('收藏', 'Save')}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </Grid>
      ) : (
        <Empty title={t('未找到商品', 'No matching products')} />
      )}
    </div>
  )
}
export function ProductBlockExample() {
  let format = 'A5',
    qty = 1,
    added = ''
  let valid = true
  const price = () => (format === 'A5' ? 49 : 69)
  const stock = () => (format === 'A5' ? 8 : 3)
  return (
    <Grid minWidth={218}>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          background: 'var(--bx-low)',
          borderRadius: '10px',
          padding: '24px',
        }}
      >
        <div
          style={{
            background: 'var(--bx-primary)',
            color: 'var(--bx-on-primary)',
            padding: '20px',
            borderRadius: '2px 9px 9px 2px',
            borderLeft: '6px solid var(--bx-primary-active)',
            width: format === 'A5' ? '102px' : '125px',
            aspectRatio: '0.72',
          }}
        >
          <strong>Note</strong>
          <br />
          {format}
        </div>
      </div>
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
          <strong>{t('方格笔记本', 'Grid notebook')}</strong>
          <Tag>{t('有货 ', 'In stock ') + stock()}</Tag>
        </div>
        <Segmented
          label={t('规格', 'Size')}
          value={format}
          onUpdateValue={(v) => {
            format = v
            valid = true
            qty = 1
            added = ''
          }}
          options={[
            { label: 'A5', value: 'A5' },
            { label: 'A4', value: 'A4' },
          ]}
        />
        <For each={[format]} by={(size) => size}>
          {() => (
            <InputNumber
              precision={0}
              label={t('数量', 'Quantity')}
              min={1}
              max={stock()}
              value={qty}
              onDraftChange={({ state }) => {
                valid = state === 'valid'
                added = ''
              }}
              onUpdateValue={(v) => (qty = v)}
            />
          )}
        </For>
        <Button icon={PlusIcon} disabled={!valid} onClick={() => (added = format + ' × ' + qty)}>
          {valid
            ? t('加入购物车', 'Add to cart') + ' · ¥' + price() * qty
            : t('请输入有效数量', 'Enter a valid quantity')}
        </Button>
        {added && <Message tone="success">{t('已加入 ', 'Added ') + added}</Message>}
      </div>
    </Grid>
  )
}
export function CartBlockExample() {
  let invalid: Record<string, boolean> = {}
  let rows = [
    { title: 'Note A5', price: 49, qty: 2, checked: true },
    { title: 'Dot Pen', price: 28, qty: 1, checked: true },
  ]
  return (
    <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
      <For each={rows} by={(row) => row.title}>
        {(read) => (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <Checkbox
              value={read().checked}
              onUpdateValue={(checked) =>
                (rows = rows.map((x) => (x === read() ? { ...x, checked } : x)))
              }
            >
              {read().title + ' · ¥' + read().price}
            </Checkbox>
            <Space>
              <InputNumber
                precision={0}
                label={read().title}
                min={1}
                max={10}
                value={read().qty}
                onDraftChange={({ state }) =>
                  (invalid = { ...invalid, [read().title]: state !== 'valid' })
                }
                onUpdateValue={(qty) =>
                  (rows = rows.map((x) => (x === read() ? { ...x, qty } : x)))
                }
              />
              <Button
                variant="text"
                color="red"
                onClick={() => (rows = rows.filter((x) => x !== read()))}
              >
                {t('移除', 'Remove')}
              </Button>
            </Space>
          </div>
        )}
      </For>
      {rows.length ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <Checkbox
            value={rows.every((r) => r.checked)}
            indeterminate={rows.some((r) => r.checked) && !rows.every((r) => r.checked)}
            onUpdateValue={(checked) => (rows = rows.map((x) => ({ ...x, checked })))}
          >
            {t('全选', 'Select all')}
          </Checkbox>
          {rows.some((r) => r.checked && invalid[r.title]) ? (
            <Message tone="warning">
              {t('请检查所选商品的数量', 'Check quantities for the selected items')}
            </Message>
          ) : (
            <Statistic
              title={t('已选小计', 'Subtotal')}
              prefix="¥"
              value={rows.reduce((n, r) => n + (r.checked ? r.price * r.qty : 0), 0)}
            />
          )}
        </div>
      ) : (
        <Empty title={t('购物车为空', 'Your cart is empty')} />
      )}
    </div>
  )
}
export function CheckoutBlockExample() {
  let delivery = '12',
    address = '',
    done = false
  return (
    <div>
      {done ? (
        <Result
          title={t('模拟订单已创建', 'Demo order created')}
          detail={'BX-108 · ¥' + (98 + Number(delivery))}
        />
      ) : (
        <Grid minWidth={235}>
          <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
            <Field label={t('配送方式', 'Delivery')}>
              <Segmented
                label={t('配送', 'Shipping')}
                bind:value={delivery}
                options={[
                  { value: '12', label: t('快递', 'Courier') },
                  { value: '0', label: t('自提', 'Pickup') },
                ]}
              />
            </Field>
            {delivery === '12' ? (
              <Input
                label={t('地址', 'Address')}
                placeholder={t('填写模拟收货地址', 'Enter a sample address')}
                bind:value={address}
              />
            ) : (
              <Message>{t('到店自取 · 滨江路 18 号', 'Collect at 18 Riverside Road')}</Message>
            )}
          </div>
          <Card variant="flat">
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
                <span>Note A5 × 2</span>
                <strong>¥98</strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                {t('运费', 'Shipping')}
                <span>{'¥' + delivery}</span>
              </div>
              <Button
                block
                disabled={delivery === '12' && !address.trim()}
                onClick={() => (done = true)}
              >
                {t('模拟下单', 'Place demo order') + ' · ¥' + (98 + Number(delivery))}
              </Button>
            </div>
          </Card>
        </Grid>
      )}
    </div>
  )
}
export function TrackingBlockExample() {
  let shipment = 'BX-30563'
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
        <Segmented
          label={t('切换包裹', 'Parcel')}
          bind:value={shipment}
          options={[
            { value: 'BX-30563', label: t('包裹一', 'Parcel 1') },
            { value: 'BX-30564', label: t('包裹二', 'Parcel 2') },
          ]}
        />
        <strong>{shipment}</strong>
      </div>
      <Timeline
        reverse
        items={[
          { time: '07:10', title: t('仓库已揽收', 'Collected') },
          { time: '11:45', title: t('已到达配送站', 'Arrived at local hub') },
          { time: '13:00', title: t('正在派送', 'Out for delivery') },
          ...(shipment === 'BX-30564' ? [{ time: '15:20', title: t('已签收', 'Delivered') }] : []),
        ]}
      />
    </div>
  )
}
export function ReturnsBlockExample() {
  let valid = true
  let qty = 1,
    reason = '',
    sent = false
  return (
    <Card title="Note A5 · BX-108">
      {sent ? (
        <Result
          title={t('售后申请已登记', 'Return requested')}
          detail={'¥' + qty * 49 + ' · ' + reason}
        />
      ) : (
        <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
          <Grid minWidth={185}>
            <Field label={t('退货数量', 'Return quantity')}>
              <InputNumber
                precision={0}
                min={1}
                max={2}
                bind:value={qty}
                onDraftChange={({ state }) => (valid = state === 'valid')}
              />
            </Field>
            <Field label={t('退货原因', 'Reason')}>
              <Select
                label={t('售后原因', 'Reason')}
                placeholder={t('选择原因', 'Select a reason')}
                bind:value={reason}
                options={[
                  t('商品破损', 'Damaged'),
                  t('发错规格', 'Wrong size'),
                  t('不再需要', 'No longer needed'),
                ].map((label) => ({ label, value: label }))}
              />
            </Field>
          </Grid>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            {valid ? (
              <Statistic prefix="¥" value={qty * 49} title={t('预计退款', 'Estimated refund')} />
            ) : (
              <span role="status">{t('请填写 1 或 2', 'Enter 1 or 2')}</span>
            )}
            <Button disabled={!reason || !valid} onClick={() => (sent = true)}>
              {t('提交申请', 'Request return')}
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
