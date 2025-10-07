/**
 * Excel 转 JSON 工具脚本
 * 
 * 使用方法:
 * 1. 安装依赖: npm install xlsx
 * 2. 运行脚本: node scripts/excel-to-json.js
 * 3. 生成的 JSON 文件: output/initial_data.json
 */

import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Excel 文件路径配置
const EXCEL_DIR = path.join(__dirname, '../excel_templates');
const OUTPUT_DIR = path.join(__dirname, '../output');

// 确保输出目录存在
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

/**
 * 读取 Excel 文件并转换为 JSON
 */
function readExcelToJson(filePath, sheetName) {
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  文件不存在: ${filePath}`);
    return [];
  }

  const workbook = XLSX.readFile(filePath);
  const sheet = workbook.Sheets[sheetName || workbook.SheetNames[0]];
  
  if (!sheet) {
    console.log(`⚠️  工作表不存在: ${sheetName}`);
    return [];
  }

  const data = XLSX.utils.sheet_to_json(sheet);
  return data;
}

/**
 * 处理标签字段（逗号分隔转数组）
 */
function processTags(tagsStr) {
  if (!tagsStr) return [];
  return tagsStr.split(',').map(tag => tag.trim()).filter(tag => tag);
}

/**
 * 处理日期字段
 */
function processDate(dateValue) {
  if (!dateValue) return undefined;
  
  // 如果是 Excel 日期数字
  if (typeof dateValue === 'number') {
    const date = XLSX.SSF.parse_date_code(dateValue);
    return new Date(date.y, date.m - 1, date.d).toISOString();
  }
  
  // 如果是字符串
  if (typeof dateValue === 'string') {
    return new Date(dateValue).toISOString();
  }
  
  return undefined;
}

/**
 * 转换客户数据
 */
function convertCustomers() {
  const filePath = path.join(EXCEL_DIR, 'customers.xlsx');
  const data = readExcelToJson(filePath, 'Customers');
  
  return data.map(row => ({
    customerName: row.customerName,
    companyName: row.companyName,
    bossName: row.bossName,
    bossPhone: row.bossPhone,
    contactName: row.contactName,
    contactPhone: row.contactPhone,
    primaryContact: row.primaryContact,
    primaryEmail: row.primaryEmail,
    primaryPhone: row.primaryPhone,
    jobTitle: row.jobTitle,
    industry: row.industry,
    source: row.source,
    status: row.status,
    tags: processTags(row.tags),
    notes: row.notes,
    addressLine: row.addressLine,
    city: row.city,
    state: row.state,
    country: row.country,
    postalCode: row.postalCode
  }));
}

/**
 * 转换项目数据
 */
function convertProjects() {
  const filePath = path.join(EXCEL_DIR, 'projects.xlsx');
  const data = readExcelToJson(filePath, 'Projects');
  
  return data.map(row => ({
    name: row.name,
    projectType: row.projectType,
    customerName: row.customerName,
    status: row.status,
    currentPhase: row.currentPhase,
    startDate: processDate(row.startDate),
    plannedEndDate: processDate(row.plannedEndDate),
    actualEndDate: processDate(row.actualEndDate),
    budgetAmount: row.budgetAmount,
    currency: row.currency,
    description: row.description
  }));
}

/**
 * 转换合同数据
 */
function convertContracts() {
  const filePath = path.join(EXCEL_DIR, 'contracts.xlsx');
  const data = readExcelToJson(filePath, 'Contracts');
  
  return data.map(row => ({
    projectName: row.projectName,
    contractNo: row.contractNo,
    totalAmount: row.totalAmount,
    currency: row.currency,
    signDate: processDate(row.signDate),
    effectiveDate: processDate(row.effectiveDate),
    expiryDate: processDate(row.expiryDate),
    fullText: row.fullText,
    summary: row.summary,
    status: row.status
  }));
}

/**
 * 转换里程碑数据
 */
function convertMilestones() {
  const filePath = path.join(EXCEL_DIR, 'milestones.xlsx');
  const data = readExcelToJson(filePath, 'Milestones');
  
  return data.map(row => ({
    projectName: row.projectName,
    contractNo: row.contractNo,
    name: row.name,
    dueDate: processDate(row.dueDate),
    paymentDueDate: processDate(row.paymentDueDate),
    status: row.status,
    deliverableDesc: row.deliverableDesc
  }));
}

/**
 * 转换任务数据
 */
function convertTasks() {
  const filePath = path.join(EXCEL_DIR, 'tasks.xlsx');
  const data = readExcelToJson(filePath, 'Tasks');
  
  return data.map(row => ({
    projectName: row.projectName,
    name: row.name,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: processDate(row.dueDate),
    estimatedHours: row.estimatedHours,
    actualHours: row.actualHours
  }));
}

/**
 * 转换财务数据
 */
function convertFinance() {
  const filePath = path.join(EXCEL_DIR, 'finance.xlsx');
  const data = readExcelToJson(filePath, 'Finance');
  
  const income = [];
  const expense = [];
  
  data.forEach(row => {
    if (row.type === 'income') {
      income.push({
        projectName: row.projectName,
        sourceParty: row.party,
        amount: row.amount,
        currency: row.currency,
        receivedDate: processDate(row.date),
        memo: row.memo
      });
    } else if (row.type === 'expense') {
      expense.push({
        projectName: row.projectName,
        supplier: row.party,
        amount: row.amount,
        currency: row.currency,
        expenseDate: processDate(row.date),
        memo: row.memo,
        paymentMethod: row.paymentMethod,
        invoiceId: row.invoiceId,
        taxAmount: row.taxAmount,
        taxRate: row.taxRate
      });
    }
  });
  
  return { income, expense };
}

/**
 * 转换现金余额数据
 */
function convertCashBalance() {
  const filePath = path.join(EXCEL_DIR, 'cash_balance.xlsx');
  const data = readExcelToJson(filePath, 'CashBalance');
  
  if (data.length === 0) return undefined;
  
  const row = data[0];
  return {
    amount: row.amount,
    currency: row.currency,
    asOfDate: processDate(row.asOfDate),
    memo: row.memo
  };
}

/**
 * 主函数
 */
function main() {
  console.log('🚀 开始转换 Excel 文件...\n');
  
  // Agent 信息（需要手动配置）
  const agent = {
    name: '张三',
    role: '独立开发者',
    defaultCurrency: 'CNY'
  };
  
  console.log('📄 读取客户数据...');
  const customers = convertCustomers();
  console.log(`   ✅ 读取 ${customers.length} 个客户\n`);
  
  console.log('📄 读取项目数据...');
  const projects = convertProjects();
  console.log(`   ✅ 读取 ${projects.length} 个项目\n`);
  
  console.log('📄 读取合同数据...');
  const contracts = convertContracts();
  console.log(`   ✅ 读取 ${contracts.length} 个合同\n`);
  
  console.log('📄 读取里程碑数据...');
  const milestones = convertMilestones();
  console.log(`   ✅ 读取 ${milestones.length} 个里程碑\n`);
  
  console.log('📄 读取任务数据...');
  const tasks = convertTasks();
  console.log(`   ✅ 读取 ${tasks.length} 个任务\n`);
  
  console.log('📄 读取财务数据...');
  const { income, expense } = convertFinance();
  console.log(`   ✅ 读取 ${income.length} 条收入记录`);
  console.log(`   ✅ 读取 ${expense.length} 条支出记录\n`);
  
  console.log('📄 读取现金余额...');
  const cashBalance = convertCashBalance();
  console.log(`   ✅ 读取现金余额\n`);
  
  // 组装完整数据
  const result = {
    agent,
    customers,
    projects,
    contracts,
    milestones,
    tasks,
    income,
    expense,
    cashBalance
  };
  
  // 保存为 JSON 文件
  const outputPath = path.join(OUTPUT_DIR, 'initial_data.json');
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8');
  
  console.log('✅ 转换完成！');
  console.log(`📁 输出文件: ${outputPath}\n`);
  
  // 显示统计信息
  console.log('📊 数据统计:');
  console.log(`   - 客户: ${customers.length}`);
  console.log(`   - 项目: ${projects.length}`);
  console.log(`   - 合同: ${contracts.length}`);
  console.log(`   - 里程碑: ${milestones.length}`);
  console.log(`   - 任务: ${tasks.length}`);
  console.log(`   - 收入: ${income.length}`);
  console.log(`   - 支出: ${expense.length}`);
  console.log(`   - 现金余额: ${cashBalance ? cashBalance.amount : 'N/A'}\n`);
  
  console.log('🎯 下一步:');
  console.log(`   curl -X POST http://localhost:4000/system/initialize \\`);
  console.log(`     -H "Content-Type: application/json" \\`);
  console.log(`     -d @${outputPath}`);
}

// 运行主函数
try {
  main();
} catch (error) {
  console.error('❌ 转换失败:', error.message);
  process.exit(1);
}

