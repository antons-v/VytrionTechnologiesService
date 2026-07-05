
'use client';
import { useEffect, useState } from 'react';

export default function SecurityDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/admin/security/dashboard')
            .then(res => res.json())
            .then(data => {
                setData(data);
                setLoading(false);
            });
    }, []);

    if (loading) return <div style={{ color: 'white', textAlign: 'center', padding: '100px' }}>Loading Enterprise Security Suite...</div>;

    return (
        <div style={{ padding: '2rem', backgroundColor: '#000', minHeight: '100vh', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0' }}>🛡️ Security Admin Dashboard</h1>
                        <p style={{ color: '#888' }}>Live Threat Intel & Session Management</p>
                    </div>
                    <div style={{
                        padding: '10px 20px',
                        borderRadius: '20px',
                        backgroundColor: data.summary.threatLevel === 'LOW' ? '#065f46' : '#991b1b',
                        color: '#fff',
                        fontWeight: 'bold',
                        fontSize: '0.8rem'
                    }}>
                        SYSTEM THREAT LEVEL: {data.summary.threatLevel}
                    </div>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                    <StatCard title="Total Users" value={data.summary.totalUsers} icon="👥" />
                    <StatCard title="Active Sessions" value={data.summary.activeSessions} icon="⚡" />
                    <StatCard title="Locked Accounts" value={data.summary.lockedUsers} icon="🔒" />
                    <StatCard title="Protected Routes" value="100%" icon="✅" />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                    {/* Live Alerts Table */}
                    <div style={{ backgroundColor: '#111', padding: '1.5rem', borderRadius: '12px', border: '1px solid #333' }}>
                        <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>🚨 Recent Security Alerts</h2>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #333', textAlign: 'left' }}>
                                    <th style={{ padding: '12px', color: '#888' }}>Action</th>
                                    <th style={{ padding: '12px', color: '#888' }}>User</th>
                                    <th style={{ padding: '12px', color: '#888' }}>Location</th>
                                    <th style={{ padding: '12px', color: '#888' }}>Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.alerts.map((alert: any) => (
                                    <tr key={alert.id} style={{ borderBottom: '1px solid #222' }}>
                                        <td style={{ padding: '12px', color: alert.action.includes('FAILED') ? '#fca5a5' : '#fff' }}>{alert.action}</td>
                                        <td style={{ padding: '12px' }}>{alert.user}</td>
                                        <td style={{ padding: '12px', fontSize: '0.85rem' }}>🌍 {alert.location}</td>
                                        <td style={{ padding: '12px', fontSize: '0.85rem', color: '#888' }}>{new Date(alert.time).toLocaleTimeString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Geo Stats */}
                    <div style={{ backgroundColor: '#111', padding: '1.5rem', borderRadius: '12px', border: '1px solid #333' }}>
                        <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>🌍 Top Threat Sources</h2>
                        {data.geoStats.map((geo: any) => (
                            <div key={geo.country} style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span>{geo.country || 'Unknown'}</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ height: '8px', width: '100px', backgroundColor: '#333', borderRadius: '4px' }}>
                                        <div style={{ height: '100%', width: `${Math.min(100, geo.count * 10)}%`, backgroundColor: '#4f46e5', borderRadius: '4px' }}></div>
                                    </div>
                                    <span style={{ fontSize: '0.8rem', color: '#888' }}>{geo.count}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon }: any) {
    return (
        <div style={{ backgroundColor: '#111', padding: '1.5rem', borderRadius: '12px', border: '1px solid #333', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{icon}</div>
            <div style={{ color: '#888', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}>{title}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '0.25rem' }}>{value}</div>
        </div>
    );
}
