import assert from 'node:assert/strict'

// Run the same interactive TSX that is offered by the code panel. Each scenario
// starts from a fresh category page and ends with the site's own preview reset.
export async function testBlockActions(page, group) {
  // Scrolling a chart under a stationary pointer would change its hover preview.
  await page.mouse.move(1, 1)
  const failures = await page.evaluate(
    async (slugs) => {
      const errors = []
      const tick = () => new Promise((resolve) => setTimeout(resolve, 0))
      for (const slug of slugs) {
        const section = document.querySelector('[data-block="' + slug + '"]')
        const root = section.querySelector('.block-live')
        const all = (s) => Array.from(root.querySelectorAll(s))
        const one = (s, i = 0) => {
          const el = all(s).at(i)
          if (!el) throw new Error('Missing ' + s + ' at ' + i)
          return el
        }
        const normal = (s) => s.replace(/[\s,]/g, '')
        const content = () => normal(root.innerText)
        const buttons = (label) =>
          all('button').filter((b) =>
            [b.textContent.trim(), b.getAttribute('aria-label')].includes(label),
          )
        const button = (label, i = 0) => {
          const b = buttons(label).at(i)
          if (!b) throw new Error('Missing button ' + label)
          return b
        }
        const click = async (el, i = 0) => {
          if (typeof el === 'string') el = button(el, i)
          if (el.disabled) throw new Error('Disabled ' + el.textContent.trim())
          el.scrollIntoView({ block: 'center', behavior: 'instant' })
          el.focus({ preventScroll: true })
          const focused = document.activeElement === el
          el.click()
          await tick()
          if (focused && (!el.isConnected || el.disabled))
            expect(
              root.contains(document.activeElement),
              'focus left preview after ' + (el.getAttribute('aria-label') || el.textContent),
            )
        }
        const fill = async (value, sel = 'input[type=text],input:not([type])', i = 0) => {
          const input = one(sel, i)
          if (input.disabled || input.readOnly) throw new Error('Input not editable: ' + sel)
          input.focus({ preventScroll: true })
          input.value = value
          input.dispatchEvent(new Event('input', { bubbles: true }))
          await tick()
        }
        const radio = (i) => click(one('input[type=radio]', i))
        const toggle = (i = 0) => click(one('input[type=checkbox]', i))
        const checked = (i = 0) => one('input[type=checkbox]', i).checked
        const choose = async (label) => {
          await click(one('[role=combobox]'))
          const item = all('[role=option]').find((b) => b.textContent.trim() === label)
          if (!item) throw new Error('Missing option ' + label)
          await click(item)
        }
        const expect = (ok, info) => {
          if (!ok) errors.push(slug + ' · ' + info + ' · ' + content().slice(0, 140))
        }
        const invalidCount = async (amount = '1.75') => {
          await fill(amount, 'input[type=number]')
          const qty = one('input[type=number]')
          qty.blur()
          await tick()
          expect(
            !qty.validity.valid && qty.value === amount,
            'preserve invalid draft for correction',
          )
        }
        const shows = (...labels) =>
          labels.forEach((v) => expect(content().includes(normal(v)), 'expected ' + v))
        const hides = (...labels) =>
          labels.forEach((v) => expect(!content().includes(normal(v)), 'unexpected ' + v))
        // Snapshot successful form fields independently of the preview text.
        // Generated radio names can change when a preview is remounted.
        const state = (preview = root) =>
          JSON.stringify([
            normal(preview.innerText),
            Array.from(preview.querySelectorAll('form'), (form) =>
              Array.from(new FormData(form), ([name, value]) => [
                name.replace(/^bx-(rating|segment|radio)-\d+$/, 'bx-$1'),
                value instanceof File ? [value.name, value.size] : value,
              ]),
            ),
            Array.from(
              preview.querySelectorAll('input,textarea,button,select,option,dialog'),
              (el) => [
                el.value,
                el.checked,
                el.indeterminate,
                el.selected,
                el.disabled,
                el.readOnly,
                el.required,
                el.validity?.valid,
                el.open,
                el.getAttribute('aria-pressed'),
                el.getAttribute('aria-selected'),
                el.getAttribute('aria-expanded'),
              ],
            ),
          ])
        const initial = state()
        const neighbors = Array.from(document.querySelectorAll('.block-live')).filter(
          (el) => el !== root,
        )
        const others = () => neighbors.map(state).join()
        const unchanged = others()
        const tests = {
          async orders() {
            await click('第 2 页')
            shows('BX-215')
            await fill('BX')
            expect(
              one('[aria-current=page]').textContent.trim() === '1',
              'reset even if page 2 still exists',
            )
            await click('第 2 页')
            await fill('Starter')
            shows('BX-216')
            await fill('')
            expect(
              one('[aria-current=page]').textContent.trim() === '1',
              'search should reset page',
            )
            await click('金额')
            expect(one('tbody tr').textContent.includes('Starter'), 'ascending order')
            await click('第 2 页')
            await choose('待付款')
            shows('BX-217')
            await choose('所有状态')
            expect(one('tbody tr').textContent.includes('Starter'), 'keep sort and reset page')
          },
          async dashboard() {
            shows('469', '84', '17.9%')
            await choose('14 天')
            shows('824', '149', '18.1%')
            expect(all('.bx-chart-axis button').length === 14, '14 days')
            await click(one('.bx-chart-axis button', 13))
            await choose('7 天')
            expect(all('.bx-chart-axis button').length === 7, '7 days')
            expect(
              one('.bx-chart-axis button', 6).getAttribute('aria-label').endsWith(' 91'),
              'last day of current period',
            )
            shows('469', '17.9%')
          },
          async workspace() {
            await toggle(1)
            shows('2 / 3')
            await radio(1)
            shows('0 / 2')
            await toggle()
            await radio(0)
            expect(checked() && checked(1), 'restore first project')
            await radio(1)
            expect(checked() && !checked(1), 'restore second project')
          },
          async customers() {
            await fill('Cloud')
            await click('编辑')
            expect(one('[name=name]').value === 'Alex Li', 'edit filtered customer')
            await fill('Discard', '[name=name]')
            await click('关闭')
            await click('编辑')
            expect(one('[name=name]').value === 'Alex Li', 'cancelled edit')
            await fill('Edited', '[name=name]')
            await click('保存客户')
            shows('Edited', 'Lin Yu')
            hides('Alex Li')
            await click('新增客户')
            await fill('New Co', '[name=company]')
            await fill('Guest', '[name=name]')
            await click('保存客户')
            expect(all('tbody tr').length === 3, 'insert once')
            shows('New Co')
          },
          async batch() {
            await toggle(0)
            await toggle(2)
            shows('已选 2')
            await click('归档所选')
            hides('Brief.pdf', 'Guide.md')
            expect(button('归档所选').disabled, 'selection cleared')
            await toggle()
            await click('撤销')
            expect(checked(1) && !checked(0) && !checked(2), 'undo keeps new selection by ID')
          },
          async audit() {
            await choose('Lin')
            await click('查看变更')
            shows('调整成员上限', '变更前', '8', '12')
            await click('关闭')
            await choose('Alex')
            await click('查看变更')
            shows('Studio', 'Pro')
            hides('调整成员上限')
          },
          async login() {
            await fill('invalid', 'input[type=email]')
            await fill('demo-only', 'input[type=password]')
            await click('登录')
            hides('表单校验通过')
            await fill('sample@example.com', 'input[type=email]')
            await click('登录')
            shows('表单校验通过')
            expect(
              one('[type=email]').value === 'sample@example.com',
              'preserve login identity while showing result',
            )
            await toggle()
            expect(checked(), 'remember option on editing after submit')
            hides('表单校验通过')
          },
          async register() {
            await fill('North')
            await fill('demo@example.com', '[type=email]')
            expect(button('预览注册').disabled, 'terms required')
            await toggle()
            await click('预览注册')
            shows('North', 'demo@example.com')
            await click('修改资料')
            expect(one('[name=team]').value === 'North' && checked(), 'registration draft')
          },
          async recovery() {
            await fill('u@example.com', 'input[type=email]')
            await click('模拟发送链接')
            await click('再次发送')
            await click('再次发送')
            expect(button('达到演示上限').disabled, 'attempt limit')
            await click('更换邮箱')
            await fill('v@example.com', 'input[type=email]')
            await click('模拟发送链接')
            shows('v@example.com', '次数 1')
          },
          async verification() {
            await fill('1111')
            shows('验证码有误')
            await fill('2468')
            shows('验证通过')
            await click('重新输入')
            hides('验证通过', '验证码有误')
            expect(!one('[type=text]').value && button('重新输入').disabled, 'reset verification')
          },
          async profile() {
            await click('Alex Chen')
            await fill('Kim')
            await click('保存')
            shows('Kim')
            await toggle(1)
            await toggle(0)
            expect(!checked(1) && one('[type=checkbox]', 1).disabled, 'chart option disabled')
            await toggle()
            expect(checked(1), 'chart preference preserved')
          },
          async members() {
            await click('添加一行')
            await fill('sample@example.com', 'input[name="members[]"]', 1)
            expect(
              document.activeElement === one('input[name="members[]"]', 1),
              'typing keeps focus in FormList',
            )
            await click('预览邀请')
            shows('sample@example.com')
            await fill('Alex@example.com', 'input[name="members[]"]', 1)
            expect(
              document.activeElement === one('input[name="members[]"]', 1),
              'editing after preview keeps focus',
            )
            hides('sample@example.com')
            shows('请移除重复邮箱')
            expect(
              button('预览邀请').disabled && !one('input[name="members[]"]', 1).validity.valid,
              'duplicate address',
            )
            await click('移除', 1)
            await click('预览邀请')
            shows('alex@example.com')
          },
          async wizard() {
            await fill('North')
            await click('下一步')
            await click('返回')
            expect(one('[type=text]').value === 'North', 'wizard draft')
            await fill('South')
            await click('下一步')
            await click('确认')
            shows('South', '已在本地创建')
            await click('重新开始')
            expect(one('[type=text]').value === '' && button('下一步').disabled, 'restart')
          },
          async expense() {
            await click('添加明细')
            await fill('Taxi', 'input[type=text]', 2)
            await fill('10.123', 'input[type=number]', 0)
            expect(
              button('确认报销').disabled && !all('.bx-stat').length,
              'invalid amount blocks claim',
            )
            await fill('31', 'input[type=number]', 2)
            await click('移除', 0)
            shows('511')
            expect(one('[type=text]', 1).value === 'Taxi', 'line after delete')
            await fill('', 'input[type=number]', 1)
            expect(button('确认报销').disabled, 'no claim with an empty amount')
            await fill('41.25', 'input[type=number]', 1)
            one('input[type=number]', 1).blur()
            await click('确认报销')
            shows('521.25', '报销单已生成')
            expect(
              all('input').every((el) => el.disabled),
              'freeze expense',
            )
            await click('继续编辑')
            expect(!one('input').disabled, 'resume editing')
          },
          async booking() {
            await click('开会日期')
            const date = one('.bx-calendar [aria-pressed]:enabled', 8).getAttribute('aria-label')
            await click(date)
            await click(all('button').find((b) => b.textContent.includes(':') && !b.disabled))
            await click('开会日期')
            await click(one('.bx-calendar [aria-pressed]:enabled', 10))
            expect(button('确认预约').disabled, 'date change clears slot')
            await click(all('button').find((b) => b.textContent.includes(':') && !b.disabled))
            await click('确认预约')
            shows('已在本页预约')
            await click('取消预约')
            hides('已在本页预约')
          },
          async approval() {
            await fill('  ', 'textarea')
            expect(button('退回修改').disabled, 'reason required')
            await fill('Attachment', 'textarea')
            await click('退回修改')
            shows('已退回', 'Attachment')
            expect(!buttons('通过申请').length, 'only one decision')
          },
          async survey() {
            await radio(1)
            expect(button('提交评价').disabled, 'low score requires comment')
            await fill('More details', 'textarea')
            await click('提交评价')
            shows('感谢反馈')
            await click('修改评价')
            expect(one('textarea').value === 'More details', 'restore feedback')
            await radio(4)
            await fill('', 'textarea')
            expect(!button('提交评价').disabled, 'high score optional')
          },
          async quote() {
            await choose('交互原型')
            await invalidCount()
            hides('含税报价')
            expect(!all('.bx-stat').length, 'no quote for partial days')
            await fill('3', 'input[type=number]')
            shows('4100')
            await toggle()
            shows('3600')
          },
          async kanban() {
            await click('推进 完善文档')
            expect(document.activeElement === button('推进 完善文档'), 'keep moving the same task')
            await click('推进 完善文档')
            expect(document.activeElement === button('后退 完善文档'), 'switch direction at end')
            expect(button('推进 完善文档').disabled, 'no forward from done')
            expect(
              all('.bx-tag')
                .map((el) => el.textContent.trim())
                .join() === '0,1,2',
              'lane counts',
            )
            await click('后退 完善文档')
            expect(!button('推进 完善文档').disabled, 'can reopen')
          },
          async schedule() {
            await fill('Design meeting')
            await click('2026-12-11')
            expect(document.activeElement === button('2026-12-11'), 'retain date focus')
            expect(one('input').value === '', 'draft belongs to the selected date')
            await click('2026-12-08')
            expect(one('input').value === 'Design meeting', 'restore previous draft')
            await click('加入日程')
            shows('Design meeting')
            await click('2026-12-11')
            shows('发布准备')
            hides('Design meeting')
          },
          async tasks() {
            await toggle()
            await toggle(1)
            shows('任务已全部完成')
            await fill('Next task')
            await click('添加任务')
            shows('未完成 1', 'Next task')
            await toggle(1)
            await toggle()
            expect(all('[type=checkbox]:checked').length === 3, 'completed tasks retained')
            await fill('Next task')
            await click('添加任务')
            expect(checked(3) && !checked(4), 'duplicate starts unchecked')
            await toggle(4)
            expect(checked(3) && checked(4), 'check the new task')
            await toggle(3)
            expect(!checked(3) && checked(4), 'tasks with the same label are independent')
            expect(
              document.activeElement === one('[type=checkbox]', 3),
              'keep focus on a visible task',
            )
          },
          async inbox() {
            await toggle()
            await click('标为已读')
            shows('未读 1')
            await click('全部已读')
            shows('已读完所有消息')
            await toggle()
            await click('标为未读', 1)
            shows('未读 1')
            expect(buttons('标为已读').length === 1, 'toggle read status')
          },
          async chat() {
            await click('可以，下午见')
            await click('发送')
            await fill('Second reply')
            await click('发送')
            shows('Second reply')
            await click('撤回')
            hides('Second reply')
            expect(!button('撤回').disabled, 'only the last reply was removed')
            await click('撤回')
            expect(button('撤回').disabled, 'empty conversation')
          },
          async poll() {
            await click('10:00')
            await click('10:00')
            await click('14:30')
            shows('3 票', '6 票', '2 票')
            expect(
              all('[role=progressbar]')
                .map((p) => p.getAttribute('aria-valuenow'))
                .join() === '27,55,18',
              'unique vote',
            )
          },
          async reports() {
            await radio(1)
            shows('22400')
            hides('12800')
            const original = HTMLAnchorElement.prototype.click
            let csv = '',
              name = ''
            HTMLAnchorElement.prototype.click = function () {
              csv = decodeURIComponent(this.href.split(',')[1])
              name = this.download
            }
            try {
              await click('导出 CSV')
            } finally {
              HTMLAnchorElement.prototype.click = original
            }
            expect(
              name === 'report-Q2.csv' &&
                csv.trim().split('\r\n').length === 4 &&
                csv.includes('06,22400,72') &&
                !csv.includes('12800'),
              'CSV follows filter',
            )
          },
          async funnel() {
            await radio(1)
            shows('850', '510', '255', '30%')
            await radio(0)
            shows('2400', '15%')
          },
          async channels() {
            await click('社交', -1)
            expect(
              one('.bx-chart output').textContent.includes('社交'),
              'legend and chart must agree',
            )
            await radio(1)
            shows('19')
            expect(
              one('.bx-chart output').textContent.includes('19'),
              'keep channel across metrics',
            )
            await click(one('.bx-chart-axis button', 1))
            expect(one('.bx-stat').textContent.includes('直接访问'), 'chart selects same detail')
          },
          async quota() {
            shows('80%')
            await click('扩至 200 GB')
            shows('容量充足', '86 / 200 GB')
            await fill('175', 'input[type=range]')
            shows('175 / 200 GB', '80%')
          },
          async monitor() {
            await toggle()
            await click('重试检查')
            shows('全部服务正常', '3 / 3')
            await toggle()
            await click('模拟故障', 0)
            await toggle()
            shows('API', '超时')
            hides('CDN')
          },
          async ranking() {
            await radio(1)
            expect(content().indexOf('JayLiu') < content().indexOf('LinYu'), 'sort by deals')
            await radio(0)
            expect(content().indexOf('LinYu') < content().indexOf('JayLiu'), 'sort by revenue')
          },
          async products() {
            await radio(2)
            await click('收藏')
            await toggle()
            await click('已收藏')
            shows('未找到商品')
            await radio(0)
            shows('Note A5')
            hides('Dot Pen')
          },
          async product() {
            await invalidCount()
            expect(button('请输入有效数量').disabled, 'invalid quantity blocks cart')
            await fill('7', 'input[type=number]')
            await click('加入购物车 · ¥343')
            shows('已加入 A5 × 7')
            await fill('', 'input[type=number]')
            hides('已加入')
            await radio(1)
            hides('已加入')
            expect(
              one('[type=number]').max === '3' && one('[type=number]').value === '1',
              'stock and quantity reset',
            )
            await click('增加')
            await click('加入购物车 · ¥138')
            shows('A4 × 2')
          },
          async cart() {
            await invalidCount()
            hides('已选小计')
            await toggle()
            shows('28')
            await toggle()
            hides('已选小计')
            await fill('2', 'input[type=number]')
            await toggle()
            shows('28')
            expect(one('[type=checkbox]', 2).indeterminate, 'partial selection')
            await toggle(2)
            await fill('3', 'input[type=number]', 1)
            shows('182')
            await click('移除')
            shows('84')
            await click('移除')
            shows('购物车为空')
          },
          async checkout() {
            expect(button('模拟下单 · ¥110').disabled, 'address required')
            await fill('Example Road')
            await radio(1)
            expect(!all('input[type=text]').length, 'no address for pickup')
            await radio(0)
            expect(one('input[type=text]').value === 'Example Road', 'restore address')
            await radio(1)
            await click('模拟下单 · ¥98')
            shows('模拟订单已创建', 'BX-108 · ¥98')
          },
          async tracking() {
            await radio(1)
            shows('BX-30564', '已签收')
            await radio(0)
            shows('BX-30563')
            hides('已签收')
          },
          async returns() {
            await click('增加')
            expect(button('提交申请').disabled, 'return reason required')
            await choose('发错规格')
            await invalidCount()
            expect(
              button('提交申请').disabled && !all('.bx-stat').length,
              'invalid return has no refund',
            )
            await fill('2', 'input[type=number]')
            await click('提交申请')
            shows('已登记', '¥98', '发错规格')
          },
          async pricing() {
            await radio(1)
            shows('¥690', '¥1990')
            await click('选择方案', -1)
            await radio(0)
            shows('¥199')
            expect(
              button('当前选择').closest('.bx-card').textContent.includes('Business'),
              'selected plan across billing cycles',
            )
          },
          async subscription() {
            await fill('13', 'input[type=number]')
            await invalidCount('7.75')
            expect(
              button('变更席位').disabled && !all('.bx-stat').length,
              'no stale seat count or price',
            )
            await fill('11', 'input[type=number]')
            shows('120 CNY')
            await click('变更席位')
            shows('8 → 11 · ¥440')
            await click('关闭')
            shows('120 CNY')
            await click('变更席位')
            await click('确认调整')
            expect(button('变更席位').disabled, 'confirmed once')
            expect(
              normal(one('.bx-stat', 1).textContent).endsWith('0CNY') &&
                !content().includes('120CNY'),
              'updated baseline',
            )
          },
          async invoices() {
            await click('查看账单', 1)
            shows('04-20', 'INV-049')
            await toggle()
            hides('04-20', 'INV-049')
            await click('查看账单')
            await toggle()
            shows('05-20', 'INV-049')
            hides('04-20')
          },
          async payment() {
            await click('模拟重试')
            shows('等待支付结果')
            expect(!buttons('模拟重试').length, 'one pending payment')
            await click('查询模拟结果')
            shows('模拟支付成功', 'BX-1046 · ¥268')
            hides('等待支付结果')
          },
          async addresses() {
            await click('设为默认')
            shows('仓库 · 星光街 22 号默认地址')
            await click('删除', 1)
            shows('工作室 · 湖滨路 9 号默认地址')
            await click('删除')
            hides('默认地址')
            await fill('City')
            await click('新增地址')
            shows('City默认地址')
            await fill('  City ')
            expect(button('新增地址').disabled, 'skip duplicates')
          },
          async ledger() {
            await radio(2)
            shows('-500 CNY', '印刷')
            hides('项目回款')
            await radio(1)
            shows('2800 CNY')
            hides('印刷')
            await radio(0)
            shows('2300 CNY')
          },
          async assets() {
            const png = Uint8Array.from(
              atob(
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/VscvDQAAAABJRU5ErkJggg==',
              ),
              (c) => c.charCodeAt(0),
            )
            const fileNames = () => Array.from(one('input[type=file]').files, (f) => f.name).join()
            const changes = []
            const record = () => changes.push(fileNames())
            root.addEventListener('change', record)
            const select = async (...names) => {
              const transfer = new DataTransfer()
              for (const name of names)
                transfer.items.add(
                  new File([png], name, {
                    type: name.endsWith('.png') ? 'image/png' : 'text/plain',
                  }),
                )
              const input = one('input[type=file]')
              input.files = transfer.files
              input.dispatchEvent(new Event('change', { bubbles: true }))
              await tick()
            }
            await select('a.png', 'skip.txt', 'b.png')
            shows('2 / 5', '请选择图片文件')
            hides('skip.txt')
            await select('file.txt')
            shows('2 / 5')
            hides('file.txt')
            expect(
              fileNames() === 'a.png,b.png' && changes.length === 1,
              'rejected files leave native input unchanged',
            )
            await select('c.png', 'd.png', 'e.png', 'f.png')
            shows('5 / 5', 'a.png', 'e.png', '最多保留 5 张图片')
            hides('f.png', '请选择图片文件')
            await click(one('.bx-upload-item button'))
            shows('4 / 5', 'b.png')
            hides('a.png')
            root.removeEventListener('change', record)
            expect(fileNames() === 'b.png,c.png,d.png,e.png', 'file input matches previews')
            expect(
              changes.join('|') ===
                'a.png,b.png|a.png,b.png,c.png,d.png,e.png|b.png,c.png,d.png,e.png',
              'one change per accepted selection or removal',
            )
          },
          async files() {
            await click('重命名Roadmap.md')
            await fill('Guide.pdf', '.bx-editable input')
            await click('保存')
            shows('名称为空或已存在')
            await fill('Start.md', '.bx-editable input')
            await click('保存')
            shows('Start.md')
            await fill('Start')
            hides('Guide.pdf')
            await radio(1)
            shows('Logo.svg')
            expect(!one('input[type=text]').value, 'folder resets search')
            await radio(0)
            shows('Start.md', 'Guide.pdf')
            hides('Roadmap.md')
          },
          async editor() {
            await click('保存草稿')
            await fill('Next update')
            await fill('Notes', 'textarea')
            await radio(1)
            shows('尚未保存', 'Next update', 'Notes')
            await click('恢复草稿')
            shows('草稿已保存', '本周更新')
            await radio(0)
            expect(
              one('textarea').value.includes('团队日程') && button('恢复草稿').disabled,
              'editor matches preview',
            )
          },
          async articles() {
            await fill('权限')
            await click('调整权限')
            shows('权限矩阵')
            await click('收藏')
            await toggle()
            await fill('')
            hides('开始使用')
            await click('已收藏')
            shows('暂无文章')
            hides('权限矩阵')
          },
          async comments() {
            await fill('Another topic', 'textarea')
            await click('发表评论')
            await fill('New topic draft', 'textarea')
            await click('回复')
            expect(document.activeElement === one('textarea'), 'focus the reply editor')
            expect(!one('textarea').value, 'keep top-level draft separate')
            await fill('Reply to Lin', 'textarea')
            await click('回复', 1)
            expect(!one('textarea').value, 'switch thread without transferring a draft')
            await fill('Second draft', 'textarea')
            await click(one('.bx-tag button'))
            expect(one('textarea').value === 'New topic draft', 'restore standalone comment')
            await click('回复')
            expect(one('textarea').value === 'Reply to Lin', 'restore thread draft')
            await click('发送回复')
            expect(document.activeElement === one('textarea'), 'focus the restored draft')
            expect(
              one('.bx-card').textContent.includes('Reply to Lin') &&
                !one('.bx-card', 1).textContent.includes('Reply to Lin'),
              'correct parent',
            )
            await click('回复', 1)
            expect(one('textarea').value === 'Second draft', 'preserve unsent reply')
          },
          async import() {
            await fill('Alpha,0\nBeta,3,extra', 'textarea')
            expect(button('确认导入').disabled, 'reject malformed rows')
            await fill('Alpha,2\nBeta,4', 'textarea')
            await click('确认导入')
            expect(button('已导入 2').disabled, 'cannot import twice')
            await fill('Alpha,?', 'textarea')
            expect(button('确认导入').disabled, 'validate edited rows')
            hides('已导入 2')
          },
          async settings() {
            await toggle()
            await click('保存设置')
            shows('已保存到当前预览')
            await choose('仅自己可见')
            hides('已保存到当前预览')
            expect(!checked() && one('[type=checkbox]').disabled, 'no comments on private projects')
            await choose('团队可见')
            expect(!checked() && !one('[type=checkbox]').disabled, 'enable without stale value')
            await toggle()
            await click('重置')
            expect(!checked(), 'reset comments')
            hides('已保存到当前预览')
          },
          async roles() {
            await toggle(5)
            shows('有未保存更改')
            await click('撤销')
            expect(!checked(5), 'rollback')
            await toggle(5)
            await click('保存权限')
            await toggle(5)
            await click('撤销')
            expect(checked(5) && button('保存权限').disabled, 'rollback to latest saved version')
          },
          async preferences() {
            await toggle(1)
            await toggle()
            shows('已暂停')
            expect(
              all('input')
                .slice(1)
                .every((el) => el.disabled),
              'pause channels',
            )
            await toggle()
            expect(
              !checked(1) && checked(2) && all('input').every((el) => !el.disabled),
              'restore preferences',
            )
          },
          async sessions() {
            await click('移除')
            await click('取消')
            shows('Safari', 'Firefox')
            await click('移除', 1)
            await click('确定')
            shows('Chrome', 'Safari')
            hides('Firefox')
            await click('移除')
            await click('确定')
            shows('没有其他设备', '当前设备')
          },
          async projects() {
            await click('载入示例')
            await click(one('.bx-tag button'))
            shows('BingoX Motion')
            hides('BingoX UI')
            await click(one('.bx-tag button'))
            shows('暂无项目')
            await click('载入示例')
            expect(all('.bx-tag').length === 2, 'reload project list')
          },
          async exception() {
            await radio(0)
            await click('申请权限')
            shows('已提交模拟申请')
            await radio(2)
            await click('重新加载')
            shows('服务已恢复')
            await radio(1)
            hides('服务已恢复')
            await click('返回项目列表')
            shows('Studio')
          },
          async hero() {
            await click('功能导览')
            await click('交付历史')
            shows('按时间查看版本')
            hides('按进度分列任务')
            await click('体验工作区')
            shows('示例空间已就绪')
            await click('关闭')
            hides('示例空间已就绪')
            shows('按时间查看版本')
            await click('收起导览')
            hides('交付历史')
          },
          async contact() {
            await fill('bad', 'input[type=email]')
            await choose('技术支持')
            await fill('Question', 'textarea')
            await click('预览咨询')
            hides('咨询摘要')
            await fill('user@example.com', 'input[type=email]')
            await click('预览咨询')
            shows('技术支持', 'user@example.com', 'Question')
            await click('返回修改')
            expect(
              one('textarea').value === 'Question' &&
                one('[type=email]').value === 'user@example.com',
              'contact edit',
            )
          },
          async newsletter() {
            await click('每周')
            await fill('user@example.com', 'input[type=email]')
            await click('模拟订阅')
            shows('user@example.com · 每周')
            await click('取消订阅')
            expect(one('[type=email]').value === 'user@example.com', 'restore email')
            await click('每月')
            await click('模拟订阅')
            shows('user@example.com · 每月')
          },
          async testimonials() {
            await click('上一项')
            shows('Lin · Paper', '3 / 3')
            await click('下一项')
            shows('Kai · Studio', '1 / 3')
            await click('2')
            shows('Ana · Cloud', '2 / 3')
          },
          async faq() {
            await fill('成员')
            await click('如何邀请新成员？')
            shows('填写成员邮箱')
            await fill('付款')
            hides('填写成员邮箱', '个人计划支持')
            await fill('xxxx')
            shows('没有相关问题')
            await fill('')
            shows('如何邀请新成员？')
            hides('填写成员邮箱')
          },
          async tickets() {
            await fill('More info', 'textarea')
            await click('回复工单')
            shows('More info')
            expect(button('回复工单').disabled, 'clear sent reply')
            await fill('Draft', 'textarea')
            await click('关闭工单')
            shows('已关闭')
            expect(!all('textarea').length, 'prevent replies after close')
            await click('重新打开')
            shows('处理中', 'More info')
            expect(one('textarea').value === 'Draft', 'unsent draft on reopen')
          },
        }
        try {
          await tests[slug]()
        } catch (e) {
          errors.push(slug + ' · ' + e.message)
        }
        expect(others() === unchanged, 'editing one block must not change its neighbors')
        section.querySelector('.block-actions button:last-child').click()
        await tick()
        expect(state() === initial, 'reset must restore initial data')
        expect(others() === unchanged, 'reset must be scoped to this block')
      }
      return errors
    },
    group.items.map((item) => item.slug),
  )
  assert.deepEqual(failures, [], group.id + ' ' + failures.join('\n'))
}
