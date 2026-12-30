import { t } from '../state'
import {
  Segmented,
  Button,
  Table,
  Progress,
  Grid,
  Chart,
  Statistic,
  Space,
  Card,
  Field,
  Slider,
  Message,
  Switch,
  Tag,
  Avatar,
} from '../../ui'
import DownloadIcon from '@bingox/ui/icons/download'

export function ReportsBlockExample() {
  const records = [
    ['01', 12800, 32],
    ['02', 16200, 46],
    ['03', 15800, 40],
    ['04', 17600, 56],
    ['05', 19500, 60],
    ['06', 22400, 72],
  ]
  const header = [t('月份', 'Month'), t('收入', 'Revenue'), t('订单', 'Orders')]
  let quarter = '1'
  const visible = () => records.slice((Number(quarter) - 1) * 3, Number(quarter) * 3)
  function download() {
    const csv = [header, ...visible()].map((row) => row.join(',')).join('\r\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + csv)
    a.download = 'report-Q' + quarter + '.csv'
    a.click()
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
        <Segmented
          label={t('季度', 'Quarter')}
          bind:value={quarter}
          options={[
            { value: '1', label: 'Q1' },
            { value: '2', label: 'Q2' },
          ]}
        />
        <Button icon={DownloadIcon} onClick={download}>
          {t('导出 CSV', 'Export CSV')}
        </Button>
      </div>
      <Table caption={t('经营报表', 'Performance')} columns={header} rows={visible()} />
    </div>
  )
}
export function FunnelBlockExample() {
  const steps = [t('访问', 'Visits'), t('试用', 'Trials'), t('订阅', 'Subscribers')]
  const series = [
    [2400, 960, 360],
    [850, 510, 255],
  ]
  let source = '0'
  const counts = () => series[Number(source)]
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
        <strong>{t('从访问到订阅', 'Visit to subscription')}</strong>
        <Segmented
          label={t('访客来源', 'Traffic source')}
          bind:value={source}
          options={[
            { label: t('自然搜索', 'Organic'), value: '0' },
            { label: t('好友推荐', 'Referral'), value: '1' },
          ]}
        />
      </div>
      {steps.map((step, i) => (
        <div style={{ display: 'grid', gap: '6px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <span>{step}</span>
            <strong>{counts()[i]}</strong>
          </div>
          <Progress label={step} max={counts()[0]} value={counts()[i]} thickness={14} />
        </div>
      ))}
    </div>
  )
}
export function ChannelsBlockExample() {
  const labels = [t('搜索', 'Search'), t('直接访问', 'Direct'), t('社交', 'Social')]
  let mode = 'visits',
    index = 0
  const values = () => (mode === 'visits' ? [1560, 870, 510] : [52, 65, 19])
  return (
    <Grid minWidth={212}>
      <Chart
        label={t('渠道占比', 'Channel share')}
        type="donut"
        data={labels.map((label, i) => ({ label, value: values()[i] }))}
        activeIndex={index}
        onSelect={(_, i) => (index = i)}
      />
      <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
        <Segmented
          label={t('指标', 'Metric')}
          bind:value={mode}
          options={[
            { label: t('访问', 'Visits'), value: 'visits' },
            { label: t('成交', 'Sales'), value: 'sales' },
          ]}
        />
        <Statistic title={labels[index]} value={values()[index]} />
        <Space>
          {labels.map((l, i) => (
            <Button
              size="sm"
              variant={i === index ? 'soft' : 'default'}
              onClick={() => (index = i)}
            >
              {l}
            </Button>
          ))}
        </Space>
      </div>
    </Grid>
  )
}
export function QuotaBlockExample() {
  let used = 86,
    limit = 100
  return (
    <Grid minWidth={210}>
      <Card variant="flat">
        <Space vertical align="center">
          <Progress
            circle
            value={used}
            max={limit}
            label={t('存储空间', 'Storage')}
            tone={used >= limit * 0.8 ? 'warning' : 'primary'}
          />
          <strong>{used + ' / ' + limit + ' GB'}</strong>
        </Space>
      </Card>
      <div style={{ display: 'grid', gap: '16px', minWidth: '0' }}>
        <Field label={t('模拟已用空间', 'Simulate usage')}>
          <Slider
            min={0}
            max={limit}
            bind:value={used}
            label={t('已用', 'Used')}
            unit=" GB"
            showValue
          />
        </Field>
        {used >= limit * 0.8 ? (
          <Message tone="warning">{t('存储用量已达 80%', 'At least 80% of storage used')}</Message>
        ) : (
          <Message tone="success">{t('容量充足', 'Capacity available')}</Message>
        )}
        <Button disabled={limit >= 200} onClick={() => (limit = 200)}>
          {limit >= 200 ? t('已扩容', 'Upgraded') : t('扩至 200 GB', 'Upgrade to 200 GB')}
        </Button>
      </div>
    </Grid>
  )
}
export function MonitorBlockExample() {
  let checks = [
    { id: 'API', ms: 68 },
    { id: 'CDN', ms: 27 },
    { id: 'Search', ms: 0 },
  ]
  let failed = false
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
        <strong>
          {checks.filter((c) => c.ms).length + ' / ' + checks.length + t(' 正常', ' healthy')}
        </strong>
        <Switch bind:value={failed}>{t('仅异常', 'Failures only')}</Switch>
      </div>
      {checks
        .filter((c) => !failed || !c.ms)
        .map((c) => (
          <Card>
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
                <Tag dot tone={c.ms ? 'success' : 'danger'}>
                  {c.id}
                </Tag>
                {c.ms ? c.ms + ' ms' : t('超时', 'Timeout')}
              </Space>
              <Button
                size="sm"
                variant="default"
                onClick={() =>
                  (checks = checks.map((x) => (x.id === c.id ? { ...x, ms: x.ms ? 0 : 52 } : x)))
                }
              >
                {c.ms ? t('模拟故障', 'Simulate outage') : t('重试检查', 'Retry check')}
              </Button>
            </div>
          </Card>
        ))}
      {failed && checks.every((c) => c.ms > 0) && (
        <Message tone="success">{t('全部服务正常', 'All services healthy')}</Message>
      )}
    </div>
  )
}
export function RankingBlockExample() {
  const reps = [
    { name: 'Lin Yu', amount: 54200, deals: 12 },
    { name: 'Jay Liu', amount: 45300, deals: 19 },
    { name: 'Ana Chen', amount: 39800, deals: 15 },
  ]
  let sort = 'amount'
  const score = (r: (typeof reps)[number]) => (sort === 'amount' ? r.amount : r.deals)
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
        <strong>{t('本月前三名', 'Top three this month')}</strong>
        <Segmented
          label={t('排序依据', 'Rank by')}
          bind:value={sort}
          options={[
            { label: t('营收', 'Revenue'), value: 'amount' },
            { label: t('成交数', 'Deals'), value: 'deals' },
          ]}
        />
      </div>
      {[...reps]
        .sort((a, b) => score(b) - score(a))
        .map((r, i) => (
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
              <Tag tone={i ? 'neutral' : 'primary'}>{'#' + (i + 1)}</Tag>
              <Avatar name={r.name} />
              {r.name}
            </Space>
            <strong>{(sort === 'amount' ? '¥ ' : '') + score(r)}</strong>
          </div>
        ))}
    </div>
  )
}
