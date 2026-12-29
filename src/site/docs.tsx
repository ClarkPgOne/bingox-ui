import { onCleanup } from 'bingox'
import {
  Button,
  Radio,
  Select,
  Form,
  Icon,
  Input,
  paths,
  Space,
  Switch,
  type IconName,
} from '../ui'
import {
  color,
  current,
  defaultRadius,
  components,
  cssTheme,
  dark,
  density,
  label,
  palette,
  radius,
  t,
  url,
  version,
  type Entry,
} from './state'
import { Code, copy } from './code'
import { Contents, Gallery, samplesFor } from './gallery'

const purpose: Record<string, [string, string]> = {
  closeOnBackdrop: [
    '是否允许点击遮罩关闭，默认开启。关闭按钮和 Esc 仍然可用',
    'Allow backdrop clicks to dismiss. Close and Escape remain available.',
  ],
  thickness: [
    '进度条粗细，单位 px。圆环最大约 10px',
    'Bar thickness in pixels. Circular strokes are capped at about 10px.',
  ],
  disabledItems: [
    '按名称禁用指定项，键盘切换时跳过',
    'Disable named items and skip them during keyboard navigation',
  ],
  checkStrictly: [
    '允许单独选择父节点。多选时勾选父节点不会改变子节点',
    'Select a parent independently without changing its children',
  ],
  showLine: ['用连接线标示节点层级', 'Show tree connector lines'],
  maxCount: [
    '多选数量上限。整组选中会超出上限时，需单独选择子项',
    'Maximum selected keys. Choose individual children when selecting a group would exceed the limit.',
  ],
  maxTagCount: [
    '选择框最多显示的名称数，超出的项目显示为 +N',
    'Limit visible names and summarize additional selections as +N',
  ],
  disabledDate: [
    '接收 YYYY-MM-DD。返回 true 时该日期不可选',
    'Return true for a YYYY-MM-DD date to prevent selecting it',
  ],
  formatDate: [
    '格式化选择框中的日期，绑定值和提交格式保持不变',
    'Format the displayed date while preserving bound and submitted values',
  ],
  maxDays: [
    '一次可选的最长连续天数，起止日均计入',
    'Maximum range length including both endpoints',
  ],
  needConfirm: [
    '选完起止日期或快捷范围后，点确定才提交',
    'Require confirmation for both manual and preset ranges',
  ],
  minTime: [
    '每天可确认的最早时间，格式 HH:mm，含该分钟',
    'Earliest allowed local time in HH:mm, inclusive',
  ],
  maxTime: [
    '每天可确认的最晚时间，格式 HH:mm，含该分钟',
    'Latest allowed local time in HH:mm, inclusive',
  ],
  defaultTime: [
    '未选日期时间时的起始时刻，优先于 minTime，缺省为 00:00',
    'Initial time when empty. Falls back to minTime and then 00:00.',
  ],
  showNow: [
    '显示“此刻”，按分钟步长向下取整，确认后提交',
    'Offer the current local time rounded down to the minute step for confirmation',
  ],
  autoSize: [
    '按输入内容增高，最高 210px，超出后可滚动',
    'Grow to fit text up to 210px, then scroll',
  ],
  orientation: [
    '标签默认在上方。responsive 模式在容器宽度小于 390px 时由横排改为竖排',
    'Place the label above by default. Responsive fields stack below a container width of 390px.',
  ],
  extra: ['标签旁的说明或操作，例如生成按钮', 'Additional content or action beside the label'],
  optional: ['显示选填标记，required 优先', 'Mark as optional unless required is set'],
  empty: ['没有数据时显示的内容', 'Content to show when the list is empty'],
  onEndReached: [
    '滚动到底部时触发一次，追加数据后可再次触发',
    'Called once at the bottom until the row count changes',
  ],
  scrollAlign: [
    '将指定行对齐到视口顶部、中央或底部，配合 scrollToIndex 使用',
    'Align scrollToIndex with the start, center or end of the viewport',
  ],
  rowGap: [
    '同列卡片间的垂直间距，默认沿用 gap，单位 px',
    'Vertical separation between items in px. Defaults to gap.',
  ],
  status: [
    '由应用传入正常、加载中、已过期或已扫码状态，默认正常',
    'Application-controlled state. Defaults to active. The app handles scan detection and expiry.',
  ],
  onRefresh: [
    '过期后点击刷新触发。更新 value 并将 status 设回 active',
    'Request a new value after expiry. Update value and set status back to active.',
  ],
  downloadName: [
    '显示下载按钮并指定 SVG 文件名，自动补齐 .svg',
    'Show a download button with this filename. The .svg extension is optional.',
  ],
  description: ['显示在悬浮按钮图标旁的短文字', 'Short caption beside the floating action icon'],
  badge: [
    '角标计数，0 时隐藏，超过 99 显示为 99+',
    'Badge count. Zero hides it and values over 99 display as 99+.',
  ],
  startIndex: [
    '打开时的起始步骤，从 0 开始，可恢复之前的进度',
    'Zero-based step to start or resume from when opening',
  ],
  maskColor: [
    '高亮区域以外的遮罩颜色，可设置透明度',
    'Overlay color around the highlight, including opacity',
  ],
  indicator: ['用步骤数字或圆点显示当前进度', 'Show progress as a step count or dots'],
  nextLabel: ['下一步按钮文字', 'Next button text'],
  finishLabel: ['最后一步的完成按钮文字', 'Finish button text on the last step'],
  skipLabel: [
    '设置后在最后一步前显示跳过按钮',
    'Show a skip button before the final step with this label',
  ],
  onSkip: [
    '点击跳过时调用，按 Esc 关闭时不会触发',
    'Called when Skip is pressed. Escape dismisses without skipping.',
  ],
  side: ['窄屏抽屉弹出方向，默认从左侧进入', 'Drawer side on narrow screens, left by default'],
  collapsibleGroups: [
    '允许分别折叠和展开各个导航分组',
    'Allow navigation groups to collapse independently',
  ],
  direction: [
    '局部内容的阅读方向，可选 ltr 或 rtl，默认继承父级',
    'Reading direction, ltr or rtl. Inherits from the parent by default.',
  ],
  breakpoint: [
    '不超过此视口宽度时使用抽屉，默认 640px',
    'Switch to a drawer at or below this viewport width, default 640px',
  ],
  onUpdateCollapsed: ['折叠状态变化，可配合 bind:collapsed', 'Collapse handler for bind:collapsed'],
  defaultCollapsed: ['初始是否收起为图标栏', 'Start with the icon rail'],
  collapsed: ['受控的折叠状态', 'Controlled collapsed state'],
  menus: [
    '顶层菜单包含 label 和 items，支持 icon 和 disabled。命令支持 children 子菜单、checked 勾选和 radio 单选',
    'Groups have label, items, optional icon and disabled. Actions support children, checked and radio.',
  ],
  onStepChange: ['切换后返回从 0 开始的步骤索引', 'Receive the new zero-based step index'],
  steps: [
    '每一步包含 title、可选的 description 和 target。目标可用选择器或返回元素的函数，省略时居中。用 placement 指定偏好方向，cover 添加封面',
    'Each step has a title, optional description and target selector or element getter. Omit the target to center. Set placement for a preferred side and cover for a header.',
  ],
  actions: [
    '展开后的操作列表，选择后回传 value',
    'Expandable action list. Selection returns the action value.',
  ],
  inline: [
    '跟随文档流，默认固定在视口右下角',
    'Use normal flow instead of the default bottom-right position',
  ],
  closeDelay: [
    '指针离开后的宽限时间，默认 180ms',
    'Grace period after pointer exit, default 180ms',
  ],
  openDelay: ['悬停后等待的毫秒数，默认 260', 'Hover delay in milliseconds, default 260'],
  trigger: ['触发按钮内的内容，可放入头像或文字', 'Button content such as an avatar or text'],
  background: ['浅色背景和静区颜色', 'Light background and quiet-zone color'],
  color: ['深色模块的 CSS 颜色', 'CSS foreground for dark modules'],
  level: ['纠错级别 L、M、Q 或 H，默认 M', 'Error correction level L, M, Q or H. Defaults to M.'],
  onRangeChange: [
    '渲染区间变化时传回开始和结束索引，包含开始，不包含结束',
    'Report rendered indices with an inclusive start and exclusive end',
  ],
  scrollToIndex: ['滚动到指定的零基索引', 'Scroll to a zero-based row index'],
  overscan: [
    '视口上下额外渲染的行数，默认各 3 行',
    'Extra rows on either side of the viewport, default 3',
  ],
  renderItem: ['用从 0 开始的行索引渲染内容', 'Render a row by its zero-based index'],
  onPreview: ['鼠标悬停或键盘聚焦时通知当前日期', 'Report the date on hover or focus'],
  range: ['高亮的起止日期，按时间升序排列', 'Pair of highlighted dates in ascending order'],
  onReorder: ['排序后接收新节点树，不修改原数组', 'Receive a reordered copy of the node tree'],
  draggable: ['允许同级排序，搜索期间暂停', 'Enable sibling reordering except while filtering'],
  onCheckedChange: ['选择后返回完整的选中键集合', 'Receive the full list of selected keys'],
  defaultCheckedKeys: ['默认选中的键集合', 'Initial checked keys'],
  checkedKeys: ['受控的选中键集合', 'Controlled selected keys'],
  requestPage: [
    '接收从 1 开始的页码、每页条数、取消信号，返回 rows 和 total。加载失败可重试',
    'Receives a one-based page, page size and AbortSignal. Resolve with rows and total. Failed pages can be retried.',
  ],
  pageSize: ['每次请求的条数，默认 10', 'Page size per request, defaults to 10'],
  rowHeight: ['固定行高，单位 px，默认 40', 'Fixed row height in pixels, default 40'],
  onWidthsChange: [
    '用户调宽后传回包含隐藏列的完整列宽数组',
    'Receive all resized widths including hidden columns',
  ],
  resizable: [
    '通过表头分隔条拖动或按左右方向键调宽',
    'Drag a header separator or use arrow keys to resize',
  ],
  widths: [
    '按原始列顺序指定像素宽度，最小 68px',
    'Widths in original column order with a 68px minimum',
  ],
  hiddenColumns: [
    '隐藏列的原始索引，从 0 开始，至少保留一列',
    'Zero-based original column indices to hide. At least one remains visible.',
  ],
  fixedColumns: [
    '从左侧起固定的可见列数，默认 0',
    'Number of leading visible columns to pin, default 0',
  ],
  error: [
    '非空时显示错误并标记输入无效',
    'Show an inline error and mark the input invalid when nonempty',
  ],
  help: ['字段下方的补充说明', 'Hint associated with the form control'],
  presets: [
    '快捷范围列表，每项包括 label 和一对 YYYY-MM-DD 日期组成的 value',
    'Presets with a label and two YYYY-MM-DD dates in value',
  ],
  loadChildren: [
    '首次展开 lazy 节点时加载子项，接收节点和取消信号',
    'Load children for a lazy node on demand. Receives the node and an AbortSignal.',
  ],
  request: [
    '接收文件、0 到 100 的进度回调和取消信号。Promise 拒绝时允许重试',
    'Receives a File, percent callback and AbortSignal. Reject the promise to allow retry.',
  ],
  validateOn: [
    '默认提交时校验。input 和 blur 还会在输入或失焦时重新检查关联字段',
    'Validate on submit by default. Input or blur also rechecks dependent fields.',
  ],
  rules: [
    '按字段 name 配置校验函数，接收值、FormData 与 AbortSignal，返回错误信息或空字符串，支持 Promise',
    'Map field names to validators receiving the value, FormData and an AbortSignal. Return an error or empty string, optionally as a promise.',
  ],
  virtual: [
    '仅渲染可见的固定高度行及缓冲区',
    'Render only visible fixed-height rows and a small buffer',
  ],
  minWidth: ['期望的最小列宽，默认 140px', 'Preferred minimum column width, 140px by default'],
  primary: [
    '主色 CSS 色值，自动生成悬停和选中态。使用三位或六位十六进制色值时，自动调整主按钮文字颜色',
    'CSS accent for hover and selection. Three- or six-digit hex colors also adapt the text on solid buttons',
  ],
  radius: ['控件圆角，单位 px', 'Control radius in pixels'],
  theme: ['局部明暗主题，默认继承', 'Local light or dark theme, inherited by default'],
  locale: [
    '局部提示语言，未设置时继承上级或页面语言',
    'Built-in labels inherit from the parent or document',
  ],
  shape: ['形状', 'Shape'],
  block: ['占满容器宽度', 'Fill the available width'],
  iconPosition: ['图标放在文字前或后', 'Icon before or after text'],
  dashed: ['使用虚线分隔', 'Dashed divider'],
  href: ['链接地址', 'Destination URL'],
  external: ['在新标签页打开', 'Open in a new tab'],
  underline: ['下划线样式', 'Underline style'],
  text: ['文本内容', 'Text content'],
  query: ['匹配关键词', 'Search term'],
  caseSensitive: ['匹配时区分大小写', 'Match case'],
  keys: ['按键名称列表', 'Names of keys'],
  separator: ['按键之间的分隔符', 'Separator between keys'],
  copiedLabel: ['复制成功后显示的文本', 'Success label after copying'],
  iconOnly: ['仅显示图标', 'Show only the icon'],
  onCopy: ['复制完成回调', 'Copy completion handler'],
  ratio: ['宽度除以高度，默认 16/9', 'Width divided by height, defaults to 16/9'],
  width: ['宽度，单位 px', 'Width in px'],
  height: ['高度，单位 px', 'Height in px'],
  horizontal: ['水平排列', 'Horizontal direction'],
  first: ['第一块面板的内容', 'Contents of the first pane'],
  second: ['第二块面板的内容', 'Contents of the second pane'],
  min: ['允许的最小值', 'Minimum value'],
  offset: ['距容器边缘的偏移量，单位 px', 'Offset in px from the edge'],
  bottom: ['固定在底部', 'Stick to the bottom'],
  angle: ['旋转角度', 'Rotation in degrees'],
  opacity: ['透明度，从 0 到 1', 'Opacity from 0 to 1'],
  revealable: ['允许切换密码可见性', 'Show a password visibility toggle'],
  maxLength: ['最多输入的字符数', 'Character limit'],
  showCount: ['显示当前字符数', 'Show character count'],
  prefix: ['前缀文本', 'Prefix text'],
  suffix: ['后缀文本', 'Suffix text'],
  invalid: ['标记为校验失败', 'Mark the field as invalid'],
  renderOption: ['自定义单个选项的内容', 'Render the contents of an option'],
  indeterminate: ['显示半选状态', 'Mixed selection state'],
  card: ['使用卡片样式', 'Use card styling'],
  inputValue: ['选中时提交的表单值', 'Submitted value when checked'],
  checkedText: ['开启时的文本', 'Text when on'],
  uncheckedText: ['关闭时的文本', 'Text when off'],
  resize: ['允许垂直改变高度', 'Allow vertical resizing'],
  step: ['每次增减的步长', 'Step size'],
  controls: ['显示加减按钮', 'Show stepper controls'],
  showValue: ['显示当前数值', 'Show the current value'],
  unit: ['数值单位', 'Unit of measurement'],
  heart: ['使用心形图标', 'Use heart icons'],
  readOnly: ['只读模式', 'Read-only mode'],
  accept: ['可选择的文件扩展名或 MIME 类型', 'Accepted file extensions or MIME types'],
  dropzone: ['显示文件拖放区域', 'Show a drop zone'],
  onFiles: ['添加或移除文件时返回当前列表', 'Receive the file list after a change'],
  selectAll: ['显示全选与半选控件', 'Show a select-all checkbox with mixed state'],
  colors: ['预设色值列表', 'Preset colors'],
  custom: ['允许自选颜色', 'Allow custom colors'],
  weekStart: ['每周第一天，0 为周日，1 为周一', 'First weekday, 0 for Sunday or 1 for Monday'],
  week: ['每次显示一周', 'Show a single week'],
  minuteStep: ['分钟选项的间隔', 'Interval in minutes'],
  seconds: ['显示秒选择器', 'Show the seconds picker'],
  titles: ['可选和已选两列的标题', 'Source and destination column titles'],
  limit: ['最多显示的建议数', 'Maximum number of suggestions'],
  length: ['输入位数', 'Number of digits'],
  mask: ['隐藏已输入的数字', 'Mask entered digits'],
  onComplete: ['输入完整时触发', 'Called when all digits are filled'],
  striped: ['隔行显示底色', 'Alternate row backgrounds'],
  bordered: ['显示边框', 'Show borders'],
  compact: ['使用紧凑样式', 'Use compact presentation'],
  sticky: ['滚动时固定表头', 'Keep the table header visible while scrolling'],
  cover: ['卡片顶部封面', 'Cover content'],
  hoverable: ['悬停时突出显示卡片', 'Highlight the card on hover'],
  selected: ['选中状态', 'Selection state'],
  precision: ['保留的小数位数', 'Number of decimal places'],
  trend: ['显示百分比变化', 'Change as a percentage'],
  reverse: ['倒序展示', 'Reverse the order'],
  accordion: ['同时最多展开一项', 'Expand at most one panel'],
  plain: ['隐藏外边框', 'Hide the outer border'],
  loop: ['首尾循环切换', 'Wrap around at the ends'],
  dots: ['显示分页圆点', 'Show slide indicators'],
  marked: ['带标记的日期列表，使用 YYYY-MM-DD', 'Marked dates in YYYY-MM-DD format'],
  alt: ['图片替代文本', 'Alternative text'],
  fit: ['图片适配方式', 'Image fit'],
  preview: ['允许点击放大查看', 'Enable zoom preview'],
  fallback: ['加载失败时的替代内容', 'Content shown on load failure'],
  code: ['代码文本', 'Code snippet'],
  language: ['语言标记', 'Language label'],
  copyable: ['允许复制内容', 'Enable copy button'],
  lineNumbers: ['显示行号', 'Show line numbers'],
  paused: ['暂停倒计时', 'Pause the countdown'],
  onFinish: ['倒计时结束时调用', 'Called when the timer reaches zero'],
  showHours: ['显示小时数', 'Display hours'],
  bytes: ['文件大小，单位为字节', 'File size in bytes'],
  onRemove: ['请求移除时调用', 'Removal handler'],
  placement: ['显示位置', 'Placement'],
  message: ['确认提示内容', 'Confirmation prompt'],
  onConfirm: ['确认操作回调', 'Confirmation handler'],
  danger: ['突出显示危险操作', 'Emphasize a destructive action'],
  confirmLabel: ['确认按钮文本', 'Confirm button text'],
  cancelLabel: ['取消按钮文本', 'Cancel button text'],
  detail: ['补充说明', 'Supporting text'],
  circle: ['使用环形进度条', 'Show a circular progress indicator'],
  avatar: ['显示头像占位符', 'Show a placeholder avatar'],
  animated: ['使用脉冲动画', 'Enable pulse animation'],
  interactive: ['允许点击切换步骤', 'Allow step selection'],
  target: ['指定滚动容器', 'Scroll container'],
  threshold: ['显示按钮所需的滚动距离，单位 px', 'Scroll distance in px before the button appears'],
  fixed: ['将按钮固定在视口边缘', 'Fix the button to the viewport edge'],
  smooth: ['平滑滚动', 'Smooth scrolling'],
  subtitle: ['副标题', 'Subtitle'],
  onBack: ['返回操作回调', 'Back action handler'],
  backLabel: ['返回按钮的无障碍名称', 'Accessible back button label'],
  variant: ['外观样式', 'Appearance'],
  icon: ['图标名称', 'Icon name'],
  loading: ['显示加载状态', 'Show a loading state'],
  loadingText: ['等待数据时的提示', 'Loading message'],
  emptyText: ['没有数据时的提示', 'Empty state message'],
  errorText: ['请求失败时的提示', 'Load error message'],
  multiple: ['多选模式，值为字符串数组', 'Select multiple values as a string array'],
  clearable: ['显示清空按钮', 'Show a clear button'],
  clearLabel: ['清空按钮的无障碍名称', 'Accessible clear button label'],
  searchable: ['按名称或值筛选选项', 'Filter by label or value'],
  loadOptions: [
    '按关键词异步获取选项，信号可用于取消过期请求',
    'Load options by keyword. Use the signal to cancel stale requests.',
  ],
  sortable: ['可排序的列序号，从 0 开始', 'Zero-based indices of sortable columns'],
  sortValue: ['指定单元格的排序值', 'Return a comparable value for a cell'],
  size: ['尺寸', 'Size'],
  type: ['原生 HTML 类型', 'Native HTML type'],
  disabled: ['禁用交互', 'Disable interaction'],
  children: ['嵌套内容', 'Nested content'],
  label: ['显示文本或无障碍名称', 'Label or accessible name'],
  onClick: ['点击按钮时调用', 'Click handler'],
  vertical: ['垂直排列', 'Vertical direction'],
  columns: ['列数或列标题', 'Column count or titles'],
  align: ['对齐方式', 'Alignment'],
  justify: ['主轴对齐', 'Main-axis alignment'],
  wrap: ['允许换行', 'Allow wrapping'],
  gap: ['元素间距，单位 px', 'Gap in px'],
  header: ['页头', 'Header'],
  sidebar: ['侧栏', 'Sidebar'],
  footer: ['底部内容', 'Footer'],
  placeholder: ['空值占位文本', 'Placeholder'],
  value: ['受控值', 'Controlled value'],
  defaultValue: ['非受控初始值', 'Uncontrolled initial value'],
  onUpdateValue: ['值变更回调，可通过 bind:value 绑定', 'Change handler for bind:value'],
  required: ['表单必填', 'Required field'],
  options: ['可选项及其值', 'Available choices'],
  autocomplete: ['原生自动填充提示', 'Autofill hint'],
  name: ['名称', 'Name'],
  validationMessage: [
    '自定义校验提示。常用必填、邮箱及格式提示跟随组件语言，其他情况使用浏览器提示',
    'Override validation feedback. Common required, email and pattern errors follow the component locale. Other errors use the browser message',
  ],
  onSubmit: ['通过校验后的提交回调', 'Called after validation'],
  title: ['标题', 'Title'],
  rows: ['行数或行数据', 'Row count or row data'],
  caption: ['表格名称', 'Table name'],
  src: ['图片地址', 'Image URL'],
  tone: ['语义颜色', 'Semantic color'],
  dot: ['显示状态点', 'Show a dot'],
  count: ['数量', 'Count'],
  max: ['最大值或显示上限', 'Maximum value or display limit'],
  nodes: ['分层节点数据', 'Nested nodes'],
  expanded: ['初始展开', 'Initially expanded'],
  onSelect: ['选中项回调', 'Selection handler'],
  open: ['控制显示状态', 'Visibility'],
  onUpdateOpen: ['展开状态变化，可通过 bind:open 绑定', 'Change handler for bind:open'],
  closeLabel: ['关闭按钮名称', 'Accessible close label'],
  onClose: ['关闭时调用', 'Dismiss handler'],
  items: ['选项列表', 'Items'],
  panel: ['根据选中项渲染内容', 'Render the selected panel'],
  pages: ['总页数', 'Total pages'],
  previous: ['上一页按钮名称', 'Previous page label'],
  next: ['下一页按钮名称', 'Next page label'],
}
const specific: Record<string, [string, string]> = {
  'Typography.lines': [
    '超出行数时省略，留空显示全文',
    'Clamp text after this many lines. Omit for full text.',
  ],
  'Typography.strong': ['加重字重', 'Use a heavier weight'],
  'Typography.tone': ['为正文添加语义颜色', 'Semantic color for text'],
  'Grid.minWidth': [
    '按最小列宽自动分栏，设置后优先于 columns，单位 px',
    'Fit columns automatically to a minimum width in px, overriding columns',
  ],
  'Grid.rowGap': ['纵向间距，默认与 gap 一致，单位 px', 'Vertical gap in px. Defaults to gap.'],
  'Flex.vertical': ['沿纵向排列子元素', 'Arrange children in a column'],
  'Space.align': ['子元素的交叉轴对齐方式，默认居中', 'Cross-axis alignment, centered by default'],
  'TagInput.splitOnPaste': [
    '按中英文逗号和换行拆分粘贴的标签，自动去重并遵守 max',
    'Split pasted text on commas and newlines, remove duplicates and respect max',
  ],
  'Slider.reverse': ['反转滑动方向与填充起点', 'Reverse the axis and the fill origin'],
  'Slider.vertical': ['垂直显示，默认从底部向上递增', 'Arrange vertically from bottom to top'],
  'Textarea.autoSize': [
    '高度随输入调整，最高 210px。开启后禁用手动缩放',
    'Fit the content up to 210px, with manual resizing disabled',
  ],
  'Cascader.clearable': ['清空当前层级及后续路径', 'Clear the current level and its descendants'],
  'Cascader.searchable': ['每一级单独搜索当前可选项', 'Filter available options at each level'],
  'Badge.count': [
    '显示的数值。默认隐藏 0，省略时显示圆点',
    'Omit for a dot. Zero is hidden by default.',
  ],
  'Badge.showZero': ['保留数值为零的徽标', 'Keep the badge visible when its count is zero'],
  'Badge.tone': ['圆点和计数的语义色', 'Semantic color for the dot and count'],
  'Carousel.autoplay': [
    '自动翻页。悬停、焦点进入、页面隐藏或系统启用减少动态效果时暂停',
    'Advance automatically unless hovered, focused, hidden or reduced motion is enabled',
  ],
  'Carousel.interval': [
    '自动播放的间隔，默认 4000ms，至少 1000ms',
    'Autoplay interval in ms. Defaults to 4000 with a minimum of 1000.',
  ],
  'CodeBlock.wrap': [
    '长行自动折行，不改变复制内容',
    'Wrap long lines without altering copied text',
  ],
  'CodeBlock.highlightLines': [
    '需要高亮的行号，从 1 开始',
    'Line numbers to emphasize, starting at 1',
  ],
  'Alert.banner': [
    '占满可用宽度，标题与操作并排显示，空间不足时自动换行',
    'Fill the available width and wrap the action below the title on narrow screens',
  ],
  'Progress.format': [
    '接收 0 到 100 的百分比，返回进度文字',
    'Format a percentage between 0 and 100 as progress text',
  ],
  'Popconfirm.onCancel': ['点击取消按钮时触发', 'Called when the cancel button is pressed'],
  'Popover.offset': [
    '触发器与弹层之间的间距，默认 6px',
    'Gap between trigger and popup, 6px by default',
  ],
  'Popover.width': [
    '弹层宽度，受视口宽度限制，单位 px',
    'Popup width in px, constrained to the viewport',
  ],
  'Popconfirm.offset': [
    '触发器与弹层之间的间距，默认 6px',
    'Gap between trigger and popup, 6px by default',
  ],
  'Popconfirm.width': [
    '弹层宽度，受视口宽度限制，单位 px',
    'Popup width in px, constrained to the viewport',
  ],
  'Tooltip.offset': [
    '触发器与弹层之间的间距，默认 6px',
    'Gap between trigger and popup, 6px by default',
  ],
  'Tooltip.width': [
    '弹层宽度，受视口宽度限制，单位 px',
    'Popup width in px, constrained to the viewport',
  ],
  'Menu.icons': ['与 items 顺序一致的图标列表', 'Icons in the same order as items'],
  'Breadcrumb.separator': [
    '自定义层级分隔文字，默认使用箭头',
    'Text between crumbs. Defaults to a chevron.',
  ],
  'Dropdown.selected': [
    '当前项名称，在对应选项右侧显示勾选标记',
    'Label of the selected item to mark with a check',
  ],
  'Dropdown.width': [
    '弹层宽度，默认跟随按钮宽度',
    'Popup width in px. Defaults to the trigger width.',
  ],
  'Steps.status': [
    '当前节点状态，支持进行中、出错或完成',
    'Mark the current step as active, error or success',
  ],
  'Steps.dots': ['用圆点代替步骤编号', 'Show dots in place of step numbers'],
  'Anchor.onChange': [
    '点击或滚动使当前章节变化时，回传新章节的 ID',
    'Receives the new section ID when a link or scrolling changes the active section',
  ],
  'Anchor.offset': [
    '定位与判断当前章节时预留的顶部距离，单位 px',
    'Top offset in px for scrolling and tracking sections',
  ],
  'Anchor.target': [
    '滚动容器的元素 ID，省略时跟踪页面滚动',
    'Scroll container ID. Omit to track the page.',
  ],
  'Command.keywords': [
    '为命令名提供额外的搜索别名',
    'Map command names to additional search terms',
  ],
  'Command.limit': ['限制可见的匹配项数量', 'Limit the number of matching commands'],
  'DateRangePicker.separator': [
    '选择框中起止日期之间的分隔符',
    'Separator between the two displayed dates',
  ],
  'QRCode.icon': [
    '在中心显示图标，自动使用 H 级纠错。发布前请实测扫码',
    'Place an icon in the center and enforce level H correction. Test the rendered code before use.',
  ],
  'Mentions.onSelect': [
    '插入提及时返回所选的完整选项',
    'Receive the selected option when a mention is inserted',
  ],
  'Mentions.loadOptions': [
    '按前缀后的关键词异步查询。输入停顿 160ms 后请求，通过 AbortSignal 取消过期查询',
    'Search the keyword after a 160ms pause. Use the AbortSignal to cancel stale requests.',
  ],
  'HoverCard.offset': [
    '触发器与卡片之间的距离，默认 6px',
    'Distance from the trigger, 6px by default',
  ],
  'Tour.gap': [
    '高亮框与目标四周的距离，默认 5px',
    'Padding around the highlighted element, 5px by default',
  ],
  'FloatButton.placement': [
    '操作组优先向上展开，空间不足时自动换向',
    'Preferred direction for actions, above by default. Flips when space is limited.',
  ],
  'TreeSelect.multiple': [
    '勾选多个节点，使用字符串数组绑定，可设置 maxCount',
    'Select several keys using a string array with an optional maxCount',
  ],
  'Sidebar.footer': [
    '完整导航底部的内容，图标模式下隐藏',
    'Content below navigation when expanded',
  ],
  'Sidebar.items': [
    '提供 label 与 value，支持 icon、group、badge 和 disabled',
    'Provide label and value with optional icon, group, badge and disabled',
  ],
  'ContextMenu.items': [
    '命令包含 label 和 value。children 创建子菜单，checked 控制勾选，radio 标记单选项。可设置图标、快捷键提示、分隔线和危险态',
    'Each command has a label and value. Use children for submenus, checked for selection and radio for single choice. Icons, shortcut hints, separators and danger are optional.',
  ],
  'TreeSelect.value': [
    '单选传键名，多选传键名数组。默认选择叶子节点，checkStrictly 允许选择父节点',
    'Bind a key or an array of keys. Leaf selection is the default. Enable checkStrictly to include parents.',
  ],
  'Masonry.items': ['按列顺序排列的内容数组', 'Content array in column order'],
  'Masonry.columns': ['最大列数，默认 3', 'Maximum column count, default 3'],
  'DateTimePicker.max': ['最晚可选日期，按天限制', 'Last allowed calendar day'],
  'DateTimePicker.min': ['最早可选日期，按天限制', 'First allowed calendar day'],
  'DateRangePicker.max': ['最晚可选日期，格式 YYYY-MM-DD', 'Last allowed day in YYYY-MM-DD format'],
  'DateRangePicker.min': [
    '最早可选日期，格式 YYYY-MM-DD',
    'First allowed day in YYYY-MM-DD format',
  ],
  'DateTimePicker.value': [
    '本地日期时间，格式为 YYYY-MM-DDTHH:mm，开启秒时追加 :ss',
    'Local timestamp in YYYY-MM-DDTHH:mm format with optional seconds',
  ],
  'DateRangePicker.value': [
    '两项 YYYY-MM-DD 日期或空数组',
    'A pair of YYYY-MM-DD dates or an empty array',
  ],
  'Mentions.prefix': [
    '触发符，默认 @，也可使用 #',
    'Trigger prefix, @ by default. Also accepts #.',
  ],
  'Select.virtual': [
    '按 34px 固定行高渲染选项。分组名与选项同行显示',
    'Use 34px virtual rows. Group labels appear inline.',
  ],
  'Table.rows': [
    '本地数据，使用 requestPage 时传空数组。排序作用于当前页',
    'Local rows. Pass an empty array when using requestPage. Sorting applies to the current page.',
  ],
  'Table.height': [
    '滚动容器最大高度，虚拟滚动时默认 240px',
    'Maximum viewport height, 240px by default in virtual mode',
  ],
  'Tree.onSelect': ['选择可用节点时传回节点对象', 'Receive the chosen node'],
  'TreeSelect.searchable': ['在弹层内按节点名称查询', 'Filter node labels inside the popup'],
  'Tree.searchable': [
    '搜索已加载节点的名称，保留匹配路径',
    'Filter loaded labels and keep matching paths',
  ],
  'Tree.multiple': [
    '父子复选联动，禁用节点不参与联动',
    'Cascade checks to enabled descendants and display partial selection',
  ],
  'TreeSelect.nodes': [
    '层级选项，value 应全局唯一，缺省时使用 label',
    'Tree options with globally unique values or unique labels as fallback',
  ],
  'Tree.nodes': [
    '层级节点。使用唯一 value，缺省时使用 label。可设置 children、lazy 或 disabled',
    'Use unique values or unique labels as fallback keys. Nodes support children, lazy and disabled.',
  ],
  'Tour.onFinish': [
    '用户主动完成最后一步时调用，跳过时不调用',
    'Called only when the final step is completed',
  ],
  'Upload.preview': [
    '为本地图片创建临时缩略图，移除后释放',
    'Create local image thumbnails and release them on removal',
  ],
  'QRCode.size': [
    '正方形边长，默认 148px，包含静区',
    'Side length including quiet zone, default 148px',
  ],
  'QRCode.value': [
    '本地编码的 UTF-8 文本或链接，容量随纠错级别变化',
    'UTF-8 text or URL encoded locally. Capacity depends on correction level.',
  ],
  'Pagination.pages': ['总页数，从第 1 页开始', 'Page count. Pages start at 1.'],
  'Pagination.variant': ['当前页外观，默认描边', 'Active page style, outlined by default'],
  'Pagination.shape': ['默认圆角矩形，可改为圆形', 'Rounded buttons by default, or circles'],
  'Pagination.size': [
    '小号、默认、大号，常规主题下高度分别为 28、32、40 像素',
    'Small, medium and large. Heights are 28, 32 and 40 px at normal density.',
  ],
  'Pagination.showText': [
    '在翻页箭头旁显示 previous 和 next 文本',
    'Show previous and next labels beside the arrows',
  ],
  'Pagination.simple': ['仅显示翻页箭头和页数', 'Show just the arrows and page count'],
  'Pagination.showQuickJumper': [
    '显示跳页输入框，超出范围时跳到首尾页',
    'Show a page input. Out-of-range values are clamped.',
  ],
  'Pagination.hideOnSinglePage': [
    '只有一页时隐藏分页',
    'Hide the controls when there is only one page',
  ],
  'Countdown.seconds': ['倒计时总秒数', 'Duration in seconds'],
  'Rate.count': ['评分图标数量', 'Number of rating icons'],
  'Statistic.compact': ['缩写大数值', 'Use compact number notation'],
  'Upload.multiple': ['允许同时选择多个文件', 'Allow multiple files'],
  'Divider.align': ['文字在分割线上的位置', 'Position of the divider text'],
  'Calendar.min': [
    '最早可选日期，使用 YYYY-MM-DD',
    'Earliest selectable date in YYYY-MM-DD format',
  ],
  'Calendar.max': ['最晚可选日期，使用 YYYY-MM-DD', 'Latest selectable date in YYYY-MM-DD format'],
  'DatePicker.min': [
    '最早可选日期，使用 YYYY-MM-DD',
    'Earliest selectable date in YYYY-MM-DD format',
  ],
  'DatePicker.max': [
    '最晚可选日期，使用 YYYY-MM-DD',
    'Latest selectable date in YYYY-MM-DD format',
  ],
}
const iconUnion = components
  .find((entry) => entry.name === 'Icon')
  ?.params.find((p) => p.name === 'name')?.type
