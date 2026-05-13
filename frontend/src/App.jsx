import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import FloatingAICoach from './components/FloatingAICoach';

const API_BASE = 'http://localhost:8000/api';

const DEFAULT_METRICS = { gender: '', age: '', weight: '', height: '', hip_cm: '', waist_cm: '' };

function getUserKey(token) {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub || null;
  } catch { return null; }
}

function loadUserState(token) {
  const key = getUserKey(token);
  if (!key || key === 'guest') return { metrics: DEFAULT_METRICS, activeStandard: '' };
  try {
    const saved = localStorage.getItem(`userState:${key}`);
    if (saved) return JSON.parse(saved);
  } catch {}
  return { metrics: DEFAULT_METRICS, activeStandard: '' };
}

function saveUserState(token, metrics, activeStandard) {
  const key = getUserKey(token);
  if (!key || key === 'guest') return;
  localStorage.setItem(`userState:${key}`, JSON.stringify({ metrics, activeStandard }));
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLightMode, setIsLightMode] = useState(localStorage.getItem('theme') === 'light');

  const initialState = loadUserState(localStorage.getItem('token'));
  const [activeStandard, setActiveStandard] = useState(initialState.activeStandard);
  const [populationData, setPopulationData] = useState(null);
  const [userResults, setUserResults] = useState(null);
  const [metrics, setMetrics] = useState(initialState.metrics);

  const fetchPopulationData = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${API_BASE}/data`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPopulationData(response.data);
    } catch (error) {
      console.error('Error fetching population data:', error);
      if (error.response?.status === 401) handleLogout();
    }
  };

  const calculateMetrics = async (currentMetrics, currentStandard) => {
    if (!token) return;
    try {
      const response = await axios.post(`${API_BASE}/calculate`, {
        ...currentMetrics,
        active_standard: currentStandard
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserResults(response.data);
    } catch (error) {
      console.error('Error calculating metrics:', error);
      if (error.response?.status === 401) handleLogout();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setPopulationData(null);
    setUserResults(null);
    setActiveStandard('');
    setMetrics(DEFAULT_METRICS);
  };

  const handleDeleteAccount = async () => {
    try {
      const key = getUserKey(token);
      await axios.delete(`${API_BASE}/user/delete`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Clear persisted state for this specific user
      if (key) localStorage.removeItem(`userState:${key}`);
    } catch (error) {
      console.error('Delete account error:', error);
    } finally {
      // Always clear local state
      handleLogout();
    }
  };

  const handleLoginSuccess = (t) => {
    const saved = loadUserState(t);
    setToken(t);
    setUserResults(null);
    setPopulationData(null);
    setActiveStandard(saved.activeStandard);
    setMetrics(saved.metrics);
  };

  useEffect(() => {
    if (token) fetchPopulationData();
  }, [token]);

  useEffect(() => {
    if (token && metrics.gender && metrics.age && metrics.weight && metrics.height && metrics.hip_cm && activeStandard) {
      calculateMetrics(metrics, activeStandard);
    }
  }, [metrics, activeStandard, token]);

  // Persist user metrics and standard on every change
  useEffect(() => {
    if (token) saveUserState(token, metrics, activeStandard);
  }, [metrics, activeStandard, token]);

  const toggleTheme = () => {
    const newMode = !isLightMode;
    setIsLightMode(newMode);
    localStorage.setItem('theme', newMode ? 'light' : 'dark');
  };

  if (!token) {
    return (
      <div className={isLightMode ? 'light' : ''}>
        <Login onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  return (
    <div className={`flex h-screen bg-bg-main overflow-hidden font-sans transition-colors duration-500 ${isLightMode ? 'light' : ''}`}>
      <Sidebar
        metrics={metrics}
        setMetrics={setMetrics}
        results={userResults}
        activeStandard={activeStandard}
        setActiveStandard={setActiveStandard}
      />
      <main className="flex-1 overflow-y-auto custom-scrollbar bg-bg-main">
        <FloatingAICoach metrics={metrics} results={userResults} />
        {populationData && (
          <Dashboard
            data={populationData}
            userResults={userResults}
            userMetrics={metrics}
            onLogout={handleLogout}
            onDeleteAccount={handleDeleteAccount}
            isLightMode={isLightMode}
            toggleTheme={toggleTheme}
            activeStandard={activeStandard}
            isGuest={getUserKey(token) === 'guest'}
          />
        )}
      </main>
    </div>
  );
}

export default App;