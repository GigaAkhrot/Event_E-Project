import { useState } from 'react';
import { Plus, Trash2, MapPin, Calendar } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

const emptyForm = {
  title: '',
  theme: '',
  location: '',
  startDate: '2026-12-20',
  endDate: '2026-12-22',
  status: 'Upcoming',
  attendeesCount: 500,
  description: '',
};

export default function ExposPage() {
  const { expos, addExpo, deleteExpo, setSelectedExpoId } = useAdmin();
  const [form, setForm] = useState(emptyForm);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addExpo(form);
    setForm(emptyForm);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 380px) 1fr', gap: '20px', alignItems: 'start' }}>
      <form onSubmit={handleSubmit} className="es-card" style={{ padding: '20px' }}>
        <h2 style={{ margin: '0 0 14px', fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
          Create New Expo
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
          <input
            type="text"
            required
            placeholder="Expo Title (e.g. FinTech Summit 2027)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Theme / Industry Focus"
            value={form.theme}
            onChange={(e) => setForm({ ...form, theme: e.target.value })}
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Venue / Hall Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            style={inputStyle}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              style={inputStyle}
            />
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              style={inputStyle}
            />
          </div>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            style={inputStyle}
          >
            <option value="Active">Active</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
          </select>
          <textarea
            rows={3}
            placeholder="Short expo overview..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
          <button
            type="submit"
            className="es-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              padding: '10px 14px',
              borderRadius: '10px',
              border: 'none',
              background: '#2563eb',
              color: '#ffffff',
              fontSize: '13.5px',
              fontWeight: 600,
            }}
          >
            <Plus size={16} />
            <span>Publish Expo</span>
          </button>
        </div>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {expos.map((expo) => (
          <div key={expo.id} className="es-card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                    {expo.title}
                  </h3>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 600,
                      padding: '3px 9px',
                      borderRadius: '999px',
                      background: expo.status === 'Active' ? '#dcfce7' : '#e0f2fe',
                      color: expo.status === 'Active' ? '#15803d' : '#0369a1',
                    }}
                  >
                    {expo.status}
                  </span>
                </div>
                <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '4px' }}>
                  {expo.theme}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedExpoId(expo.id)}
                  className="es-btn"
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#0f172a',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  Set Active
                </button>
                <button
                  type="button"
                  onClick={() => deleteExpo(expo.id)}
                  className="es-btn"
                  title="Delete Expo"
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1px solid #fecaca',
                    background: '#fef2f2',
                    color: '#dc2626',
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '12px', fontSize: '12.5px', color: '#64748b' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <MapPin size={14} /> {expo.location}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={14} /> {expo.startDate} — {expo.endDate}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '9px 12px',
  borderRadius: '9px',
  border: '1px solid #cbd5e1',
  fontSize: '13px',
  color: '#0f172a',
  background: '#ffffff',
  boxSizing: 'border-box',
};