function Icons() {
  let message = ''
  return (
    <div class="icons">
      <p role="status">{message || t('点击图标复制用法。', 'Select an icon to copy its JSX.')}</p>
      <div>
        {(Object.keys(paths) as IconName[]).map((name) => (
          <button
            onClick={async () => {
              const code = '<Icon name="' + name + '" />'
              message = ((await copy(code)) ? t('已复制 ', 'Copied ') : '') + code
            }}
          >
            <Icon name={name} size={22} />
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
export function Detail(p: { entry: Entry }) {
  const entry = p.entry
  const index = components.indexOf(entry)
  const prev = components[index - 1],
    next = components[index + 1]
  const samples = samplesFor(entry)
  return (
    <article class="document detail-page">
      <div class="detail-heading">
        <a class="trail" href="#/">
          <Icon name="left" size={15} />
          {t('组件总览', 'Components')}
        </a>
        <h1>
          {entry.name} <span>{t(entry.zh, '')}</span>
        </h1>
        <p class="intro">{t(entry.desc, entry.en)}</p>
      </div>
      <Contents entry={entry} samples={samples} />
      <div class="detail-content">
        <Gallery entry={entry} samples={samples} />
        {entry.name === 'Icon' && <Icons />}
        <h2 id="api" tabindex="-1">
          API
        </h2>
        {entry.params.some((v) => v.name === 'defaultValue') && (
          <p>
            {t(
              '使用 bind:value 让父组件管理状态，或传入 defaultValue 由组件维护初始值。受控用法需同时提供 value 和 onUpdateValue。',
              'Use bind:value for controlled state, equivalent to value and onUpdateValue. Pass defaultValue for internal state.',
            )}
          </p>
        )}
        <div class="api">
          <table>
            <thead>
              <tr>
                <th>{t('属性 / 事件', 'Prop / Event')}</th>
                <th>{t('类型', 'Type')}</th>
                <th>{t('说明', 'Description')}</th>
              </tr>
            </thead>
            <tbody>
              {entry.params.map((prop) => (
                <tr>
                  <td>
                    <code>{prop.name}</code>
                    {prop.required && <small>{t('必填', 'required')}</small>}
                  </td>
                  <td>
                    <code>{iconUnion ? prop.type.replace(iconUnion, 'IconName') : prop.type}</code>
                  </td>
                  <td>
                    {t(
                      ...(specific[entry.name + '.' + prop.name] ??
                        purpose[prop.name] ?? [prop.name, prop.name]),
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h2 id="keyboard" tabindex="-1">
          {t('键盘与无障碍', 'Keyboard and accessibility')}
        </h2>
        <p>{t(entry.a11y, entry.keyboard)}</p>
        <h2 id="import" tabindex="-1">
          {t('按需引入', 'Import on demand')}
        </h2>
        <Code
          text={'import { ' + entry.name + " } from '@bingox/ui'\nimport '@bingox/ui/style.css'"}
        />
        <p>
          {t('单独引入约 ', 'Estimated import size ')}
          <strong>{(entry.gzipBytes / 1024).toFixed(2)} KiB</strong>
          {t(
            '（压缩后 gzip，不含 BingoX 运行时和公共 CSS）。当前组件包面向浏览器 DOM 渲染，尚未提供 SSR 入口。',
            ' (minified and gzipped, excluding BingoX and shared CSS). This build targets browser DOM rendering. SSR is not included.',
          )}
        </p>
        <a class="inline-link" href="#/theme">
          {t('定制主题变量', 'Customize theme tokens')} <Icon name="arrow" size={15} />
        </a>
        <div class="neighbors">
          {prev && (
            <a href={url(prev)}>
              <Icon name="left" size={16} />
              {label(prev)}
            </a>
          )}
          {next && (
            <a class="next" href={url(next)}>
              {label(next)}
              <Icon name="right" size={16} />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export function Guide() {
  const file = 'bingox-ui-' + version + '.tgz'
  return (
    <article class="document">
      <h1>{t('快速开始', 'Get started')}</h1>
      <p class="intro">
        {t(
          '在 BingoX 项目中安装组件包，试试第一个响应式按钮。',
          'Add the UI package to BingoX and try a reactive button.',
        )}
      </p>
      <h2>{t('1. 创建项目', '1. Create an app')}</h2>
      <p>
        {t(
          '使用 Node.js 22.18 或更新版本。已有 BingoX 1.7.0 项目可以直接安装组件包。',
          'Use Node.js 22.18 or later. With an existing BingoX 1.7.0 app, skip to installation.',
        )}
      </p>
      <Code lang="Shell" text={'npm create bingox@1.7.0 my-app\ncd my-app\nnpm install'} />
      <h2>{t('2. 安装组件包', '2. Install the package')}</h2>
      <p>
        {t(
          '将下载的压缩包放在项目根目录，与 package.json 同级，然后执行安装命令。',
          'Save the archive next to your package.json and run the install command.',
        )}
      </p>
      <a class="bx-btn bx-btn-primary" href={'./' + file} download={file}>
        <Icon name="download" size={16} /> {t('下载组件包', 'Download package')} v{version}
      </a>
      <Code lang="Shell" text={'npm install ./' + file} />
      <h2>{t('3. 使用组件', '3. Use a component')}</h2>
      <p>
        {t(
          '替换 src/main.tsx 的内容。点击按钮时，BingoX 只更新计数文本。',
          'Replace src/main.tsx. Each click updates only the counter text.',
        )}
      </p>
      <Code
        text={
          "import { mount } from 'bingox'\nimport { Button } from '@bingox/ui'\nimport '@bingox/ui/style.css'\n\nfunction App() {\n  let count = 0\n  return <Button onClick={() => count++}>Count {count}</Button>\n}\n\nmount(App, '#app')"
        }
      />
      <Code lang="Shell" text="npm run dev" />
      <h2>{t('开发资源', 'Developer resources')}</h2>
      <p>
        {t(
          '组件包包含 TypeScript 声明。组件名称、参数类型、交互示例和键盘说明也可以下载为 JSON。',
          'The package ships TypeScript declarations. Download the component names, props, examples and keyboard guidance in JSON format.',
        )}
      </p>
      <Space gap={16}>
        <a href="./components.json" download="components.json" class="inline-link">
          <Icon name="download" size={16} /> components.json
        </a>
        <a class="inline-link" href="#/components/button">
          {t('查看按钮文档', 'Button documentation')} <Icon name="arrow" size={15} />
        </a>
      </Space>
    </article>
  )
}

export function Design() {
  const tones = ['primary', 'success', 'warning', 'danger', 'info', 'text', 'muted', 'line']
  return (
    <article class="document">
      <h1>{t('设计规范', 'Design guidelines')}</h1>
      <p class="intro">
        {t(
          '用一致的颜色、字阶与间距，让用户一眼找到下一步操作。',
          'Use consistent colors, typography and spacing to make the next action clear.',
        )}
      </p>
      <h2>{t('品牌标志', 'Brand mark')}</h2>
      <p>
        {t(
          '字母 B 中的两道留白交叉成 X，分别向右和右下方延伸，以相同的角度逐渐收窄。',
          'Two cuts cross to form an X inside the B. They taper at the same angle toward the right side and the base.',
        )}
      </p>
      <div class="brand-assets">
        {[false, true].map((inverse) => (
          <a
            class={inverse ? 'inverse' : ''}
            href={inverse ? './bingox-inverse.svg' : './bingox.svg'}
            download={inverse ? 'BingoX-UI-inverse.svg' : 'BingoX-UI.svg'}
          >
            <div>
              <img
                src={inverse ? './bingox-inverse.svg' : './bingox.svg'}
                alt=""
                width="48"
                height="48"
              />
              <strong>BingoX UI</strong>
            </div>
            <span>
              {inverse ? t('深色背景', 'On dark') : t('浅色背景', 'On light')}
              <small>
                SVG <Icon name="download" size={15} />
              </small>
            </span>
          </a>
        ))}
      </div>
      <h2>{t('交互色阶', 'Interaction colors')}</h2>
      <ColorScale />
      <h2>{t('控件尺寸', 'Control sizes')}</h2>
      <div class="sizes-demo">
        <Button size="sm" variant="default">
          {t('小号', 'Small')}
        </Button>
        <Button>{t('标准', 'Medium')}</Button>
        <Button size="lg" variant="default">
          {t('大号', 'Large')}
        </Button>
      </div>
      <p>
        {t(
          '标准控件高 38px，紧凑模式高 32px。默认控件、菜单和对话框圆角分别为 6px、8px 和 12px。',
          'Standard controls are 38px high, or 32px in compact mode. Default radii are 6px on controls, 8px on menus and 12px on dialogs.',
        )}
      </p>
      <h2>{t('语义色', 'Semantic colors')}</h2>
      <p>
        {t(
          '主色用于主要操作和选中态。成功、警告和错误状态需要同时提供文字说明。',
          'Reserve the primary color for main actions and selection. Pair every status color with descriptive text.',
        )}
      </p>
      <div class="swatches">
        {tones.map((tone) => (
          <div>
            <i style={{ background: 'var(--bx-' + tone + ')' }} />
            <code>--bx-{tone}</code>
          </div>
        ))}
      </div>
      <a href="#/theme" class="inline-link">
        {t('定制主题', 'Customize theme')} <Icon name="arrow" size={16} />
      </a>
      <h2>{t('字体层级', 'Type scale')}</h2>
      <div class="spec">
        {[32, 24, 16, 14, 12].map((size, i) => (
          <div>
            <code>{size}px</code>
            <span style={{ fontSize: size + 'px', fontWeight: i < 2 ? '650' : '400' }}>
              {t('BingoX 组件库', 'BingoX UI')}
            </span>
          </div>
        ))}
      </div>
      <h2>{t('间距', 'Spacing')}</h2>
      <p>
        {t(
          '以 4px 为基准。相关控件使用 8–12px，独立内容区之间使用 24–32px。',
          'Use a 4px base, 8–12px between related controls, and 24–32px between sections.',
        )}
      </p>
      <div class="spec">
        {[4, 8, 12, 16, 24, 32].map((size) => (
          <div>
            <code>{size}px</code>
            <i style={{ width: size + 'px' }} />
          </div>
        ))}
      </div>
      <h2>{t('图标', 'Icons')}</h2>
      <Icons />
    </article>
  )
}

function ColorScale() {
  const tones = [
    [3, t('选中底色', 'Selection')],
    [4, t('描边', 'Outline')],
    [5, t('焦点环', 'Focus')],
    [0, t('主色', 'Primary')],
    [1, t('悬停', 'Hover')],
    [2, t('按下', 'Pressed')],
  ] as const
  function shade(index: number) {
    return (dark.value ? current().dark : current().light)[index]
  }
  return (
    <div class="color-scale">
      {tones.map(([i, name]) => (
        <div>
          <span style={{ background: shade(i) }}>{i === 0 && <Icon name="check" size={19} />}</span>
          {name}
          <code>{shade(i).toUpperCase()}</code>
        </div>
      ))}
    </div>
  )
}

function ThemeForm() {
  let city = 'sh'
  let email = 'team@example.com'
  let enabled = true
  let frequency = 'now'
  let status = 'idle'
  const clock: { timer?: ReturnType<typeof setTimeout> } = {}
  function cancel() {
    clearTimeout(clock.timer)
    status = 'idle'
  }
  function restore() {
    cancel()
    city = 'sh'
    email = 'team@example.com'
    enabled = true
    frequency = 'now'
  }
  function preview() {
    status = 'loading'
    clock.timer = setTimeout(() => {
      status = 'saved'
      clock.timer = setTimeout(cancel, 1600)
    }, 750)
  }
  onCleanup(() => clearTimeout(clock.timer))
  const cities = [
    { label: t('北京', 'Beijing'), value: 'bj' },
    { label: t('上海', 'Shanghai'), value: 'sh' },
    { label: t('广州', 'Guangzhou'), value: 'gz' },
    { label: t('深圳', 'Shenzhen'), value: 'sz', disabled: true },
  ]
  return (
    <div
      class="settings-demo"
      onInput={cancel}
      onChange={cancel}
      onReset={(e: Event) => e.preventDefault()}
    >
      <div class="settings-title">
        <Icon name="bell" size={18} />
        <strong>{t('通知设置', 'Notifications')}</strong>
        <span>{t('实时预览', 'Preview')}</span>
      </div>
      <Form
        label={t('通知设置预览', 'Notification preview')}
        onSubmit={preview}
        validationMessage={() => t('请填写完整的邮箱地址', 'Enter a valid email address')}
      >
        <div class="settings-city">
          <span>{t('所在城市', 'City')}</span>
          <Select icon="pin" label={t('所在城市', 'City')} options={cities} bind:value={city} />
        </div>
        <div class="settings-email">
          <span>{t('通知邮箱', 'Email')}</span>
          <Input
            type="email"
            icon="mail"
            name="email"
            required
            label={t('通知邮箱', 'Email')}
            bind:value={email}
            placeholder="name@example.com"
          />
        </div>
        <div class="settings-frequency">
          <span>{t('通知频率', 'Frequency')}</span>
          <Radio
            name="frequency"
            label={t('通知频率', 'Frequency')}
            disabled={!enabled}
            bind:value={frequency}
            options={[
              { label: t('即时通知', 'Instant'), value: 'now' },
              { label: t('每周汇总', 'Weekly'), value: 'week' },
            ]}
          />
        </div>
        <div class="settings-toggle">
          {t('接收版本更新', 'Release updates')}
          <Switch label={t('接收版本更新', 'Release updates')} bind:value={enabled} />
        </div>
        <div class="settings-actions">
          <Button variant="default" type="reset" onClick={restore}>
            {t('还原', 'Restore')}
          </Button>
          <Button
            type="submit"
            loading={status === 'loading'}
            icon={status === 'saved' ? 'check' : undefined}
          >
            {status === 'loading'
              ? t('保存中', 'Saving')
              : status === 'saved'
                ? t('已保存', 'Saved')
                : t('保存更改', 'Save changes')}
          </Button>
        </div>
      </Form>
    </div>
  )
}

export function Theme() {
  function reset() {
    color.value = palette[0].primary
    radius.value = defaultRadius
    dark.value = false
    density.value = 'normal'
  }
  return (
    <article class="document">
      <h1>{t('主题定制', 'Theme editor')}</h1>
      <p class="intro">
        {t(
          '调整会实时应用到本站，并保存在当前浏览器。复制 CSS 即可在项目中使用。',
          'Changes apply across the site and persist in this browser. Copy the CSS into your project.',
        )}
      </p>
      <ColorScale />
      <div class="theme-panel">
        <section>
          <div>
            <strong>{t('主题色', 'Primary')}</strong>
            <code>{(dark.value ? current().night : current().primary).toUpperCase()}</code>
          </div>
          <div class="palette" role="group" aria-label={t('配色方案', 'Presets')}>
            {palette.map((c) => (
              <button
                aria-pressed={color.value === c.primary}
                onClick={() => (color.value = c.primary)}
              >
                <span style={{ background: dark.value ? c.night : c.primary }} />
                {t(c.zh, c.en)}
                {color.value === c.primary && <Icon name="check" size={14} />}
              </button>
            ))}
          </div>
          <label for="rounding">
            {t('组件圆角', 'Radius')}
            <code>{radius.value}px</code>
          </label>
          <input
            type="range"
            id="rounding"
            aria-valuetext={radius.value + 'px'}
            style={{ backgroundSize: (radius.value / 18) * 100 + '% 4px, 100% 4px' }}
            min="0"
            max="18"
            step="1"
            value={radius.value}
            onInput={(e) => (radius.value = Number(e.currentTarget.value))}
          />
          <div>
            {t('紧凑模式', 'Compact')}
            <Switch
              label={t('紧凑模式', 'Compact')}
              value={density.value === 'compact'}
              onUpdateValue={(v) => (density.value = v ? 'compact' : 'normal')}
            />
          </div>
          <div>
            {t('深色模式', 'Dark mode')}
            <Switch
              label={t('深色模式', 'Dark mode')}
              value={dark.value}
              onUpdateValue={(v) => (dark.value = v)}
            />
          </div>
          <Button icon="reset" variant="default" onClick={reset}>
            {t('恢复默认', 'Reset theme')}
          </Button>
        </section>
        <div class="theme-live">
          <ThemeForm />
        </div>
      </div>
      <h2>{t('主题变量', 'Theme tokens')}</h2>
      <p>
        {t(
          '将下方 CSS 放在组件样式之后。深色主题需要在容器上设置 data-bx-theme="dark"。',
          'Include this CSS after the library styles. Set data-bx-theme="dark" on the container for dark mode.',
        )}
      </p>
      <Code lang="CSS" text={cssTheme()} />
    </article>
  )
}
