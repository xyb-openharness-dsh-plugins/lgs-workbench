# Schema 冻结契约（小安宝 LgsPal · Lennox-Gastaut 综合征工作台）

- 冻结日期：2026-11-25
- 初始迁移文件：`schema/0001_initial.sql`
- `0001_initial.sql` SHA-256：`7615fa664f4dcacc9e22067cb2b1166ea7200c3b5d2ff7733d16ee518ce4757b`

## 冻结红线
1. 严禁修改已落库的 `0001_initial.sql`；后续变更一律新增 `0002_*.sql` 迁移文件。
2. 全库 0 判读类列、0 分级推算列、0 预后/入选资格列；难治性癫痫性脑病三联征与视频脑电慢棘慢波 SSW / 睡眠快活动阵发 GPFA 结论仅存病历原话照录字段。
3. 私密字段 `is_private` 在看板摘要、复诊导出、AI 对话上下文三出口通过 `filterPublicRecords()` 强制过滤。
