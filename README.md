# Mortal-s-Journey-to-Immortality · 凡人修仙传

> 凡人之躯，亦可行仙路 —— 我的全生命周期记录项目。

一个以《凡人修仙传》修仙风格可视化的个人人生记录站：纯静态多页网页，无需构建，浏览器直接打开 `index.html` 即可从卷首目录进入五卷。

## 卷目结构

| 卷 | 名称 | 独立页面 | 内容 | 状态 |
|----|------|----------|------|------|
| 卷首 | 仙途目录 | `index.html` | 轻量目录页：五卷入口、摘要数字；不加载各卷业务数据与地图 | 常驻 |
| 卷一 | 修行日志 | `logs.html` | 人生日志（每日干了啥、吃了啥），2023 癸卯年、2024 甲辰年补记；2025 乙巳年 · 炼气期 起 | 持续录入 |
| 卷二 | 灵膳录 | `food.html` | 美食地图 / 探店记录（按武昌·汉口·汉阳·异地分坊市，含后备名单）与膳迹舆图 | 持续录入 |
| 卷三 | 云游录 | `wander.html` | 其一「蓄宝阁」：想买 / 观望 / 已购清单，内设二级分阁「衣履阁」（独立页 `attire/index.html`）；其二「云游图」：已至 + 心向往之地点台账，附高德底图足迹舆图（金珠=已至，朱圈=心向往之） | 持续录入 |
| 卷四 | 肉身境 | `body.html` | 身高、体重、BMI 与日常锻炼记录 | 已启封，持续录入 |
| 卷五 | 岁末长信 | `letter.html` | 2026 年 12 月 23 日写给嘉伟的岁末长信，完整正文与落款 | 已收录 |

## 页面特性

- 修仙风格：朱砂·鎏金·黛青·月白 暗色古风配色，灵气粒子、境界阶梯（炼气 → 筑基 → 结丹 → 元婴）
- 轻量卷首：只展示五卷目录与摘要数字，打开根页不再组装数百条记录；地图脚本不加载
- 修行日志：按年（癸卯/甲辰补记 / 炼气期 / 筑基期）筛选、按月分卷、全文搜索（“以神识探查”）、灵膳标签
- 灵膳录：按来源 / 区域筛选、按品阶分级（上品·熟客 / 中品·一晤 / 机缘·未至 / 凶地·勿入）、搜索；自动同步修行日志中的灵膳（同店同日去重，来源可筛选）；膳迹舆图惰性加载
- 云游录：蓄宝阁（欲购/观望/已购 筛选+搜索）；云游图（高德底图可缩放足迹舆图，地名自动防重叠，悬停显示详情，点击检索台账）；衣履阁入口
- 肉身境：肉身箓（最新身高、体重、BMI、称量台账）、最近一次体测录（体脂秤的可选体成分细项）与锻体志（锻体日数、次数、累计时长、每日锻炼台账）；零身体数据时显示待录状态
- 岁末长信：卷五独立阅读页，深色信笺样式完整收录 2026 年岁末信；正文为静态文稿，不依赖数据分片或构建
- 衣履阁（蓄宝阁二级分阁）：成衣尺码区间、15 件衣履候选（已购 / 待选 / 不考虑）、裤装搭配矩阵；公开版只展示商品信息、成衣尺寸、价格与配色小卡
- 零依赖：原生 HTML/CSS/JS，无任何外部库；地图为高德 JS API 在线惰性加载（需联网）
- 旧锚点兼容：`index.html#log`、`#food`、`#wander`、`#body` 会自动跳转到对应独立页面；新卷也可用 `index.html#letter` 进入

## 本地预览

地图底图依赖高德 JS API，且高德 Key 有**域名白名单**限制。直接双击 `food.html` / `wander.html`（`file://` 协议）打开时，底图矢量瓦片会被拒绝（控制台报 `INVALID_USER_DOMAIN`），页面会自动弹出提示条并给出解法。其余页面（卷首、修行日志、肉身境、衣履阁、岁末长信）不依赖在线资源。

推荐用本地 HTTP 服务预览：

```bash
# 在仓库目录下执行（任选其一）
python -m http.server 8000
npx serve .
```

