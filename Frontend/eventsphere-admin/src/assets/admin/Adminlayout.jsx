import { Outlet } from 'react-router-dom';
import Adminsidebar from './Adminsidebar';
import Adminfooter from './Adminfooter';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './admin.css';

export default function Adminlayout() {
  return (
    <div className="d-flex flex-column flex-md-row min-vh-100 bg-light">
      <Adminsidebar />

      {/* Sidebar ke baad wala content */}
      <div className="flex-grow-1 d-flex flex-column admin-main-content">
        <main className="flex-grow-1 p-4">
          <Outlet />
        </main>

        <Adminfooter />
      </div>
    </div>
  );
}
