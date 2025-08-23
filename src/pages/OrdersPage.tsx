import ShowUp from '@/components/animation/ShowUp';
import OrdersTable from '@/features/orders/OrdersTable';

export default function OrdersPage() {
  return (
    <ShowUp>
      <OrdersTable />
    </ShowUp>
  );
}