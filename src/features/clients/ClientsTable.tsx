import { useState, useMemo, useEffect } from 'react';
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
import DeleteButton from '../sharedComponents/DeleteButton';
import { getKeyValue, CircularProgress } from "@heroui/react";
import { useClientStore } from '@/store/useClientStore';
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
  const [deleting, setDeleting] = useState(false);
  const [filterValue, setFilterValue] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<Set<string> | 'all'>(new Set());
  const [selectedRange, setSelectedRange] = useState<any>(null);
  const [sortDescriptor, setSortDescriptor] = useState<{ column: string; direction: 'ascending' | 'descending' } | null>(null);
  const navigate = useNavigate();

  // Use Zustand store directly
  const clients = useClientStore((state) => state.clients);
  const loading = useClientStore((state) => state.loading);
  const loadClients = useClientStore((state) => state.loadClients);
  const deleteClients = useClientStore((state) => state.deleteClients);

  // Initial data loading
  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const availableTags = useMemo(() => {
    const tags = clients
      .map((c) => c.tags)
      .flat()
      .filter(tag => typeof tag === 'string' && tag.trim() !== '');
    return Array.from(new Set(tags));
  }, [clients]);

  const filteredClients = useMemo(() => {
    let result = clients;
    
    // Apply search filter
    if (filterValue) {
      const lowercaseQuery = filterValue.toLowerCase();
      result = result.filter(client => 
        client.name.toLowerCase().includes(lowercaseQuery) ||
        client.email.toLowerCase().includes(lowercaseQuery) ||
        client.phone.includes(filterValue)
      );
    }
    
    // Apply tag filter
    if (tagFilter !== 'all') {
      result = result.filter(client => 
        client.tags.includes(tagFilter)
      );
    }
    
    // Apply date range filter
    if (selectedRange && selectedRange.start && selectedRange.end) {
      try {
        const start = new Date(selectedRange.start.toString());
        const end = new Date(selectedRange.end.toString());
        result = result.filter(client => {
          if (!client.lastContactDate) return false;
          const clientDate = new Date(client.lastContactDate);
          return clientDate >= start && clientDate <= end;
        });
      } catch {
        // Keep current result if date parsing fails
      }
    }
    
    return result;
  }, [clients, filterValue, tagFilter, selectedRange]);

  const sortedClients = useMemo(() => {
    if (!sortDescriptor) return filteredClients;
    const { column, direction } = sortDescriptor;
    
    return [...filteredClients].sort((a, b) => {
      const col = column as keyof typeof a;
      let first = a[col];
      let second = b[col];
      
      // Handle different data types
      if (col === 'lastContactDate' || col === 'creationDate') {
        const aDate = new Date(first as string).getTime();
        const bDate = new Date(second as string).getTime();
        if (aDate < bDate) return direction === 'descending' ? 1 : -1;
        if (aDate > bDate) return direction === 'descending' ? -1 : 1;
        return 0;
      } else if (col === 'phone') {
        const aNum = String(first).replace(/\D/g, '').slice(0, 6);
        const bNum = String(second).replace(/\D/g, '').slice(0, 6);
        if (aNum < bNum) return direction === 'descending' ? 1 : -1;
        if (aNum > bNum) return direction === 'descending' ? -1 : 1;
        return 0;
      } else if (typeof first === 'string' && typeof second === 'string') {
        const aStr = first.toLowerCase();
        const bStr = second.toLowerCase();
        if (aStr < bStr) return direction === 'descending' ? 1 : -1;
        if (aStr > bStr) return direction === 'descending' ? -1 : 1;
        return 0;
      } else if (typeof first === 'number' && typeof second === 'number') {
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

  // Handle delete selected clients
  const handleDeleteSelected = async () => {
    const selectedCount = selectedKeys === 'all' ? filteredClients.length : selectedKeys.size;
    
    if (selectedCount === 0) {
      return;
    }

    const isConfirmed = window.confirm(
      selectedKeys === 'all' 
        ? 'Are you sure you want to delete all clients?' 
        : `Are you sure you want to delete ${selectedCount} selected client(s)?`
    );

    if (!isConfirmed) {
      return;
    }

    setDeleting(true);
    try {
      let clientIds: number[];
      
      if (selectedKeys === 'all') {
        // Delete all filtered clients
        clientIds = filteredClients.map(client => client.id).filter((id): id is number => id !== undefined);
      } else {
        // Delete selected clients
        clientIds = Array.from(selectedKeys).map(id => parseInt(id));
      }

      const success = await deleteClients(clientIds);
      
      if (success) {
        // Clear selection
        setSelectedKeys(new Set());
        
        // Reset to first page if current page is empty
        const remainingClients = filteredClients.length - selectedCount;
        if (page > 1 && Math.ceil(remainingClients / rowsPerPage) < page) {
          setPage(1);
        }
      } else {
        alert('Failed to delete clients. Please try again.');
      }
    } catch (error) {
      console.error('Failed to delete clients:', error);
      alert('Failed to delete clients. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const topContent = (
    <div className="flex flex-col gap-3">
      {/* Search box and right side button group in same row */}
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
          <DeleteButton 
            selectedKeys={selectedKeys}
            onDelete={handleDeleteSelected}
            loading={deleting}
          />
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
          // Three-state sorting: descending -> ascending -> no sorting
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
