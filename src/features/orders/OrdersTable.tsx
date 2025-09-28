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
import DeleteButton from '../sharedComponents/DeleteButton';
import ExportButton from '../sharedComponents/ExportButton';
import { parseDate } from "@internationalized/date";
import { getKeyValue, CircularProgress } from "@heroui/react";
import fetcher from '@/lib/apiFetcher';
import { mockOrdersService } from '@/services/mockDataService';
import { useNavigate } from 'react-router-dom';

const columns = [
  { key: 'orderID', label: 'OrderID' },
  { key: 'date', label: 'Date' },
  { key: 'customer', label: 'Customer' },
  { key: 'salesChannel', label: 'Sales Channel' },
  { key: 'destination', label: 'Destination' },
  { key: 'items', label: 'Items' },
  { key: 'orderType', label: 'Order Type' },
  { key: 'status', label: 'Status' },
];

const PAGE_SIZE_OPTIONS = [10, 15, 20];

export default function OrdersTable() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState('');
  const [tagFilter, setTagFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedKeys, setSelectedKeys] = useState<Set<string> | 'all'>(new Set());
  const [selectedRange, setSelectedRange] = useState<any>(null);
  const [sortDescriptor, setSortDescriptor] = useState<{ column: string; direction: 'ascending' | 'descending' } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    
    // use mock data if you want to use real data, you can switch to fetcher('/api/orders')
    const loadOrders = async () => {
      try {
        // use mock data
        const data = await mockOrdersService.getAllOrders();
        console.log('mock order data:', data);
        setOrders(data);
        setLoading(false);
      } catch (error) {
        console.error('load order data failed:', error);
        // if mock data fails, try to use real API
        try {
          const realData = await fetcher('/api/orders');
          console.log('backend returned data:', realData);
          setOrders(realData);
        } catch (apiError) {
          console.error('API call failed:', apiError);
          setOrders([]);
        }
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const availableTags = useMemo(() => Array.from(new Set(orders.map((c) => c.status))), [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((c) => {
      const matchesSearch =
        !filterValue ||
        c.orderID.toLowerCase().includes(filterValue.toLowerCase()) ||
        c.customer.toLowerCase().includes(filterValue.toLowerCase());
      const matchesTag = tagFilter === 'all' || c.status === tagFilter;
      let matchesDate = true;
      if (selectedRange && selectedRange.start && selectedRange.end) {
        try {
          const orderDate = parseDate(c.date.slice(0, 10));
          const start = selectedRange.start;
          const end = selectedRange.end;
          matchesDate = (start.compare(orderDate) <= 0) && (end.compare(orderDate) >= 0);
        } catch {
          matchesDate = true;
        }
      }
      return matchesSearch && matchesTag && matchesDate;
    });
  }, [orders, filterValue, tagFilter, selectedRange]);

  const sortedOrders = useMemo(() => {
    if (!sortDescriptor) return filteredOrders;
    const { column, direction } = sortDescriptor;
    return [...filteredOrders].sort((a, b) => {
      const col = column as keyof typeof a;
      let first = a[col];
      let second = b[col];
      if (col === 'date') {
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
  }, [filteredOrders, sortDescriptor]);

  const pagedOrders = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return sortedOrders.slice(start, start + rowsPerPage);
  }, [sortedOrders, page, rowsPerPage]);

  const pages = Math.ceil(filteredOrders.length / rowsPerPage) || 1;

  // handle delete selected orders
  const handleDeleteSelected = async () => {
    const selectedCount = selectedKeys === 'all' ? filteredOrders.length : selectedKeys.size;
    
    if (selectedCount === 0) {
      return;
    }

    const isConfirmed = window.confirm(
      selectedKeys === 'all' 
        ? 'Are you sure you want to delete all orders?' 
        : `Are you sure you want to delete ${selectedCount} selected order(s)?`
    );

    if (!isConfirmed) {
      return;
    }

    setDeleting(true);
    try {
      if (selectedKeys === 'all') {
        // delete all filtered orders
        for (const order of filteredOrders) {
          await mockOrdersService.deleteOrder(order.id);
        }
      } else {
        // delete selected orders
        for (const orderId of selectedKeys) {
          const order = orders.find(o => o.id.toString() === orderId);
          if (order) {
            await mockOrdersService.deleteOrder(order.id);
          }
        }
      }

      // refresh orders data
      const updatedData = await mockOrdersService.getAllOrders();
      setOrders(updatedData);
      
      // Clear selection
      setSelectedKeys(new Set());
      
      // Reset to first page if current page is empty
      const remainingOrders = filteredOrders.length - selectedCount;
      if (page > 1 && Math.ceil(remainingOrders / rowsPerPage) < page) {
        setPage(1);
      }
    } catch (error) {
      console.error('Failed to delete orders:', error);
      alert('Failed to delete orders. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const topContent = (
    <div className="flex flex-col gap-3">
      <div className="flex justify-between gap-3 items-end">
        <Input
          variant="bordered"
          isClearable
          className="w-full sm:max-w-[44%]"
          placeholder="Search by OrderID or Customer"
          value={filterValue}
          onClear={() => setFilterValue('')}
          onValueChange={setFilterValue}
        />
        <div className="flex gap-3">
          <CalendarButton value={selectedRange} onChange={setSelectedRange} onClear={() => setSelectedRange(null)} />
          <AddEntityButton entityType="order" pageUrl="/orders-details" />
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
          <ExportButton selectedKeys={selectedKeys} data={filteredOrders} columns={columns} />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-default-400 text-small">
          Total {filteredOrders.length} orders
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
    <div className="w-full h-full flex">
      <Table
        isHeaderSticky
        aria-label="Orders Table"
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
          items={loading ? [] : pagedOrders}
          emptyContent={loading ? (
            <div className="w-full h-[200px] flex items-center justify-center">
              <CircularProgress label="Loading..." />
            </div>
          ) : "No orders found."}
        >
          {(row: typeof orders[0]) => (
            <TableRow key={row.id} onClick={() => navigate('/orders-details', { state: { existOrder: row } })} style={{ cursor: 'pointer' }}>
              {(columnKey) => {
                let value = getKeyValue(row, columnKey);
                if (columnKey === 'date' && value) {
                  value = new Date(value as string).toLocaleDateString();
                }
                
                // Special handling for orderType column to show colored chip
                if (columnKey === 'orderType' && value) {
                  const orderTypeColor = 
                    value === 'Sales Order' ? 'primary' :
                    value === 'Purchase Order' ? 'secondary' :
                    value === 'Return Order' ? 'warning' :
                    value === 'Transfer Order' ? 'success' :
                    'default';
                  
                  return (
                    <TableCell className="text-center">
                      <Chip 
                        color={orderTypeColor} 
                        variant="flat" 
                        size="sm"
                        className="capitalize"
                      >
                        {value}
                      </Chip>
                    </TableCell>
                  );
                }
                
                // Special handling for status column to show colored chip
                if (columnKey === 'status' && value) {
                  // Debug: log the status value to see what we're getting
                  console.log('Status value:', value, 'Type:', typeof value);
                  
                  const statusColor = 
                    value === 'Completed' ? 'success' :
                    value === 'Pending' ? 'warning' :
                    value === 'Processing' ? 'secondary' :
                    value === 'Cancelled' ? 'danger' :
                    value === 'Shipped' ? 'primary' :
                    value === 'completed' ? 'success' :
                    value === 'pending' ? 'warning' :
                    value === 'processing' ? 'secondary' :
                    value === 'cancelled' ? 'danger' :
                    'default';
                  
                  return (
                    <TableCell className="text-center">
                      <Chip 
                        color={statusColor} 
                        variant="flat" 
                        size="sm"
                        className="capitalize"
                      >
                        {value}
                      </Chip>
                    </TableCell>
                  );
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
