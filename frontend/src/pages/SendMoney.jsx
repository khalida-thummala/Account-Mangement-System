import { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const SendMoney = () => {
    const { user, fetchBalance } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(true);
    const [transferring, setTransferring] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchBalance();
        const fetchUsers = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/users', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setUsers(data);
                setLoading(false);
            } catch (err) {
                setError('Failed to load users');
                setLoading(false);
            }
        };
        fetchUsers();
    }, [user.token]);

    const handleTransfer = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!selectedUserId || !amount || amount <= 0) {
            return setError('Please enter a valid amount and select a user');
        }

        if (Number(amount) > user.balance) {
            return setError('Insufficient balance');
        }

        setTransferring(true);
        try {
            await axios.post('http://localhost:5000/api/account/transfer', 
                { receiver_id: selectedUserId, amount: Number(amount) },
                { headers: { Authorization: `Bearer ${user.token}` } }
            );
            
            setSuccess(`Successfully transferred ₹${amount}`);
            setAmount('');
            setSelectedUserId('');
            fetchBalance(); // Refresh balance
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Transfer failed');
        } finally {
            setTransferring(false);
        }
    };

    return (
        <div className="dashboard-container" style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', marginTop: '2rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h2 className="gradient-text" style={{ fontSize: '2rem' }}>Send Money</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Available Balance: <span style={{ color: 'white', fontWeight: 'bold' }}>₹{user?.balance}</span></p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                {loading ? <div className="loader" style={{ margin: '3rem auto' }}></div> : (
                    <form onSubmit={handleTransfer}>
                        <div className="form-group">
                            <label>Select Receiver</label>
                            <select 
                                value={selectedUserId} 
                                onChange={(e) => setSelectedUserId(e.target.value)}
                                required
                            >
                                <option value="" disabled>Select a user to send money to</option>
                                {users.map(u => (
                                    <option key={u.id} value={u.id}>
                                        {u.name} ({u.email})
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="form-group">
                            <label>Amount (₹)</label>
                            <input
                                type="number"
                                min="1"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="Enter amount..."
                                required
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary" 
                            disabled={transferring || users.length === 0}
                            style={{ padding: '1rem', fontSize: '1.1rem', marginTop: '1rem' }}
                        >
                            {transferring ? <div className="loader"></div> : 'Confirm Transfer'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default SendMoney;
