# 售票系统模拟（sTRS 风格）· Firebase Realtime Database 版

档案结构：
├── database.rules.json      ← 发布到 Realtime Database → 规则
├── firebase.json
├── functions/               ← 用户建立/改密/删除（Blaze 方案；可选但建议）
└── public/
    ├── index.html counter.html admin.html
    ├── css/retro.css        ← 若页面无样式：确认此档存在且路径为 css/retro.css（页面顶端会出现红色提示条）
    └── js/config.js auth.js db.js counter.js admin.js

## 设定步骤
1. Firebase Console 建立项目 → Realtime Database（选 asia-southeast1）→ Authentication → 启用「电子邮件/密码」。
2. 建立首个管理员（Console 手动）：
   - Authentication → 新增用户：Email `999999@trs.sim`、密码 `admin`（之后可改）。
   - Realtime Database 写入 `trs/clerks/{该用户uid}` =
     {"uidNo":"999999","name":"系统管理员","role":"admin","status":"approved","stationId":"s1","winId":"s1-001"}
3. 贴上 config：Project settings → Your apps → Web app → 复制 config 到 `public/js/config.js`（取代所有 PASTE_ 占位）。
4. 发布规则：Realtime Database → 规则 → 贴上 database.rules.json → 发布。
5. （建议）部署 Cloud Functions：`firebase deploy --only functions`（需 Blaze）。未部署时管理台仍可批准/停用/编辑用户，但「新增/删除/重设密码」会提示。
6. 部署站点：`firebase deploy --only hosting`，或把 public/ 推到 GitHub Pages（Authentication → Settings → Authorized domains 加入该网域）。
7. 登入管理台（999999/admin）→「系统设置」→「初始化种子资料」写入车站/窗口/车次/席别/票价/票面；再到「用户管理」新增售票员（工号即登入帐号，email 自动为 工号@trs.sim）。
8. 售票员于 index.html 以工号+密码登入；车站、窗口、班次、票卷由该工号的档案决定。

## 资料防护重点
- 根节点读写全关；所有读取需已登入且 `clerks/{uid}.status === 'approved'`。
- 车站/车次/席别/票价/票面/设置：仅管理员可写。
- 窗口/已制/废票/结账：管理员或「该窗口所属售票员」可写；票号 `cur` 以 transaction 原子递增，防重复出票。
- 票状态（正常/已签/已废）任何已批准售票员可改（改签所需），其余栏位限本窗口。
- audit 仅可附加（validate 强制 ts/uid/act），仅管理员可读。
- 字体档限制单档 < 4MB。
- 登录页只读 `trs/publicIndex/{工号}` 公开摘要（姓名/车站/窗口/状态），不泄露任何票据资料。

## 列印
与家長日 name-label 相同：本地 `window.print()`，@page 80mm、每票一页；不传送任何列印站。
