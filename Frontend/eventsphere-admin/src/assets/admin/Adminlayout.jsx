import { Outlet } from 'react-router-dom';
import Adminsidebar, { useThemeMode } from './Adminsidebar';
import Adminheader from './Adminheader';
import Adminfooter from './Adminfooter';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './admin.css';

export default function Adminlayout() {
  const { isDark } = useThemeMode();

  return (
    <div
      className="d-flex flex-column flex-md-row min-vh-100"
      style={{
        backgroundColor: isDark ? '#0b1120' : '#f8fafc',
        color: isDark ? '#f8fafc' : '#0f172a',
        transition: 'background-color 0.25s ease, color 0.25s ease',
      }}
    >
      <Adminsidebar />

      {/* Sidebar ke baad wala content */}
      <div className="flex-grow-1 d-flex flex-column admin-main-content">
        <Adminheader />

        <main className="flex-grow-1 p-4">
          <Outlet />
        </main>

        <Adminfooter />
      </div>
    </div>
  );
}