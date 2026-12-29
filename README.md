# BingoX UI

独立的 BingoX 组件库和文档网站。基于 BingoX 1.7.0、TypeScript 与 Vite，浏览器运行时不依赖其他 UI 框架。当前为 0.1.0 本地预览版，包含 95 个组件和 798 组可运行示例，每个组件有 8～12 组。原有 80 个组件共 660 组，后续新增的 15 个组件共 138 组。全站提供 1,596 份可独立编译的中英文示例源码。参见[组件能力与示例索引](COMPONENT-GAPS.md)。

## 运行网站

使用 Node.js 22.18 或更新版本。在项目根目录执行以下命令。

```sh
npm ci
npm run dev
```

已经安装依赖时可直接执行 `npm run dev`。默认开发地址为 <http://127.0.0.1:5186/>。使用 ⌘ K 或 Ctrl K 搜索组件、分类或具体示例，例如「表格 行内编辑」。方向键选择结果，Enter 进入文档。详情页直接展示全部示例，每组可独立展开或复制代码、重置状态、切换主题和放大预览。点击示例标题或页内目录后，复制当前链接可以直达该示例。语言、配色、圆角、紧凑模式和视图偏好保存在当前浏览器。

## 构建与测试

| 命令 | 用途 |
| --- | --- |
| `npm run build:lib` | 生成组件模块、声明、样式、组件元数据及本地安装包 |
| `npm run build` | 先构建组件包，再检查全站类型并生成静态网站 |
| `npm run preview` | 在本地预览 `dist/`，默认端口为 4186 |
| `npm run test:package` | 在空目录安装刚生成的包，检查并编译全部中英文示例 |
| `npm test` | 使用 Playwright 的 Chromium 对构建结果做浏览器回归 |
| `ALL_BROWSERS=1 npm test` | 运行 Chromium、Firefox 和 WebKit 回归 |

测试前执行 `npm run build`。首次运行浏览器测试时，如本机缺少引擎，可执行 `npx playwright install chromium firefox webkit`。静态部署时完整复制 `dist/`，通过 HTTP 服务访问。站内使用哈希路由，无需服务端重写规则。

## 在已有的 BingoX 应用中使用

网站的「指南」提供本地安装包下载。也可直接将 `public/bingox-ui-0.1.0.tgz` 放在应用的 package.json 同级，在应用根目录执行 `npm install ./bingox-ui-0.1.0.tgz`。组件模块已预编译，宿主应用提供 BingoX 运行时。

```tsx
import { mount } from 'bingox'
import { Button, Input, Space } from '@bingox/ui'
import '@bingox/ui/style.css'

function App() {
  let name = ''
  return (
    <Space>
      <Input bind:value={name} placeholder="输入姓名" />
      <Button disabled={!name} onClick={() => (name = '')}>清空</Button>
    </Space>
  )
}

mount(App, '#app')
```

## 主题与交互

示例中的订单确认、编辑、发布和邀请只改变预览状态，不会发起业务请求。下载按钮在浏览器内生成文本文件，分享按钮复制当前页面链接。用示例标题旁的重置按钮可恢复初始状态。

默认使用钴蓝，浅色主色为 `#1D5ECB`，深色主色为 `#8BB8FF`。页面或局部容器设置 `data-bx-theme="dark"` 即可启用深色。主题定制页可分别导出两种外观的 CSS 变量，覆盖主色时请一并调整悬停、按下、选中底色、描边、焦点环和对比文字。标准高度为 38px，紧凑模式为 32px。控件、菜单和对话框的默认圆角分别为 6px、8px 和 12px。

