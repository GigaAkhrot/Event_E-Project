import { createContext, useContext, useMemo, useState } from 'react';

const AdminContext = createContext(null);

const initialExpos = [
  {
    id: 'exp-1',
    title: 'Global Tech & AI Expo 2026',
    theme: 'Artificial Intelligence & Cloud Systems',
    location: 'Karachi Expo Center — Hall A & B',
    startDate: '2026-12-14',
    endDate: '2026-12-16',
    status: 'Active',
    attendeesCount: 1480,
    description: 'Enterprise AI showcase, cloud infrastructure booths, and developer keynotes.',
  },
  {
    id: 'exp-2',
    title: 'Industrial & Trade Summit',
    theme: 'Smart Manufacturing & Logistics',
    location: 'Lahore Expo Center — Main Arena',
    startDate: '2027-01-20',
    endDate: '2027-01-22',
    status: 'Upcoming',
    attendeesCount: 920,
    description: 'B2B trade exhibition connecting industrial suppliers and supply-chain leaders.',
  },
];

const initialBooths = [
  { id: 'b-101', expoId: 'exp-1', code: 'A-101', zone: 'AI Pavilion', size: '6x6m', rate: 2400, status: 'Occupied', exhibitorId: 'ex-2' },
  { id: 'b-102', expoId: 'exp-1', code: 'A-102', zone: 'AI Pavilion', size: '6x6m', rate: 2400, status: 'Available', exhibitorId: null },
  { id: 'b-103', expoId: 'exp-1', code: 'A-103', zone: 'AI Pavilion', size: '4x4m', rate: 1600, status: 'Reserved', exhibitorId: 'ex-1' },
  { id: 'b-104', expoId: 'exp-1', code: 'A-104', zone: 'AI Pavilion', size: '4x4m', rate: 1600, status: 'Available', exhibitorId: null },
  { id: 'b-105', expoId: 'exp-1', code: 'B-201', zone: 'Cloud Zone', size: '8x6m', rate: 3200, status: 'Occupied', exhibitorId: 'ex-3' },
  { id: 'b-106', expoId: 'exp-1', code: 'B-202', zone: 'Cloud Zone', size: '4x4m', rate: 1500, status: 'Available', exhibitorId: null },
  { id: 'b-107', expoId: 'exp-1', code: 'B-203', zone: 'Cloud Zone', size: '4x4m', rate: 1500, status: 'Maintenance', exhibitorId: null },
  { id: 'b-108', expoId: 'exp-1', code: 'B-204', zone: 'Cloud Zone', size: '6x6m', rate: 2300, status: 'Available', exhibitorId: null },
  { id: 'b-201', expoId: 'exp-2', code: 'M-101', zone: 'Main Hall', size: '6x6m', rate: 2100, status: 'Available', exhibitorId: null },
  { id: 'b-202', expoId: 'exp-2', code: 'M-102', zone: 'Main Hall', size: '6x6m', rate: 2100, status: 'Occupied', exhibitorId: 'ex-4' },
];

const initialExhibitors = [
  {
    id: 'ex-1',
    expoId: 'exp-1',
    companyName: 'PakCloud Systems',
    contactEmail: 'ops@pakcloud.pk',
    category: 'Cloud & DevOps',
    products: 'Managed Kubernetes, Private Cloud Hosting',
    status: 'Pending',
    assignedBoothId: 'b-103',
  },
  {
    id: 'ex-2',
    expoId: 'exp-1',
    companyName: 'NextGen Robotics',
    contactEmail: 'team@nextgenrobotics.io',
    category: 'Robotics & Automation',
    products: 'Warehouse Autonomous Bots, Vision Sensors',
    status: 'Approved',
    assignedBoothId: 'b-101',
  },
  {
    id: 'ex-3',
    expoId: 'exp-1',
    companyName: 'FinCore Data Labs',
    contactEmail: 'events@fincoredatalabs.com',
    category: 'Analytics & AI',
    products: 'Real-time Fraud Engine, BI Pipelines',
    status: 'Approved',
    assignedBoothId: 'b-105',
  },
  {
    id: 'ex-4',
    expoId: 'exp-2',
    companyName: 'Indus Grid Tech',
    contactEmail: 'hello@indusgrid.pk',
    category: 'Industrial IoT',
    products: 'Smart Metering, Telemetry Controllers',
    status: 'Approved',
    assignedBoothId: 'b-202',
  },
];

const initialSessions = [
  {
    id: 's-1',
    expoId: 'exp-1',
    title: 'Scaling Production AI Workloads',
    speaker: 'Dr. Tariq Mehmood',
    location: 'Keynote Stage A',
    timeSlot: '10:30 AM – 11:30 AM',
    registered: 265,
    capacity: 300,
  },
  {
    id: 's-2',
    expoId: 'exp-1',
    title: 'Zero-Trust Cloud Architecture Workshop',
    speaker: 'Sana Siddiqui',
    location: 'Seminar Room 2',
    timeSlot: '01:00 PM – 02:30 PM',
    registered: 112,
    capacity: 140,
  },
  {
    id: 's-3',
    expoId: 'exp-2',
    title: 'Automated Supply Chain Blueprints',
    speaker: 'Bilal Qureshi',
    location: 'Hall Main Stage',
    timeSlot: '11:00 AM – 12:15 PM',
    registered: 175,
    capacity: 220,
  },
];

