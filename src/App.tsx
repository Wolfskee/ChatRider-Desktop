// App.tsx
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from "./pages/MainLayout";
import DashboardPage from './pages/DashboardPage';
import { Provider } from './provider.tsx';
import { ChatProvider } from './contexts/ChatContext';
import InventoryPage from './pages/InventoryPage.tsx';
import AppointmentsPage from './pages/AppointmentsPage.tsx';
import ClientPage from './pages/ClientPage.tsx';
import SuppliersPage from './pages/SuppliersPage.tsx';
import OrdersPage from './pages/OrdersPage.tsx';
import DialogsPage from './pages/DialogsPage.tsx';
import DocumentationPage from './pages/DocumentationPage.tsx';
import EditPageTemplate from './pages/EditPageTemplate';
import OrdersDetails from './features/orders/OrdersDetails.tsx';
import InventoryDetails from './features/inventory/InventoryDetails.tsx';
import WarehousePage from './pages/WarehousePage.tsx';
import ErrorBoundary from './components/ErrorBoundary';
import ProjectPage from './pages/ProjectPage.tsx';
import ProjectDetails from './features/Project/ProjectDetails.tsx';


export default function App() {
  return (
    <div className="p-0 m-0 h-screen">
      <Router>
        <Provider>
          <ChatProvider>
            <ErrorBoundary>
              <Routes>
              <Route path="/" element={<MainLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="inventory" element={<InventoryPage />} />
                <Route path="appointments" element={<AppointmentsPage />} />
                <Route path="project" element={<ProjectPage />} />
                <Route path="clients" element={<ClientPage />} />
                <Route path="suppliers" element={<SuppliersPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="dialogs" element={<DialogsPage />} />
                <Route path="documentation" element={<DocumentationPage />} />
                <Route path="add-client" element={<EditPageTemplate />} />
                <Route path="add-supplier" element={<EditPageTemplate />} />
                <Route path="edit-client/:id" element={<EditPageTemplate />} />
                <Route path="edit-supplier/:id" element={<EditPageTemplate />} />
                <Route path="orders-details" element={<OrdersDetails />} />
                <Route path="inventory-details" element={<InventoryDetails />} />
                <Route path="project-details" element={<ProjectDetails />} />
                <Route path="warehouse" element={<WarehousePage />} />
              </Route>
              </Routes>
            </ErrorBoundary>
          </ChatProvider>
        </Provider>
      </Router>
    </div>
  );
}
