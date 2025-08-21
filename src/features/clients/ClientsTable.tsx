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
  Chip,
} from '@heroui/react';
import CalendarButton from '@/features/sharedComponents/CalendarButton';
import FiltersButton from '../sharedComponents/FiltersButton';
import AddEntityButton from '../sharedComponents/AddEntityButton';
import ExportButton from '../sharedComponents/ExportButton';
import { today, parseDate, isSameDay } from "@internationalized/date";
import { getKeyValue, CircularProgress } from "@heroui/react";
import fetcher from '@/lib/apiFetcher';
import { useNavigate } from 'react-router-dom';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'tags', label: 'Tags' },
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
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetcher('/api/clients')
      .then((data) => {
        // 兼容后端返回的数组结构
        const rawClients = Array.isArray(data[0]) ? data[0] : data;
        // 字段映射
        const mappedClients = rawClients.map((c: any) => ({
          id: c.id,
          name: c.client_name,
          email: c.email,
          phone: c.contact_number,
          tags: c.tags, // 改为 tags，不要覆盖
          lastTransaction: c.updated_at || '',
          transactionCount: c.transactionCount || '',
        }));
        setClients(mappedClients);
        setLoading(false);
      })
    .catch(() => setLoading(false));
  }, []);

  const availableTags = useMemo(() => {
    const tags = clients
      .map((c) => c.tags)
      .flat()
      .filter(tag => typeof tag === 'string' && tag.trim() !== '');
    return Array.from(new Set(tags));
  }, [clients]);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const matchesSearch =
        !filterValue ||
        c.name.toLowerCase().includes(filterValue.toLowerCase()) ||
        c.email.toLowerCase().includes(filterValue.toLowerCase());
      
      const matchesTag = tagFilter === 'all' || 
        (Array.isArray(c.tags) && c.tags.some((tag: any) => 
          typeof tag === 'string' && tag === tagFilter
        ));
      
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
          <AddEntityButton entityType="client" pageUrl="/add-client" />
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
    <div className="w-full h-full">
      <Table
        isHeaderSticky
        aria-label="Clients Table"
        bottomContent={bottomContent}
        bottomContentPlacement="outside"
        classNames={{ wrapper: 'h-[calc(100vh-370px)]' }}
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
            <TableColumn key={col.key} allowsSorting className="text-lg text-left" align="start">{col.label}</TableColumn>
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
            <TableRow key={row.id} onClick={() => navigate(`/edit-client/${row.id}`, { state: { existClient: row } })} style={{ cursor: 'pointer' }}>
              {(columnKey) => {
                let value = getKeyValue(row, columnKey);
                if (columnKey === 'lastTransaction' && value) {
                  value = new Date(value as string).toLocaleDateString();
                }
                if (columnKey === 'tags') {
                  return (
                    <TableCell key={columnKey} className="text-left">
                      {Array.isArray(row.tags) && row.tags.length > 0 ? (
                        <div className="flex flex-col gap-1">
                          {row.tags.map((tag: string, index: number) => (
                            <Chip key={index} size="sm" variant="flat" color="primary">
                              {tag}
                            </Chip>
                          ))}
                        </div>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                  );
                }
                return <TableCell key={columnKey} className="text-left">{value ?? '-'}</TableCell>;
              }}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
