# 文档 8：测试用例

## 8.1 权限核心（必过）

| 编号 | 前置条件 | 操作 | 预期结果 |
| :--- | :--- | :--- | :--- |
| TC-01 | 用户 A 是宝宝 1 的 viewer | `POST /api/workspaces/1/records/` | 403 |
| TC-02 | 用户 A 是宝宝 1 的 editor | `POST /api/workspaces/1/records/` | 201 |
| TC-03 | 用户 A 是宝宝 1 的 owner | `PATCH /api/workspaces/1/members/5/` 改 role | 200 |
| TC-04 | 用户 A 不是宝宝 2 的成员 | `GET /api/workspaces/2/records/` | 403（或统一 404） |
| TC-05 | A 同时是宝宝 1 owner 与宝宝 2 viewer | `GET /api/workspaces/` | 两条；`my_role` 分别为 owner、viewer |
| TC-06 | editor，记录作者是他人 | `DELETE .../records/{rid}/` | 403 |
| TC-07 | owner，记录作者是他人 | `DELETE .../records/{rid}/` | 204/200 |
| TC-08 | viewer | `POST .../media/presign/` | 403 |
| TC-09 | 未带 token | 任意受保护接口 | 401 |
| TC-12 | 非 staff | `GET /api/manage/users/` | 403 |
| TC-13 | staff | `POST /api/manage/users/` 创建用户 | 201 |
| TC-14 | owner | `POST .../members/invite/` 新用户 | 201；可登录 |
| TC-15 | viewer | `POST .../members/invite/` | 403 |
| TC-16 | owner，唯一 owner | `DELETE .../members/{self}/` | 400 |
| TC-17 | editor，complete 带合法 `exif.gps` | 201；`latitude`/`longitude` 有值 |
| TC-18 | editor，complete 无 `exif` 或无 gps | 201；经纬度 NULL |
| TC-19 | editor，complete `gps.lat=999` | 201；经纬度忽略为 NULL（不整单失败） |

## 8.1.1 评论楼中楼（微信式）

| 编号 | 前置条件 | 操作 | 预期结果 |
| :--- | :--- | :--- | :--- |
| TC-C01 | 记录 96 下已有一条根评论 #8 | `POST .../records/96/comments/` 带 `reply_to_id=8` | 201；`parent_id=8`、`reply_to_id=8`、`reply_to_author_label` 为 #8 作者称谓 |
| TC-C02 | 同上，已有回复 #9（parent=8） | 回复 `reply_to_id=9` | 201；`parent_id=8`（仍在同一楼），`reply_to_id=9` |
| TC-C03 | 评论 #9 属于记录 96 | 在记录 95 下 `reply_to_id=9` | 400，提示不能回复其他动态下的评论 |
| TC-C04 | 任意成员（含 viewer） | 回复评论 | 201（评论权限是空间内所有人） |
| TC-C05 | 根评论楼下有别人的回复，作者删除 | `DELETE .../comments/{root}/` | 返回 `deleted":"soft"`；内容清空、显示「该评论已删除」，**别人的回复仍在** |
| TC-C05b | 根评论楼下没有回复 | 同上 | 返回 `deleted":"hard"`；整条消失，不留占位 |
| TC-C06 | 回复被别人回复过，作者删除 | `DELETE .../comments/{reply}/` | 软删除占位；指向它的回复仍在，标签仍显示「回复 X」 |
| TC-C06b | 回复无人依赖 | 同上 | 硬删除，直接消失 |
| TC-C07 | 非作者、非 owner | 删除他人评论 | 403 |
| TC-C08 | 前端详情页（compact 模式） | 点某条评论的「回复」 | 输入框上方出现「回复 X ×」，占位符变「回复 X…」 |
| TC-C09 | 前端 | 发送回复 | 回复出现在**对应楼层**内，显示「A 回复 B」 |
| TC-C10 | 前端动态列表 | 该动态有回复 | 卡片里的最新评论显示「回复 X：」前缀 |
| TC-C11 | 前端 | 点「回复 X ×」的 × | 取消回复，占位符恢复「评论」 |
| TC-C12 | 分页，根评论还未加载 | 滚动加载到某条回复 | 该回复临时按顶层显示（不丢失） |

## 8.2 数据隔离

| 编号 | 操作 | 预期 |
| :--- | :--- | :--- |
| TC-10 | 用 Workspace 1 的 record_id 调 Workspace 2 的 detail/patch | 403/404，且不泄露 |
| TC-11 | complete 回调中 `object_key` 前缀不属于该 Workspace | 400/403，不写库 |

## 8.3 阶段验收烟测

| 阶段 | 烟测 |
| :--- | :--- |
| 0 | 前端显示「后端连接成功」 |
| 1 | 登录 → `/api/auth/me/` 有用户名 |
| 2 | 切换 Workspace，界面称呼变化；非成员 Workspace 不出现 |
| 2.5 | staff 管理台建用户；owner 邀请；非 staff 无管理入口 |
| 3 | viewer 无创建按钮；editor 可建记录 |
| 4 | 上传带 GPS 的图 → DB 有经纬度 → 列表缩略图 → 大图；无 EXIF 图亦可上传 |
| 5 | 媒体库看全部图 → 点图进记录；记录/图片可评论；按年龄分段（有生日时） |
| 6 | 记录/评论按住说话上传音频并可播放 |
| 7 | 生产域名 HTTPS 下主流程可用 |

## 8.4 自动化建议

- 后端：pytest + DRF `APIClient`，先覆盖 TC-01～TC-09。
- 前端：阶段后期再补关键路径 E2E（Playwright）；前期手工验收即可。

## 8.5 测试数据命名约定

Admin / fixture 中建议：

- 用户：`parent_a` / `relative_b`
- Workspace：`baby_xiaoman` / `baby_xiaohe`
- 角色组合覆盖：owner、editor、viewer 各至少一例
