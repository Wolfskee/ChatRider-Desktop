import ShowUp from '@/components/animation/ShowUp';
import SuppliersTable from '@/features/suppliers/SuppliersTable';

export default function SuppliersPage() {
  return (
    <div className="w-full h-full items-center flex">
      <ShowUp>
        <SuppliersTable />
      </ShowUp>
    </div>
  );
}