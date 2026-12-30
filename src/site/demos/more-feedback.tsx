import {
  Alert,
  Avatar,
  AvatarGroup,
  Button,
  Card,
  CheckboxGroup,
  CopyButton,
  Countdown,
  Dialog,
  Drawer,
  Empty,
  FileCard,
  Input,
  InputNumber,
  Link,
  List,
  Loading,
  Message,
  Notification,
  Popconfirm,
  Popover,
  Progress,
  Result,
  ScrollArea,
  Skeleton,
  Slider,
  Space,
  Statistic,
  Switch,
  Tag,
  Textarea,
  Tooltip,
  Typography,
  Upload,
} from '../../ui'
import {
  BellIcon,
  BookIcon,
  ClockIcon,
  CompassIcon,
  DownloadIcon,
  EditIcon,
  ExternalIcon,
  FileIcon,
  FolderIcon,
  MailIcon,
  MessageIcon,
  PlusIcon,
  StarIcon,
  UploadIcon,
  WarningIcon,
} from '@bingox/ui/icons'
import { t } from '../state'

export function DialogGuardExample() {
  let open = false
  let outside = false
  return (
    <Space vertical>
      <Switch bind:value={outside}>{t('点击遮罩关闭', 'Dismiss on backdrop')}</Switch>
      <Button
        onClick={() => {
          open = true
        }}
      >
        {t('编辑草稿', 'Edit draft')}
      </Button>
      <Dialog title={t('草稿', 'Draft')} bind:open={open} closeOnBackdrop={outside}>
        <Textarea placeholder={t('编辑内容', 'Start editing')} />
      </Dialog>
    </Space>
  )
}

export function DialogWizardExample() {
  let open = false
  let review = false
  let v = 'UI'
  let saved = ''
  return (
    <Space vertical>
      <Button
        onClick={() => {
          review = false
          open = true
        }}
      >
        {t('创建项目', 'New project')}
      </Button>
      <output>{saved}</output>
      <Dialog title={review ? t('确认名称', 'Review') : t('输入名称', 'Name')} bind:open={open}>
        <div
          style={{
            display: 'grid',
            gap: '12px',
            width: '100%',
            minWidth: '0',
            gridTemplateColumns: 'minmax(0,1fr)',
          }}
        >
          {review ? <strong>{v}</strong> : <Input bind:value={v} />}
          <Space>
            {review && (
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  review = false
                }}
              >
                {t('上一步', 'Back')}
              </Button>
            )}
            <Button
              size="sm"
              disabled={!v.trim()}
              onClick={() => {
                if (review) {
                  saved = v
                  open = false
                } else review = true
              }}
            >
              {review ? t('完成', 'Finish') : t('下一步', 'Next')}
            </Button>
          </Space>
        </div>
      </Dialog>
    </Space>
  )
}

