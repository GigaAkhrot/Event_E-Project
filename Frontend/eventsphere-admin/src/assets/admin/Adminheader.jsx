import { useLocation } from 'react-router-dom';
import { Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAdmin } from '../../admin/context/AdminContext';

const titles = {
  '/admin/overview': { title: 'Executive Overview', subtitle: 'Real-time expo metrics, occupancy, and engagement' },
  '/admin/expos': { title: 'Expo Management', subtitle: 'Create, edit, and organize trade show editions' },
  '/admin/booths': { title: 'Floor Plan & Booths', subtitle: 'Interactive hall layout and exhibitor booth allocation' },
  '/admin/exhibitors': { title: 'Exhibitor Approvals', subtitle: 'Review company applications and assign floor spaces' },
  '/admin/schedule': { title: 'Schedule & Sessions', subtitle: 'Manage keynotes, workshops, speakers, and halls' },
  '/admin/support': { title: 'Feedback & Support', subtitle: 'Respond to exhibitor and attendee inquiries' },
};

export default function Adminheader() {
  const { pathname } = useLocation();
  const { expos, selectedExpoId, setSelectedExpoId, toast } = useAdmin();

  const meta = titles[pathname] || {
    title: 'Admin Console',
    subtitle: 'EventSphere Management System',
  };

  return (
    <header
      style={{
        height: '72px',
        background: 'rgba(255, 255, 255, 0.88)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #e2e8f0',
        padding: '0 26px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <div>
        <h1 style={{ margin: 0, fontSize: '19px', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.015em' }}>
          {meta.title}
        </h1>
        <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748b' }}>
          {meta.subtitle}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {toast && (
          <div
            className="es-page-enter"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              padding: '7px 12px',
              borderRadius: '999px',
              background: '#ecfdf5',
              color: '#047857',
              border: '1px solid #a7f3d0',
              fontSize: '12.5px',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={14} />
            <span>{toast.message}</span>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 10px',
            borderRadius: '10px',
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
          }}
        >
          <Calendar size={15} color="#2563eb" />
          <select
            value={selectedExpoId}
            onChange={(e) => setSelectedExpoId(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              color: '#0f172a',
              fontSize: '13px',
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            {expos.map((expo) => (
              <option key={expo.id} value={expo.id}>
                {expo.title}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 12px',
            borderRadius: '10px',
            background: '#0f172a',
            color: '#ffffff',
            fontSize: '12.5px',
            fontWeight: 600,
          }}
        >
          <ShieldCheck size={15} color="#38bdf8" />
          <span>Organizer</span>
        </div>
      </div>
    </header>
  );
}