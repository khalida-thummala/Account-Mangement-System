import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    });
    const [loading, setLoading] = useState(false);

    // Refresh balance periodically or when navigating
    const fetchBalance = async () => {
        if (!user || (!user.token && !localStorage.getItem('token'))) return;
        try {
            const token = user.token || localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/account/balance', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(prev => {
                const updated = { ...prev, balance: data.balance };
                localStorage.setItem('user', JSON.stringify(updated));
                return updated;
            });
        } catch (error) {
            console.error("Failed to fetch balance", error);
        }
    };

    const login = async (email, password) => {
        setLoading(true);
        try {
            const { data } = await axios.post('http://localhost:5000/api/auth/login', { email, password });
            setUser(data);
            localStorage.setItem('user', JSON.stringify(data));
            localStorage.setItem('token', data.token);
            setLoading(false);
            return { success: true };
        } catch (error) {
            setLoading(false);
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const signup = async (name, email, password) => {
        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/auth/signup', { name, email, password });
            setLoading(false);
            return { success: true };
        } catch (error) {
            setLoading(false);
            return { success: false, message: error.response?.data?.message || 'Signup failed' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading, fetchBalance }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
