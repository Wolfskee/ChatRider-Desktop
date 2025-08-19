import ShowUp from '@/components/animation/ShowUp';
import ClientsTable from '@/features/clients/ClientsTable';

// 新增页面：AddClientPage
import EditPageTemplate from '@/pages/EditPageTemplate';
import type { ClientData } from '@/pages/EditPageTemplate';
import { useNavigate } from 'react-router-dom';

export default function ClientPage() {
  return (

    <ShowUp>
      <ClientsTable />
    </ShowUp>
  );
}

export function AddClientPage() {
  const navigate = useNavigate();
  const initialClient: ClientData = {
    name: '',
    email: '',
    userType: 'company',
    street: '',
    city: '',
    province: '',
    zip: '',
    country: '',
    phone: '',
    website: '',
    tags: [],
  };
  return (
    <div className="p-8">
      <EditPageTemplate
        initialClient={initialClient}
        onSave={() => navigate('/clients')}
        onCancel={() => navigate('/clients')}
      />
    </div>
  );
}
