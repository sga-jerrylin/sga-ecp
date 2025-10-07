# 📊 ECP 数据导入界面使用指南

## 🎯 功能概述

ECP 系统提供了一个简洁美观的 Web 界面，用于批量导入期初数据。支持：

- ✅ **下载 CSV 模板** - 一键下载标准格式的 CSV 模板
- ✅ **拖拽上传** - 支持拖拽文件到上传区域
- ✅ **多文件上传** - 一次性上传多个文件
- ✅ **格式支持** - 支持 .xlsx、.xls 和 .csv 格式
- ✅ **实时反馈** - 显示详细的导入结果和错误信息

---

## 🚀 快速开始

### 1. 访问导入页面

启动服务器后，在浏览器中访问：

```
http://localhost:4000/import.html
```

### 2. 下载 CSV 模板

页面顶部有 8 个模板下载按钮：

| 模板 | 说明 | 必需 |
|------|------|------|
| 👤 Agent 信息 | 系统使用者信息 | 推荐 |
| 👥 客户数据 | 客户和公司信息 | ✅ |
| 📁 项目数据 | 项目基本信息 | ✅ |
| 📄 合同数据 | 合同详情 | 推荐 |
| 🎯 里程碑 | 项目里程碑 | 可选 |
| ✅ 任务数据 | 项目任务 | 可选 |
| 💰 财务数据 | 收入和支出 | 推荐 |
| 💵 现金余额 | 期初现金余额 | 可选 |

**点击任意按钮即可下载对应的 CSV 模板文件。**

### 3. 填写数据

下载的 CSV 文件包含：
- **第一行**：字段名（表头）
- **第二行**：示例数据

你可以：
1. 删除示例数据行
2. 填写你的真实数据
3. 可以添加多行数据

**注意**：
- 不要修改第一行的字段名
- 使用 Excel 或 WPS 打开 CSV 文件编辑
- 保存时选择 CSV 格式

### 4. 上传文件

有两种上传方式：

**方式 A：拖拽上传**
- 直接将 CSV 文件拖拽到上传区域

**方式 B：点击上传**
- 点击上传区域
- 在文件选择对话框中选择文件
- 可以按住 Ctrl/Cmd 多选文件

### 5. 开始导入

1. 上传文件后会显示文件信息
2. 点击 **"开始导入"** 按钮
3. 等待导入完成（会显示加载动画）
4. 查看导入结果

---

## 📋 CSV 模板详细说明

### 1. Agent 信息 (agent.csv)

```csv
name,role,defaultCurrency
张三,独立开发者,CNY
```

**字段说明**：
- `name`: Agent 名称（必填）
- `role`: 角色（必填）
- `defaultCurrency`: 默认货币，如 CNY、USD（可选，默认 CNY）

---

### 2. 客户数据 (customers.csv)

```csv
customerName,companyName,bossName,bossPhone,contactName,contactPhone,primaryEmail,primaryPhone,status,industry,tags,notes
张三,ABC科技有限公司,王总,13900000001,李经理,13900000002,contact@abc.com,13800138000,正式客户,互联网,企业客户,技术型,重要客户
```

**新增字段（中国特色）**：
- `bossName`: 老板姓名（例如：王总）
- `bossPhone`: 老板电话
- `contactName`: 对接人姓名（例如：李经理）
- `contactPhone`: 对接人电话

**其他字段**：
- `customerName`: 客户姓名（必填）
- `companyName`: 公司名称
- `primaryEmail`: 主要邮箱
- `status`: 客户状态（如：正式客户、潜在客户）
- `industry`: 行业
- `tags`: 标签，用逗号分隔
- `notes`: 备注

---

### 3. 项目数据 (projects.csv)

```csv
name,projectType,customerName,status,startDate,plannedEndDate,budgetAmount,currency,description
客户管理系统开发,DELIVERY,ABC科技有限公司,EXECUTING,2024-06-01,2025-06-30,500000,CNY,为客户开发CRM系统
```

**字段说明**：
- `name`: 项目名称（必填）
- `projectType`: 项目类型（PRE_SALES/DELIVERY/IMPLEMENTATION/RND/MAINTENANCE）
- `customerName`: 客户名称，必须与客户表中的 `customerName` 或 `companyName` 一致
- `status`: 项目状态（DRAFT/INITIATED/PLANNING/EXECUTING/COMPLETED 等）
- `startDate`: 开始日期（格式：2024-06-01）
- `plannedEndDate`: 计划结束日期
- `budgetAmount`: 预算金额
- `currency`: 货币代码
- `description`: 项目描述

---

### 4. 合同数据 (contracts.csv)

```csv
projectName,contractNo,totalAmount,currency,signDate,effectiveDate,expiryDate,fullText,summary,status
客户管理系统开发,CT-2024-001,500000,CNY,2024-06-01,2024-06-10,2025-12-31,甲方：ABC科技有限公司...,开发CRM系统，总价50万元,ACTIVE
```

**新增字段**：
- `fullText`: 合同全文（可以很长，包含完整的合同内容）
- `summary`: 合同总结（简短描述，例如：开发CRM系统，总价50万元）

