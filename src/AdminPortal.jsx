import React, { useState, useEffect } from 'react';
import { requireSupabase } from './lib/supabase';

function AdminPortal({ hackathons, setHackathons, onLogout, refreshHackathons }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [registrations, setRegistrations] = useState([]);
  const [reports, setReports] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  
  // New Hackathon Form State
  const [newHack, setNewHack] = useState({ name: '', organizer: '', date: '', deadline: '', mode: 'Online', prize: '', tags: '' });
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const client = requireSupabase();
        const [{ data: registrations, error: registrationsError }, { data: tickets, error: ticketsError }, { data: news, error: newsError }] = await Promise.all([
          client.from('hackathon_registrations').select('*, profiles!hackathon_registrations_student_id_fkey(full_name,email), hackathons(name)').order('created_at', { ascending: false }),
          client.from('support_tickets').select('*, profiles!support_tickets_reporter_id_fkey(email), hackathons(name)').order('created_at', { ascending: false }),
          client.from('announcements').select('*').order('created_at', { ascending: false }),
        ]);
        if (registrationsError) throw registrationsError;
        if (ticketsError) throw ticketsError;
        if (newsError) throw newsError;
        setRegistrations((registrations || []).map((item) => ({ ...item, name: item.profiles?.full_name, email: item.profiles?.email, hackathon: item.hackathons?.name, role: item.team_role, type: item.registration_type })));
        setReports((tickets || []).map((item) => ({ ...item, email: item.profiles?.email, hackathon: item.hackathons?.name, issueType: item.issue_type, createdAt: new Date(item.created_at).toLocaleString(), status: item.status === 'resolved' ? 'Resolved' : 'Open' })));
        setAnnouncements((news || []).map((item) => ({ ...item, date: new Date(item.created_at).toLocaleString() })));
      } catch (error) { console.error('Admin data load error:', error); }
    };
    loadAdminData();
  }, [activeTab]);

  const handleAddHackathon = async (e) => {
    e.preventDefault();
    if (!newHack.name || !newHack.date || !newHack.deadline) {
      alert("Please fill required fields");
      return;
    }
    
    const hackToAdd = {
      name: newHack.name,
      organizer: newHack.organizer,
      event_date: newHack.date,
      deadline: newHack.deadline,
      mode: newHack.mode,
      prize: newHack.prize,
      tags: newHack.tags.split(',').map(t => t.trim()),
    };
    
    try {
      const { error } = await requireSupabase().from('hackathons').insert(hackToAdd);
      if (error) throw error;
      await refreshHackathons();
      setNewHack({ name: '', organizer: '', date: '', deadline: '', mode: 'Online', prize: '', tags: '' });
    } catch (error) { alert(error.message || 'Hackathon add nahi ho paya.'); }
  };

  const updateRegistration = async (id, field, value) => {
    const column = field === 'tableNumber' ? 'table_number' : field === 'couponStatus' ? 'coupon_status' : field;
    try {
      const { error } = await requireSupabase().from('hackathon_registrations').update({ [column]: value }).eq('id', id);
      if (error) throw error;
      setRegistrations((current) => current.map((r) => r.id === id ? { ...r, [field]: value } : r));
    } catch (error) { alert(error.message || 'Registration update nahi ho paaya.'); }
  };

  const resolveReport = async (id) => {
    try {
      const { error } = await requireSupabase().from('support_tickets').update({ status: 'resolved', resolved_at: new Date().toISOString() }).eq('id', id);
      if (error) throw error;
      setReports((current) => current.map((r) => r.id === id ? { ...r, status: 'Resolved' } : r));
    } catch (error) { alert(error.message || 'Ticket resolve nahi ho paaya.'); }
  };

  const addAnnouncement = async (e) => {
    e.preventDefault();
    if(!newAnnouncement.title || !newAnnouncement.content) return;
    try {
      const { data, error } = await requireSupabase().from('announcements').insert(newAnnouncement).select().single();
      if (error) throw error;
      setAnnouncements((current) => [{ ...data, date: new Date(data.created_at).toLocaleString() }, ...current]);
      setNewAnnouncement({ title: '', content: '' });
    } catch (error) { alert(error.message || 'Announcement publish nahi hua.'); }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#F3F4F6', fontFamily: "'Inter', sans-serif" }}>
      
      {/* Sidebar */}
      <aside style={{ width: '280px', background: '#111827', color: 'white', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '2rem 1.5rem', borderBottom: '1px solid #374151' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>StudentOS</h2>
          <span style={{ color: '#9CA3AF', fontSize: '0.85rem' }}>Admin Control Panel</span>
        </div>
        
        <nav style={{ flex: 1, padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto' }}>
          <button onClick={() => setActiveTab('dashboard')} style={{ textAlign: 'left', padding: '1rem', borderRadius: '8px', border: 'none', background: activeTab === 'dashboard' ? '#4F46E5' : 'transparent', color: activeTab === 'dashboard' ? 'white' : '#D1D5DB', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>📊 Dashboard</button>
          <button onClick={() => setActiveTab('hackathons')} style={{ textAlign: 'left', padding: '1rem', borderRadius: '8px', border: 'none', background: activeTab === 'hackathons' ? '#4F46E5' : 'transparent', color: activeTab === 'hackathons' ? 'white' : '#D1D5DB', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>🏆 Manage Hackathons</button>
          <button onClick={() => setActiveTab('registrations')} style={{ textAlign: 'left', padding: '1rem', borderRadius: '8px', border: 'none', background: activeTab === 'registrations' ? '#4F46E5' : 'transparent', color: activeTab === 'registrations' ? 'white' : '#D1D5DB', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>👥 Registrations & Desk</button>
          <button onClick={() => setActiveTab('tickets')} style={{ textAlign: 'left', padding: '1rem', borderRadius: '8px', border: 'none', background: activeTab === 'tickets' ? '#4F46E5' : 'transparent', color: activeTab === 'tickets' ? 'white' : '#D1D5DB', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>🎧 Support Tickets</button>
          <button onClick={() => setActiveTab('announcements')} style={{ textAlign: 'left', padding: '1rem', borderRadius: '8px', border: 'none', background: activeTab === 'announcements' ? '#4F46E5' : 'transparent', color: activeTab === 'announcements' ? 'white' : '#D1D5DB', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}>📢 Announcements</button>
        </nav>
        
        <div style={{ padding: '1.5rem' }}>
          <button onClick={onLogout} style={{ width: '100%', padding: '1rem', background: '#EF4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>🚪 Logout</button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflowY: 'auto', color: '#111827' }}>
        <header style={{ background: 'white', padding: '1.5rem 3rem', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#111827' }}>
            {activeTab === 'dashboard' && 'Admin Overview'}
            {activeTab === 'hackathons' && 'Hackathon Management'}
            {activeTab === 'registrations' && 'Help Desk & Allocation'}
            {activeTab === 'tickets' && 'Support Tickets'}
            {activeTab === 'announcements' && 'Broadcast Announcements'}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ background: '#E0E7FF', color: '#4F46E5', padding: '0.5rem 1rem', borderRadius: '20px', fontWeight: 'bold', fontSize: '0.9rem' }}>Admin Logged In</span>
          </div>
        </header>

        <div style={{ padding: '3rem' }}>
          
          {activeTab === 'dashboard' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem', marginBottom: '3rem' }}>
                <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderTop: '4px solid #4F46E5' }}>
                  <p style={{ margin: '0 0 0.5rem 0', color: '#6B7280', fontWeight: 600 }}>Active Hackathons</p>
                  <h2 style={{ margin: 0, fontSize: '2.5rem', color: '#111827' }}>{hackathons.length}</h2>
                </div>
                <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderTop: '4px solid #10B981' }}>
                  <p style={{ margin: '0 0 0.5rem 0', color: '#6B7280', fontWeight: 600 }}>Total Registrations</p>
                  <h2 style={{ margin: 0, fontSize: '2.5rem', color: '#111827' }}>{registrations.length}</h2>
                </div>
                <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderTop: '4px solid #EF4444' }}>
                  <p style={{ margin: '0 0 0.5rem 0', color: '#6B7280', fontWeight: 600 }}>Open Tickets</p>
                  <h2 style={{ margin: 0, fontSize: '2.5rem', color: '#111827' }}>{reports.filter(r => r.status !== 'Resolved').length}</h2>
                </div>
                <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderTop: '4px solid #F59E0B' }}>
                  <p style={{ margin: '0 0 0.5rem 0', color: '#6B7280', fontWeight: 600 }}>System Status</p>
                  <h2 style={{ margin: 0, fontSize: '2.5rem', color: '#111827' }}>Online</h2>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'hackathons' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div style={{ background: 'white', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h2 style={{ marginTop: 0, marginBottom: '2rem' }}>Create New Hackathon</h2>
                <form onSubmit={handleAddHackathon} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Hackathon Name *</label>
                    <input required value={newHack.name} onChange={e => setNewHack({...newHack, name: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }} placeholder="e.g. CodeFest 2026" />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Organizer</label>
                    <input value={newHack.organizer} onChange={e => setNewHack({...newHack, organizer: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }} placeholder="e.g. Google Developer Group" />
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Event Date *</label>
                      <input required value={newHack.date} onChange={e => setNewHack({...newHack, date: e.target.value})} placeholder="15 Sep 2026" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Deadline *</label>
                      <input required value={newHack.deadline} onChange={e => setNewHack({...newHack, deadline: e.target.value})} placeholder="05 Sep 2026" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Mode</label>
                      <select value={newHack.mode} onChange={e => setNewHack({...newHack, mode: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }}>
                        <option>Online</option>
                        <option>Offline</option>
                        <option>Hybrid</option>
                      </select>
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Prize Pool</label>
                      <input value={newHack.prize} onChange={e => setNewHack({...newHack, prize: e.target.value})} placeholder="₹1,00,000" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }} />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Tags (comma separated)</label>
                    <input value={newHack.tags} onChange={e => setNewHack({...newHack, tags: e.target.value})} placeholder="AI, Web, Innovation" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }} />
                  </div>
                  <button type="submit" style={{ background: '#4F46E5', color: 'white', padding: '1rem', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', marginTop: '1rem', fontSize: '1rem' }}>
                    + Publish Hackathon
                  </button>
                </form>
              </div>

              <div style={{ background: 'white', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', maxHeight: '75vh', overflowY: 'auto' }}>
                <h2 style={{ marginTop: 0, marginBottom: '2rem' }}>All Hackathons</h2>
                {hackathons.map(hack => (
                  <div key={hack.id} style={{ padding: '1.5rem', border: '1px solid #E5E7EB', borderRadius: '8px', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ margin: 0, color: '#1F2937' }}>{hack.name}</h3>
                      <span style={{ background: '#E0E7FF', color: '#4F46E5', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>{hack.mode}</span>
                    </div>
                    <div style={{ fontSize: '0.95rem', color: '#4B5563', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <div><strong style={{ color: '#111827' }}>Organizer:</strong> {hack.organizer}</div>
                      <div><strong style={{ color: '#111827' }}>Date:</strong> {hack.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'registrations' && (
            <div style={{ background: 'white', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
              <h2 style={{ margin: 0, marginBottom: '2rem' }}>Participant Desk & Allocation</h2>
              
              {registrations.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 0', color: '#6B7280' }}>
                  <h3>No Registrations Found</h3>
                </div>
              ) : (
                <div style={{ overflowX: 'auto', border: '1px solid #E5E7EB', borderRadius: '8px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#F9FAFB', borderBottom: '2px solid #E5E7EB' }}>
                        <th style={{ padding: '1rem' }}>Participant</th>
                        <th style={{ padding: '1rem' }}>Hackathon / Team</th>
                        <th style={{ padding: '1rem' }}>Table Number</th>
                        <th style={{ padding: '1rem' }}>Food Coupon</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.map((reg) => (
                        <tr key={reg.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: 600 }}>{reg.name}</div>
                            <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>{reg.email}</div>
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <div>{reg.hackathon || 'N/A'}</div>
                            <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>Team: {reg.teamName}</div>
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <input 
                              type="text" 
                              value={reg.tableNumber || ''} 
                              onChange={(e) => updateRegistration(reg.id, 'tableNumber', e.target.value)}
                              placeholder="e.g. T-12"
                              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #D1D5DB', width: '100px', color: '#111827', backgroundColor: '#FFFFFF' }}
                            />
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <select 
                              value={reg.couponStatus || 'Pending'} 
                              onChange={(e) => updateRegistration(reg.id, 'couponStatus', e.target.value)}
                              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }}
                            >
                              <option>Pending</option>
                              <option>Approved</option>
                              <option>Collected</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'tickets' && (
            <div style={{ background: 'white', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
              <h2 style={{ margin: 0, marginBottom: '2rem' }}>Support Tickets</h2>
              {reports.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem 0', color: '#6B7280' }}>
                  <h3>No Issues Reported</h3>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {reports.map((report) => (
                    <div key={report.id} style={{ padding: '1.5rem', border: '1px solid #E5E7EB', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                          <span style={{ background: report.status === 'Resolved' ? '#DEF7EC' : '#FEE2E2', color: report.status === 'Resolved' ? '#03543F' : '#991B1B', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600 }}>{report.status || 'Open'}</span>
                          <h3 style={{ margin: 0 }}>{report.issueType}</h3>
                        </div>
                        <p style={{ margin: '0 0 1rem 0', color: '#4B5563' }}>{report.description}</p>
                        <div style={{ fontSize: '0.85rem', color: '#6B7280' }}>
                          Reported by: <strong>{report.email}</strong> at {report.createdAt}
                        </div>
                      </div>
                      {report.status !== 'Resolved' && (
                        <button onClick={() => resolveReport(report.id)} style={{ background: '#10B981', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Mark Resolved</button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'announcements' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div style={{ background: 'white', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h2 style={{ marginTop: 0, marginBottom: '2rem' }}>New Announcement</h2>
                <form onSubmit={addAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Title</label>
                    <input required value={newAnnouncement.title} onChange={e => setNewAnnouncement({...newAnnouncement, title: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF' }} placeholder="e.g. Venue Change" />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>Message</label>
                    <textarea required value={newAnnouncement.content} onChange={e => setNewAnnouncement({...newAnnouncement, content: e.target.value})} rows="5" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #D1D5DB', color: '#111827', backgroundColor: '#FFFFFF', fontFamily: 'inherit' }} placeholder="Enter announcement details..." />
                  </div>
                  <button type="submit" style={{ background: '#4F46E5', color: 'white', padding: '1rem', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', marginTop: '1rem', fontSize: '1rem' }}>
                    Publish Announcement
                  </button>
                </form>
              </div>

              <div style={{ background: 'white', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', maxHeight: '75vh', overflowY: 'auto' }}>
                <h2 style={{ marginTop: 0, marginBottom: '2rem' }}>Past Announcements</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {announcements.map(ann => (
                    <div key={ann.id} style={{ padding: '1.5rem', border: '1px solid #E5E7EB', borderRadius: '8px', borderLeft: '4px solid #4F46E5' }}>
                      <h3 style={{ margin: '0 0 0.5rem 0', color: '#111827' }}>{ann.title}</h3>
                      <p style={{ margin: '0 0 1rem 0', color: '#4B5563', lineHeight: 1.5 }}>{ann.content}</p>
                      <small style={{ color: '#9CA3AF' }}>{ann.date}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default AdminPortal;
