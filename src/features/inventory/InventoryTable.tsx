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
import fetcher from '@/lib/apiFetcher';
import { useNavigate } from 'react-router-dom';

const columns = [
  { key: 'itemID', label: 'Item ID' },
  { key: 'name', label: 'Product Name' },
  { key: 'category', label: 'Category' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'unit', label: 'Unit' },
  { key: 'price', label: 'Unit Price' },
  { key: 'supplier', label: 'Supplier' },
  { key: 'lastUpdated', label: 'Last Updated' },
  { key: 'status', label: 'Status' },
];

const PAGE_SIZE_OPTIONS = [10, 15, 20];

export default function InventoryTable() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<Set<string> | 'all'>(new Set());
  const [selectedRange, setSelectedRange] = useState<any>(null);
  const [sortDescriptor, setSortDescriptor] = useState<{ column: string; direction: 'ascending' | 'descending' } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetcher('/api/inventory')
      .then((data) => {
        console.log('后端返回数据:', data);
        setInventory(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const availableTags = useMemo(() => Array.from(new Set(inventory.map((c) => c.status))), [inventory]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((c) => {
      const matchesSearch =
        !filterValue ||
        c.itemID.toLowerCase().includes(filterValue.toLowerCase()) ||
        c.name.toLowerCase().includes(filterValue.toLowerCase()) ||
        c.category.toLowerCase().includes(filterValue.toLowerCase()) ||
        c.supplier.toLowerCase().includes(filterValue.toLowerCase());
      const matchesTag = tagFilter === 'all' || c.status === tagFilter;
      let matchesDate = true;
      if (selectedRange && selectedRange.start && selectedRange.end) {
        try {
          const itemDate = parseDate(c.lastUpdated.slice(0, 10));
          const start = selectedRange.start;
          const end = selectedRange.end;
          matchesDate = (start.compare(itemDate) <= 0) && (end.compare(itemDate) >= 0);
        } catch {
          matchesDate = true;
        }
      }
      return matchesSearch && matchesTag && matchesDate;
    });
  }, [inventory, filterValue, tagFilter, selectedRange]);

  const sortedInventory = useMemo(() => {
    if (!sortDescriptor) return filteredInventory;
    const { column, direction } = sortDescriptor;
    return [...filteredInventory].sort((a, b) => {
      const col = column as keyof typeof a;
      let first = a[col];
      let second = b[col];
      if (col === 'lastUpdated') {
        const aDate = new Date(first as string);
        const bDate = new Date(second as string);
        if (aDate < bDate) return direction === 'descending' ? 1 : -1;
        if (aDate > bDate) return direction === 'descending' ? -1 : 1;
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
  }, [filteredInventory, sortDescriptor]);

  const pagedInventory = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return sortedInventory.slice(start, start + rowsPerPage);
  }, [sortedInventory, page, rowsPerPage]);

  const pages = Math.ceil(filteredInventory.length / rowsPerPage) || 1;

  const topContent = (
    <div className="flex flex-col gap-3">
      <div className="flex justify-between gap-3 items-end">
        <Input
          variant="bordered"
          isClearable
          className="w-full sm:max-w-[44%]"
          placeholder="Search by Item ID, Name, Category or Supplier"
          value={filterValue}
          onClear={() => setFilterValue('')}
          onValueChange={setFilterValue}
        />
        <div className="flex gap-3">
          <CalendarButton value={selectedRange} onChange={setSelectedRange} onClear={() => setSelectedRange(null)} />
          <AddEntityButton entityType="item" pageUrl="/inventory-details" />
          <FiltersButton
            tagFilter={tagFilter}
            setTagFilter={setTagFilter}
            availableTags={availableTags}
          />
          <ExportButton selectedKeys={selectedKeys} data={filteredInventory} columns={columns} />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-default-400 text-small">
          Total {filteredInventory.length} items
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
    <div className="w-full h-full items-center flex">
      <Table
        aria-label="Inventory Table"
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
          items={loading ? [] : pagedInventory}
          emptyContent={loading ? (
            <div className="w-full h-[200px] flex items-center justify-center">
              <CircularProgress label="Loading..." />
            </div>
          ) : "No inventory items found."}
        >
          {(row: typeof inventory[0]) => {
            if (!row) return undefined;
            return (
              <TableRow key={row.id} onClick={() => navigate('/inventory-details', { state: { existItem: row } })} style={{ cursor: 'pointer' }}>
                {(columnKey) => {
                  let value = getKeyValue(row, columnKey);
                  if (columnKey === 'lastUpdated' && value) {
                    value = new Date(value as string).toLocaleDateString();
                  }
                  if (columnKey === 'price' && value) {
                    value = `$${parseFloat(value as string).toFixed(2)}`;
                  }
                  return <TableCell className="text-center">{value ?? '-'}</TableCell>;
                }}
              </TableRow>
            );
          }}
        </TableBody>
      </Table>
    </div>
  );
}