export function DialogScrollExample() {
  let open = false
  return (
    <div>
      <Button
        onClick={() => {
          open = true
        }}
      >
        {t('阅读日志', 'Read log')}
      </Button>
      <Dialog title={t('更新日志', 'Change log')} bind:open={open}>
        <div
          style={{
            display: 'grid',
            gap: '12px',
            width: '100%',
            minWidth: '0',
            gridTemplateColumns: 'minmax(0,1fr)',
          }}
        >
          <ScrollArea label={t('记录', 'Revisions')} height={160}>
            {Array.from({ length: 20 }, (_, i) => (
              <p>Release v1.{20 - i}</p>
            ))}
          </ScrollArea>
          <Button
            onClick={() => {
              open = false
            }}
          >
            {t('已阅读', 'Done')}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}

export function DialogBusyExample() {
  let open = false
  let busy = false
  let done = false
  return (
    <Space vertical>
      <Button
        disabled={busy}
        onClick={() => {
          done = false
          open = true
        }}
      >
        {t('同步', 'Sync')}
      </Button>
      {done && <Message>{t('同步完成', 'Synced')}</Message>}
      <Dialog size="sm" title={t('同步设置', 'Sync settings')} bind:open={open}>
        <Button
          loading={busy}
          onClick={async () => {
            busy = true
            await new Promise((r) => setTimeout(r, 900))
            busy = false
            done = true
            open = false
          }}
        >
          {t('确认同步', 'Sync now')}
        </Button>
      </Dialog>
    </Space>
  )
}

export function DrawerSizesExample() {
  let size: 'sm' | 'md' | 'lg' = 'md'
  let open = false
  return (
    <Space>
      {(['sm', 'md', 'lg'] as const).map((x) => (
        <Button
          variant="default"
          size="sm"
          onClick={() => {
            size = x
            open = true
          }}
        >
          {x.toUpperCase()}
        </Button>
      ))}
      <Drawer bind:open={open} size={size} title={t('预览', 'Preview')}>
        <Tag>{size}</Tag>
      </Drawer>
    </Space>
  )
}

export function DrawerProfileExample() {
  let person = ''
  let open = false
  return (
    <Space>
      {['Lin', 'Jo', 'Bo'].map((n) => (
        <Button
          variant="default"
          size="sm"
          onClick={() => {
            person = n
            open = true
          }}
        >
          {n}
        </Button>
      ))}
      <Drawer title={person} bind:open={open}>
        <Space>
          <Avatar name={person} />
          {person.toLowerCase()}@example.com
        </Space>
      </Drawer>
    </Space>
  )
}

export function DrawerDraftExample() {
  let v = 'BingoX'
  let draft = ''
  let open = false
  return (
    <Space>
      {v}
      <Button
        variant="default"
        size="sm"
        icon={EditIcon}
        label={t('编辑', 'Edit')}
        onClick={() => {
          draft = v
          open = true
        }}
      />
      <Drawer title={t('编辑名称', 'Edit name')} bind:open={open} closeOnBackdrop={false}>
        <div
          style={{
            display: 'grid',
            gap: '12px',
            width: '100%',
            minWidth: '0',
            gridTemplateColumns: 'minmax(0,1fr)',
          }}
        >
          <Input bind:value={draft} />
          <Button
            disabled={!draft.trim()}
            onClick={() => {
              v = draft
              open = false
            }}
          >
            {t('保存', 'Save')}
          </Button>
        </div>
      </Drawer>
    </Space>
  )
}

export function DrawerNestedExample() {
  let a = false
  let b = false
  return (
    <div>
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          a = true
        }}
      >
        {t('更多操作', 'More')}
      </Button>
      <Drawer title={t('操作', 'Actions')} bind:open={a}>
        <Button
          onClick={() => {
            b = true
          }}
        >
          {t('发布', 'Publish')}
        </Button>
        <Dialog title={t('确认发布？', 'Publish now?')} bind:open={b}>
          <Button
            onClick={() => {
              b = false
              a = false
            }}
          >
            {t('完成', 'Finish')}
          </Button>
        </Dialog>
      </Drawer>
    </div>
  )
}

export function MessageCopyExample() {
  let ok: boolean | undefined
  return (
    <Space vertical>
      <CopyButton
        text="BX-19"
        onCopy={(v) => {
          ok = v
        }}
      />
      {ok !== undefined && (
        <Message tone={ok ? 'success' : 'danger'}>
          {ok ? t('编号已复制', 'Copied ID') : t('复制失败', 'Copy failed')}
        </Message>
      )}
    </Space>
  )
}

export function MessageUndoExample() {
  let archived = false
  return (
    <div>
      {archived ? (
        <Message tone="info">
          {t('已归档', 'Archived')}
          <Button
            size="sm"
            variant="link"
            onClick={() => {
              archived = false
            }}
          >
            {t('撤销', 'Undo')}
          </Button>
        </Message>
      ) : (
        <Button
          variant="default"
          size="sm"
          onClick={() => {
            archived = true
          }}
        >
          {t('归档', 'Archive')}
        </Button>
      )}
    </div>
  )
}

