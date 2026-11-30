import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Grid,
  Users,
  Clock,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from 'lucide-react';
import { useAdmin } from '../../admin/context/AdminContext';

const navItems = [
  { to: '/admin/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/expos', label: 'Expos', icon: CalendarDays },
  { to: '/admin/booths', label: 'Booth Floor Plan', icon: Grid },
  { to: '/admin/exhibitors', label: 'Exhibitors', icon: Users, badgeKey: 'pending' },
  { to: '/admin/schedule', label: 'Schedule', icon: Clock },
  { to: '/admin/support', label: 'Support', icon: MessageSquare, badgeKey: 'openTickets' },
];

export default function Adminsidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { exhibitors = [], tickets = [] } = useAdmin();

  const counts = {
    pending: exhibitors.filter((e) => e.status === 'Pending').length,
    openTickets: tickets.filter((t) => t.status === 'Open').length,
  };

  return (
    <aside
      style={{
        width: collapsed ? '78px' : '256px',
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0b1220 0%, #0f172a 100%)',
        color: '#f8fafc',
        borderRight: '1px solid rgba(148, 163, 184, 0.14)',
        padding: '18px 12px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'width 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
        flexShrink: 0,
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            padding: '4px 8px 18px',
            borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
          }}
        >
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: '0 8px 18px -6px rgba(37, 99, 235, 0.65)',
                }}
              >
                <Sparkles size={17} color="#ffffff" />
              </div>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700, letterSpacing: '-0.01em' }}>
                  EventSphere
                </div>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>Organizer Suite</div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="es-btn"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              background: 'rgba(30, 41, 59, 0.65)',
              color: '#cbd5e1',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {navItems.map(({ to, label, icon: Icon, badgeKey }) => {
            const badgeValue = badgeKey ? counts[badgeKey] : 0;

            return (
              <NavLink
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                className="es-nav-link"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'space-between',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  textDecoration: 'none',
                  fontSize: '13.5px',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#ffffff' : '#94a3b8',
                  background: isActive
                    ? 'linear-gradient(90deg, rgba(37, 99, 235, 0.95), rgba(29, 78, 216, 0.85))'
                    : 'transparent',
                  boxShadow: isActive ? '0 8px 18px -8px rgba(37, 99, 235, 0.7)' : 'none',
                })}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Icon size={18} />
                  {!collapsed && <span>{label}</span>}
                </span>

                {!collapsed && badgeValue > 0 && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 7px',
                      borderRadius: '999px',
                      background: 'rgba(239, 68, 68, 0.18)',
                      color: '#fca5a5',
                      border: '1px solid rgba(248, 113, 113, 0.35)',
                    }}
                  >
                    {badgeValue}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {!collapsed && (
        <div
          style={{
            padding: '12px',
            borderRadius: '12px',
            background: 'rgba(30, 41, 59, 0.55)',
            border: '1px solid rgba(148, 163, 184, 0.14)',
            fontSize: '12px',
            color: '#94a3b8',
          }}
        >
          <div style={{ color: '#e2e8f0', fontWeight: 600 }}>Live Venue Engine</div>
          <div style={{ marginTop: '2px' }}>Real-time floor & schedule sync</div>
        </div>
      )}
    </aside>
  );
}