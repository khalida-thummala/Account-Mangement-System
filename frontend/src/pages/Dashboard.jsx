import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
    const { user, fetchBalance } = useContext(AuthContext);
    const [recentTransactions, setRecentTransactions] = useState([]);

    useEffect(() => {
        fetchBalance();
        fetchRecentTransactions();
    }, []);

    const fetchRecentTransactions = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/account/statement', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            // Just get top 3 for dashboard
            setRecentTransactions(data.statement.slice(0, 3));
        } catch (error) {
            console.error('Failed to fetch transactions', error);
        }
    };

    return (
        <div className="dashboard-container">
            <h1 className="gradient-text" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                Welcome back, {user?.name}!
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>Here is what is happening with your account today.</p>

            <div className="dash-grid">
                <div className="glass-panel balance-card">
                    <h3 style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Current Balance</h3>
                    <div className="balance-amount">₹{user?.balance || 0}</div>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
                        <Link to="/transfer" className="btn btn-primary" style={{ flex: 1, maxWidth: '200px' }}>
                            Send Money
                        </Link>
                    </div>
                </div>

                <div className="glass-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3>Recent Transactions</h3>
                        <Link to="/statement" style={{ fontSize: '0.875rem', fontWeight: '500' }}>View All →</Link>
                    </div>

                    {recentTransactions.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {recentTransactions.map(tx => (
                                <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: tx.type === 'Credit' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: tx.type === 'Credit' ? 'var(--success)' : 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                            {tx.type === 'Credit' ? '↓' : '↑'}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: '500', color: 'white' }}>{tx.type === 'Credit' ? `From ` : `To `}
                                                <span style={{ color: 'var(--primary)' }}>{tx.type === 'Credit' ? tx.from : tx.to}</span>
                                            </p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{tx.date}</p>
                                        </div>
                                    </div>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: tx.type === 'Credit' ? 'var(--success)' : 'white' }}>
                                        {tx.type === 'Credit' ? '+' : '-'}{tx.amount}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                            No recent transactions found.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
