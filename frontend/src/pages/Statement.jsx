import { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const Statement = () => {
    const { user } = useContext(AuthContext);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStatement = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/account/statement', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setTransactions(data.statement);
                setLoading(false);
            } catch (err) {
                setError('Failed to load account statement');
                setLoading(false);
            }
        };
        fetchStatement();
    }, [user.token]);

    return (
        <div className="dashboard-container">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 className="gradient-text" style={{ fontSize: '2.5rem' }}>Account Statement</h2>
                <p style={{ color: 'var(--text-muted)' }}>Your complete transaction history</p>
            </div>

            <div className="glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                {loading ? <div className="loader" style={{ margin: '3rem auto' }}></div> : error ? (
                    <div className="alert alert-error" style={{ margin: '2rem' }}>{error}</div>
                ) : transactions.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                        <p>No transactions found.</p>
                        <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>Make a transfer to see it here.</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Amount</th>
                                    <th>From</th>
                                    <th>To</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx) => (
                                    <tr key={tx.id}>
                                        <td style={{ color: 'var(--text-muted)', fontWeight: '500' }}>{tx.date}</td>
                                        <td>
                                            <span className={`pill ${tx.type === 'Credit' ? 'bg-credit' : 'bg-debit'}`}>
                                                {tx.type}
                                            </span>
                                        </td>
                                        <td style={{ 
                                            fontWeight: 'bold', 
                                            color: tx.type === 'Credit' ? 'var(--success)' : 'white' 
                                        }}>
                                            {tx.amount}
                                        </td>
                                        <td style={{ fontWeight: tx.from === 'You' ? '700' : '400' }}>{tx.from}</td>
                                        <td style={{ fontWeight: tx.to === 'You' ? '700' : '400' }}>{tx.to}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Statement;