export function MessageProgressExample() {
  let busy = false
  let done = false
  return (
    <Space vertical>
      <Button
        disabled={busy}
        onClick={async () => {
          busy = true
          await new Promise((r) => setTimeout(r, 900))
          done = true
          busy = false
        }}
      >
        {t('构建', 'Build')}
      </Button>
      {(busy || done) && (
        <Message tone={busy ? 'info' : 'success'}>
          {busy ? t('正在构建', 'Building') : t('构建完成', 'Built')}
        </Message>
      )}
    </Space>
  )
}

export function MessageCountExample() {
  let n = 0
  return (
    <Space vertical>
      <Button
        size="sm"
        icon={PlusIcon}
        onClick={() => {
          n++
        }}
      >
        {t('新增', 'Add')}
      </Button>
      <Message icon={FileIcon} tone="info">
        {t('文件数', 'Files ')} {n}
      </Message>
    </Space>
  )
}

export function MessageValidationExample() {
  let s = 'alex'
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Input label={t('邮箱', 'Email')} bind:value={s} />
      <Message tone={s.includes('@') ? 'success' : 'warning'}>
        {s.includes('@') ? t('已输入 @', 'Contains @') : t('请输入 @', 'Add @')}
      </Message>
    </div>
  )
}

export function NotificationPersistentExample() {
  return (
    <Notification title={t('维护安排', 'Maintenance')} icon={ClockIcon}>
      22:00 – 23:00
    </Notification>
  )
}

export function NotificationTimedExample() {
  let v = false
  return (
    <div>
      {v ? (
        <Notification
          title={t('下载完成', 'Downloaded')}
          onClose={() => {
            v = false
          }}
        >
          <Countdown
            seconds={6}
            onFinish={() => {
              v = false
            }}
          />
        </Notification>
      ) : (
        <Button
          variant="default"
          size="sm"
          onClick={() => {
            v = true
          }}
        >
          {t('模拟下载', 'Simulate download')}
        </Button>
      )}
    </div>
  )
}

export function NotificationTaskExample() {
  let n = 25
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Notification
        icon={UploadIcon}
        title={n === 100 ? t('上传完成', 'Complete') : t('正在上传', 'Uploading')}
      >
        <Progress label={t('上传', 'Upload')} value={n} />
      </Notification>
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          n = n === 100 ? 0 : n + 25
        }}
      >
        {n === 100 ? t('重置', 'Reset') : '+25%'}
      </Button>
    </div>
  )
}

export function NotificationRichExample() {
  return (
    <Notification title={t('收到评论', 'New comment')} icon={MessageIcon}>
      <Space>
        <Avatar size={24} name="Jo" />
        Jo · {t('设计已更新', 'Updated design')}
      </Space>
    </Notification>
  )
}

export function NotificationReadExample() {
  let seen = false
  return (
    <Notification icon={seen ? 'check' : 'bell'} title={t('版本更新', 'Release notes')}>
      <Space>
        v1.7
        <Button
          size="sm"
          variant="link"
          disabled={seen}
          onClick={() => {
            seen = true
          }}
        >
          {seen ? t('已读', 'Read') : t('标为已读', 'Mark read')}
        </Button>
      </Space>
    </Notification>
  )
}

export function LoadingInlineExample() {
  return (
    <Space>
      <Loading size={14} />
      <Typography variant="muted">{t('正在检查更新', 'Checking for updates')}</Typography>
    </Space>
  )
}

export function LoadingPanelExample() {
  let active = true
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={active}>{t('加载中', 'Loading')}</Switch>
      <div aria-busy={active} style={{ position: 'relative' }}>
        <Card title="BingoX UI">v0.1</Card>
        {active && (
          <div
            style={{
              position: 'absolute',
              inset: '0',
              display: 'grid',
              placeItems: 'center',
              background: 'color-mix(in srgb,var(--bx-bg) 82%,transparent)',
            }}
          >
            <Loading size={26} />
          </div>
        )}
      </div>
    </div>
  )
}