然后访问 `http://localhost:8000/`。若底图仍为空，需在高德开放平台（[控制台](https://console.amap.com/dev/key/app)）的「应用管理 → 域名白名单」中补上 `localhost` 与 `127.0.0.1`。

线上版无需任何额外配置：<https://jiaweifengnn.github.io/Mortal-s-Journey-to-Immortality/>

## 文件结构

```text
Mortal-s-Journey-to-Immortality/
├── index.html              # 卷首 · 仙途目录（轻量入口）
├── logs.html               # 卷一 · 修行日志
├── food.html               # 卷二 · 灵膳录
├── wander.html             # 卷三 · 云游录（蓄宝阁总账 + 衣履阁入口 + 云游图）
├── body.html               # 卷四 · 肉身境（已启封：称量与锻体）
├── letter.html             # 卷五 · 岁末长信（2026-12-23 完整信文）
├── data.js                 # 完整原始数据（总档，页面不再直接加载；只读保留）
├── assets/
│   ├── theme.css           # 共享主题样式
│   ├── common.js           # 公共工具：$ / esc / 日期 / 粒子 / reveal
│   ├── home.js             # 卷首摘要与旧锚点跳转
│   ├── logs.js             # 修行日志渲染与筛选
│   ├── food.js             # 灵膳录渲染、筛选与膳迹舆图
│   ├── wander.js           # 蓄宝阁、云游图、衣履阁入口统计
│   └── body.js             # 肉身箓、锻体志渲染
├── data/                   # 由 tools/build-data-slices.js 从 data.js 自动切片
│   ├── summary.js          # 卷首轻量摘要（约 0.4 KB）
│   ├── logs-data.js        # window.LOGS_DATA = { logs }
│   ├── food-data.js        # window.FOOD_DATA = { eaten, backup }
│   ├── wander-data.js      # window.WANDER_DATA = { wants, places }
│   └── body-data.js        # window.BODY_DATA = { measurements, exercise }
├── attire/                 # 蓄宝阁 · 衣履阁（独立静态子页，无需构建）
│   ├── index.html          # 衣履阁页面
│   ├── attire-data.js      # 公开数据源：ATTIRE_DATA（商品 / 成衣尺寸 / 价格 / 配色卡 / 搭配）
│   ├── attire.js           # 渲染、筛选与卡片/列表切换（原生 JS，无依赖）
│   ├── assets/products/    # 15 张商家商品实拍缩略图（非真人上身，无身体数据）
│   └── downloads/          # 静态对照文件：外套横向对比.png、外套对比表.csv
├── tools/
│   └── build-data-slices.js # 从 data.js 生成 data/*.js（不动原档）
└── .gitignore
```

## 衣履阁（蓄宝阁二级分阁）

- 入口：卷三「蓄宝阁」顶部 →「衣履阁」（`wander.html` → `attire/index.html`）；根页卷三卡片也挂有小标签「含蓄宝阁 · 衣履阁」。
- 结构：`其一 蓄宝阁` 保留原有 `wants[]` 总账；衣履专题使用独立的 `window.ATTIRE_DATA`，不污染总账数据。
- 尺码观：以已购 D3303 M 的成衣尺寸为实穿锚点，按区间而非死值判断；权重顺序为肩宽 > 胸围 > 衣长 > 袖长。
- 已购实穿：D3305 M 也已购，反馈“穿着还可以，挺帅的”；相应更新审美、推荐值与实穿备注（原对照图与 CSV 保留为 2026-12-19 快照）。
- 实穿退货：GUESS 黑白渐变与 SPYDER 黑色均已买回试穿后退货，转为不考虑；前者反馈材质松垮、后者内里疑似起球且手感不佳，已写入各自备注与依据标签。
- 状态：`owned`（已购·不退货）、`shortlist`（待选）、`reject`（不考虑，公开展示会划掉名称）。
- 视图：**卡片**（配色小卡 + 详情）与**列表**（商品缩略图 + 四围/合身判断/评分）可一键切换，筛选与搜索同时对两种视图生效，选择会记在浏览器本地。
- 静态对照：页面右上方可打开 `downloads/外套横向对比.png`（1688×3917 长图）或下载 `downloads/外套对比表.csv`（缩略图路径已指向 `../assets/products/`）。
- 根页入口不在卷首顶部导航；只在卷三卡片上有一个小标签。

### 公开展示边界（必须遵守）

`attire/` 位于公网 GitHub Pages 仓库，**只允许**提交以下内容：

- 商品信息、成衣尺寸/衣围（不是身体围度）、价格、购买渠道摘要；
- 纯 CSS 配色小卡、商品官图/商品实拍图（不含人脸与个人信息）；
- 经过去脸处理的缩略图、搭配结论与评分类文字。

**禁止入库**：真人试穿照、原脸照片、身体围度、身份/联系方式，以及任何私人笔记原图。私人原始素材一律放本地 `attire/.private/`（已加入 `.gitignore`），不要复制进公开资产目录。（卷四肉身境是本人明确启用的公开记录，不在此限。）

## 数据更新

**唯一总档仍是根目录 `data.js`（`window.XIUXIAN_DATA = { logs, eaten, backup, wants, places, body }`）**；本仓库从 `data.js` 只读生成各卷分片，页面按卷加载：

> 卷五「岁末长信」是独立静态文稿，正文直接保存在 `letter.html`，不进入 `data.js`、不参与分片计数，也不改动前四卷的数据。

| 数据分片 | 页面 | 内容 |
|----------|------|------|
| `data/logs-data.js` | `logs.html`、`food.html` | `window.LOGS_DATA.logs`（灵膳录合并日志中的灵膳，故也需要） |
| `data/food-data.js` | `food.html` | `window.FOOD_DATA.eaten` / `.backup` |
| `data/wander-data.js` | `wander.html` | `window.WANDER_DATA.wants` / `.places` |
| `data/body-data.js` | `body.html` | `window.BODY_DATA.measurements` / `.exercise` |
| `data/summary.js` | `index.html`（卷首） | 计数摘要、最近日志日期 |
| `attire/attire-data.js` | `attire/index.html`、`wander.html`（入口计数） | 衣履阁公开数据 |

总档字段约定：

- `logs[]`：`{ d: 日期, e: 事件, f: [灵膳], r: 路线 }`
- `eaten[]`：`{ n: 店名, t: 类型, s: 是否吃过, reg: 区域, area: 具体区域, note: 备注, date: 日期 }`
- `backup[]`：后备名单（还没吃但想吃 / 还没吃但避雷）
- `wants[]`：`{ n: 物品, t: 类别, s: 欲购|观望|已购, note: 备注, date: 记录日期 }`

  > 蓄宝阁顶部除状态筛选（全部/欲购/观望/已购）外，还有 **「盲盒·手办」** 分组：
  > `t` 里含「盲盒 / 手办 / 模型 / 拼装」任一关键词的条目会自动归入这个分组（无需单独字段）。
  > 想往这组里加东西，把 `t` 写成 `盲盒`、`手办`、`拼装模型` 之类即可。
- `places[]`：`{ n: 去处, reg: 所在, s: 已至|心向往之, note: 见闻, date: 游历之日, ll: [经度,纬度], home: 是否洞府 }`
- `body`：`{ measurements[], exercise[] }`（身高 cm、体重 kg，体脂秤可选 `bmi` / `composition`，详见下方肉身境记录格式）

更新流程（不会改动 `data.js` 原档）：

```bash
node tools/build-data-slices.js
```

脚本会重新生成 `data/summary.js`、`data/logs-data.js`、`data/food-data.js`、`data/wander-data.js`、`data/body-data.js`，并保留原始 `data.js`。`attire/attire-data.js` 单独手工维护，公开边界见上。

### 记录格式约定（日志 `e` 字段）

`e` 字段支持换行（`\n`），页面用 `white-space: pre-line` 渲染，**逐行罗列会原样换行显示**。

当天有购买时，写成「先行程、再购物清单」，清单**按店分行、按商品分行**，不要用「、」挤成一段：

```
早上去……；晚上吃了……
鹿岛·某某店（18:24）实付 128.90（非会员 188.01，折扣 59.11）
· 男式针织长裤 ABQ10219（深铁灰 L）　149 → 99
· 川派茉莉花茶　39 → 29.9
金粒门·某某店 6 件 33.50，积分 33
· 基本薯片　7.00
· 叉烤荞麦片　7.00
```

约定：每家店一行标题（**店名 + 时间/件数 + 实付金额**，括号里放非会员价/折扣/积分等），
其下**每个商品独占一行**、以 `· ` 开头；店与店之间不空行。

### 肉身境记录格式

`data.js` 的 `body` 对象保持两个数组，页面与切片均从它读取：

```js
body: {
  measurements: [
    { d: '2026-12-22', height: 175, weight: 70, note: '' }
  ],
  exercise: [
    { d: '2026-12-22', name: '快走', minutes: 30, note: '' }
  ]
}
```

- `measurements[]`：`d` 日期；`height` 身高（cm）；`weight` 体重（kg）；`note` 备注。同一次可以只记一项，页面会用此前最近的身高计算体重记录对应的 BMI。
- 体脂秤可选字段：`time` 时间（HH:mm）；`bmi` 为体脂秤显示的 BMI，有该值时页面优先采用，否则按身高体重计算；`composition` 为该次体测细项，页面在“体测录 · 最近一次”展示最近一条带此字段的记录。
- `composition` 字段：`score` 身体得分；`waterPct` 水分（%）；`bmrKcal` / `bmrStandardKcal` 基础代谢及标准（千卡）；`visceralFat` 内脏脂肪等级；`bodyFatPct` 体脂率（%）；`muscleKg` 肌肉（kg）；`proteinPct` 蛋白质（%）；`boneKg` 骨量（kg）；`bodyAge` 身体年龄；`idealWeightKg` 理想体重（kg）；`bodyType` 体型。`assessments` 保存 App 的评价标签（如不足、标准、偏高、优）；`trend` 保存 App 显示的较上次变化：`compareDate`、`weightJin`、`bodyFatJin`、`muscleJin`（负数表示下降，单位斤）。原始截图若用斤，体重/肌肉/骨量换算为 kg 入库，页面会同时标出 App 的斤读数。
- `exercise[]`：`d` 日期；`name` 锻体项目（如快走、跑步、力量训练、羽毛球）；`minutes` 分钟数（未知可留空或省略）；`note` 备注。
- 两个数组可为空；录入后由 `tools/build-data-slices.js` 同步到 `data/body-data.js` 与卷首摘要。`body.html` 的“肉身箓”“体测录”与“锻体志”会自动更新，不需要手改页面。
