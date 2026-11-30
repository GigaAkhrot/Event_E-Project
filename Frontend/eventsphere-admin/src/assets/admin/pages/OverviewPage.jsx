import { Building2, Users, Grid, CalendarClock } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export default function OverviewPage() {
  const { expos, selectedExpoId, booths, exhibitors, sessions } = useAdmin();

  const currentExpo = expos.find((e) => e.id === selectedExpoId) || expos[0];
  const expoBooths = booths.filter((b) => b.expoId === currentExpo?.id);
  const occupiedCount = expoBooths.filter((b) => b.status === 'Occupied' || b.status === 'Reserved').length;
  const occupancyPct = expoBooths.length ? Math.round((occupiedCount / expoBooths.length) * 100) : 0;

  const expoExhibitors = exhibitors.filter((ex) => ex.expoId === currentExpo?.id);
  const expoSessions = sessions.filter((s) => s.expoId === currentExpo?.id);

  const kpis = [
    {
      label: 'Registered Attendees',
      value: (currentExpo?.attendeesCount || 0).toLocaleString(),
      sub: currentExpo?.title || 'Selected Expo',
      icon: Users,
      accent: '#2563eb',
      bg: '#eff6ff',
    },
    {
      label: 'Booth Occupancy',
      value: `${occupancyPct}%`,
      sub: `${occupiedCount} of ${expoBooths.length} booths allocated`,
      icon: Grid,
      accent: '#0d9488',
      bg: '#f0fdfa',
    },
    {
      label: 'Exhibitors',
      value: expoExhibitors.length,
      sub: `${expoExhibitors.filter((e) => e.status === 'Approved').length} approved`,
      icon: Building2,
      accent: '#7c3aed',
      bg: '#f5f3ff',
    },
    {
      label: 'Scheduled Sessions',
      value: expoSessions.length,
      sub: 'Keynotes & workshops',
      icon: CalendarClock,
      accent: '#d97706',
      bg: '#fffbeb',
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
        }}
      >
        {kpis.map(({ label, value, sub, icon: Icon, accent, bg }) => (
          <div key={label} className="es-card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>{label}</span>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: bg,
                  color: accent,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Icon size={18} />
              </div>
            </div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#0f172a', marginTop: '10px' }}>
              {value}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>{sub}</div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '18px',
        }}
      >
        <div className="es-card" style={{ padding: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
            Session Seat Utilization
          </h2>
          <p style={{ margin: '4px 0 18px', fontSize: '12.5px', color: '#64748b' }}>
            Live attendance ratio per scheduled session
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {expoSessions.map((session) => {
              const pct = Math.min(100, Math.round((session.registered / session.capacity) * 100));
              return (
                <div key={session.id}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      marginBottom: '6px',
                    }}
                  >
                    <span style={{ fontWeight: 600, color: '#0f172a' }}>{session.title}</span>
                    <span style={{ color: '#475569', fontWeight: 500 }}>
                      {session.registered}/{session.capacity} ({pct}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: '8px',
                      borderRadius: '999px',
                      background: '#e2e8f0',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      className="es-bar-fill"
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: '999px',
                        background: pct > 85 ? '#0f766e' : '#2563eb',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="es-card" style={{ padding: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
            Active Expo Summary
          </h2>
          <p style={{ margin: '4px 0 16px', fontSize: '12.5px', color: '#64748b' }}>
            Venue and operational status
          </p>

          {currentExpo && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div>
                <span style={{ color: '#64748b' }}>Theme: </span>
                <strong style={{ color: '#0f172a' }}>{currentExpo.theme}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Location: </span>
                <strong style={{ color: '#0f172a' }}>{currentExpo.location}</strong>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Dates: </span>
                <strong style={{ color: '#0f172a' }}>
                  {currentExpo.startDate} to {currentExpo.endDate}
                </strong>
              </div>
              <p
                style={{
                  margin: '6px 0 0',
                  padding: '12px',
                  borderRadius: '10px',
                  background: '#f8fafc',
                  color: '#334155',
                  lineHeight: 1.5,
                }}
              >
                {currentExpo.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}