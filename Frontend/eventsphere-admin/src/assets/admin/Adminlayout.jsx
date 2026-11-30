import { Outlet, useLocation } from 'react-router-dom';
import Adminsidebar from './Adminsidebar';
import Adminheader from './Adminheader';
import Adminfooter from './Adminfooter';
import '../../admin/admin.css';

export default function Adminlayout() {
  const { pathname } = useLocation();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
      <Adminsidebar />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Adminheader />

        <main style={{ flex: 1, padding: '24px 26px' }}>
          <div key={pathname} className="es-page-enter">
            <Outlet />
          </div>
        </main>

        <Adminfooter />
      </div>
    </div>
  );
}