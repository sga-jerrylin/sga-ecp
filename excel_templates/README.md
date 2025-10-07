# Excel 模板说明

## 📁 文件命名规则

为了让系统自动识别文件类型，请按照以下规则命名 Excel 文件：

| 文件类型 | 文件名包含关键词 | 示例 |
|---------|----------------|------|
| Agent 信息 | `agent` | `agent.xlsx`, `agent_info.xlsx` |
| 客户数据 | `customer` | `customers.xlsx`, `customer_list.xlsx` |
| 项目数据 | `project` | `projects.xlsx`, `project_list.xlsx` |
| 合同数据 | `contract` | `contracts.xlsx`, `contract_list.xlsx` |
| 里程碑数据 | `milestone` | `milestones.xlsx`, `milestone_list.xlsx` |
| 任务数据 | `task` | `tasks.xlsx`, `task_list.xlsx` |
| 财务数据 | `finance` | `finance.xlsx`, `finance_records.xlsx` |
| 现金余额 | `cash` 或 `balance` | `cash_balance.xlsx`, `balance.xlsx` |

## 📊 Excel 表格格式要求

### 1. Agent 信息 (`agent.xlsx`)

**第一行（表头）**:
```
name | role | defaultCurrency
```

**数据示例**:
```
张三 | 独立开发者 | CNY
```

---

### 2. 客户数据 (`customers.xlsx`)

**第一行（表头）**:
```
customerName | companyName | bossName | bossPhone | contactName | contactPhone | primaryEmail | status | industry
```

**数据示例**:
```
张三 | ABC科技有限公司 | 王总 | 13900000001 | 李经理 | 13900000002 | contact@abc.com | 正式客户 | 互联网
```

---

### 3. 项目数据 (`projects.xlsx`)

**第一行（表头）**:
```
name | projectType | customerName | status | startDate | plannedEndDate | budgetAmount | currency | description
```

**数据示例**:
```
客户管理系统开发 | DELIVERY | ABC科技有限公司 | EXECUTING | 2024-06-01 | 2025-06-30 | 500000 | CNY | 为客户开发CRM系统
```

**projectType 可选值**: `PRE_SALES`, `DELIVERY`, `IMPLEMENTATION`, `RND`, `MAINTENANCE`

**status 可选值**: `DRAFT`, `INITIATED`, `PLANNING`, `EXECUTING`, `MONITORING`, `CLOSING`, `COMPLETED`, `ON_HOLD`, `CANCELLED`, `ARCHIVED`

---

### 4. 合同数据 (`contracts.xlsx`)

**第一行（表头）**:
```
projectName | contractNo | totalAmount | currency | signDate | effectiveDate | expiryDate | fullText | summary | status
```

**数据示例**:
```
客户管理系统开发 | CT-2024-001 | 500000 | CNY | 2024-06-01 | 2024-06-10 | 2025-12-31 | 甲方：ABC科技... | 开发CRM系统，总价50万元 | ACTIVE
```

**status 可选值**: `DRAFT`, `PENDING_APPROVAL`, `ACTIVE`, `COMPLETED`, `TERMINATED`, `EXPIRED`

---

### 5. 里程碑数据 (`milestones.xlsx`)

**第一行（表头）**:
```
projectName | contractNo | name | dueDate | paymentDueDate | status | deliverableDesc
```

**数据示例**:
```
客户管理系统开发 | CT-2024-001 | 需求确认 | 2024-07-01 | 2024-07-10 | COMPLETED | 需求规格说明书
```

**status 可选值**: `PENDING`, `IN_PROGRESS`, `COMPLETED`, `DELAYED`, `CANCELLED`

---

### 6. 任务数据 (`tasks.xlsx`)

**第一行（表头）**:
```
projectName | name | description | status | priority | dueDate | estimatedHours | actualHours
```

**数据示例**:
```
客户管理系统开发 | 数据库设计 | 设计数据库表结构 | COMPLETED | HIGH | 2024-07-15 | 16 | 18
```

**status 可选值**: `PENDING`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, `CANCELLED`

**priority 可选值**: `LOW`, `MEDIUM`, `HIGH`, `URGENT`

---

### 7. 财务数据 (`finance.xlsx`)

**第一行（表头）**:
```
type | projectName | party | amount | currency | date | memo | paymentMethod | invoiceId | taxAmount | taxRate
```

**数据示例**:
```
income | 客户管理系统开发 | ABC科技有限公司 | 200000 | CNY | 2024-06-15 | 项目首期款 | | | |
expense | 客户管理系统开发 | 阿里云 | 5000 | CNY | 2024-07-01 | 服务器费 | 银行转账 | INV-001 | 450 | 0.09
```

**type 可选值**: `income` (收入), `expense` (支出)

---

### 8. 现金余额 (`cash_balance.xlsx`)

**第一行（表头）**:
```
amount | currency | asOfDate | memo
```

**数据示例**:
```
195000 | CNY | 2025-01-15 | 系统启用时的现金余额
```

---

## ⚠️ 注意事项

### 日期格式
- Excel 中使用标准日期格式：`2024-06-01`
- 或者使用 Excel 的日期单元格格式

### 数字格式
- 金额不要使用千分位分隔符
- 直接输入数字：`500000` 而不是 `500,000`

### 标签/数组字段
- 使用逗号分隔：`企业客户,技术型`

### 长文本字段
- 合同全文和总结可以包含换行符
- 在 Excel 中使用 Alt+Enter 换行

### 关联字段
- `customerName` 必须与客户表中的 `customerName` 或 `companyName` 完全一致
- `projectName` 必须与项目表中的 `name` 完全一致
- `contractNo` 必须与合同表中的 `contractNo` 完全一致

---

## 🚀 使用步骤

1. **准备数据**：按照上述格式填写 Excel 文件
2. **打开导入页面**：访问 `http://localhost:4000/import.html`
3. **上传文件**：拖拽或点击上传所有 Excel 文件
4. **等待导入**：系统会自动解析并导入数据
5. **查看结果**：导入成功后会显示详细统计信息

---

## 📝 示例文件

你可以在本目录下找到示例 Excel 文件（如果有的话），或者根据上述格式自己创建。

---

## ❓ 常见问题

**Q: 必须上传所有 8 个文件吗？**
A: 不需要。只上传你有数据的文件即可。但 `agent.xlsx` 建议上传，否则会使用默认值。

**Q: 文件名必须完全一致吗？**
A: 不需要。只要文件名包含关键词即可，例如 `我的客户列表.xlsx` 也会被识别为客户数据。

**Q: 可以一次上传多个文件吗？**
A: 可以！支持同时上传多个文件，系统会自动识别并解析。

**Q: 导入失败怎么办？**
A: 查看错误提示，通常是数据格式不正确或关联关系有误。修改后重新上传即可。

**Q: 可以重复导入吗？**
A: 每次导入都会创建新的 Agent 和数据。如果需要更新数据，请使用对应的 API 接口。

