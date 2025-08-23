import ShowUp from '@/components/animation/ShowUp';
import InventoryTable from '@/features/inventory/InventoryTable';

export default function InventoryPage() {
  return (
    <ShowUp>
      <InventoryTable />
    </ShowUp>
  );
}