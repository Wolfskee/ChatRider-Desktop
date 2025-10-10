# 客户端API集成说明

## 概述

本文档说明了客户端页面与后端API的集成情况，包括新增的标签管理功能。

## API端点

### 客户端管理 (Clients)

- `GET /api/clients/` - 获取所有客户端
- `POST /api/clients/` - 创建新客户端
- `GET /api/clients/{client_id}` - 获取特定客户端
- `PUT /api/clients/{client_id}` - 更新客户端
- `DELETE /api/clients/{client_id}` - 删除客户端

### 标签管理 (Tags)

- `GET /api/tags/` - 获取所有标签
- `POST /api/tags/` - 创建新标签
- `DELETE /api/tags/{tag_id}` - 删除标签

## 数据结构

### 客户端数据结构

```typescript
interface ClientData {
  id?: number;
  user_type: string;
  contact_number: string;
  client_name: string;
  email: string;
  address_street: string;
  address_city: string;
  address_province: string;
  address_country: string;
  website: string;
  transaction_count: number;
  notes: string;
  tags: ClientTag[];
  created_date?: string;
  updated_date?: string;
}

interface ClientTag {
  id: number;
  name: string;
}
```

## 新增功能

### 1. 客户端服务 (clientService.ts)

- 统一的API调用接口
- 数据转换功能（前端 ↔ 后端格式）
- 错误处理
- TypeScript类型支持

### 2. 标签管理

- **选择现有标签**: 从下拉列表中选择已存在的标签
- **创建新标签**: 输入新标签名称并创建
- **删除标签**: 点击标签上的关闭按钮删除

### 3. 改进的用户界面

- 加载状态指示器
- 更好的错误处理
- 批量删除功能
- 实时数据同步

## 使用方法

### 1. 启动后端服务

确保后端服务运行在 `http://127.0.0.1:8000`

### 2. 测试API连接

运行测试脚本：

```bash
node test-client-api.js
```

### 3. 使用客户端功能

1. **查看客户端列表**: 访问 `/clients` 页面
2. **添加新客户端**: 点击 "Add Client" 按钮
3. **编辑客户端**: 点击客户端行进入编辑页面
4. **管理标签**: 
   - 选择现有标签：从下拉列表选择
   - 创建新标签：输入名称并点击 "Create"
   - 删除标签：点击标签上的 × 按钮

## 技术实现

### 文件结构

```
src/
├── services/
│   └── clientService.ts          # 客户端API服务
├── features/clients/
│   └── ClientsTable.tsx          # 客户端列表组件
└── pages/
    └── EditPageTemplate.tsx      # 客户端编辑页面
```

### 主要组件

1. **clientService.ts**: 处理所有API调用和数据转换
2. **ClientsTable.tsx**: 显示客户端列表，支持搜索、筛选、分页、批量删除
3. **EditPageTemplate.tsx**: 客户端编辑表单，支持标签管理

### 数据流

1. 组件加载时调用 `clientService.getAllClients()`
2. 数据通过 `transformClientForFrontend()` 转换为前端格式
3. 用户操作通过 `transformClientForBackend()` 转换为后端格式
4. 保存时调用相应的API方法

## 错误处理

- 网络错误：显示用户友好的错误消息
- 验证错误：显示具体的字段验证错误
- 重复数据：检查电话号码重复并提示用户

## 注意事项

1. **标签管理**: 标签在后端有独立的数据库表，通过ID关联
2. **数据验证**: 电话、姓名、用户类型为必填字段
3. **唯一性**: 电话号码必须唯一
4. **状态管理**: 使用Zustand进行状态管理（聊天功能）

## 测试

运行以下命令测试功能：

```bash
# 启动开发服务器
npm run dev

# 测试API连接
node test-client-api.js
```

## 待办事项

- [ ] 实现供应商API服务（类似客户端服务）
- [ ] 添加更多数据验证规则
- [ ] 实现客户端搜索和高级筛选
- [ ] 添加客户端导入/导出功能
- [ ] 实现客户端历史记录功能

