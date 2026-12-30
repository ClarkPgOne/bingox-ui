import {
  Avatar,
  AvatarGroup,
  Button,
  Calendar,
  Card,
  Carousel,
  CodeBlock,
  Countdown,
  List,
  Tag,
  Space,
  Typography,
} from '../../ui'
import { FileIcon, ResetIcon } from '@bingox/ui/icons'
import { ImageDemo2Example } from '../demos/data'
import { t } from '../state'

const people = ['Lin', 'Max', 'Alex', 'Zoë', 'Jo', 'Li', 'Sam'].map((name, i) => ({
  name,
  src: i < 4 ? './person' + (i + 1) + '.svg' : undefined,
}))

export function AvatarPreview() {
  return (
    <div class="portraits">
      <Avatar name="Lin" src="./person1.svg" size={32} />
      <Avatar name="Max" src="./person2.svg" size={40} />
      <Avatar name="Alex" src="./person3.svg" size={50} />
      <Avatar name="BX" shape="square" size={44} />
    </div>
  )
}
export function AvatarGroupPreview() {
  return <AvatarGroup items={people} max={4} size={42} />
}
export function TagPreview() {
  return (
    <Space gap={8}>
      <Tag dot tone="success">
        {t('已完成', 'Done')}
      </Tag>
      <Tag dot tone="info">
        {t('进行中', 'Active')}
      </Tag>
      <Tag dot tone="warning">
        {t('待处理', 'Pending')}
      </Tag>
    </Space>
  )
}
export function CardPreview() {
  return (
    <Card title="BingoX UI" footer={<AvatarGroup items={people} max={3} size={22} />}>
      <Typography variant="muted">
        {t('组件库设计与开发', 'Component design and development')}
      </Typography>
    </Card>
  )
}
export function ListPreview() {
  return (
    <List
      compact
      bordered
      items={[
        { icon: FileIcon, title: 'index.ts', extra: <small>1.6 KB</small> },
        { icon: FileIcon, title: 'style.css', extra: <small>8.4 KB</small> },
      ]}
    />
  )
}
export function CalendarPreview() {
  return <Calendar week />
}
export function CarouselPreview() {
  return (
    <Carousel
      items={[
        <Space>
          <Avatar name="UI" src="./person3.svg" size={32} />
          BingoX UI
        </Space>,
        <Space>
          <Avatar name="Motion" src="./person2.svg" size={32} />
          BingoX Motion
        </Space>,
        <Space>
          <Avatar name="Core" src="./person4.svg" size={32} />
          BingoX Core
        </Space>,
      ]}
    />
  )
}
export function ImagePreview() {
  return <ImageDemo2Example />
}
export function CodeBlockPreview() {
  return <CodeBlock code={'let count = 0\ncount += 1'} language="TS" lineNumbers />
}
export function CountdownPreview() {
  let paused = true
  let finished = false
  let revision = 0
  function timer(_revision: number) {
    return (
      <Countdown
        seconds={60}
        paused={paused}
        onFinish={() => {
          finished = true
          paused = true
        }}
      />
    )
  }
  function reset() {
    finished = false
    paused = true
    revision++
  }
  return (
    <div class="preview-stack">
      {timer(revision)}
      <Space gap={8}>
        <Button
          size="sm"
          variant="soft"
          onClick={() => {
            if (finished) reset()
            paused = !paused
          }}
        >
          {finished ? t('重新开始', 'Restart') : paused ? t('开始', 'Start') : t('暂停', 'Pause')}
        </Button>
        <Button
          size="sm"
          variant="default"
          label={t('重置倒计时', 'Reset timer')}
          icon={ResetIcon}
          onClick={reset}
        />
      </Space>
    </div>
  )
}