export function LoadingSubmitExample() {
  let saving = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Input label={t('项目名称', 'Project name')} defaultValue="BingoX" disabled={saving} />
      {saving ? (
        <Loading label={t('正在保存', 'Saving')} />
      ) : (
        <Button
          onClick={async () => {
            saving = true
            await new Promise((r) => setTimeout(r, 1200))
            saving = false
          }}
        >
          {t('保存', 'Save')}
        </Button>
      )}
    </div>
  )
}

export function LoadingCancelExample() {
  let busy = false
  return (
    <Space>
      {busy && <Loading size={18} label={t('处理中', 'Working')} />}
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          busy = !busy
        }}
      >
        {busy ? t('取消', 'Cancel') : t('开始', 'Start')}
      </Button>
    </Space>
  )
}

export function LoadingDelayedExample() {
  let fast = false
  let busy = false
  let show = false
  let done = false
  return (
    <Space vertical>
      <Switch bind:value={fast}>{t('快速响应', 'Fast response')}</Switch>
      <Button
        variant="default"
        size="sm"
        disabled={busy}
        onClick={async () => {
          busy = true
          done = false
          const id = setTimeout(() => {
            show = true
          }, 300)
          await new Promise((r) => setTimeout(r, fast ? 100 : 1200))
          clearTimeout(id)
          show = false
          busy = false
          done = true
        }}
      >
        {t('请求', 'Request')}
      </Button>
      {show && <Loading />}
      {done && <Tag>{t('已完成', 'Done')}</Tag>}
    </Space>
  )
}

export function TooltipIconsExample() {
  return (
    <Tooltip
      icon={DownloadIcon}
      label={t('导出', 'Export')}
      text={t('下载当前视图中的记录', 'Download the visible rows')}
    />
  )
}

export function TooltipAlignExample() {
  return (
    <Space>
      {(['start', 'center', 'end'] as const).map((v) => (
        <Tooltip align={v} label={v} offset={10} text={'align = ' + v} />
      ))}
    </Space>
  )
}

export function TooltipTextExample() {
  return (
    <Tooltip
      width={160}
      label={t('同步规则', 'Sync rules')}
      text={t(
        '只有当前工作区内已保存的更改才会同步到其他设备。',
        'Only saved changes from the active workspace will sync across devices.',
      )}
    />
  )
}

export function TooltipDisabledExample() {
  let help = true
  return (
    <Space vertical>
      <Switch bind:value={help}>{t('显示帮助', 'Enable help')}</Switch>
      <Tooltip
        disabled={!help}
        label={t('帮助', 'Help')}
        text={t('按 Esc 关闭', 'Close with Escape')}
      />
    </Space>
  )
}

export function TooltipCountExample() {
  let n = 3
  return (
    <Space vertical>
      <InputNumber min={1} max={9} bind:value={n} />
      <Tooltip label={t('查看数量', 'Count')} text={t('已选 ', 'Selected ') + n} />
    </Space>
  )
}

export function PopoverPlacementExample() {
  return (
    <Space>
      <Popover label={t('上方', 'Above')} align="start" placement="top">
        Top · start
      </Popover>
      <Popover label={t('下方', 'Below')} align="end" placement="bottom">
        Bottom · end
      </Popover>
    </Space>
  )
}

export function PopoverCopyExample() {
  return (
    <Popover label={t('分享', 'Share')} icon={ExternalIcon} title={t('项目编号', 'Project ID')}>
      <Space>
        <code>BX-1008</code>
        <CopyButton text="BX-1008" iconOnly />
      </Space>
    </Popover>
  )
}

export function PopoverEditExample() {
  let n = 5
  return (
    <Space vertical>
      <Statistic title={t('数量', 'Quantity')} value={n} />
      <Popover label={t('修改', 'Edit')} icon={EditIcon}>
        <InputNumber min={1} max={10} bind:value={n} />
      </Popover>
    </Space>
  )
}

export function PopoverDisabledExample() {
  let allow = false
  return (
    <Space vertical>
      <Switch bind:value={allow}>{t('允许查看', 'Allow preview')}</Switch>
      <Popover disabled={!allow} label={t('成员列表', 'Members')}>
        <AvatarGroup items={[{ name: 'Li' }, { name: 'Yu' }]} />
      </Popover>
    </Space>
  )
}

