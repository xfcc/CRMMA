export const methodology = [
  {
    "id": "source",
    "zh": {
      "title": "数据从哪里来",
      "body": "数据来自中华人民共和国海关总署公开的进口食品境外生产企业注册信息。我们按肉类和国家／地区整理名录，保留周度记录，供你查看当前信息与历史变化。",
      "note": "这里记录的是注册信息，不是进口成交、采购订单或实际贸易量。"
    },
    "en": {
      "title": "Where the data comes from",
      "body": "Our source is the public GACC register of overseas food manufacturers. We organize records by meat and country or region, retaining weekly snapshots for current information and historical changes.",
      "note": "Registration records are not import transactions, purchase orders or trade volumes."
    }
  },
  {
    "id": "snapshots",
    "zh": {
      "title": "每周留下一个可比较的版本",
      "body": "每周二发布上一自然周（周一至周日）的周报。牛肉、猪肉、羊肉分别与上一份有效记录比较。报告周表示变化的统计归属，具体生效日期以海关公布的信息为准。",
      "note": "缺失一周不等于该周没有变化。各肉类的最新数据周可能不同，以信息页标注为准。"
    },
    "en": {
      "title": "A comparable record each week",
      "body": "Each Tuesday we report on the previous Monday through Sunday. Each meat is compared with its last available record. The reporting week groups observed changes. For effective dates, consult the official register.",
      "note": "A missing week does not mean no changes. Each meat may have a different latest data week; consult the information page."
    }
  },
  {
    "id": "companies",
    "zh": {
      "title": "企业与注册申请，分开理解",
      "body": "企业按“国家／地区 + 肉类 + 海关注册编号”识别，不仅凭名称合并。同一企业可以有多个注册申请；每项申请的有效期、海外编号和产品范围分别保留。",
      "note": "企业数在对应范围内去重。不同肉类的企业数不能直接相加后理解为全球不重复企业数。"
    },
    "en": {
      "title": "Companies and applications",
      "body": "A company is identified by country or region, meat and GACC registration number—not by name alone. Multiple applications retain their own validity periods, overseas numbers and product scopes.",
      "note": "Company counts are distinct within their stated scope. Adding meat totals does not yield a globally deduplicated company count."
    }
  },
  {
    "id": "events",
    "zh": {
      "title": "一次周度比较，形成企业事件",
      "body": "每个有效快照与该肉类的上一有效周比较。企业进出名录、申请增减、注册信息与状态、产品范围与源名称的变化，按同一企业同一周合成一条事件。事件列表与近五周统计使用同一口径。",
      "note": "“注销”属于状态变更；只有注册编号从快照消失，才记为企业移除。报告周不代表官方变更的确切日期；移除也不代表企业停止经营。"
    },
    "en": {
      "title": "Weekly comparisons become events",
      "body": "Each valid snapshot is compared with the previous valid week for that meat. Registry membership, application, status, product scope and source-name changes are grouped into one event per company per week. The feed and five-week counts use the same definition.",
      "note": "Cancellation is a status change. Removal means the registration number disappeared from the snapshot, not that the business ceased operating. The reporting week may differ from the official effective date."
    }
  },
  {
    "id": "counts",
    "zh": {
      "title": "近 5 周变动，究竟在数什么",
      "body": "以该肉类最新数据周为终点，统计含该周在内的 5 个自然周（ISO 周）中产生的事件。同一企业同一周的多种变化计为 1 个事件；发生在不同周则分别计数。",
      "note": "零表示窗口内没有已记录事件。缺失周不以更早数据补足，信息流仍可查看更早的历史事件。肉类汇总也包含已不在当前国家目录中的历史事件，因此不一定等于当前目录各行之和。"
    },
    "en": {
      "title": "What the five-week count means",
      "body": "Counts events in the latest data week for each meat and the preceding four ISO calendar weeks. Multiple changes to one company in one week count as one event; events in different weeks count separately.",
      "note": "Zero means no recorded events in this window. Missing weeks are not replaced by older weeks. The feed retains older history. Meat totals also include events from countries no longer in the current directory, so visible country rows may not sum to the meat total."
    }
  },
  {
    "id": "categories",
    "zh": {
      "title": "按具体产品与商品类别查看范围",
      "body": "具体产品以 10 位 HS＋3 位 CIQ 组合识别；三位 CIQ 尾码不能单独确定产品。商品类别按 HS 汇总。注册产品种类按组合去重，企业数按企业去重；企业产品组合数按企业与产品的组合去重，不重复计算多个申请。",
      "note": "分类详情保留列表的国家范围；选择“查看全部国家”后，才扩大为该肉类的跨国家信息。全局首次、末次出现另行标明。"
    },
    "en": {
      "title": "Two views of product scope",
      "body": "A product is identified by its 10-digit HS + 3-digit CIQ combination, not the CIQ suffix alone. HS categories group products. Product and company counts are distinct; company-product pairs are deduplicated across applications.",
      "note": "Category profiles retain the list’s country scope. View all countries expands the scope for the same meat. First and last seen globally are labeled separately."
    }
  },
  {
    "id": "boundary",
    "zh": {
      "title": "观察的边界",
      "body": "本站用于观察公开名录与注册变化，不展示贸易量、金额或报关流水，不判断企业经营状况，也不提供准入承诺或合规结论。",
      "note": "用于采购、报关或合规判断前，请回到海关官方记录核实，并结合专业意见。"
    },
    "en": {
      "title": "The limits of this view",
      "body": "This site observes public registers and registration changes. It does not report trade volumes, values or customs transactions, assess business operations, or provide access guarantees or compliance conclusions.",
      "note": "Before procurement, customs or compliance decisions, verify official records and seek appropriate professional advice."
    }
  }
] as const;