- Button 提供 primary、default、soft、outline、dashed、ghost、text、link、danger 九种外观。使用组件页中的「自由搭配」可组合尺寸、形状和图标。
- Typography 用 `lines` 限制行数，展开时移除限制。Grid 可以通过 `minWidth` 自动换列，`rowGap` 单独设置行距。Flex 的 `vertical` 控制主轴方向。
- Textarea 通过 `autoSize` 随输入内容增高，达到 210px 后内部滚动。PinInput 可粘贴以空格或连字符分隔的数字。TagInput 按回车或中英文逗号添加标签，输入框为空时再次回车可提交表单。已设置 `name` 且尚有未确认的标签时，表单会提示先确认再提交。开启 `splitOnPaste` 后，按换行和中英文逗号拆分、去重，再应用 `max` 上限。Cascader 的 `searchable` 支持逐级查询，使用 `clearable` 清空某一级时会保留上级路径。
- Slider 的 `vertical` 和 `reverse` 可独立使用。Progress 的 `format` 接收百分比，返回的文本也会传给辅助技术。CodeBlock 的 `highlightLines` 从第 1 行开始计数。
- Carousel 的 `autoplay` 默认关闭，`interval` 的单位为毫秒。开启后，悬停、焦点移入、标签页隐藏或系统要求减少动态效果时暂停。为自动播放提供显式开关，方便用户停止播放。
- Dialog 和 Drawer 设置 `closeOnBackdrop={false}` 可以防止点击遮罩误关，仍支持 Esc 关闭。Dropdown、Menu 和 Tabs 使用 `disabledItems` 指定键盘导航时跳过的项目。Menu 的方向键只移动焦点，用回车或空格选择。Tabs 的方向键会切换页签，设置 `onRemove` 后可按 Delete 关闭当前页签。Command 的 `keywords` 可为命令添加搜索别名。
- Anchor 和 BackTop 都可以用 `target` 指定滚动容器的元素 ID。Anchor 的 `offset` 预留顶部空间，当前章节改变时由 `onChange` 通知调用方。
- Calendar 支持周视图和月视图。DatePicker 与 Calendar 使用 YYYY-MM-DD 格式的本地日期。DateRangePicker 的值是 `[]` 或 `[开始日, 结束日]`，使用 `maxDays` 限制包含首尾的总天数，启用 `needConfirm` 后快捷范围也需确认。提交后可用 `FormData.getAll(name)` 读取。DateTimePicker 返回不带时区的本地时间，例如 `2026-06-08T09:30`。按 `minTime` 和 `maxTime` 设置每日可确认的时间段。
- Upload 通过 `onFiles` 通知选取、拖入和移除。可开启 `preview` 查看本地图片，用 `request(file, progress, signal)` 上传并报告百分比。业务请求需接收 `signal`，取消时停止传输。示例只在本地模拟进度和失败重试。
- Select 默认单选，设置 `multiple` 后用字符串数组绑定值。多选表单通过 `FormData.getAll(name)` 读取。可组合 `searchable` 和 `clearable`，支持方向键、Enter、Escape 和多选退格删除。
- Select 和 Mentions 异步查询传入 `loadOptions(query, signal)`，返回 `Promise<Option[]>`。可以将信号传给 fetch 以取消过期请求。文档中的异步示例只用本地数据模拟网络延时。
- Pagination 使用从 1 开始的页码。长列表保留首尾页，点击省略号可跨页。支持 `variant`、`shape`、`size`、`showText`、`simple` 和 `showQuickJumper`。分页数据示例用 Select 控制每页条数，用 Table 展示当前页。
- Table 的 `sortable` 接收可排序列的下标数组。表头按升序、降序、还原顺序循环。可用 `sortValue` 提供列的排序值，支持加载与空状态。列管理使用 `fixedColumns`、`hiddenColumns`、`widths` 和 `resizable`。传入 `requestPage(page, size, signal)` 后由服务端提供 `{ rows, total }`，页码从 1 开始。
- VirtualList、Table 和 Select 共用固定行高的虚拟滚动。VirtualList 用 `scrollAlign` 指定目标行对齐方式，滚动至底部时可通过 `onEndReached` 追加数据。Table 与 Select 通过 `virtual` 开启。Table 的排序只处理当前已加载的记录。
- Tree 与 TreeSelect 的节点用 `value` 作为唯一键，省略时回退到 label。复选默认返回所有选中的叶子键。设置 `checkStrictly` 后可以独立选择父节点，`maxCount` 限制选中项总数。Tree 支持拖动同级节点，Alt 加上下键也可调整顺序。
- Form 可在提交、失焦或输入时按字段名执行 `rules`。规则接收字段值、整份 FormData 和 AbortSignal，返回错误字符串或空字符串，支持异步。常用必填、邮箱及格式提示跟随组件语言，`validationMessage` 可覆盖默认文案。删除无效字段或改选同组其他选项后，对应的原生校验提示会清除。Field 关联标签、说明与错误提示。使用 `orientation="responsive"` 时，字段容器窄于 390px 会自动改成上下排列。
- ContextMenu 和 Menubar 共享 `children` 子菜单和 `checked` 选中状态。设置 `radio` 可显示单选标记。用方向键进入或返回上一级菜单。Tour 可通过 `onStepChange` 保存进度，下次打开时传入 `startIndex`。
- 使用 ConfigProvider 设置局部语言、阅读方向、主题、密度、主色及圆角，业务文案和选项名称由应用提供。弹层仍保留在触发器的主题子树中。`primary` 传入三位或六位十六进制色值时，实色按钮会根据背景亮度选用黑色或白色文字。
- QRCode 首次使用时按需加载 MIT 许可的 qrcode-generator 1.5.2，在浏览器内进行 UTF-8 编码。许可见安装包中的 `lib/QR-LICENSE.txt`。用 `downloadName` 启用 SVG 下载。设置中心图标时会自动切换至 H 级纠错。`status` 由调用方控制，示例模拟失效与扫码，不连接登录服务。
- 旧版网站曾自动保存默认朱砂色。首次升级将旧朱砂和群青映射为钴蓝，之后手动选择的朱砂会正常保留。此迁移仅限组件库网站。

