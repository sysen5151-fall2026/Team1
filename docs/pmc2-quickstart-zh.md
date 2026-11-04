# 陆瑞：明天展示直接照这个走

## 现在已经补好的内容

GitHub 已有与现有线上版本一致的应用源码、历史数据、20 条组件需求的模型/代码对应表、测试脚本及真实测试结果。共 34 项代码检查通过。源码在 `app/`；模型对应表在 `docs/traceability.md`。旧 Milestone 1 文件已留在 `docs/archive/milestone1/`。

网站：https://carfair-price-comparison.vercel.app/

## 上课前打开三个页面

1. **Innoslate**：第一层 IDEF0、F.2.2 的第二层 IDEF0、层级图。由负责模型的队友准备实际保存的图。
2. **CarFair 网站**：打开买家页面。Engineering evidence 里面确认 Listing source available 已勾选。
3. **GitHub**：打开 `docs/traceability.md` 和 `app/core.js`，用于说明需求对应哪段代码。

你们选中的第二层功能是 **F.2.2 Retrieve comparable evidence（检索可比车辆证据）**。下面三项分别是：

- F.2.2.1 Form evidence query：形成查询，记住请求和数据版本；对应 P2.1。
- F.2.2.2 Associate evidence reply：把可比车辆记录对应到本次请求；对应 P2.2。
- F.2.2.3 Classify evidence availability：判断证据够不够，给出证据包或异常；对应 P2.3。

代码里这三项都在 `core.js` 的 `assess` 中，是一个浏览器函数里的三个逻辑步骤，不是三个独立服务器。

## 五分钟怎么演示

| 时间 | 做什么 |
| --- | --- |
| 前30秒 | 简介：CarFair 用历史挂牌价格帮助买家/卖家作判断，不是认证估价。 |
| 30秒–2分10秒 | 队友展示 Innoslate 第一层、第二层、层级图，说明每个功能由哪个模块执行。 |
| 2分10秒–3分10秒 | 网站点击 Used-car buyer → Load example → Check price。默认是 2020 Camry SE、48,669 miles、$25,995。现在这个版本应有44条匹配、展示10条，区间 $22,950–$27,000。 |
| 3分10秒–4分10秒 | 点 Engineering evidence，展示 Inspect the last execution。把 Q1/X01、I4/X02、输出和 CE-F01/F02/F03 对应起来，再打开 GitHub `core.js` 指出实现。 |
| 4分10秒–4分45秒 | 取消勾选 Listing source available，回买家页面点 Check price：应显示无法获取证据的提示，没有正常价格区间。 |
| 最后15秒 | 恢复勾选可用状态，说明数据是本地历史样本，结束。 |

你负责需求时可以讲：**“这三个子功能对应 CE-F01、CE-F02、CE-F03。这里能看到请求编号和数据版本；证据足够才给买家正常区间，不足或来源不可用就提示。GitHub 对应表把模型、需求、实际代码和测试连起来了。”** 英文练习稿在 [详细演示指南](pmc2-demo.md)。

## 如果老师追问

- **双车比较**：买家结果 → Save as candidate A & compare → Load a second example → Compare vehicles。指出两辆车的独立信息和缺失条件标签。
- **发布拒绝**：Team operator → Load review example → 不勾审批 → Evaluate publication。指出拒绝原因和保持不变的数据版本。之后重新查询，仍使用旧版本。
- **测试在哪里**：`docs/verification.md`。34项检查通过只说明测试过的程序行为，不能说所有 Innoslate 连线或用户研究已通过。
- **没有网络怎么办**：解压完整备份包，打开里面 `app/index.html`；不要单独移动 HTML，旁边的 JS、CSS 和 data 文件夹都要保留。也可在仓库目录运行 `python3 -m http.server 8765 --bind 127.0.0.1 --directory app`，再开 [本地演示](http://127.0.0.1:8765/)。

## 还需要队友处理的模型项

**优先请 Rantong 确认 X02 连入 F.2.2.3。** 你提供的报告图里这条线不明确，报告自身也列为了待检查项。其他 D10 控制角色、tunnel、模型编号、CD 继承路由和追溯图检查都在 [模型交接清单](model-open-items.md)。GitHub 的源码补齐不等于这些 Innoslate 项目已经修好。

原始数据下载日期仍未知，不要拿生成日期代替。演示内的发布只是当前浏览器标签页中的模拟管理，不要说成已经有正式审批系统。

你明天前三轮和组员重复展示同一个项目；后三轮分别去 Team 10、Team 26、Team 19，独立填三份互评表。11月11日还要交团队约10分钟视频和个人互评表。
