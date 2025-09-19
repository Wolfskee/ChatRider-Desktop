"""
聊天历史记录API示例
这个文件展示了服务器端应该如何返回聊天历史记录的JSON数据
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uvicorn

app = FastAPI()

class ChatHistoryItem(BaseModel):
    id: str
    title: str
    timestamp: str  # ISO格式的时间字符串
    messageCount: int
    lastMessage: str

class ChatHistoryResponse(BaseModel):
    success: bool
    data: List[ChatHistoryItem]
    error: Optional[str] = None

# 模拟数据
MOCK_CHAT_HISTORY = [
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
    },
    {
        "id": "3",
        "title": "项目规划会议", 
        "timestamp": "2024-01-01T09:15:00Z",
        "messageCount": 23,
        "lastMessage": "我们下周再讨论具体的实施方案。"
    },
    {
        "id": "4",
        "title": "技术问题讨论",
        "timestamp": "2023-12-25T16:45:00Z", 
        "messageCount": 12,
        "lastMessage": "这个解决方案看起来不错。"
    }
]

@app.get("/api/chat/history", response_model=ChatHistoryResponse)
async def get_chat_history():
    """
    获取聊天历史记录列表
    返回格式：
    {
        "success": true,
        "data": [
            {
                "id": "1",
                "title": "昨天的对话",
                "timestamp": "2024-01-11T10:30:00Z",
                "messageCount": 15,
                "lastMessage": "好的，我明白了。谢谢你的帮助！"
            }
        ]
    }
    """
    try:
        return ChatHistoryResponse(
            success=True,
            data=[ChatHistoryItem(**item) for item in MOCK_CHAT_HISTORY]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/chat/history/{history_id}")
async def get_chat_history_detail(history_id: str):
    """
    获取特定聊天记录的详细信息
    """
    # 这里应该从数据库获取具体的聊天记录
    # 暂时返回模拟数据
    return {
        "id": history_id,
        "title": f"聊天记录 {history_id}",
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

@app.delete("/api/chat/history/{history_id}")
async def delete_chat_history(history_id: str):
    """
    删除聊天历史记录
    """
    # 这里应该从数据库删除记录
    # 暂时返回成功
    return {"success": True, "message": f"聊天记录 {history_id} 已删除"}

if __name__ == "__main__":
    print("启动聊天历史记录API服务器...")
    print("API文档地址: http://127.0.0.1:8000/docs")
    uvicorn.run(app, host="127.0.0.1", port=8000)


