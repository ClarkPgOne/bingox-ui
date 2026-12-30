import { readFileSync, writeFileSync } from 'node:fs'
const { components, version } = JSON.parse(readFileSync('generated/catalog.json', 'utf8'))
const count = (list) => list.reduce((sum, c) => sum + 1 + c.variants.length, 0)
const componentBase = 'https://ui.bingox.tech/#/'
const lines = [
  '# BingoX UI 组件能力与示例索引',
  '',
  '本地预览版 ' +
    version +
    ' 收录 ' +
    components.length +
    ' 个组件和 ' +
    count(components) +
    ' 组可运行示例。每组提供中文和英文说明、预览与独立 TSX。点击名称跳转到对应示例。下表链接指向组件库域名，公网入口待上线。本地预览时，按 [README](README.md#run-the-documentation-site) 启动服务，将链接中 `#` 前的地址替换为本地地址。',
  '',
  '[组件总览](' +
    componentBase +
    ') · [业务区块](' +
    componentBase +
    'blocks) · [主题编辑器](' +
    componentBase +
    'theme) · [使用指南](' +
    componentBase +
    'guide)',
  '',
  '每个详情页都可展开交互调试，调整基础示例的可用参数、方向和主题，然后生成代码。按 ⌘ K 或 Ctrl K 搜索示例与属性名。',
  '',
]
for (const [id, label] of Object.entries({
  basic: '基础组件',
  layout: '布局组件',
  form: '表单组件',
  data: '数据展示',
  feedback: '反馈组件',
  navigation: '导航组件',
})) {
  const group = components.filter((c) => c.category === id)
  lines.push(
    '## ' + label,
    '',
    group.length + ' 个组件，共 ' + count(group) + ' 组示例。',
    '',
    '| 组件 | 数量 | 示例 |',
    '| --- | ---: | --- |',
  )
  for (const e of group) {
    const url = componentBase + 'components/' + e.name.toLowerCase()
    const examples = [{ zh: '基础用法', slug: 'basic' }, ...e.variants].map(
      (item) => '[' + item.zh + '](' + url + '?example=' + item.slug + ')',
    )
    lines.push(
      '| [' +
        e.name +
        ' ' +
        e.zh +
        '](' +
        url +
        ') | ' +
        examples.length +
        ' | ' +
        examples.join(' · ') +
        ' |',
    )
  }
  lines.push('')
}
writeFileSync('COMPONENT-GAPS.md', lines.join('\n'))

const { groups } = JSON.parse(readFileSync('public/blocks.json', 'utf8'))
const base = 'http://127.0.0.1:4186/#/'
const blockCount = groups.reduce((n, g) => n + g.items.length, 0)
const blockLines = [
  '# BingoX UI 业务区块 · Business blocks',
  '',
  '[浏览全部区块](' +
    base +
    'blocks) · [安装指南](' +
    base +
    'guide) · [组件 API](COMPONENT-GAPS.md)',
  '',
  groups.length +
    ' 类场景，共 ' +
    blockCount +
    ' 个可交互区块。点击下方标题进入独立预览。使用区块页搜索框按场景或所用组件检索，也可按 ⌘ K 或 Ctrl K 全站搜索。',
  '',
  '[账号与权限组件示例 · Account and access example](scripts/fixtures/account.tsx)',
  '',
  '在已配置 BingoX 的项目中安装 @bingox/ui ' +
    version +
    '，点击「查看代码」复制完整 TSX。切换网站语言即可获取另一种语言的独立示例。代码包含引入样式、初始数据和事件处理逻辑。',
  '',
  '示例仅在当前页面处理数据。重置预览、切换页面或语言都会恢复初始数据。登录、付款、邀请、上传和工单等操作没有连接业务服务，请使用虚构信息。报表导出会在本地生成 CSV。',
  '',
  'Browse ' +
    blockCount +
    ' interactive blocks in ' +
    groups.length +
    ' categories. Install @bingox/ui ' +
    version +
    ' in a BingoX project. Open a title below, choose English and select View code to copy the complete TSX with styles, data and handlers.',
  '',
  'Use sample values only. Data stays on this page and resets on navigation, language change or preview reset. Transactions and submissions are simulated. The report example downloads a local CSV.',
  '',
]
for (const group of groups) {
  blockLines.push(
    '## [' + group.zh + ' · ' + group.en + '](' + base + 'blocks/category/' + group.id + ')',
    '',
  )
  for (const item of group.items) {
    blockLines.push(
      '### [' + item.zh + ' · ' + item.en + '](' + base + 'blocks/' + item.slug + ')',
      '',
      item.desc + item.note,
      '',
      item.help + ' ' + item.guide,
      '',
      item.components
        .map((name) => '[' + name + '](' + base + 'components/' + name.toLowerCase() + ')')
        .join(' · '),
      '',
    )
  }
}
writeFileSync('BLOCKS.md', blockLines.join('\n'))
