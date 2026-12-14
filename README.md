# CRMMA · 中国红肉市场准入观察

[正式网站](https://gac2mla.vercel.app/) · [Live website](https://gac2mla.vercel.app/weekly)

跨周比较公开注册名录，观察境外企业在华注册状态与产品范围的变化。这里展示 React 网站和微信原生小程序的客户端实现。两个客户端都使用虚构数据，企业、编号、分类编码、注册关系、周报和变化记录均为演示，不能用于进口或合规判断。

## 本地体验

使用 Node.js 22.13+ 和 npm。首次安装依赖需要网络。安装后，演示查询在设备内完成，不需要数据库、云账户或业务接口。

```sh
npm ci
npm run dev
```

- 网站打开终端显示的本机地址。进入周报，从第 8 周展开事件，搜索企业 `DEMO-AUS-001` 查看两份申请和连续变化。
- 运行 `npm run build:mini`，用微信开发者工具导入 `miniprogram/`。配置使用测试标识，可按开发者工具要求选择自己的测试 AppID。无需开通云开发。
- 运行 `npm run build` 构建两端，`npm test` 运行测试。开发者工具自身的安装、登录或预览可能需要网络。

## 值得核对的三个场景

1. 第 8 周有企业离开名录，也有申请注销后仍在名录中的企业。打开企业档案对照状态和当前申请。
2. 第 5 周羊肉缺采，猪肉完成采集且没有变化。第 6 周羊肉与第 4 周比较。
3. 从国家进入产品分类，再查看关联企业。清除国家筛选后，范围扩大到同肉类的所有国家。

`shared/` 是两端共用的数据类型、文案和展示规则。`demo/query.ts` 定义可重复生成的示例及内存查询。`web/` 和 `miniprogram/` 分别实现浏览器与微信交互。生产端的采集、数据库、历史快照、云函数和发布工具不随示例提供。

## English

Explore weekly changes in overseas food registrations through a React website and a native WeChat Mini Program. Countries and meat types provide context. All companies, identifiers, product codes, registrations and reports in this demo are fictional. Do not use them for compliance decisions.

After installing dependencies, run `npm run dev` for the website or `npm run build:mini` and import `miniprogram/` in WeChat DevTools. Try searching for `DEMO-AUS-001`. Both clients query the same in-memory dataset. No production services are required.

© CRMMA. Source available for review. No open-source license is granted for original project material. Third-party components retain their respective licenses.