## 设计与目录

沿用 BingoX 的原生状态、编译期依赖分析和局部更新机制。库和网站共用同一套可运行示例，使用公开 API，独立于框架仓库和动效项目。样式通过 CSS 变量定制，按需引入使用 ESM 具名导出。导入体积是 esbuild 针对单个导出进行 tree shaking、压缩、gzip 后的测量值，未包含共享样式与运行时。

| 目录 | 内容 |
| --- | --- |
| `src/ui` | 基础、布局、表单、数据展示、反馈、导航六类共 95 个组件和主题样式 |
| `src/site` | 组件总览、快捷搜索、指南、设计规范、主题编辑器、双语文档与示例 |
| `src/site/previews` | 总览卡片的双语说明和交互预览。默认复用详情页的基础示例，也可在相应模块导出 `组件名Preview` 定制预览 |
| `scripts/catalog.mjs` | 读取 TypeScript 参数类型和示例源码，生成可供工具读取的 `components.json`、站内目录 `generated/catalog.json` 和源码模板 `generated/sources.json` |
| `vendor` | 来自 create-bingox 1.7.0 发布包的核心运行时与 Vite 插件，保留原许可证 |
| `lib`、`dist` | 生成的组件包内容与独立网站产物 |

新增组件时从 `src/ui/index.ts` 导出组件，在 `src/site/entries.json` 补充分类与中英文说明，在 `src/site/demos/` 下对应分类的 TSX 文件添加同名 Example 函数，并更新总览顺序和测试数量。原有 80 个组件的扩展示例按六类放在 `src/site/demos/more-*.tsx`，新增示例文件时需在 `scripts/catalog.mjs` 和 `src/site/showcase.ts`同步登记。后续 15 个组件的前三组示例位于 `src/site/demos/advanced.tsx`。其余用法按输入、交互、展示分布在 `patterns-inputs.tsx`、`patterns-actions.tsx` 和 `patterns-views.tsx`。原有的基础示例保留在 `src/site/examples.tsx`。额外用法在 `src/site/variants.json` 中登记函数名后缀及中英文标题，在 `src/site/example-notes.json` 添加对应示例的中英文说明。示例代码、双语文档和安装包编译检查会同步更新。修改 API 或示例后重新运行 `npm run build` 刷新生成内容。

当前组件包提供浏览器 DOM 入口，未发布到公共 npm，也未提供服务端渲染或水合入口。演示数据在浏览器内处理，无需后台或远程资源。
