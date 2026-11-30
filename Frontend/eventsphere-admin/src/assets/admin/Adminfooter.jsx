export default function Adminfooter() {
  return (
    <footer
      style={{
        padding: '12px 26px',
        background: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '12px',
        color: '#64748b',
      }}
    >
      <span>EventSphere Management • Organizer Control Panel</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#0f766e', fontWeight: 500 }}>
        <span
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            background: '#10b981',
            display: 'inline-block',
          }}
        />
        All Services Operational
      </span>
    </footer>
  );
}