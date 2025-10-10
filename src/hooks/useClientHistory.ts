import { useMemo } from 'react';
import { useClientStore, type FrontendClientData } from '@/store/useClientStore';

export interface ClientHistoryItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  lastContactDate: string;
  transactionCount: number;
  tags: string[];
  createdAt: string;
}

export function useClientHistory() {
  // 直接从Zustand store获取状态
  const clients = useClientStore((state) => state.clients);
  const loading = useClientStore((state) => state.loading);
  const error = useClientStore((state) => state.error);
  const loadClients = useClientStore((state) => state.loadClients);
  const deleteClient = useClientStore((state) => state.deleteClient);
  const deleteClients = useClientStore((state) => state.deleteClients);

  // Convert frontend client data to history item format
  const convertToHistoryItem = (client: FrontendClientData): ClientHistoryItem => ({
    id: client.id!,
    name: client.name,
    email: client.email,
    phone: client.phone,
    lastContactDate: client.lastContactDate || '',
    transactionCount: client.transactionCount || 0,
    tags: client.tags,
    createdAt: client.creationDate || '',
  });

  // 使用useMemo将clients转换为clientHistory
  const clientHistory = useMemo(() => {
    return clients.map(convertToHistoryItem);
  }, [clients]);

  const refreshClientHistory = () => {
    loadClients();
  };

  const deleteClientHistory = async (clientId: number) => {
    try {
      const success = await deleteClient(clientId);
      return success;
    } catch (error) {
      console.error('Failed to delete client:', error);
      return false;
    }
  };

  const deleteMultipleClients = async (clientIds: number[]) => {
    try {
      const success = await deleteClients(clientIds);
      return success;
    } catch (error) {
      console.error('Failed to delete clients:', error);
      return false;
    }
  };

  const searchClients = (query: string) => {
    if (!query.trim()) {
      return clientHistory;
    }
    
    const lowercaseQuery = query.toLowerCase();
    return clientHistory.filter(client => 
      client.name.toLowerCase().includes(lowercaseQuery) ||
      client.email.toLowerCase().includes(lowercaseQuery) ||
      client.phone.includes(query)
    );
  };

  const filterClientsByTag = (tag: string) => {
    if (tag === 'all') {
      return clientHistory;
    }
    
    return clientHistory.filter(client => 
      client.tags.includes(tag)
    );
  };

  const filterClientsByDateRange = (startDate: string, endDate: string) => {
    if (!startDate || !endDate) {
      return clientHistory;
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    return clientHistory.filter(client => {
      if (!client.lastContactDate) return false;
      const clientDate = new Date(client.lastContactDate);
      return clientDate >= start && clientDate <= end;
    });
  };

  const sortClients = (field: keyof ClientHistoryItem, direction: 'asc' | 'desc' = 'asc') => {
    return [...clientHistory].sort((a, b) => {
      let aValue = a[field];
      let bValue = b[field];
      
      // Handle different data types
      if (field === 'lastContactDate' || field === 'createdAt') {
        aValue = new Date(aValue as string).getTime();
        bValue = new Date(bValue as string).getTime();
      } else if (field === 'transactionCount') {
        aValue = Number(aValue);
        bValue = Number(bValue);
      } else {
        aValue = String(aValue).toLowerCase();
        bValue = String(bValue).toLowerCase();
      }
      
      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const getClientStats = () => {
    const totalClients = clientHistory.length;
    const companyClients = clientHistory.filter(client => 
      clients.find(c => c.id === client.id)?.userType === 'company'
    ).length;
    const personClients = totalClients - companyClients;
    const clientsWithTags = clientHistory.filter(client => client.tags.length > 0).length;
    const totalTransactions = clientHistory.reduce((sum, client) => sum + client.transactionCount, 0);
    
    return {
      totalClients,
      companyClients,
      personClients,
      clientsWithTags,
      totalTransactions,
    };
  };

  return {
    clientHistory,
    loading,
    error,
    refreshClientHistory,
    deleteClientHistory,
    deleteMultipleClients,
    searchClients,
    filterClientsByTag,
    filterClientsByDateRange,
    sortClients,
    getClientStats,
  };
}
