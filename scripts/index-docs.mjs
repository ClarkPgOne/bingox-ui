import { readFileSync, writeFileSync } from 'node:fs'
const { components, version } = JSON.parse(readFileSync('generated/catalog.json', 'utf8'))
const count = (list) => list.reduce((sum, c) => sum + 1 + c.variants.length, 0)
const { homepage } = JSON.parse(readFileSync('package.json', 'utf8'))
const base = new URL('/', homepage).href
const preview = '公网入口待上线。本地预览时，按 [README](README.md#run-the-documentation-site) 启动服务，将链接中的站点域名替换为本地预览地址，保留路径与查询参数。'
const lines = [
  '# BingoX UI 组件能力与示例索引',
  '',
  preview,
  '',
  '本地预览版 ' +
    version +
    ' 收录 ' +
    components.length +
    ' 个组件和 ' +
    count(components) +
    ' 组可运行示例。每组提供中文和英文说明、预览与独立 TSX。点击名称跳转到对应示例。',
  '',
  '[组件总览](' +
    base +
    ') · [业务区块](' +
    base +
    'blocks/) · [主题编辑器](' +
    base +
    'theme/) · [使用指南](' +
    base +
    'guide/)',
  '',
  '固定图标通过 `@bingox/ui/icons` 或单独路径引入。组件属性可直接传入 `icon={SearchIcon}`，已知选项可直接切换组件引用。动态名称会自动按需加载，无需配置插件。[引入方式与动态切换](' + base + 'components/icon/?section=import)',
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
    const url = base + 'components/' + e.name.toLowerCase() + '/'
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
const blockCount = groups.reduce((n, g) => n + g.items.length, 0)
const blockLines = [
  '# BingoX UI 业务区块 · Business blocks',
  '',
  preview,
  '',
  '[浏览全部区块](' +
    base +
    'blocks/) · [安装指南](' +
    base +
    'guide/) · [组件 API](COMPONENT-GAPS.md)',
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
  '保留区块代码顶部的图标导入。已导入的组件引用支持同步切换。动态名称会自动加载并缓存对应分包，无需配置 `bingoxIcons()`。[图标按需加载](' + base + 'components/icon/?section=import)',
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
  'Keep the icon imports at the top of each block. Imported references switch synchronously. Names load and cache their chunk on first use without an extra Vite plugin.',
  '',
  'Use sample values only. Data stays on this page and resets on navigation, language change or preview reset. Transactions and submissions are simulated. The report example downloads a local CSV.',
  '',
]
for (const group of groups) {
  blockLines.push(
    '## [' + group.zh + ' · ' + group.en + '](' + base + 'blocks/category/' + group.id + '/)',
    '',
  )
  for (const item of group.items) {
    blockLines.push(
      '### [' + item.zh + ' · ' + item.en + '](' + base + 'blocks/' + item.slug + '/)',
      '',
      item.desc + item.note,
      '',
      item.help + ' ' + item.guide,
      '',
      ...(item.icons.length ? ['按需引入 · Icon imports ' + item.icons.map((key) => '`@bingox/ui/icons/' + key + '`').join(', '), ''] : []),
      item.components
        .map((name) => '[' + name + '](' + base + 'components/' + name.toLowerCase() + '/)')
        .join(' · '),
      '',
    )
  }
}
writeFileSync('BLOCKS.md', blockLines.join('\n'))
