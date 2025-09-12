# Dialogs Feature

ChatRider的对话功能模块，实现了类似ChatGPT的聊天界面。

## 功能特性

### 🎯 核心功能
- **双视图模式**: 卡片视图 ↔ 聊天视图自动切换
- **按需切换**: 只有在发送消息后才切换到聊天视图
- **响应式设计**: 桌面端3列，移动端单列布局
- **动画效果**: 平滑的视图切换和消息动画

### 📱 组件结构

```
DialogsPage (主页面)
├── Header (标题栏)
│   ├── 居中标题 "Chat Rider"
│   └── 右上角 "+ Import" 按钮
├── CardGrid (卡片网格)
│   ├── Initialize/Training 卡片
│   ├── Testing Mode 卡片
│   └── Standard Mode 卡片
├── ChatView (聊天视图)
│   ├── 消息列表
│   └── 空状态提示
└── Composer (输入栏)
    ├── 附件按钮
    ├── 文本输入框
    ├── 语音按钮
    └── 发送按钮
```

### 🎨 设计规范

#### 颜色系统
- 主色调: `primary` (蓝色)
- 用户消息: `bg-primary-500`
- AI消息: `bg-default-100`
- 卡片背景: 浅色渐变

#### 动画效果
- 视图切换: 250ms 淡入淡出
- 消息出现: 200ms 缩放动画
- 输入预览: 实时更新 + 打字指示器

#### 响应式断点
- ≥1024px: 3列卡片布局
- <1024px: 单列布局

### 🔧 技术实现

#### 状态管理
```typescript
const [draft, setDraft] = useState('');           // 输入框内容
const [messages, setMessages] = useState<Message[]>([]); // 消息列表
const isChatMode = messages.length > 0; // 聊天模式判断
```

#### 视图切换逻辑
- 条件: `messages` 非空（只有发送消息后才切换）
- 效果: 卡片区淡出，聊天视图淡入
- 保持: 滚动位置在底部

#### 消息类型
```typescript
interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
```

### 🚀 使用方式

1. **默认状态**: 显示三列功能卡片
2. **输入内容**: 在底部输入框中输入，不会切换视图
3. **发送消息**: 按Enter或点击发送按钮，切换到聊天视图
4. **继续对话**: 在聊天视图中继续发送消息

### 📝 扩展功能

- [ ] 语音输入集成
- [ ] 文件附件上传
- [ ] 消息历史持久化
- [ ] AI服务集成
- [ ] 消息搜索和过滤
- [ ] 多语言支持

### 🎯 验收标准

✅ **布局**: 严格按行布局，响应式设计
✅ **交互**: 发送消息后切换视图
✅ **动画**: 平滑过渡，性能良好
✅ **可访问性**: 键盘导航，ARIA标签
✅ **样式**: 统一HeroUI风格，圆角设计