export function PopoverHelpExample() {
  return (
    <Popover
      label={t('查看帮助', 'Resources')}
      title={t('文档', 'Docs')}
      width={186}
      align="center"
    >
      <Space vertical align="start">
        <Link href="#/guide">{t('指南', 'Guide')}</Link>
        <Link href="#/theme">{t('主题定制', 'Themes')}</Link>
      </Space>
    </Popover>
  )
}

export function PopconfirmCancelExample() {
  let status = ''
  return (
    <Space vertical>
      <Popconfirm
        label={t('发布', 'Publish')}
        message={t('发布当前版本？', 'Publish this version?')}
        onConfirm={() => {
          status = t('已发布', 'Published')
        }}
        onCancel={() => {
          status = t('已取消', 'Canceled')
        }}
      />
      <output>{status}</output>
    </Space>
  )
}

export function PopconfirmGuardExample() {
  let dirty = true
  let done = false
  return (
    <Space vertical>
      <Switch bind:value={dirty}>{t('有修改', 'Unsaved')}</Switch>
      {dirty ? (
        <Popconfirm
          label={t('退出', 'Leave')}
          message={t('放弃修改？', 'Discard changes?')}
          onConfirm={() => {
            dirty = false
            done = true
          }}
        />
      ) : (
        <Button
          variant="default"
          size="sm"
          onClick={() => {
            done = true
          }}
        >
          {t('退出', 'Leave')}
        </Button>
      )}
      {done && !dirty && <Tag>{t('已退出', 'Exited')}</Tag>}
    </Space>
  )
}

export function PopconfirmBatchExample() {
  let keys: string[] = []
  return (
    <Space vertical>
      <CheckboxGroup
        bind:value={keys}
        options={['A', 'B', 'C'].map((value) => ({ label: value, value }))}
      />
      <Popconfirm
        label={t('归档', 'Archive')}
        disabled={!keys.length}
        message={t('确认归档数量 ', 'Archive selected items · ') + keys.length}
        onConfirm={() => {
          keys = []
        }}
      />
    </Space>
  )
}

export function PopconfirmPlacementExample() {
  let n = 0
  return (
    <Space vertical>
      <Popconfirm
        placement="bottom"
        align="center"
        label={t('重试', 'Retry')}
        message={t('再次尝试？', 'Try again?')}
        onConfirm={() => {
          n++
        }}
      />
      <output>{n}</output>
    </Space>
  )
}

export function PopconfirmBusyExample() {
  let busy = false
  let done = false
  return (
    <Space vertical>
      <Popconfirm
        label={t('提交', 'Submit')}
        message={t('确认提交？', 'Submit now?')}
        disabled={busy || done}
        onConfirm={async () => {
          busy = true
          await new Promise((r) => setTimeout(r, 850))
          busy = false
          done = true
        }}
      />
      {busy && <Loading />}
      {done && <Tag>{t('已提交', 'Sent')}</Tag>}
    </Space>
  )
}

export function AlertTonesExample() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Alert tone="info" title={t('提示', 'Information')} />
      <Alert tone="success" title={t('已保存', 'Saved')} />
      <Alert tone="warning" title={t('空间不足', 'Low storage')} />
      <Alert tone="danger" title={t('同步失败', 'Sync failed')} />
    </div>
  )
}

export function AlertActionExample() {
  let ok = false
  return (
    <div>
      {ok ? (
        <Alert title={t('已连接', 'Connected')} tone="success" />
      ) : (
        <Alert tone="warning" title={t('连接断开', 'Disconnected')}>
          <Button
            size="sm"
            variant="link"
            onClick={() => {
              ok = true
            }}
          >
            {t('模拟重连', 'Reconnect demo')}
          </Button>
        </Alert>
      )}
    </div>
  )
}

