import React, { useState, useMemo, useEffect } from 'react';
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
import CalendarButton from '@/features/sharedComponents/CalendarButton';
import FiltersButton from '../sharedComponents/FiltersButton';
import AddEntityButton from '../sharedComponents/AddEntityButton';
import EntityEditPage from '../sharedComponents/EntityEditPage';
import ExportButton from '../sharedComponents/ExportButton';
import { today, parseDate, isSameDay } from "@internationalized/date";
import { getKeyValue, CircularProgress } from "@heroui/react";

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'tag', label: 'Tag' },
  { key: 'lastTransaction', label: 'Last Transaction' },
  { key: 'transactionCount', label: 'Transaction Count' },
];

const PAGE_SIZE_OPTIONS = [10, 15, 20];

export default function ClientsTable() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<Set<string> | 'all'>(new Set());
  const [selectedDate, setSelectedDate] = useState<any>(null);
  const [selectedRange, setSelectedRange] = useState<any>(null);
  const [sortDescriptor, setSortDescriptor] = useState<{ column: string; direction: 'ascending' | 'descending' } | null>(null);

  useEffect(() => {
    setLoading(true);
    // 模拟异步加载
    setTimeout(() => {
      setClients([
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
        { id: '11', name: 'Karen White', email: 'karen@example.com', phone: '111-222-3333', tag: 'VIP', lastTransaction: '2025-08-26T09:45:00Z', transactionCount: 10 },
        { id: '12', name: 'Leo Brown', email: 'leo@example.com', phone: '222-333-4444', tag: 'Regular', lastTransaction: '2025-08-27T14:20:00Z', transactionCount: 3 },
        { id: '13', name: 'Mia Black', email: 'mia@example.com', phone: '333-444-5555', tag: 'VIP', lastTransaction: '2025-08-28T12:10:00Z', transactionCount: 6 },
        { id: '14', name: 'Noah Green', email: 'noah@example.com', phone: '444-555-6666', tag: 'Regular', lastTransaction: '2025-08-28T16:30:00Z', transactionCount: 5 },
        { id: '15', name: 'Olivia Blue', email: 'olivia@example.com', phone: '555-666-7777', tag: 'VIP', lastTransaction: '2025-08-29T10:25:00Z', transactionCount: 7 },
        { id: '16', name: 'Paul Gray', email: 'paul@example.com', phone: '666-777-8888', tag: 'Regular', lastTransaction: '2025-08-30T15:00:00Z', transactionCount: 2 },
        { id: '17', name: 'Quincy Black', email: 'quincy@example.com', phone: '777-888-9999', tag: 'VIP', lastTransaction: '2025-08-31T13:15:00Z', transactionCount: 8 },
        { id: '18', name: 'Rachel White', email: 'rachel@example.com', phone: '888-999-0000', tag: 'Regular', lastTransaction: '2025-09-01T11:50:00Z', transactionCount: 4 },
        { id: '19', name: 'Sam Green', email: 'sam@example.com', phone: '999-000-1111', tag: 'VIP', lastTransaction: '2025-09-02T09:40:00Z', transactionCount: 9 },
        { id: '20', name: 'Tina Brown', email: 'tina@example.com', phone: '000-111-2222', tag: 'Regular', lastTransaction: '2025-09-03T14:10:00Z', transactionCount: 1 },
      ]);
      setLoading(false);
    }, 600);
  }, []);

  const availableTags = useMemo(() => Array.from(new Set(clients.map((c) => c.tag))), [clients]);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const matchesSearch =
        !filterValue ||
        c.name.toLowerCase().includes(filterValue.toLowerCase()) ||
        c.email.toLowerCase().includes(filterValue.toLowerCase());
      const matchesTag = tagFilter === 'all' || c.tag === tagFilter;
      let matchesDate = true;
      if (selectedRange && selectedRange.start && selectedRange.end) {
        try {
          const clientDate = parseDate(c.lastTransaction.slice(0, 10));
          const start = selectedRange.start;
          const end = selectedRange.end;
          // 判断clientDate是否在区间内（含端点）
          matchesDate = (start.compare(clientDate) <= 0) && (end.compare(clientDate) >= 0);
        } catch {
          matchesDate = true;
        }
      }
      return matchesSearch && matchesTag && matchesDate;
    });
  }, [clients, filterValue, tagFilter, selectedRange]);

  const sortedClients = useMemo(() => {
    if (!sortDescriptor) return filteredClients;
    const { column, direction } = sortDescriptor;
    return [...filteredClients].sort((a, b) => {
      const col = column as keyof typeof a;
      let first = a[col];
      let second = b[col];
      // 日期字段
      if (col === 'lastTransaction') {
        const aDate = new Date(first as string);
        const bDate = new Date(second as string);
        if (aDate < bDate) return direction === 'descending' ? 1 : -1;
        if (aDate > bDate) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      // 电话字段
      if (col === 'phone') {
        const aNum = String(first).replace(/\D/g, '').slice(0, 6);
        const bNum = String(second).replace(/\D/g, '').slice(0, 6);
        if (aNum < bNum) return direction === 'descending' ? 1 : -1;
        if (aNum > bNum) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      // 其他字符串
      if (typeof first === 'string' && typeof second === 'string') {
        const aStr = first.toLowerCase();
        const bStr = second.toLowerCase();
        if (aStr < bStr) return direction === 'descending' ? 1 : -1;
        if (aStr > bStr) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      // 数字
      if (typeof first === 'number' && typeof second === 'number') {
        if (first < second) return direction === 'descending' ? 1 : -1;
        if (first > second) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      return 0;
    });
  }, [filteredClients, sortDescriptor]);

  const pagedClients = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return sortedClients.slice(start, start + rowsPerPage);
  }, [sortedClients, page, rowsPerPage]);

  const pages = Math.ceil(filteredClients.length / rowsPerPage) || 1;

  const topContent = (
    <div className="flex flex-col gap-3">
      {/* 搜索框和右侧按钮组同一行 */}
      <div className="flex justify-between gap-3 items-end">
        <Input
          variant="bordered"
          isClearable
          className="w-full sm:max-w-[44%]"
          placeholder="Search by name or email"
          value={filterValue}
          onClear={() => setFilterValue('')}
          onValueChange={setFilterValue}
        />
        <div className="flex gap-3">
          <CalendarButton value={selectedRange} onChange={setSelectedRange} onClear={() => setSelectedRange(null)} />
          <AddEntityButton entityType="client" EditPageComponent={EntityEditPage} />
          <FiltersButton
            tagFilter={tagFilter}
            setTagFilter={setTagFilter}
            availableTags={availableTags}
          />
          <ExportButton selectedKeys={selectedKeys} data={filteredClients} columns={columns} />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-default-400 text-small">
          Total {filteredClients.length} clients
        </span>
        <Select
          variant="bordered"
          label="Rows per page"
          size="sm"
          className="max-w-[220px]"
          selectedKeys={[String(rowsPerPage)]}
          onChange={e => {
            const value = Number(e.target.value);
            if (value === rowsPerPage) {
              setRowsPerPage(10);
              setPage(1);
            } else {
              setRowsPerPage(value);
              setPage(1);
            }
          }}
        >
          {PAGE_SIZE_OPTIONS.map(size => (
            <SelectItem key={String(size)} textValue={String(size)}>{size}</SelectItem>
          ))}
        </Select>
      </div>
    </div>
  );

  const bottomContent = (
    <div className="py-2 px-2 flex justify-center items-center">
      <Pagination
        variant="bordered"
        color="primary"
        page={page}
        total={pages}
        onChange={setPage}
      />
    </div>
  );

  type Client = typeof clients[0];
  return (
    <div className="w-full h-full items-center flex">
      <Table
        aria-label="Clients Table"
        bottomContent={bottomContent}
        bottomContentPlacement="outside"
        classNames={{ wrapper: 'max-h-[calc(100vh-370px)] h-full' }}
        topContent={topContent}
        topContentPlacement="outside"
        selectedKeys={selectedKeys}
        selectionMode="multiple"
        onSelectionChange={keys => {
          if (keys === 'all') {
            setSelectedKeys('all');
          } else {
            setSelectedKeys(new Set(keys as Iterable<string>));
          }
        }}
        sortDescriptor={sortDescriptor || undefined}
        onSortChange={desc => {
          // 三态排序：降序->升序->无排序
          if (!desc || !desc.column) {
            setSortDescriptor(null);
          } else if (
            sortDescriptor &&
            sortDescriptor.column === desc.column &&
            sortDescriptor.direction === desc.direction
          ) {
            if (desc.direction === 'descending') {
              setSortDescriptor({ column: desc.column as string, direction: 'ascending' });
            } else if (desc.direction === 'ascending') {
              setSortDescriptor(null);
            }
          } else {
            setSortDescriptor({ column: desc.column as string, direction: desc.direction });
          }
        }}
      >
        <TableHeader>
          {columns.map(col => (
            <TableColumn key={col.key} allowsSorting className="text-lg text-center" align="center">{col.label}</TableColumn>
          ))}
        </TableHeader>
        <TableBody
          items={loading ? [] : pagedClients}
          emptyContent={loading ? (
            <div className="w-full h-[200px] flex items-center justify-center">
              <CircularProgress label="Loading..." />
            </div>
          ) : "No clients found."}
        >
          {(row: typeof clients[0]) => (
            <TableRow key={row.id}>
              {(columnKey) => {
                let value = getKeyValue(row, columnKey);
                if (columnKey === 'lastTransaction' && value) {
                  value = new Date(value as string).toLocaleDateString();
                }
                return <TableCell className="text-center">{value ?? '-'}</TableCell>;
              }}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
