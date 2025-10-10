import { useState, useEffect } from 'react';
import { chatHistoryService, type ChatHistoryItem } from '@/services/chatHistoryService';

export function useChatHistory() {
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchChatHistory = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // 尝试从服务器获取数据
      const response = await chatHistoryService.getChatHistory();
      
      if (response.success) {
        setChatHistory(response.data);
        if (response.data.length === 0) {
          console.log('服务器返回空的历史记录列表');
        }
      } else {
        // 如果服务器请求失败，设置为空数组
        console.warn('服务器请求失败，设置为空历史记录:', response.error);
        setChatHistory([]);
      }
    } catch (error) {
      // 如果网络错误，设置为空数组
      console.warn('网络错误，设置为空历史记录:', error);
      setChatHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const refreshChatHistory = () => {
    fetchChatHistory();
  };

  const deleteChatHistory = async (historyId: string) => {
    try {
      const success = await chatHistoryService.deleteChatHistory(historyId);
      if (success) {
        setChatHistory(prev => prev.filter(item => item.id !== historyId));
      }
      return success;
    } catch (error) {
      console.error('删除聊天历史记录失败:', error);
      return false;
    }
  };

  useEffect(() => {
    fetchChatHistory();
  }, []);

  return {
    chatHistory,
    loading,
    error,
    refreshChatHistory,
    deleteChatHistory,
  };
}
