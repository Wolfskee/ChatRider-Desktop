'use client';
import fetcher from '@/lib/apiFetcher';
import { useState, useMemo} from 'react';
import useSWR from 'swr';

import ShowUp from '@/components/animation/ShowUp';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  Select,
  SelectItem,
  Input,
} from '@heroui/react';
import CalendarButton from '@/features/documentation/CalendarButton';
import ClientsTable from '@/features/clients/ClientsTable';

// Mock 客户数据
const mockClients = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', phone: '123-456-7890', tag: 'VIP', lastTransaction: '2025-08-01T10:00:00Z', transactionCount: 5 },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', phone: '234-567-8901', tag: 'Regular', lastTransaction: '2025-08-05T14:30:00Z', transactionCount: 3 },
  { id: '3', name: 'Charlie Brown', email: 'charlie@example.com', phone: '345-678-9012', tag: 'VIP', lastTransaction: '2025-08-08T09:15:00Z', transactionCount: 8 },
  { id: '4', name: 'David Lee', email: 'david@example.com', phone: '456-789-0123', tag: 'Regular', lastTransaction: '2025-08-10T11:45:00Z', transactionCount: 2 },
  { id: '5', name: 'Eva Green', email: 'eva@example.com', phone: '567-890-1234', tag: 'VIP', lastTransaction: '2025-08-12T16:20:00Z', transactionCount: 6 },
  { id: '6', name: 'Frank White', email: 'frank@example.com', phone: '678-901-2345', tag: 'Regular', lastTransaction: '2025-08-15T09:00:00Z', transactionCount: 4 },
  { id: '7', name: 'Grace Black', email: 'grace@example.com', phone: '789-012-3456', tag: 'VIP', lastTransaction: '2025-08-18T13:30:00Z', transactionCount: 7 },
  { id: '8', name: 'Hank Brown', email: 'hank@example.com', phone: '890-123-4567', tag: 'Regular', lastTransaction: '2025-08-20T11:45:00Z', transactionCount: 1 },
  { id: '9', name: 'Ivy Green', email: 'ivy@example.com', phone: '901-234-5678', tag: 'VIP', lastTransaction: '2025-08-22T15:10:00Z', transactionCount: 9 },
  { id: '10', name: 'Jack Blue', email: 'jack@example.com', phone: '012-345-6789', tag: 'Regular', lastTransaction: '2025-08-25T10:05:00Z', transactionCount: 2 },
];

// Table 列定义
const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'tag', label: 'Tag' },
  { key: 'lastTransaction', label: 'Last Transaction' },
  { key: 'transactionCount', label: 'Transaction Count' },
];

const PAGE_SIZE_OPTIONS = [5, 10, 15, 20];

export default function ClientPage() {
  return (
    <div className="flex flex-col h-full w-full">
      <ShowUp>
        <ClientsTable />
      </ShowUp>
    </div>
  );
}
