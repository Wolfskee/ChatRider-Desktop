import ShowUp from '@/components/animation/ShowUp';
import ClientsTable from '@/features/clients/ClientsTable';

export default function ClientPage() {
  return (
    <div className="w-full h-full items-center flex">
      <ShowUp>
        <ClientsTable />
      </ShowUp>
    </div>
  );
}
