# OrdersDetails Items 表格增删功能说明

## 功能概述

在 OrdersDetails.tsx 中，当 Edit Switcher 打开时，Items 表格支持完整的增删改功能。

## 🎯 核心功能

### 1. **编辑模式切换**
- **Edit Switch OFF**: 表格为只读模式，显示静态数据
- **Edit Switch ON**: 表格变为可编辑模式，支持所有增删改操作

### 2. **添加商品项目**
- **Add Item 按钮**: 仅在编辑模式下显示
- **位置**: 表格标题右侧
- **功能**: 点击添加新的空白商品行
- **默认值**: 
  ```typescript
  {
    description: "",
    sku: "",
    quantity: 1,
    unitPrice: 0,
    discount: 0,
    tax: "",
    amount: 0
  }
  ```

### 3. **删除商品项目**
- **删除按钮**: 每行最后一列的垃圾桶图标
- **安全机制**: 
  - 至少保留一个商品项目
  - 删除前显示确认对话框
- **确认提示**: "确定要删除这个商品项目吗？"

### 4. **编辑商品信息**
每个字段在编辑模式下都可以直接修改：

#### **可编辑字段**
| 字段 | 类型 | 验证规则 | 功能说明 |
|------|------|----------|----------|
| **Description** | 文本输入 | - | 产品描述 |
| **SKU** | 文本输入 | - | 产品编码 |
| **Quantity** | 数字输入 | min=1 | 商品数量 |
| **Unit Price** | 数字输入 | min=0, step=0.01 | 单价($) |
| **Discount** | 数字输入 | min=0, max=100, step=0.1 | 折扣百分比 |
| **Tax** | 文本输入 | - | 税种类型 |
| **Amount** | 数字输入 | min=0, step=0.01 | 总金额($) |

### 5. **自动计算功能**
- **实时计算**: 修改数量、单价、折扣时自动计算商品金额
- **计算公式**: `Amount = (Quantity × Unit Price) - (Subtotal × Discount%)`
- **总金额更新**: 商品变化时自动更新订单总计

## 🔧 技术实现

### **状态管理**
```typescript
const [orderData, setOrderData] = useState<OrderData>({
  items: [...],
  subtotal: 0,
  tax: 0,
  shipping: 0,
  total: 0
});
```

### **核心函数**

#### **添加商品**
```typescript
const handleAddItem = () => {
  const newItem: OrderItem = {
    description: "",
    sku: "",
    quantity: 1,
    unitPrice: 0,
    discount: 0,
    tax: "",
    amount: 0
  };
  setOrderData(prev => ({
    ...prev,
    items: [...prev.items, newItem]
  }));
};
```

#### **删除商品**
```typescript
const handleRemoveItem = (index: number) => {
  if (orderData.items.length === 1) {
    alert('订单至少需要一个商品项目');
    return;
  }
  
  const isConfirmed = window.confirm('确定要删除这个商品项目吗？');
  if (isConfirmed) {
    setOrderData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  }
};
```

#### **更新商品**
```typescript
const handleItemChange = (index: number, field: keyof OrderItem, value: any) => {
  setOrderData(prev => {
    const newItems = [...prev.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // 自动计算金额
    if (field === 'quantity' || field === 'unitPrice' || field === 'discount') {
      const item = newItems[index];
      const subtotal = item.quantity * item.unitPrice;
      const discountAmount = subtotal * (Math.abs(item.discount) / 100);
      newItems[index].amount = subtotal - discountAmount;
    }
    
    return { ...prev, items: newItems };
  });
};
```

### **自动总计计算**
```typescript
useEffect(() => {
  if (orderData.items.length > 0) {
    const subtotal = orderData.items.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.1; // 10% 税率
    const total = subtotal + tax + orderData.shipping;
    
    setOrderData(prev => ({
      ...prev,
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: Math.round(total * 100) / 100
    }));
  }
}, [orderData.items, orderData.shipping]);
```

## 📋 使用流程

### **新增商品项目**
1. 打开 Edit Switch
2. 点击 "Add Item" 按钮
3. 填写商品信息
4. 系统自动计算金额和总计

### **修改商品项目**
1. 打开 Edit Switch
2. 直接在表格单元格中修改数据
3. 数量、单价、折扣修改时自动计算金额
4. 总计自动更新

### **删除商品项目**
1. 打开 Edit Switch
2. 点击行末的垃圾桶图标
3. 确认删除操作
4. 系统自动重新计算总计

## ⚠️ 安全机制

1. **最少商品限制**: 订单至少需要一个商品项目
2. **确认删除**: 删除前必须确认
3. **数据验证**: 数字字段有最小值和步长限制
4. **实时计算**: 确保金额数据的一致性

## 🎨 用户体验

- **直观操作**: 表格内直接编辑，所见即所得
- **即时反馈**: 修改后立即看到计算结果
- **清晰状态**: 编辑/只读模式界面区分明显
- **安全提示**: 重要操作有确认机制

这个实现提供了完整的商品项目管理功能，支持企业级应用的需求！