const initialTickets = [
  {
    id: 't-1',
    sender: 'PakCloud Systems (Exhibitor)',
    subject: 'Additional 3-phase power line for Booth A-103',
    message: 'We will bring two demo racks and need dual power backup before setup day.',
    status: 'Open',
    reply: '',
  },
  {
    id: 't-2',
    sender: 'Ayesha Kamran (Attendee)',
    subject: 'Session seat transfer request',
    message: 'Can I switch from the afternoon workshop to the morning AI keynote?',
    status: 'Resolved',
    reply: 'Your pass has been updated for the morning keynote.',
  },
];

export function AdminProvider({ children }) {
  const [expos, setExpos] = useState(initialExpos);
  const [selectedExpoId, setSelectedExpoId] = useState('exp-1');
  const [booths, setBooths] = useState(initialBooths);
  const [exhibitors, setExhibitors] = useState(initialExhibitors);
  const [sessions, setSessions] = useState(initialSessions);
  const [tickets, setTickets] = useState(initialTickets);
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((current) => (current ? null : null));
    }, 2800);
  };

  const addExpo = (expoData) => {
    const newExpo = {
      ...expoData,
      id: `exp-${Date.now()}`,
      attendeesCount: Number(expoData.attendeesCount) || 250,
    };
    setExpos((prev) => [newExpo, ...prev]);
    setSelectedExpoId(newExpo.id);
    notify(`Expo "${newExpo.title}" created`);
  };

  const updateExpo = (id, updatedFields) => {
    setExpos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
    );
    notify('Expo details updated');
  };

  const deleteExpo = (id) => {
    setExpos((prev) => {
      const remaining = prev.filter((item) => item.id !== id);
      if (selectedExpoId === id && remaining[0]) {
        setSelectedExpoId(remaining[0].id);
      }
      return remaining;
    });
    notify('Expo removed', 'info');
  };

  const addBooth = (boothData) => {
    const created = {
      ...boothData,
      id: `b-${Date.now()}`,
      expoId: boothData.expoId || selectedExpoId,
      rate: Number(boothData.rate) || 1800,
      exhibitorId: null,
    };
    setBooths((prev) => [...prev, created]);
    notify(`Booth ${created.code} added to floor plan`);
  };

  const updateBooth = (boothId, changes) => {
    setBooths((prev) =>
      prev.map((b) => (b.id === boothId ? { ...b, ...changes } : b))
    );
    notify('Booth configuration updated');
  };

  const assignBoothToExhibitor = (exhibitorId, boothId) => {
    setExhibitors((prev) =>
      prev.map((ex) =>
        ex.id === exhibitorId
          ? { ...ex, assignedBoothId: boothId || null, status: boothId ? 'Approved' : ex.status }
          : ex
      )
    );

    setBooths((prev) =>
      prev.map((b) => {
        if (b.exhibitorId === exhibitorId && b.id !== boothId) {
          return { ...b, status: 'Available', exhibitorId: null };
        }
        if (boothId && b.id === boothId) {
          return { ...b, status: 'Occupied', exhibitorId };
        }
        return b;
      })
    );
    notify('Booth allocation synced');
  };

  const setExhibitorStatus = (exhibitorId, nextStatus) => {
    setExhibitors((prev) =>
      prev.map((ex) => (ex.id === exhibitorId ? { ...ex, status: nextStatus } : ex))
    );
    if (nextStatus === 'Rejected') {
      setBooths((prev) =>
        prev.map((b) =>
          b.exhibitorId === exhibitorId ? { ...b, status: 'Available', exhibitorId: null } : b
        )
      );
    }
    notify(`Exhibitor marked as ${nextStatus}`);
  };

  const addSession = (sessionData) => {
    const newSession = {
      ...sessionData,
      id: `s-${Date.now()}`,
      expoId: sessionData.expoId || selectedExpoId,
      capacity: Number(sessionData.capacity) || 100,
      registered: Number(sessionData.registered) || 0,
    };
    setSessions((prev) => [...prev, newSession]);
    notify(`Session "${newSession.title}" scheduled`);
  };

  const deleteSession = (sessionId) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    notify('Session removed', 'info');
  };

  const resolveTicket = (ticketId, replyText) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, status: 'Resolved', reply: replyText || t.reply || 'Resolved by organizer.' }
          : t
      )
    );
    notify('Support ticket resolved');
  };

  const value = useMemo(
    () => ({
      expos,
      selectedExpoId,
      setSelectedExpoId,
      booths,
      exhibitors,
      sessions,
      tickets,
      toast,
      notify,
      addExpo,
      updateExpo,
      deleteExpo,
      addBooth,
      updateBooth,
      assignBoothToExhibitor,
      setExhibitorStatus,
      addSession,
      deleteSession,
      resolveTicket,
    }),
    [expos, selectedExpoId, booths, exhibitors, sessions, tickets, toast]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin must be used inside AdminProvider');
  }
  return ctx;
}