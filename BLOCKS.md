# BingoX UI 业务区块 · Business blocks

[浏览全部区块](http://127.0.0.1:4186/#/blocks) · [安装指南](http://127.0.0.1:4186/#/guide) · [组件 API](COMPONENT-GAPS.md)

10 类场景，共 60 个可交互区块。点击下方标题进入独立预览。使用区块页搜索框按场景或所用组件检索，也可按 ⌘ K 或 Ctrl K 全站搜索。

[账号与权限组件示例 · Account and access example](scripts/fixtures/account.tsx)

在已配置 BingoX 的项目中安装 @bingox/ui 0.5.2-dev.0.7，点击「查看代码」复制完整 TSX。切换网站语言即可获取另一种语言的独立示例。代码包含引入样式、初始数据和事件处理逻辑。

示例仅在当前页面处理数据。重置预览、切换页面或语言都会恢复初始数据。登录、付款、邀请、上传和工单等操作没有连接业务服务，请使用虚构信息。报表导出会在本地生成 CSV。

Browse 60 interactive blocks in 10 categories. Install @bingox/ui 0.5.2-dev.0.7 in a BingoX project. Open a title below, choose English and select View code to copy the complete TSX with styles, data and handlers.

Use sample values only. Data stays on this page and resets on navigation, language change or preview reset. Transactions and submissions are simulated. The report example downloads a local CSV.

## [后台管理 · Administration](http://127.0.0.1:4186/#/blocks/category/admin)

### [订单管理 · Orders](http://127.0.0.1:4186/#/blocks/orders)

组合订单号、方案和状态筛选，点击金额排序。将查询、排序和页码一并发给订单接口，筛选变化时回到第一页。

Combine search with status filters and sort by amount. Send filters, sort and page to the orders API. Reset paging when filters change.

[Input](http://127.0.0.1:4186/#/components/input) · [Select](http://127.0.0.1:4186/#/components/select) · [Table](http://127.0.0.1:4186/#/components/table) · [Tag](http://127.0.0.1:4186/#/components/tag)

### [数据看板 · Dashboard](http://127.0.0.1:4186/#/blocks/dashboard)

切换最近 7 天和 14 天，比较访问趋势。按站点时区汇总每天的访问量，补齐没有访问的日期。

Switch between 7 and 14 days to compare visits. Aggregate visits by site time zone and fill days without traffic.

[Grid](http://127.0.0.1:4186/#/components/grid) · [Statistic](http://127.0.0.1:4186/#/components/statistic) · [Select](http://127.0.0.1:4186/#/components/select) · [Chart](http://127.0.0.1:4186/#/components/chart)

### [工作台 · Workspace](http://127.0.0.1:4186/#/blocks/workspace)

切换项目查看工作摘要，逐项处理待办。按项目 ID 保存各自的进度，避免切换项目后状态串联。

Switch projects and clear outstanding work. Store completion by project ID so switching projects preserves progress.

[Space](http://127.0.0.1:4186/#/components/space) · [Avatar](http://127.0.0.1:4186/#/components/avatar) · [Segmented](http://127.0.0.1:4186/#/components/segmented) · [Grid](http://127.0.0.1:4186/#/components/grid) · [Card](http://127.0.0.1:4186/#/components/card) · [Statistic](http://127.0.0.1:4186/#/components/statistic) · [Progress](http://127.0.0.1:4186/#/components/progress) · [Checkbox](http://127.0.0.1:4186/#/components/checkbox)

### [客户管理 · Customer directory](http://127.0.0.1:4186/#/blocks/customers)

搜索客户，在弹窗里新增或编辑联系人。用服务端返回的唯一标识更新列表，保存失败时保留输入。

Search customers, then add or edit contacts in a dialog. Update rows using server IDs and keep drafts on failed saves.

[Input](http://127.0.0.1:4186/#/components/input) · [Button](http://127.0.0.1:4186/#/components/button) · [Table](http://127.0.0.1:4186/#/components/table) · [Dialog](http://127.0.0.1:4186/#/components/dialog) · [Form](http://127.0.0.1:4186/#/components/form) · [Field](http://127.0.0.1:4186/#/components/field)

### [批量归档 · Bulk archive](http://127.0.0.1:4186/#/blocks/batch)

勾选多条记录，归档后可撤销最近一次操作。传递稳定的记录 ID，按接口返回的成功列表更新选中项。

Select multiple records, archive them and undo the last batch. Submit stable IDs and remove only successfully archived rows.

[Tag](http://127.0.0.1:4186/#/components/tag) · [Space](http://127.0.0.1:4186/#/components/space) · [Button](http://127.0.0.1:4186/#/components/button) · [Table](http://127.0.0.1:4186/#/components/table)

### [审计日志 · Audit log](http://127.0.0.1:4186/#/blocks/audit)

筛选操作人，在抽屉中对照变更前后的值。日志列表仅返回摘要，展开时按事件 ID 获取可见字段。

Filter by operator and inspect before and after values in a drawer. Fetch summary rows first and load permitted fields by event ID on demand.

[Select](http://127.0.0.1:4186/#/components/select) · [Space](http://127.0.0.1:4186/#/components/space) · [Avatar](http://127.0.0.1:4186/#/components/avatar) · [Button](http://127.0.0.1:4186/#/components/button) · [Drawer](http://127.0.0.1:4186/#/components/drawer) · [Descriptions](http://127.0.0.1:4186/#/components/descriptions)

## [账号与团队 · Accounts & teams](http://127.0.0.1:4186/#/blocks/category/account)

### [账号登录 · Sign in](http://127.0.0.1:4186/#/blocks/login)

输入示例邮箱与虚构密码，体验必填与格式校验。示例只展示校验结果。上线时由登录服务处理凭据和会话。

Try a sample email and a fictitious password to check validation. This example validates locally. Use your sign-in service to handle credentials and sessions.

[Card](http://127.0.0.1:4186/#/components/card) · [Form](http://127.0.0.1:4186/#/components/form) · [Input](http://127.0.0.1:4186/#/components/input) · [Checkbox](http://127.0.0.1:4186/#/components/checkbox) · [Button](http://127.0.0.1:4186/#/components/button) · [Message](http://127.0.0.1:4186/#/components/message)

### [创建团队 · Create a team](http://127.0.0.1:4186/#/blocks/register)

填写团队名与邮箱，同意条款后预览注册结果。提交时复核名称是否可用，将冲突提示保留在表单内。

Add a team name and email, accept the terms and preview registration. Check name availability on submit and display conflicts inside the form.

[Card](http://127.0.0.1:4186/#/components/card) · [Result](http://127.0.0.1:4186/#/components/result) · [Button](http://127.0.0.1:4186/#/components/button) · [Form](http://127.0.0.1:4186/#/components/form) · [Field](http://127.0.0.1:4186/#/components/field) · [Input](http://127.0.0.1:4186/#/components/input) · [Checkbox](http://127.0.0.1:4186/#/components/checkbox)

### [找回账号 · Account recovery](http://127.0.0.1:4186/#/blocks/recovery)

模拟发送找回邮件，支持修改地址和再次发送。接入找回服务后统一展示提交结果，重发时间取自服务端。

Simulate a recovery email, resend or correct the address. Show a consistent response and use the retry interval returned by your recovery service.

[Card](http://127.0.0.1:4186/#/components/card) · [Form](http://127.0.0.1:4186/#/components/form) · [Field](http://127.0.0.1:4186/#/components/field) · [Input](http://127.0.0.1:4186/#/components/input) · [Button](http://127.0.0.1:4186/#/components/button) · [Message](http://127.0.0.1:4186/#/components/message) · [Space](http://127.0.0.1:4186/#/components/space)

### [验证码确认 · Code verification](http://127.0.0.1:4186/#/blocks/verification)

粘贴示例码 2468，或输入其他数字查看错误反馈。固定数字仅用于预览。实际验证必须交给服务端。

Paste the sample code 2468 or try other digits to see the error state. The fixed value is for preview only. Verify submitted codes on the server.

[Card](http://127.0.0.1:4186/#/components/card) · [PinInput](http://127.0.0.1:4186/#/components/pininput) · [Message](http://127.0.0.1:4186/#/components/message) · [Button](http://127.0.0.1:4186/#/components/button)

### [个人中心 · Profile](http://127.0.0.1:4186/#/blocks/profile)

就地修改昵称，切换周报与附图偏好。分别保存资料和通知偏好，关闭周报时忽略附图选项。

Edit your name inline and toggle weekly reports and charts. Save profile and notification preferences separately. Ignore charts if reports are off.

[Grid](http://127.0.0.1:4186/#/components/grid) · [Card](http://127.0.0.1:4186/#/components/card) · [Space](http://127.0.0.1:4186/#/components/space) · [Avatar](http://127.0.0.1:4186/#/components/avatar) · [EditableText](http://127.0.0.1:4186/#/components/editabletext) · [Switch](http://127.0.0.1:4186/#/components/switch) · [Checkbox](http://127.0.0.1:4186/#/components/checkbox)

### [团队邀请 · Team invitations](http://127.0.0.1:4186/#/blocks/members)

增删邮箱并校验格式，预览邀请名单。批量邀请前合并重复邮箱，提交后标出未送达的条目。

Add or remove emails and review the validated invitation list. Deduplicate addresses before inviting and flag undelivered invitations.

[Form](http://127.0.0.1:4186/#/components/form) · [FormList](http://127.0.0.1:4186/#/components/formlist) · [Button](http://127.0.0.1:4186/#/components/button) · [Message](http://127.0.0.1:4186/#/components/message)

## [表单与审批 · Forms & approvals](http://127.0.0.1:4186/#/blocks/category/forms)

### [分步创建 · Project wizard](http://127.0.0.1:4186/#/blocks/wizard)

输入项目名，返回修改后再确认创建。在最后一步提交，保留上一步的草稿便于修改。

Enter a project name, go back to edit and confirm creation. Submit at the final step and keep drafts when moving back.

[Steps](http://127.0.0.1:4186/#/components/steps) · [Input](http://127.0.0.1:4186/#/components/input) · [Message](http://127.0.0.1:4186/#/components/message) · [Space](http://127.0.0.1:4186/#/components/space) · [Button](http://127.0.0.1:4186/#/components/button)

### [费用报销 · Expense claim](http://127.0.0.1:4186/#/blocks/expense)

增删费用行，按实际金额合计并预览报销单。金额以最小货币单位传递，提交时由服务端重新合计。

Add or remove expenses and review the running total. Send amounts in minor units and recompute the total on the server.

[Input](http://127.0.0.1:4186/#/components/input) · [Space](http://127.0.0.1:4186/#/components/space) · [InputNumber](http://127.0.0.1:4186/#/components/inputnumber) · [Button](http://127.0.0.1:4186/#/components/button) · [Statistic](http://127.0.0.1:4186/#/components/statistic) · [Message](http://127.0.0.1:4186/#/components/message)

### [会议预约 · Meeting booking](http://127.0.0.1:4186/#/blocks/booking)

切换日期和时段，确认或取消会议室预约。日期变化后刷新可用时段，确认时再次检查冲突。

Choose a date and time, confirm or cancel a room booking. Reload availability on date change and check for collisions at confirmation.

[Card](http://127.0.0.1:4186/#/components/card) · [Result](http://127.0.0.1:4186/#/components/result) · [Button](http://127.0.0.1:4186/#/components/button) · [DatePicker](http://127.0.0.1:4186/#/components/datepicker) · [Space](http://127.0.0.1:4186/#/components/space)

### [审批详情 · Approval detail](http://127.0.0.1:4186/#/blocks/approval)

查看采购明细与流程，通过申请或填写退回原因。按单据版本提交决定，若其他人已处理则刷新流程。

Review the purchase history, approve or send it back with a reason. Send the decision with the request version and refresh if another reviewer acted first.

[Tag](http://127.0.0.1:4186/#/components/tag) · [Descriptions](http://127.0.0.1:4186/#/components/descriptions) · [Timeline](http://127.0.0.1:4186/#/components/timeline) · [Textarea](http://127.0.0.1:4186/#/components/textarea) · [Space](http://127.0.0.1:4186/#/components/space) · [Button](http://127.0.0.1:4186/#/components/button)

### [满意度问卷 · Feedback survey](http://127.0.0.1:4186/#/blocks/survey)

低分时要求填写改进意见，提交后可修改评分。将题目版本与评分一并保存，便于比较不同批次。

Require a comment for low ratings and allow edits after submission. Save the question version with each score for comparable results.

[Card](http://127.0.0.1:4186/#/components/card) · [Rate](http://127.0.0.1:4186/#/components/rate) · [Message](http://127.0.0.1:4186/#/components/message) · [Field](http://127.0.0.1:4186/#/components/field) · [Textarea](http://127.0.0.1:4186/#/components/textarea) · [Button](http://127.0.0.1:4186/#/components/button)

### [项目报价 · Project estimate](http://127.0.0.1:4186/#/blocks/quote)

选择服务档位、工期与附加项，实时生成报价摘要。保存生效日期与报价版本，避免价目表更新后历史金额改变。

Select a service, duration and add-ons to calculate an estimate. Store effective dates and price versions to preserve past estimates.

[Grid](http://127.0.0.1:4186/#/components/grid) · [Field](http://127.0.0.1:4186/#/components/field) · [Select](http://127.0.0.1:4186/#/components/select) · [InputNumber](http://127.0.0.1:4186/#/components/inputnumber) · [Checkbox](http://127.0.0.1:4186/#/components/checkbox) · [Card](http://127.0.0.1:4186/#/components/card) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Statistic](http://127.0.0.1:4186/#/components/statistic)

## [团队协作 · Collaboration](http://127.0.0.1:4186/#/blocks/category/team)

### [项目看板 · Kanban board](http://127.0.0.1:4186/#/blocks/kanban)

用卡片上的箭头将任务前移或退回，列统计同步变化。用任务 ID 和目标列保存变更，请求失败时回滚原位置。

Move tasks between columns and watch the counts update. Persist task ID and destination, restoring its position if saving fails.

[Grid](http://127.0.0.1:4186/#/components/grid) · [Card](http://127.0.0.1:4186/#/components/card) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Avatar](http://127.0.0.1:4186/#/components/avatar) · [Space](http://127.0.0.1:4186/#/components/space) · [Button](http://127.0.0.1:4186/#/components/button)

### [团队日程 · Team calendar](http://127.0.0.1:4186/#/blocks/schedule)

切换日期查看标记的日程，为当天添加安排。按团队时区计算日期键，切月时补充新月份的数据。

Select a marked date or add a new event on any day. Key days by team time zone and fetch events as the month changes.

[Grid](http://127.0.0.1:4186/#/components/grid) · [Calendar](http://127.0.0.1:4186/#/components/calendar) · [Card](http://127.0.0.1:4186/#/components/card) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Form](http://127.0.0.1:4186/#/components/form) · [Input](http://127.0.0.1:4186/#/components/input) · [Button](http://127.0.0.1:4186/#/components/button)

### [任务清单 · Task list](http://127.0.0.1:4186/#/blocks/tasks)

新建任务，勾选完成，按进行中状态筛选。区分本地临时键与正式 ID，避免重复创建。

Create tasks, check them off and filter outstanding work. Replace temporary keys with persistent IDs when new tasks are saved.

[Switch](http://127.0.0.1:4186/#/components/switch) · [Checkbox](http://127.0.0.1:4186/#/components/checkbox) · [Message](http://127.0.0.1:4186/#/components/message) · [Form](http://127.0.0.1:4186/#/components/form) · [Input](http://127.0.0.1:4186/#/components/input) · [Button](http://127.0.0.1:4186/#/components/button)

### [消息中心 · Notification inbox](http://127.0.0.1:4186/#/blocks/inbox)

查看未读通知，逐条切换或一键全部标为已读。批量已读按当前时间截点处理，保留之后到达的新消息。

View unread notifications and mark one or all as read. Use a cutoff for bulk updates so newer notifications remain unread.

[Space](http://127.0.0.1:4186/#/components/space) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Checkbox](http://127.0.0.1:4186/#/components/checkbox) · [Button](http://127.0.0.1:4186/#/components/button) · [Icon](http://127.0.0.1:4186/#/components/icon) · [Empty](http://127.0.0.1:4186/#/components/empty)

### [团队会话 · Team chat](http://127.0.0.1:4186/#/blocks/chat)

输入消息或选择快捷回复，发送后可撤回自己的末条消息。按会话 ID 分开存储消息，发送成功后使用服务端时间排序。

Compose a message or use a quick reply and undo your last send. Partition messages by conversation and sort by server timestamps.

[Card](http://127.0.0.1:4186/#/components/card) · [Space](http://127.0.0.1:4186/#/components/space) · [Avatar](http://127.0.0.1:4186/#/components/avatar) · [Button](http://127.0.0.1:4186/#/components/button) · [Form](http://127.0.0.1:4186/#/components/form) · [Input](http://127.0.0.1:4186/#/components/input)

### [会议投票 · Meeting poll](http://127.0.0.1:4186/#/blocks/poll)

选择一个时间投票，改选时票数和比例随之更新。按成员与投票 ID 更新唯一选票，避免重复计数。

Vote for a time and change your choice to recalculate shares. Upsert one vote per member and poll to prevent duplicate counts.

[Tag](http://127.0.0.1:4186/#/components/tag) · [Button](http://127.0.0.1:4186/#/components/button) · [Progress](http://127.0.0.1:4186/#/components/progress)

## [数据分析 · Analytics](http://127.0.0.1:4186/#/blocks/category/analytics)

### [报表导出 · Report export](http://127.0.0.1:4186/#/blocks/reports)

按季度筛选经营数据，下载当前结果的 CSV 文件。导出沿用当前筛选条件，大批量数据可在后台生成文件。

Filter performance by quarter and download the filtered CSV. Reuse the applied filters for export and queue large files on the server.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Button](http://127.0.0.1:4186/#/components/button) · [Table](http://127.0.0.1:4186/#/components/table)

### [转化漏斗 · Conversion funnel](http://127.0.0.1:4186/#/blocks/funnel)

切换渠道，对比每个阶段相对首步的转化率。明确每个阶段的去重口径，首步为零时隐藏百分比。

Compare stage conversion from the first step by channel. Define unique visitors per stage and omit ratios when the baseline is zero.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Progress](http://127.0.0.1:4186/#/components/progress)

### [渠道分布 · Traffic mix](http://127.0.0.1:4186/#/blocks/channels)

切换流量和成交口径，点选图表查看渠道详情。让图例和扇区使用相同渠道 ID，并在图表旁提供文本值。

Switch between visits and sales and select a channel for details. Use matching channel IDs for legend and sectors and expose text values.

[Grid](http://127.0.0.1:4186/#/components/grid) · [Chart](http://127.0.0.1:4186/#/components/chart) · [Segmented](http://127.0.0.1:4186/#/components/segmented) · [Statistic](http://127.0.0.1:4186/#/components/statistic) · [Space](http://127.0.0.1:4186/#/components/space) · [Button](http://127.0.0.1:4186/#/components/button)

### [资源用量 · Resource usage](http://127.0.0.1:4186/#/blocks/quota)

调整存储用量，查看容量预警与扩容效果。统一已用量和配额的单位，扩容成功后刷新配额。

Adjust storage use to trigger warnings and expand capacity. Use the same units for usage and capacity and refresh after upgrades.

[Grid](http://127.0.0.1:4186/#/components/grid) · [Card](http://127.0.0.1:4186/#/components/card) · [Space](http://127.0.0.1:4186/#/components/space) · [Progress](http://127.0.0.1:4186/#/components/progress) · [Field](http://127.0.0.1:4186/#/components/field) · [Slider](http://127.0.0.1:4186/#/components/slider) · [Message](http://127.0.0.1:4186/#/components/message) · [Button](http://127.0.0.1:4186/#/components/button)

### [服务监控 · Service health](http://127.0.0.1:4186/#/blocks/monitor)

筛选异常服务，模拟重试并检查状态恢复。将上次检查时间和延迟一起更新，重试期间避免并发探测。

Isolate failed checks and simulate a successful retry. Update timestamps and latency together and prevent overlapping retries.

[Switch](http://127.0.0.1:4186/#/components/switch) · [Card](http://127.0.0.1:4186/#/components/card) · [Space](http://127.0.0.1:4186/#/components/space) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Button](http://127.0.0.1:4186/#/components/button) · [Message](http://127.0.0.1:4186/#/components/message)

### [销售排行 · Sales leaderboard](http://127.0.0.1:4186/#/blocks/ranking)

按营收或成交数重新排列成员名次。保持统计区间一致，为相同成绩设置稳定的次排序字段。

Rank team members by revenue or closed deals. Use a consistent time range and a stable tie breaker for equal scores.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Space](http://127.0.0.1:4186/#/components/space) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Avatar](http://127.0.0.1:4186/#/components/avatar)

## [商品与交易 · Commerce](http://127.0.0.1:4186/#/blocks/category/commerce)

### [商品列表 · Product catalog](http://127.0.0.1:4186/#/blocks/products)

切换品类、收藏商品，查看已收藏清单。用商品 ID 关联收藏记录，让筛选与收藏互不覆盖。

Filter by category, save products and view your wishlist. Key saved items by product ID and combine category and wishlist filters.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Switch](http://127.0.0.1:4186/#/components/switch) · [Grid](http://127.0.0.1:4186/#/components/grid) · [Card](http://127.0.0.1:4186/#/components/card) · [Icon](http://127.0.0.1:4186/#/components/icon) · [Button](http://127.0.0.1:4186/#/components/button) · [Empty](http://127.0.0.1:4186/#/components/empty)

### [商品详情 · Product detail](http://127.0.0.1:4186/#/blocks/product)

选择规格和数量，查看价格、库存与加入购物车反馈。按 SKU 获取库存与单价，规格变化后重新限制数量。

Pick a variant and quantity to see price, stock and cart feedback. Fetch stock and price per SKU and revalidate quantities when switching variants.

[Grid](http://127.0.0.1:4186/#/components/grid) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Segmented](http://127.0.0.1:4186/#/components/segmented) · [InputNumber](http://127.0.0.1:4186/#/components/inputnumber) · [Button](http://127.0.0.1:4186/#/components/button) · [Message](http://127.0.0.1:4186/#/components/message)

### [购物车 · Shopping cart](http://127.0.0.1:4186/#/blocks/cart)

勾选结算项、调整数量或移除商品，实时查看小计。结算前以服务端返回的价格和可售数量为准。

Select, edit or remove items and check the subtotal. Reconcile prices and stock with the server before checkout.

[Checkbox](http://127.0.0.1:4186/#/components/checkbox) · [Space](http://127.0.0.1:4186/#/components/space) · [InputNumber](http://127.0.0.1:4186/#/components/inputnumber) · [Button](http://127.0.0.1:4186/#/components/button) · [Statistic](http://127.0.0.1:4186/#/components/statistic) · [Empty](http://127.0.0.1:4186/#/components/empty)

### [订单结算 · Checkout](http://127.0.0.1:4186/#/blocks/checkout)

选择配送方式和地址，核对运费后生成模拟订单。校验配送范围与运费，创建订单时处理重复提交。

Choose delivery and address, review fees and create a demo order. Validate shipping zones and fees and prevent duplicate orders.

[Result](http://127.0.0.1:4186/#/components/result) · [Grid](http://127.0.0.1:4186/#/components/grid) · [Field](http://127.0.0.1:4186/#/components/field) · [Segmented](http://127.0.0.1:4186/#/components/segmented) · [Input](http://127.0.0.1:4186/#/components/input) · [Message](http://127.0.0.1:4186/#/components/message) · [Card](http://127.0.0.1:4186/#/components/card) · [Button](http://127.0.0.1:4186/#/components/button)

### [物流追踪 · Shipment tracking](http://127.0.0.1:4186/#/blocks/tracking)

在多个包裹间切换，查看运单和配送时间线。用运单号关联物流事件，按当地时间展示最新进度。

Switch parcels and view their tracking milestones. Group events by tracking number and localize event timestamps.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Timeline](http://127.0.0.1:4186/#/components/timeline)

### [退货退款 · Returns](http://127.0.0.1:4186/#/blocks/returns)

选择数量和售后原因，预览可退金额并提交申请。可退金额需扣除优惠和已退部分，并核对退货时限。

Pick a quantity and reason, review the amount and file a return. Account for discounts and prior refunds and check the return window.

[Card](http://127.0.0.1:4186/#/components/card) · [Result](http://127.0.0.1:4186/#/components/result) · [Grid](http://127.0.0.1:4186/#/components/grid) · [Field](http://127.0.0.1:4186/#/components/field) · [InputNumber](http://127.0.0.1:4186/#/components/inputnumber) · [Select](http://127.0.0.1:4186/#/components/select) · [Statistic](http://127.0.0.1:4186/#/components/statistic) · [Button](http://127.0.0.1:4186/#/components/button)

## [订阅与财务 · Billing](http://127.0.0.1:4186/#/blocks/category/billing)

### [价格方案 · Pricing plans](http://127.0.0.1:4186/#/blocks/pricing)

按月或按年对比各档价格，选择适合的方案。展示账期总价和币种，明确年付优惠适用范围。

Compare monthly and annual prices and pick a plan. Display currency and the full period charge and specify eligible discounts.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Grid](http://127.0.0.1:4186/#/components/grid) · [Card](http://127.0.0.1:4186/#/components/card) · [Statistic](http://127.0.0.1:4186/#/components/statistic) · [Button](http://127.0.0.1:4186/#/components/button)

### [订阅管理 · Subscription seats](http://127.0.0.1:4186/#/blocks/subscription)

调整授权席位，核对每月差额后确认变更。限制最低席位数，实际生效时间和补差金额以账单系统为准。

Adjust seats, review the monthly difference and confirm. Enforce occupied seats and fetch effective dates and prorated charges from billing.

[Tag](http://127.0.0.1:4186/#/components/tag) · [Grid](http://127.0.0.1:4186/#/components/grid) · [Field](http://127.0.0.1:4186/#/components/field) · [InputNumber](http://127.0.0.1:4186/#/components/inputnumber) · [Statistic](http://127.0.0.1:4186/#/components/statistic) · [Button](http://127.0.0.1:4186/#/components/button) · [Dialog](http://127.0.0.1:4186/#/components/dialog)

### [账单中心 · Invoices](http://127.0.0.1:4186/#/blocks/invoices)

按付款状态筛选，打开账单查看项目和到期日。明细按账单编号加载，历史账单保留当时的价格快照。

Filter by payment status and inspect line items and due dates. Load details by invoice number and preserve historical rates.

[Checkbox](http://127.0.0.1:4186/#/components/checkbox) · [Card](http://127.0.0.1:4186/#/components/card) · [Space](http://127.0.0.1:4186/#/components/space) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Button](http://127.0.0.1:4186/#/components/button) · [Descriptions](http://127.0.0.1:4186/#/components/descriptions)

### [支付结果 · Payment status](http://127.0.0.1:4186/#/blocks/payment)

模拟支付失败、重新查询和支付成功后的凭据展示。按支付流水查询最终状态，避免因界面重试而重复扣款。

Simulate a failed payment, recheck its status and display the receipt. Look up the original payment when retrying a status check to avoid repeat charges.

[Result](http://127.0.0.1:4186/#/components/result) · [CopyButton](http://127.0.0.1:4186/#/components/copybutton) · [Button](http://127.0.0.1:4186/#/components/button)

### [地址簿 · Address book](http://127.0.0.1:4186/#/blocks/addresses)

新增配送地址并切换默认项，删除时自动补位。使用地址 ID 标记默认项，删除后保证最多一个默认地址。

Add destinations, set the default and remove addresses. Track the default by address ID and maintain a single default after removal.

[Space](http://127.0.0.1:4186/#/components/space) · [Icon](http://127.0.0.1:4186/#/components/icon) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Button](http://127.0.0.1:4186/#/components/button) · [Form](http://127.0.0.1:4186/#/components/form) · [Input](http://127.0.0.1:4186/#/components/input)

### [资金流水 · Transactions](http://127.0.0.1:4186/#/blocks/ledger)

按收支方向过滤流水，查看筛选后的净额。区分交易币种和到账日期，跨币种流水分别汇总。

Filter by inflow or outflow and review the net amount. Separate currencies and settlement dates and total each currency independently.

[Statistic](http://127.0.0.1:4186/#/components/statistic) · [Segmented](http://127.0.0.1:4186/#/components/segmented) · [Space](http://127.0.0.1:4186/#/components/space) · [Tag](http://127.0.0.1:4186/#/components/tag)

## [内容与文件 · Content & files](http://127.0.0.1:4186/#/blocks/category/content)

### [图片上传 · Image upload](http://127.0.0.1:4186/#/blocks/assets)

选择或拖入本地图片，预览并移除缩略图，最多 5 张。预览使用本地文件。接入上传服务后，保存返回的资源标识。

Choose or drop up to five local images and remove previews. Previews use local files. Save asset IDs after uploading.

[Space](http://127.0.0.1:4186/#/components/space) · [Upload](http://127.0.0.1:4186/#/components/upload)

### [文件管理 · File manager](http://127.0.0.1:4186/#/blocks/files)

切换文件夹，搜索并就地重命名文件。以文件 ID 更新名称，检查同一目录中的重名冲突。

Switch folders, search and rename files inline. Rename by file ID and check for conflicting names within the folder.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Input](http://127.0.0.1:4186/#/components/input) · [Space](http://127.0.0.1:4186/#/components/space) · [Icon](http://127.0.0.1:4186/#/components/icon) · [EditableText](http://127.0.0.1:4186/#/components/editabletext) · [Empty](http://127.0.0.1:4186/#/components/empty)

### [文章编辑 · Article editor](http://127.0.0.1:4186/#/blocks/editor)

填写标题和正文，切换排版预览，保存本页草稿。保存时记录草稿版本，发布前检查是否有更新。

Write a title and body, preview the layout and save a local draft. Track draft versions on save and check for updates before publishing.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Input](http://127.0.0.1:4186/#/components/input) · [Textarea](http://127.0.0.1:4186/#/components/textarea) · [Card](http://127.0.0.1:4186/#/components/card) · [Button](http://127.0.0.1:4186/#/components/button)

### [知识库 · Knowledge base](http://127.0.0.1:4186/#/blocks/articles)

按关键词查找文章，展开正文并收藏常用文档。分别查询文章摘要与详情，索引标题和正文关键词。

Find articles, expand their content and bookmark useful guides. Fetch summaries and content separately and index both for search.

[Input](http://127.0.0.1:4186/#/components/input) · [Switch](http://127.0.0.1:4186/#/components/switch) · [Button](http://127.0.0.1:4186/#/components/button) · [Card](http://127.0.0.1:4186/#/components/card) · [Empty](http://127.0.0.1:4186/#/components/empty)

### [评论与回复 · Comment thread](http://127.0.0.1:4186/#/blocks/comments)

针对某条评论回复，或单独发布新评论。保存父评论 ID，新消息按时间插入对应讨论串。

Reply to an existing comment or start a new thread. Persist the parent ID and insert new replies by timestamp.

[Card](http://127.0.0.1:4186/#/components/card) · [Space](http://127.0.0.1:4186/#/components/space) · [Avatar](http://127.0.0.1:4186/#/components/avatar) · [Button](http://127.0.0.1:4186/#/components/button) · [Form](http://127.0.0.1:4186/#/components/form) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Textarea](http://127.0.0.1:4186/#/components/textarea)

### [批量导入 · Bulk import](http://127.0.0.1:4186/#/blocks/import)

每行粘贴名称和整数数量，修正错误行后导入。示例仅接受逗号分隔的两列纯文本。复杂 CSV 请接入专用解析器。

Paste a name and integer count on each line and fix invalid rows. This example accepts two plain comma-separated fields. Use a dedicated parser for full CSV support.

[Textarea](http://127.0.0.1:4186/#/components/textarea) · [Table](http://127.0.0.1:4186/#/components/table) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Button](http://127.0.0.1:4186/#/components/button)

## [权限与系统 · System](http://127.0.0.1:4186/#/blocks/category/system)

### [权限设置 · Project visibility](http://127.0.0.1:4186/#/blocks/settings)

选择项目访问范围，切换允许评论后保存或重置。私有项目禁用评论，保存时同步校验两个字段。

Choose visibility, toggle comments and save or reset. Disable comments on private projects and validate both fields on save.

[Form](http://127.0.0.1:4186/#/components/form) · [Select](http://127.0.0.1:4186/#/components/select) · [Switch](http://127.0.0.1:4186/#/components/switch) · [Space](http://127.0.0.1:4186/#/components/space) · [Button](http://127.0.0.1:4186/#/components/button) · [Message](http://127.0.0.1:4186/#/components/message)

### [角色权限矩阵 · Role permissions](http://127.0.0.1:4186/#/blocks/roles)

按角色勾选权限，保存或撤销本轮修改。矩阵只编辑授权配置，实际权限检查放在服务端。

Toggle capabilities per role, then save or discard changes. Use the matrix to edit permissions and enforce access on the server.

[Table](http://127.0.0.1:4186/#/components/table) · [Checkbox](http://127.0.0.1:4186/#/components/checkbox) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Space](http://127.0.0.1:4186/#/components/space) · [Button](http://127.0.0.1:4186/#/components/button)

### [通知设置 · Notification preferences](http://127.0.0.1:4186/#/blocks/preferences)

按通知渠道选择接收内容，关闭总开关暂停全部通知。保存各渠道偏好，暂停通知后仍保留之前的选择。

Choose channels and pause all notifications with a master switch. Keep individual channel choices when delivery is paused.

[Switch](http://127.0.0.1:4186/#/components/switch) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Table](http://127.0.0.1:4186/#/components/table)

### [登录设备 · Active devices](http://127.0.0.1:4186/#/blocks/sessions)

查看最近的设备，二次确认后移除其他设备。展示当前设备与最后活动时间，移除后重新拉取设备列表。

Review recent devices and confirm removal of other sessions. Show the current device and last activity and refresh the list after removal.

[Tag](http://127.0.0.1:4186/#/components/tag) · [Space](http://127.0.0.1:4186/#/components/space) · [Popconfirm](http://127.0.0.1:4186/#/components/popconfirm) · [Message](http://127.0.0.1:4186/#/components/message)

### [项目空状态 · Project empty state](http://127.0.0.1:4186/#/blocks/projects)

载入示例项目，移除全部标签后恢复空状态。区分尚未加载、零条记录和加载失败三种状态。

Load sample projects and remove all tags to restore the empty state. Distinguish a pending request, an empty result and a failed request.

[Space](http://127.0.0.1:4186/#/components/space) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Empty](http://127.0.0.1:4186/#/components/empty) · [Button](http://127.0.0.1:4186/#/components/button)

### [异常页面 · Error pages](http://127.0.0.1:4186/#/blocks/exception)

切换 403、404 和 500，体验申请权限、返回或重试。根据响应状态选择操作，保留原始地址供恢复访问。

Switch between 403, 404 and 500 and try recovery actions. Match actions to response codes and keep the original route for recovery.

[Segmented](http://127.0.0.1:4186/#/components/segmented) · [Card](http://127.0.0.1:4186/#/components/card) · [Space](http://127.0.0.1:4186/#/components/space) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Result](http://127.0.0.1:4186/#/components/result) · [Button](http://127.0.0.1:4186/#/components/button)

## [营销与支持 · Marketing & support](http://127.0.0.1:4186/#/blocks/category/support)

### [产品首屏 · Product hero](http://127.0.0.1:4186/#/blocks/hero)

打开功能导览，切换介绍或预览试用入口。将主按钮连接注册流程，次按钮引导用户了解关键功能。

Open the feature tour and explore the trial entry point. Connect the primary action to onboarding and the secondary one to product highlights.

[Space](http://127.0.0.1:4186/#/components/space) · [Icon](http://127.0.0.1:4186/#/components/icon) · [Button](http://127.0.0.1:4186/#/components/button) · [Collapse](http://127.0.0.1:4186/#/components/collapse) · [Dialog](http://127.0.0.1:4186/#/components/dialog) · [Result](http://127.0.0.1:4186/#/components/result)

### [销售咨询 · Contact sales](http://127.0.0.1:4186/#/blocks/contact)

填写工作邮箱和咨询需求，校验通过后生成线索摘要。按咨询类型路由到对应团队，显示提交后的跟进方式。

Validate a work email and request, then preview the lead. Route leads by topic and show next steps after submission.

[Result](http://127.0.0.1:4186/#/components/result) · [Button](http://127.0.0.1:4186/#/components/button) · [Form](http://127.0.0.1:4186/#/components/form) · [Grid](http://127.0.0.1:4186/#/components/grid) · [Field](http://127.0.0.1:4186/#/components/field) · [Input](http://127.0.0.1:4186/#/components/input) · [Select](http://127.0.0.1:4186/#/components/select) · [Textarea](http://127.0.0.1:4186/#/components/textarea)

### [邮件订阅 · Newsletter](http://127.0.0.1:4186/#/blocks/newsletter)

选择订阅频率，确认邮箱格式并预览取消订阅。真实订阅需确认邮箱归属，保留退订和调整频率入口。

Choose frequency, validate an email and try unsubscribing. Verify email ownership and keep unsubscribe and frequency controls available.

[Card](http://127.0.0.1:4186/#/components/card) · [Message](http://127.0.0.1:4186/#/components/message) · [Button](http://127.0.0.1:4186/#/components/button) · [Form](http://127.0.0.1:4186/#/components/form) · [Space](http://127.0.0.1:4186/#/components/space) · [Tag](http://127.0.0.1:4186/#/components/tag) · [Grid](http://127.0.0.1:4186/#/components/grid) · [Input](http://127.0.0.1:4186/#/components/input)

### [客户案例 · Customer stories](http://127.0.0.1:4186/#/blocks/testimonials)

切换轮播卡片，查看不同团队的使用场景。使用已获授权的引述和署名，保留手动切换方式。

Navigate the carousel to compare team use cases. Use approved quotes and attributions and keep manual navigation available.

[Carousel](http://127.0.0.1:4186/#/components/carousel) · [Space](http://127.0.0.1:4186/#/components/space) · [Avatar](http://127.0.0.1:4186/#/components/avatar)

### [常见问题 · FAQ](http://127.0.0.1:4186/#/blocks/faq)

输入关键词筛选问题，展开查看答案。按问题 ID 维护展开状态，搜索时同步清除失效选项。

Filter questions by keyword and expand matching answers. Track expanded items by question ID and clear stale selections on search.

[Input](http://127.0.0.1:4186/#/components/input) · [Collapse](http://127.0.0.1:4186/#/components/collapse) · [Empty](http://127.0.0.1:4186/#/components/empty)

### [客服工单 · Support ticket](http://127.0.0.1:4186/#/blocks/tickets)

查看工单处理过程，追加说明、关闭或重新打开。根据允许的状态流转显示操作，回复记录保留作者和时间。

Follow a ticket, add a reply, close it or reopen it. Render permitted transitions and keep author and timestamp with every reply.

[Tag](http://127.0.0.1:4186/#/components/tag) · [Timeline](http://127.0.0.1:4186/#/components/timeline) · [Textarea](http://127.0.0.1:4186/#/components/textarea) · [Space](http://127.0.0.1:4186/#/components/space) · [Button](http://127.0.0.1:4186/#/components/button)
