import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import './App.css';

const socket = io('http://localhost:5000');

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [role, setRole] = useState(localStorage.getItem('role'));
  const [page, setPage] = useState('login');
  const [payments, setPayments] = useState([]);
  const [amount, setAmount] = useState('');
  const [merchantId, setMerchantId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [merchants, setMerchants] = useState([]);

  useEffect(() => {
    if (token) {
      socket.emit('join', getUserIdFromToken(token));
      if (role === 'merchant') {
        fetchPayments();
      } else {
        fetchCustomerPayments();
        fetchMerchants();
      }
    }
  }, [token, role]);

  useEffect(() => {
    socket.on('newPayment', (payment) => {
      if (role === 'merchant') {
        setPayments(prev => [...prev, payment]);
      }
    });

    socket.on('paymentUpdate', (payment) => {
      if (role === 'customer') {
        setPayments(prev => prev.map(p => p._id === payment._id ? payment : p));
      }
    });

    return () => {
      socket.off('newPayment');
      socket.off('paymentUpdate');
    };
  }, [role]);

  const getUserIdFromToken = (token) => {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.id;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;
    const role = e.target.role.value;
    try {
      await axios.post('http://localhost:5000/api/auth/signup', { username, password, role });
      alert('Signup successful');
      setPage('login');
    } catch (err) {
      const message = err?.response?.data?.error || err.message || 'Signup failed';
      alert(message);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { username, password });
      setToken(res.data.token);
      setRole(res.data.role);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      setPage(res.data.role === 'customer' ? 'customer' : 'merchant');
    } catch (err) {
      const message = err?.response?.data?.error || err.message || 'Login failed';
      alert(message);
    }
  };

  const fetchPayments = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/payments/merchant', {
        headers: { Authorization: token }
      });
      setPayments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCustomerPayments = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/payments/customer', {
        headers: { Authorization: token }
      });
      setPayments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMerchants = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/merchants');
      setMerchants(res.data);
      if (!merchantId && res.data.length > 0) {
        setMerchantId(res.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendPayment = async () => {
    if (!amount || !merchantId) {
      alert('Please enter an amount and select a merchant.');
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/payments/send', { amount: parseFloat(amount), merchantId, paymentMethod }, {
        headers: { Authorization: token }
      });
      setAmount('');
      alert('Payment sent');
      fetchCustomerPayments();
    } catch (err) {
      const message = err?.response?.data?.error || err.message || 'Send payment failed';
      alert(message);
    }
  };

  const updatePayment = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/payments/${id}`, { status }, {
        headers: { Authorization: token }
      });
      fetchPayments();
    } catch (err) {
      const message = err?.response?.data?.error || err.message || 'Update failed';
      alert(message);
    }
  };

  const logout = () => {
    setToken(null);
    setRole(null);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setPage('login');
  };

  if (!token) {
    return (
      <div className="container">
        {page === 'login' ? (
          <div className="card">
            <h2>Login</h2>
            <form onSubmit={handleLogin}>
              <input type="text" name="username" placeholder="Username" required />
              <input type="password" name="password" placeholder="Password" required />
              <button type="submit">Login</button>
            </form>
            <button onClick={() => setPage('signup')}>Signup</button>
          </div>
        ) : (
          <div className="card">
            <h2>Signup</h2>
            <form onSubmit={handleSignup}>
              <input type="text" name="username" placeholder="Username" required />
              <input type="password" name="password" placeholder="Password" required />
              <select name="role" required>
                <option value="">Select Role</option>
                <option value="customer">Customer</option>
                <option value="merchant">Merchant</option>
              </select>
              <button type="submit">Signup</button>
            </form>
            <button onClick={() => setPage('login')}>Login</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container">
      <button onClick={logout} className="logout">Logout</button>
      {role === 'customer' ? (
        <div className="card">
          <h2>Customer Dashboard</h2>
          <p className="subtitle">Pick an option and send money instantly</p>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount" />
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
            <option value="wallet">Wallet</option>
            <option value="netbanking">Net Banking</option>
          </select>
          <select value={merchantId} onChange={(e) => setMerchantId(e.target.value)}>
            <option value="">Select Merchant</option>
            {merchants.map((merchant) => (
              <option key={merchant._id} value={merchant._id}>
                {merchant.username}
              </option>
            ))}
          </select>
          <button onClick={sendPayment}>Send Payment</button>
          <h3>Your Payments</h3>
          <ul>
            {payments.map(p => (
              <li key={p._id}>
                <div>
                  <strong>Amount:</strong> ${p.amount.toFixed(2)}
                </div>
                <div>
                  <strong>Merchant:</strong> {p.merchantId.username}
                </div>
                <div>
                  <strong>Method:</strong> {(p.paymentMethod || paymentMethod).toUpperCase()}
                </div>
                <span className={`status-badge status-${p.status}`}>
                  {p.status.toUpperCase()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="card">
          <h2>Merchant Dashboard</h2>
          <p className="subtitle">Review payments and update status instantly</p>
          <h3>Incoming Payments</h3>
          <ul>
            {payments.map(p => (
              <li key={p._id}>
                <div>
                  <strong>Amount:</strong> ${p.amount.toFixed(2)}
                </div>
                <div>
                  <strong>Customer:</strong> {p.customerId.username}
                </div>
                <div>
                  <span className={`status-badge status-${p.status}`}>
                    {p.status.toUpperCase()}
                  </span>
                </div>
                {p.status === 'pending' && (
                  <div className="action-row">
                    <button onClick={() => updatePayment(p._id, 'success')}>Accept</button>
                    <button onClick={() => updatePayment(p._id, 'rejected')}>Reject</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
