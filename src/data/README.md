# 模拟订单数据说明

## 文件结构

- `mockOrdersData.json` - 包含20条模拟订单数据
- `../services/mockDataService.ts` - 模拟API服务，提供数据操作方法

## 数据字段说明

每个订单包含以下字段：

### 基础字段
- `id`: 数字ID (1-20)
- `orderID`: 订单号，格式为 "YYYY-MM-DD-XXX" (例如: "2025-01-20-001")
- `date`: 订单日期 "YYYY-MM-DD"
- `customer`: 客户姓名
- `salesChannel`: 销售渠道 ("Online Store", "Retail Store", "Phone Order")
- `destination`: 目的地 (美国城市)
- `items`: 商品数量 (1-6)
- `status`: 订单状态 ("Completed", "Processing", "Shipped", "Pending", "Cancelled")

### 扩展字段
- `dueDate`: 交付日期 "YYYY-MM-DD"
- `tags`: 标签数组 (["VIP", "Regular", "Express", "Bulk", "Corporate", "Priority"])

## 订单状态分布

- **Completed**: 4个订单
- **Processing**: 4个订单  
- **Shipped**: 4个订单
- **Pending**: 3个订单
- **Cancelled**: 2个订单

## 销售渠道分布

- **Online Store**: 11个订单
- **Retail Store**: 5个订单
- **Phone Order**: 4个订单

## OrderID 生成逻辑

OrderID按日期递增生成：
- 格式: `YYYY-MM-DD-XXX`
- 最新订单: `2025-01-20-002`
- 下一个新订单将自动生成: `2025-01-20-003`

## 使用方法

### 在 OrdersTable.tsx 中
```typescript
import { mockOrdersService } from '@/services/mockDataService';

// 获取所有订单
const orders = await mockOrdersService.getAllOrders();
```

### 在 OrdersDetails.tsx 中
```typescript
import { mockOrdersService } from '@/services/mockDataService';

// 根据ID获取订单
const order = await mockOrdersService.getOrderById(1);

// 创建新订单
const newOrder = await mockOrdersService.createOrder(orderData);
```

## 切换到真实API

要切换回真实API，只需在代码中注释掉模拟数据调用，启用 `fetcher('/api/orders')` 即可。

## 数据特点

1. **时间跨度**: 订单日期从 2025-01-11 到 2025-01-20 (10天)
2. **客户多样性**: 20个不同的客户姓名
3. **地理分布**: 覆盖美国主要城市
4. **标签系统**: 支持多种业务标签
5. **状态完整**: 包含订单生命周期的所有状态
