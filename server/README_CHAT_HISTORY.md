# 聊天历史记录功能说明

## 功能概述

侧边栏中的"Dialogs"菜单现在具有以下功能：

1. **点击Dialogs主菜单**：直接打开Chat页面
2. **点击下拉箭头**：展开历史聊天记录列表
3. **点击历史记录**：加载对应的聊天历史

## 服务器接口

### 1. 获取聊天历史记录列表

**接口地址**: `GET /api/chat/history`

**返回格式**:
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "title": "昨天的对话",
      "timestamp": "2024-01-11T10:30:00Z",
      "messageCount": 15,
      "lastMessage": "好的，我明白了。谢谢你的帮助！"
    },
    {
      "id": "2",
      "title": "上周的讨论", 
      "timestamp": "2024-01-05T14:20:00Z",
      "messageCount": 8,
      "lastMessage": "这个问题需要进一步研究。"
    }
  ]
}
```

### 2. 获取特定聊天记录详情

**接口地址**: `GET /api/chat/history/{history_id}`

**返回格式**:
```json
{
  "id": "1",
  "title": "聊天记录 1",
  "messages": [
    {
      "id": "msg1",
      "type": "user",
      "content": "你好，我想了解一下这个项目。",
      "timestamp": "2024-01-11T10:30:00Z"
    },
    {
      "id": "msg2",
      "type": "assistant", 
      "content": "当然可以！我很乐意帮助您了解这个项目。",
      "timestamp": "2024-01-11T10:30:15Z"
    }
  ]
}
```

### 3. 删除聊天历史记录

**接口地址**: `DELETE /api/chat/history/{history_id}`

**返回格式**:
```json
{
  "success": true,
  "message": "聊天记录 1 已删除"
}
```

## 启动示例服务器

```bash
cd server
python chat_history_api_example.py
```

服务器将在 `http://127.0.0.1:8000` 启动，API文档地址为 `http://127.0.0.1:8000/docs`

## 前端实现

- **服务层**: `src/services/chatHistoryService.ts` - 处理API调用
- **Hook层**: `src/hooks/useChatHistory.ts` - 管理聊天历史状态
- **组件层**: `src/components/mainLayout/Sidebar.tsx` - 显示聊天历史菜单

## 特性

- ✅ 自动从服务器获取聊天历史记录
- ✅ 服务器不可用时自动使用模拟数据
- ✅ 加载状态显示
- ✅ 错误处理
- ✅ 点击Dialogs直接打开Chat页面
- ✅ 下拉菜单显示历史记录
- ✅ 点击历史记录加载对应聊天内容

## 注意事项

1. 服务器地址配置在 `src/services/chatHistoryService.ts` 中
2. 如果服务器不可用，会自动使用模拟数据
3. 时间戳使用ISO格式字符串
4. 支持删除聊天历史记录功能

