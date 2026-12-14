# 本地体验 · Local demo

使用 Node.js 22.13+ 和 npm。首次安装依赖需要网络。网站和小程序使用同一套虚构数据，查询在设备内完成。

Install dependencies once with Node.js 22.13+ and npm. Both clients use the same fictional dataset. No production account or database is required.

```sh
npm ci
npm run dev
```

- 网站打开终端显示的地址，搜索 `DEMO-AUS-001` 查看多份申请和历史变化。Open the local URL and search for `DEMO-AUS-001` to explore multiple registrations and the event history.
- 运行 `npm run build:mini`，使用微信开发者工具导入 `miniprogram/`，按需选择测试 AppID。Build the Mini Program with `npm run build:mini` and import `miniprogram/` in WeChat DevTools using a test AppID.
- `npm run build` 构建两端。 `npm test` 运行测试。Build both clients with `npm run build` and run tests with `npm test`.

| 路径 / Path | 内容 / Contents |
| --- | --- |
| `web/` | React 网站 / Web client |
| `miniprogram/` | 微信原生小程序 / Native WeChat client |
| `shared/` | 共用类型和展示规则 / Shared types and presentation rules |
| `demo/query.ts` | 可重复生成的模拟记录与内存查询 / Deterministic fixtures and in-memory queries |