**其他字段**：
- `projectName`: 项目名称（必填，必须与项目表中的 `name` 一致）
- `contractNo`: 合同编号（必填）
- `totalAmount`: 合同总金额（必填）
- `currency`: 货币代码
- `signDate`: 签订日期
- `effectiveDate`: 生效日期
- `expiryDate`: 到期日期
- `status`: 合同状态（DRAFT/PENDING_APPROVAL/ACTIVE/COMPLETED 等）

---

### 5. 里程碑 (milestones.csv)

```csv
projectName,contractNo,name,dueDate,paymentDueDate,status,deliverableDesc
客户管理系统开发,CT-2024-001,需求确认,2024-07-01,2024-07-10,COMPLETED,需求规格说明书
```

---

### 6. 任务数据 (tasks.csv)

```csv
projectName,name,description,status,priority,dueDate,estimatedHours,actualHours
客户管理系统开发,数据库设计,设计数据库表结构,COMPLETED,HIGH,2024-07-15,16,18
```

---

### 7. 财务数据 (finance.csv)

```csv
type,projectName,party,amount,currency,date,memo,paymentMethod,invoiceId,taxAmount,taxRate
income,客户管理系统开发,ABC科技有限公司,200000,CNY,2024-06-15,项目首期款,,,,
expense,客户管理系统开发,阿里云,5000,CNY,2024-07-01,服务器费,银行转账,INV-001,450,0.09
```

**字段说明**：
- `type`: 类型（income=收入，expense=支出）
- `party`: 收入来源方或支出供应商
- `amount`: 金额
- `date`: 日期
- `memo`: 备注
- `paymentMethod`: 支付方式（仅支出）
- `invoiceId`: 发票号（仅支出）
- `taxAmount`: 税额（仅支出）
- `taxRate`: 税率（仅支出，0-1 之间的小数）

---

### 8. 现金余额 (cash_balance.csv)

```csv
amount,currency,asOfDate,memo
195000,CNY,2025-01-15,系统启用时的现金余额
```

---

## ✅ 导入成功示例

导入成功后会显示：

```
✅ 导入成功！

Agent: 张三 (agent_clxxx123)

┌─────────┬────────┐
│ 客户    │ 2      │
│ 项目    │ 2      │
│ 合同    │ 1      │
│ 收入    │ 2      │
│ 支出    │ 2      │
└─────────┴────────┘

⚠️ 现金余额差异 148800 CNY，可能是未记录的费用或收入
```

---

## ❌ 常见错误

### 错误 1: 数据校验失败

```
❌ 导入失败
数据校验失败
- customers 第 3 行: primaryEmail 必须是有效的邮箱地址
```

**解决方法**：检查第 3 行的邮箱格式是否正确。

### 错误 2: 关联关系错误

```
❌ 导入失败
项目不存在: 不存在的项目名
```

**解决方法**：确保 `projectName` 与项目表中的 `name` 完全一致。

### 错误 3: 日期格式错误

**解决方法**：使用标准日期格式 `2024-06-01`。

---

## 💡 最佳实践

### 1. 数据准备顺序

按照以下顺序准备和上传文件：

1. ✅ Agent 信息
2. ✅ 客户数据
3. ✅ 项目数据
4. ✅ 合同数据
5. ✅ 里程碑和任务
6. ✅ 财务数据
7. ✅ 现金余额

### 2. 使用 Excel 编辑 CSV

1. 用 Excel 打开 CSV 文件
2. 编辑数据
3. 保存时选择 **"CSV UTF-8 (逗号分隔)(*.csv)"** 格式

### 3. 测试导入

1. 先用 1-2 条数据测试
2. 确认格式正确后再导入完整数据

### 4. 备份数据

导入前备份 CSV 文件，以便出错时重新导入。

---

## 🎨 界面特点

- 🎨 **现代化设计**：渐变色背景，圆角卡片
- 📱 **响应式布局**：支持手机、平板、电脑
- 🖱️ **拖拽上传**：直接拖拽文件即可
- 📊 **实时反馈**：显示上传进度和导入结果
- ✅ **详细统计**：显示创建的数据数量
- ⚠️ **智能提示**：显示现金余额差异警告

---

## 🔧 技术支持

### 支持的文件格式

- ✅ `.csv` - CSV 文件（推荐）
- ✅ `.xlsx` - Excel 2007+ 文件
- ✅ `.xls` - Excel 97-2003 文件

### 文件大小限制

- 单个文件：最大 50MB
- 总文件数：最多 10 个

### 浏览器兼容性

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

---

## 📚 相关文档

- [完整导入指南](./IMPORT_GUIDE.md)
- [Excel 模板说明](../excel_templates/README.md)
- [部署指南](./DEPLOYMENT_GUIDE.md)
- [API 文档](./API_SYSTEM.md)

---

## 🎉 开始使用

现在你已经了解了所有功能，开始导入你的数据吧！

1. 访问 http://localhost:4000/import.html
2. 下载 CSV 模板
3. 填写数据
4. 上传文件
5. 开始使用 ECP 系统！