export function AlertBannerExample() {
  return (
    <Alert banner title={t('新版已发布', 'Release available')} icon={BellIcon} tone="info">
      <Link href="#/guide">{t('查看更新指南', 'View guide')}</Link>
    </Alert>
  )
}

export function AlertLiveExample() {
  let text = 'BingoX UI'
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Input label={t('项目名称', 'Project name')} bind:value={text} clearable />
      {text.length > 8 ? (
        <Alert tone="warning" title={t('建议不超过 8 个字符', 'Use at most 8 characters')} />
      ) : (
        <Typography variant="muted">{text.length} / 8</Typography>
      )}
    </div>
  )
}

export function AlertDetailsExample() {
  let show = false
  return (
    <Alert title={t('文件格式不匹配', 'Unexpected format')} tone="danger" variant="outline">
      <Button
        size="sm"
        variant="link"
        onClick={() => {
          show = !show
        }}
      >
        {show ? t('收起', 'Hide') : t('详情', 'Details')}
      </Button>
      {show && <div>Expected SVG · Received JPG</div>}
    </Alert>
  )
}

export function ResultSuccessExample() {
  let again = false
  return (
    <div>
      {again ? (
        <Input placeholder={t('新的项目名', 'New project')} />
      ) : (
        <Result title={t('已创建', 'Created')} tone="success">
          <Button
            size="sm"
            onClick={() => {
              again = true
            }}
          >
            {t('再建一个', 'Create another')}
          </Button>
        </Result>
      )}
    </div>
  )
}

export function ResultWarningExample() {
  let done = false
  return (
    <Result
      tone={done ? 'success' : 'warning'}
      title={done ? t('全部完成', 'Complete') : t('剩余一项', 'One remaining')}
      detail={done ? '3 / 3' : '2 / 3'}
    >
      {!done && (
        <Button
          variant="default"
          size="sm"
          onClick={() => {
            done = true
          }}
        >
          {t('重试剩余项', 'Retry remaining')}
        </Button>
      )}
    </Result>
  )
}

export function ResultMissingExample() {
  return (
    <Result title="404" icon={CompassIcon} tone="neutral" detail={t('未找到页面', 'Page not found')}>
      <Link href="#/">{t('回到组件总览', 'Component overview')}</Link>
    </Result>
  )
}

export function ResultPermissionExample() {
  let pending = false
  return (
    <Result
      title={pending ? t('等待审批', 'Awaiting approval') : t('暂无权限', 'Access restricted')}
      tone={pending ? 'info' : 'warning'}
      icon={pending ? 'clock' : 'user'}
    >
      {!pending && (
        <Button
          size="sm"
          onClick={() => {
            pending = true
          }}
        >
          {t('申请权限', 'Request access')}
        </Button>
      )}
    </Result>
  )
}

export function ResultReceiptExample() {
  return (
    <Result title={t('已提交', 'Submitted')} detail={t('请保留回执编号', 'Keep the receipt ID')}>
      <Space>
        <code>BX-3021</code>
        <CopyButton iconOnly text="BX-3021" />
      </Space>
    </Result>
  )
}

export function ProgressTotalExample() {
  let n = 3
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Progress value={n} max={8} label={t('已处理', 'Processed')} format={() => n + ' / 8'} />
      <Button
        variant="default"
        size="sm"
        disabled={n === 8}
        onClick={() => {
          n++
        }}
      >
        {t('完成一项', 'Complete one')}
      </Button>
    </div>
  )
}

export function ProgressFormatExample() {
  let n = 85
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Progress
        value={n}
        label={t('构建', 'Build')}
        tone={n === 100 ? 'success' : 'primary'}
        format={(v) => (v === 100 ? t('就绪', 'Ready') : v + '%')}
      />
      <Slider bind:value={n} showValue={false} />
    </div>
  )
}

export function ProgressSizeExample() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      {[3, 7, 13].map((n) => (
        <Progress label={n + 'px'} value={62} thickness={n} showValue={false} />
      ))}
    </div>
  )
}

