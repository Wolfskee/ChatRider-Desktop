import React, { useState, useMemo } from 'react';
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
import CalendarButton from '@/features/clients/CalendarButton';
import FiltersButton from './FiltersButton';
import AddClientButton from './addClientButton';
import ExportButton from './ExportButton';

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
];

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
  const [filterValue, setFilterValue] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<Set<string> | 'all'>(new Set());

  const availableTags = useMemo(() => Array.from(new Set(mockClients.map((c) => c.tag))), []);

  const filteredClients = useMemo(() => {
    return mockClients.filter((c) => {
      const matchesSearch =
        !filterValue ||
        c.name.toLowerCase().includes(filterValue.toLowerCase()) ||
        c.email.toLowerCase().includes(filterValue.toLowerCase());
      const matchesTag = tagFilter === 'all' || c.tag === tagFilter;
      return matchesSearch && matchesTag;
    });
  }, [filterValue, tagFilter]);

  const pages = Math.ceil(filteredClients.length / rowsPerPage) || 1;

  const pagedClients = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredClients.slice(start, start + rowsPerPage);
  }, [filteredClients, page, rowsPerPage]);

  const topContent = (
    <div className="flex flex-col gap-4">
      {/* 搜索框这一行的功能件 */}
      <div className="flex flex-row gap-3 h-12 items-end justify-between">
        <Input
          variant="bordered"
          isClearable
          className="w-full sm:max-w-[44%]"
          placeholder="Search by name or email"
          value={filterValue}
          onClear={() => setFilterValue('')}
          onValueChange={setFilterValue}
        />
        <CalendarButton/>
        <div className="flex gap-3 ml-9 items-end" >
            <AddClientButton/>
            <FiltersButton
              tagFilter={tagFilter}
              setTagFilter={setTagFilter}
              availableTags={availableTags}
            />
            <ExportButton
              selectedKeys={selectedKeys}
              data={filteredClients}
              columns={columns}
            />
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
            <SelectItem key={String(size)}>{size}</SelectItem>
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
    <Table
      aria-label="Clients Table"
      bottomContent={bottomContent}
      bottomContentPlacement="outside"
      classNames={{ wrapper: 'h-full min-h-[480px]' }}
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
    >
      <TableHeader columns={columns}>
        {(col) => (
          <TableColumn key={col.key} className="text-lg text-center" align="center">{col.label}</TableColumn>
        )}
      </TableHeader>
      <TableBody items={pagedClients} emptyContent={"No clients found."}>
        {(row) => (
          <TableRow key={row.id}>
            {(columnKey) => {
              let value = row[columnKey as keyof typeof row];
              if (columnKey === 'lastTransaction' && value) {
                value = new Date(value as string).toLocaleDateString();
              }
              return <TableCell className="text-center">{value ?? '-'}</TableCell>;
            }}
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
