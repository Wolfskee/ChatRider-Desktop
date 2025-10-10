# Zustand使用模式修正

## 🔧 问题发现

在之前的重构中，客户端代码没有完全遵循Zustand的使用模式，仍然在hook中使用了`useState`，这与dialog页面的实现不一致。

## ✅ 修正后的模式

### 1. **直接使用Zustand Store选择器**

**正确的模式** (效仿 `DialogsPage.tsx`):
```typescript
// 直接使用选择器模式
const clients = useClientStore((state) => state.clients);
const loading = useClientStore((state) => state.loading);
const loadClients = useClientStore((state) => state.loadClients);
const deleteClients = useClientStore((state) => state.deleteClients);
```

**错误的模式** (之前使用):
```typescript
// 通过hook间接使用
const { clients, loading, deleteClients } = useClientHistory();
```

### 2. **Hook的作用重新定义**

`useClientHistory.ts` 现在只提供业务逻辑函数，不管理状态：
```typescript
export function useClientHistory() {
  // 直接从store获取状态
  const clients = useClientStore((state) => state.clients);
  const loading = useClientStore((state) => state.loading);
  // ... 其他状态

  // 提供业务逻辑函数
  const searchClients = (query: string) => { /* ... */ };
  const filterClientsByTag = (tag: string) => { /* ... */ };
  // ... 其他业务逻辑

  return {
    clientHistory: useMemo(() => clients.map(convertToHistoryItem), [clients]),
    loading,
    error,
    // ... 业务逻辑函数
  };
}
```

### 3. **组件中的使用模式**

**ClientsTable.tsx**:
```typescript
export default function ClientsTable() {
  // 直接使用Zustand store
  const clients = useClientStore((state) => state.clients);
  const loading = useClientStore((state) => state.loading);
  const loadClients = useClientStore((state) => state.loadClients);
  const deleteClients = useClientStore((state) => state.deleteClients);

  // 初始加载
  useEffect(() => {
    loadClients();
  }, [loadClients]);

  // 本地状态管理UI交互
  const [filterValue, setFilterValue] = useState('');
  const [selectedKeys, setSelectedKeys] = useState<Set<string> | 'all'>(new Set());
  // ... 其他UI状态

  // 业务逻辑直接在组件中实现
  const filteredClients = useMemo(() => {
    // 搜索、筛选逻辑
  }, [clients, filterValue, tagFilter]);

  // ...
}
```

**EditPageTemplate.tsx**:
```typescript
export default function EditPageTemplate() {
  // 直接使用Zustand store
  const currentClient = useClientStore((state) => state.currentClient);
  const availableTags = useClientStore((state) => state.availableTags);
  const loading = useClientStore((state) => state.loading);
  const createClient = useClientStore((state) => state.createClient);
  const updateClient = useClientStore((state) => state.updateClient);
  // ... 其他store方法

  // 本地状态管理表单数据
  const [data, setData] = useState<FrontendClientData>(initialClient || defaultClient);
  // ... 其他表单状态

  // ...
}
```

## 🏗️ 架构层次

### Store层 (Zustand)
- **职责**: 全局状态管理
- **特点**: 响应式状态更新，跨组件共享
- **使用**: 直接通过选择器访问

### Hook层 (业务逻辑)
- **职责**: 提供业务逻辑函数
- **特点**: 不管理状态，只提供计算和操作函数
- **使用**: 可选使用，主要用于复杂业务逻辑

### Component层 (UI)
- **职责**: UI展示和用户交互
- **特点**: 直接使用store，本地管理UI状态
- **使用**: 直接调用store方法

## 🔄 数据流

```
用户操作 → Component → Store → Service → API
                ↓
           状态更新 → 所有使用该状态的组件自动重新渲染
```

## ✨ 修正后的优势

### 1. **完全符合Zustand模式**
- 直接使用选择器，避免不必要的hook层
- 状态更新自动触发组件重新渲染
- 性能更好，避免额外的状态同步

### 2. **与现有代码一致**
- 与 `DialogsPage.tsx` 的使用模式完全一致
- 遵循项目既定的架构模式
- 代码风格统一

### 3. **更简洁的代码**
- 减少了不必要的状态同步
- 组件直接访问store，更直观
- 减少了hook的复杂性

### 4. **更好的性能**
- 只有使用到的状态变化才会触发重新渲染
- 避免了useState和store状态的双重管理
- 减少了不必要的effect依赖

## 📝 使用指南

### 在组件中使用Store:
```typescript
// 推荐：直接使用选择器
const clients = useClientStore((state) => state.clients);
const loading = useClientStore((state) => state.loading);

// 不推荐：通过hook间接使用
const { clients, loading } = useClientHistory();
```

### 在Hook中提供业务逻辑:
```typescript
export function useClientHistory() {
  // 从store获取状态
  const clients = useClientStore((state) => state.clients);
  
  // 提供业务逻辑函数
  const searchClients = (query: string) => { /* ... */ };
  
  return {
    clientHistory: useMemo(() => clients.map(convert), [clients]),
    searchClients,
    // ... 其他业务逻辑
  };
}
```

### 本地状态管理:
```typescript
// UI相关的本地状态仍然使用useState
const [filterValue, setFilterValue] = useState('');
const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
```

## 🎯 总结

修正后的代码完全遵循Zustand的使用模式，与dialog页面的实现保持一致。这种模式更加简洁、高效，并且符合React和Zustand的最佳实践。