export function ProgressStatesExample() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Progress
        value={100}
        tone="success"
        label={t('完成', 'Done')}
        format={() => t('完成', 'Done')}
      />
      <Progress
        value={65}
        tone="warning"
        label={t('暂停', 'Paused')}
        format={() => t('暂停', 'Paused')}
      />
      <Progress
        value={36}
        tone="danger"
        label={t('失败', 'Failed')}
        format={() => t('失败', 'Failed')}
      />
    </div>
  )
}

export function ProgressToggleExample() {
  let circle = true
  let v = 42
  return (
    <Space vertical>
      <Switch bind:value={circle}>{t('环形', 'Ring')}</Switch>
      <Progress circle={circle} label={t('进度', 'Progress')} value={v} />
      <Slider showValue={false} bind:value={v} />
    </Space>
  )
}

export function SkeletonAvatarExample() {
  return <Skeleton avatar rows={2} width={228} />
}

export function SkeletonMotionExample() {
  let v = false
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={v}>{t('启用动效', 'Animate')}</Switch>
      <Skeleton animated={v} rows={3} />
    </div>
  )
}

export function SkeletonRowsExample() {
  let n = 4
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Slider min={1} max={7} bind:value={n} />
      <Skeleton rows={n} />
    </div>
  )
}

export function SkeletonListExample() {
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      {[1, 2, 3].map((i) => (
        <Skeleton avatar rows={1} label={'Row ' + i} />
      ))}
    </div>
  )
}

export function SkeletonCardExample() {
  let v = true
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={v}>{t('加载中', 'Loading')}</Switch>
      <Card title="BingoX UI">
        {v ? (
          <Skeleton rows={2} />
        ) : (
          <Typography>{t('组件和设计规范', 'Components and design guidelines')}</Typography>
        )}
      </Card>
    </div>
  )
}

export function EmptyFilterExample() {
  let filter = true
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      <Switch bind:value={filter}>{t('只看收藏', 'Favorites only')}</Switch>
      {filter ? (
        <Empty icon={StarIcon} title={t('还没有收藏', 'No favorites')}>
          <Button
            size="sm"
            variant="link"
            onClick={() => {
              filter = false
            }}
          >
            {t('显示全部', 'Show all')}
          </Button>
        </Empty>
      ) : (
        <List items={[{ title: 'Core' }, { title: 'UI' }]} />
      )}
    </div>
  )
}

export function EmptyOfflineExample() {
  let online = false
  return (
    <div>
      {online ? (
        <Tag tone="success">{t('已连接', 'Connected')}</Tag>
      ) : (
        <Empty title={t('连接不可用', 'Connection unavailable')} icon={WarningIcon}>
          <Button
            variant="default"
            size="sm"
            onClick={() => {
              online = true
            }}
          >
            {t('重连', 'Reconnect')}
          </Button>
        </Empty>
      )}
    </div>
  )
}

export function EmptyFolderExample() {
  let files: File[] = []
  return (
    <div
      style={{
        display: 'grid',
        gap: '12px',
        width: '100%',
        minWidth: '0',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}
    >
      {files.length ? (
        <FileCard name={files[0].name} bytes={files[0].size} />
      ) : (
        <Empty icon={FolderIcon} title={t('文件夹为空', 'Empty folder')} />
      )}
      <Upload
        onFiles={(v) => {
          files = v
        }}
      />
    </div>
  )
}

export function EmptyInboxExample() {
  let newMail = true
  return (
    <div>
      {newMail ? (
        <Notification
          title={t('系统通知', 'System update')}
          onClose={() => {
            newMail = false
          }}
        >
          BingoX UI
        </Notification>
      ) : (
        <Empty icon={MailIcon} title={t('已全部处理', 'Inbox zero')} />
      )}
    </div>
  )
}

export function EmptyGuideExample() {
  return (
    <Empty
      icon={BookIcon}
      title={t('还没有示例', 'No examples yet')}
      detail={t('从安装组件库开始', 'Start by installing the library')}
    >
      <Link href="#/guide">{t('阅读指南', 'Read guide')}</Link>
    </Empty>
  )
}
