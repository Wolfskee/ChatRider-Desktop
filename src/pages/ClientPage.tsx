'use client';
import fetcher from '@/lib/apiFetcher';
import { useEffect, useState, useMemo, useCallback } from 'react';
import useSWR from 'swr';
import Paginator from '@/components/Paginator/Paginator';
import Filter from '@/components/Filter/Filter';
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from '@heroui/react';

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

export default function ClientPage() {
  const { data, error, isLoading } = useSWR('/api/clients', fetcher);

  const [filters, setFilters] = useState<{ search?: string; tag?: string }>({});
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5; // 这里改成 5 条每页测试分页效果

  // 过滤数据
  const filteredClients = useMemo(() => {
    return mockClients.filter((c) => {
      const matchesSearch =
        !filters.search ||
        c.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        c.email.toLowerCase().includes(filters.search.toLowerCase());
      const matchesTag = !filters.tag || c.tag === filters.tag;
      return matchesSearch && matchesTag;
    });
  }, [filters]);

  const pagedClients = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredClients.slice(start, start + pageSize);
  }, [filteredClients, currentPage, pageSize]);

  const availableTags = useMemo(() => Array.from(new Set(mockClients.map((c) => c.tag))), []);

  // 使用 useCallback 避免无限渲染
  const handleFilterChange = useCallback((f: { search?: string; tag?: string }) => {
    setFilters(f);
    setCurrentPage(1);
  }, []);

  if (error) return <p>Error loading clients</p>;
  if (isLoading) return <p>Loading...</p>;

  return (
    <div className="flex flex-col h-full w-full">
      {/* 功能区 */}
      <Filter availableTags={availableTags} onFilterChange={handleFilterChange} />

      {/* 数据区 */}
      <div className="flex-1 flex flex-col overflow-auto mt-2">
        <Table aria-label="Clients Table">
          <TableHeader>
            {columns.map((col) => (
              <TableColumn key={col.key}>{col.label}</TableColumn>
            ))}
          </TableHeader>

          <TableBody>
            {pagedClients.length > 0 ? (
              pagedClients.map((row) => (
                <TableRow key={row.id}>
                  {(columnKey) => {
                    let value: string | number = row[columnKey as keyof typeof row] as string | number;
                    if (columnKey === 'lastTransaction' && value) {
                      value = new Date(value as string).toLocaleDateString();
                    }
                    return <TableCell>{value ?? '-'}</TableCell>;
                  }}
                </TableRow>
              ))
            ) : (
              <TableRow key="empty">
                {() => (
                  <TableCell colSpan={columns.length}>
                    <div className="p-4 text-gray-500">No clients found.</div>
                  </TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* 分页器 */}
        <Paginator
          currentPage={currentPage}
          totalItems={filteredClients.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
