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
import ExportButton from '../sharedComponents/ExportButton';
import { today, parseDate, isSameDay } from "@internationalized/date";
import { getKeyValue, CircularProgress } from "@heroui/react";
import { useNavigate } from 'react-router-dom';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'tag', label: 'Tag' },
  { key: 'lastTransaction', label: 'Last Transaction' },
  { key: 'transactionCount', label: 'Transaction Count' },
];

const PAGE_SIZE_OPTIONS = [10, 15, 20];

export default function SuppliersTable() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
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
    setTimeout(() => {
      setSuppliers([
        { id: '1', name: 'Supplier A', email: 'a@supplier.com', phone: '123-456-7890', tag: 'VIP', lastTransaction: '2025-08-01T10:00:00Z', transactionCount: 5 },
        { id: '2', name: 'Supplier B', email: 'b@supplier.com', phone: '234-567-8901', tag: 'Regular', lastTransaction: '2025-08-05T14:30:00Z', transactionCount: 3 },
        { id: '3', name: 'Supplier C', email: 'c@supplier.com', phone: '345-678-9012', tag: 'VIP', lastTransaction: '2025-08-08T09:15:00Z', transactionCount: 8 },
        { id: '4', name: 'Supplier D', email: 'd@supplier.com', phone: '456-789-0123', tag: 'Regular', lastTransaction: '2025-08-10T11:45:00Z', transactionCount: 2 },
      ]);
      setLoading(false);
    }, 600);
  }, []);

  const availableTags = useMemo(() => Array.from(new Set(suppliers.map((c) => c.tag))), [suppliers]);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((c) => {
      const matchesSearch =
        !filterValue ||
        c.name.toLowerCase().includes(filterValue.toLowerCase()) ||
        c.email.toLowerCase().includes(filterValue.toLowerCase());
      const matchesTag = tagFilter === 'all' || c.tag === tagFilter;
      let matchesDate = true;
      if (selectedRange && selectedRange.start && selectedRange.end) {
        try {
          const supplierDate = parseDate(c.lastTransaction.slice(0, 10));
          const start = selectedRange.start;
          const end = selectedRange.end;
          matchesDate = (start.compare(supplierDate) <= 0) && (end.compare(supplierDate) >= 0);
        } catch {
          matchesDate = true;
        }
      }
      return matchesSearch && matchesTag && matchesDate;
    });
  }, [suppliers, filterValue, tagFilter, selectedRange]);

  const sortedSuppliers = useMemo(() => {
    if (!sortDescriptor) return filteredSuppliers;
    const { column, direction } = sortDescriptor;
    return [...filteredSuppliers].sort((a, b) => {
      const col = column as keyof typeof a;
      let first = a[col];
      let second = b[col];
      if (col === 'lastTransaction') {
        const aDate = new Date(first as string);
        const bDate = new Date(second as string);
        if (aDate < bDate) return direction === 'descending' ? 1 : -1;
        if (aDate > bDate) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      if (col === 'phone') {
        const aNum = String(first).replace(/\D/g, '').slice(0, 6);
        const bNum = String(second).replace(/\D/g, '').slice(0, 6);
        if (aNum < bNum) return direction === 'descending' ? 1 : -1;
        if (aNum > bNum) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      if (typeof first === 'string' && typeof second === 'string') {
        const aStr = first.toLowerCase();
        const bStr = second.toLowerCase();
        if (aStr < bStr) return direction === 'descending' ? 1 : -1;
        if (aStr > bStr) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      if (typeof first === 'number' && typeof second === 'number') {
        if (first < second) return direction === 'descending' ? 1 : -1;
        if (first > second) return direction === 'descending' ? -1 : 1;
        return 0;
      }
      return 0;
    });
  }, [filteredSuppliers, sortDescriptor]);

  const pagedSuppliers = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return sortedSuppliers.slice(start, start + rowsPerPage);
  }, [sortedSuppliers, page, rowsPerPage]);

  const pages = Math.ceil(filteredSuppliers.length / rowsPerPage) || 1;

  const topContent = (
    <div className="flex flex-col gap-3">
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
          <AddEntityButton entityType="supplier" pageUrl="/add-supplier" />
          <FiltersButton
            tagFilter={tagFilter}
            setTagFilter={setTagFilter}
            availableTags={availableTags}
          />
          <ExportButton selectedKeys={selectedKeys} data={filteredSuppliers} columns={columns} />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-default-400 text-small">
          Total {filteredSuppliers.length} suppliers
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

  return (
    <div className="w-full h-full">
      <Table
        isHeaderSticky
        aria-label="Suppliers Table"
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
          items={loading ? [] : pagedSuppliers}
          emptyContent={loading ? (
            <div className="w-full h-[200px] flex items-center justify-center">
              <CircularProgress label="Loading..." />
            </div>
          ) : "No suppliers found."}
        >
          {(row: typeof suppliers[0]) => (
            <TableRow key={row.id} onClick={() => navigate(`/edit-supplier/${row.id}`, { state: { existSupplier: row } })} style={{ cursor: 'pointer' }}>
              {(columnKey) => {
                let value = getKeyValue(row, columnKey);
                if (columnKey === 'lastTransaction' && value) {
                  value = new Date(value as string).toLocaleDateString();
                }
                return <TableCell className="text-left">{value ?? '-'}</TableCell>;
              }}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
