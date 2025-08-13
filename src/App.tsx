// App.tsx
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from "./pages/MainLayout";
import DashboardPage from './pages/DashboardPage';
import { Provider } from './provider.tsx'; 

export default function App() {
  return (
    <div className="p-0 m-0 h-screen">
      <Router>
        <Provider> 
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<DashboardPage />} />
            </Route>
          </Routes>
        </Provider>
      </Router>
    </div>
  );
}