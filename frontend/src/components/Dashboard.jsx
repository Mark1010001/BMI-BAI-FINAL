import React, { useState } from 'react';
import Charts from './Charts';
import { LogOut, Sun, Moon, Trash2 } from 'lucide-react';

const Dashboard = ({ data, userResults, userMetrics, onLogout, onDeleteAccount, isLightMode, toggleTheme, activeStandard, isGuest }) => {
  const [activeTab, setActiveTab] = useState('BMI DISTRIBUTION');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deleting, setDeleting] = useState(false);
  const handleConfirmDelete = async () => {
    if (deleteInput !== 'DELETE') return;
    setDeleting(true);
    await onDeleteAccount();
    setDeleting(false);
  };

  const { patterns, chart_data } = data;

  const CATEGORY_COLORS = {
    "Underweight": "var(--color-underweight)",
    "Normal": "var(--color-normal)",
    "Overweight": "var(--color-overweight)",
    "Obese": "var(--color-obese)",
  };

  const tabs = [
    "BMI DISTRIBUTION",
    "BAI DISTRIBUTION",
    "AVG BMI BY AGE",
    "AGE VS BMI + TREND",
    "RISK DISPARITY",
  ];

  const categories = ["Underweight", "Normal", "Overweight", "Obese"];

  return (
    <div className="flex-1 p-8 flex flex-col gap-10 overflow-y-auto custom-scrollbar bg-bg-main transition-colors duration-300">
      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-text-header tracking-tight">Population Patterns Dashboard</h2>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-border-dim bg-bg-card text-text-muted hover:text-brand hover:border-brand/30 transition-all active:scale-95"
            title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
          >
            {isLightMode ? <Moon size={16} strokeWidth={2.5} /> : <Sun size={16} strokeWidth={2.5} />}
          </button>
          {!isGuest && (
            <button
              onClick={() => { setShowDeleteModal(true); setDeleteInput(''); }}
              className="p-2 rounded-lg border border-border-dim bg-bg-card text-text-muted hover:text-[#E24B4A] hover:border-[#E24B4A]/30 transition-all active:scale-95"
              title="Delete Account"
            >
              <Trash2 size={16} strokeWidth={2.5} />
            </button>
          )}
          <button
            onClick={onLogout}
            className="p-2 rounded-lg border border-border-dim bg-bg-card text-text-muted hover:text-[#E24B4A] hover:border-[#E24B4A]/30 transition-all active:scale-95"
            title="Sign Out"
          >
            <LogOut size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: 'Users', value: patterns.total_users },
          { label: 'Avg BMI', value: patterns.overall_avg_bmi },
          { label: 'Avg BAI', value: `${patterns.overall_avg_bai}%` },
          { label: 'Std Dev', value: patterns.bmi_std },
          { label: 'BMI=BAI Agree', value: `${Math.round(patterns.agreement_count / patterns.total_users * 100)}%`, brand: true },
        ].map((kpi, i) => (
          <div key={i} className={`metric-card flex flex-col items-center justify-center ${kpi.brand ? 'border-brand/30' : ''} transition-colors duration-300`}>
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3">{kpi.label}</p>
            <p className={`text-4xl font-bold tracking-tight ${kpi.brand ? 'text-brand' : 'text-text-header'}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Category Breakdown */}
      <div>
        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-6">Risk Category Breakdown (BMI Standard)</p>
        <div className="flex flex-col gap-8">
          <div className="grid grid-cols-4 gap-8">
            {categories.map(cat => {
              const count = patterns.category_counts[cat] || 0;
              const pct = Math.round((count / patterns.total_users) * 100);
              return (
                <div key={cat} className="flex flex-col items-center">
                  <p className="text-[10px] font-bold text-text-dim uppercase mb-2">{cat}</p>
                  <p className="text-3xl font-bold mb-1" style={{ color: CATEGORY_COLORS[cat] }}>{count}</p>
                  <p className="text-[10px] font-bold text-text-dim">{pct}%</p>
                </div>
              );
            })}
          </div>

          {/* Multi-segmented Progress Bar */}
          <div className="h-2 w-full flex rounded-full overflow-hidden bg-bg-input">
            {categories.map(cat => {
              const count = patterns.category_counts[cat] || 0;
              const pct = (count / patterns.total_users) * 100;
              return (
                <div
                  key={cat}
                  style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[cat] }}
                  className="h-full"
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Tabs and Charts */}
      <div className="flex flex-col gap-6">
        <div className="flex gap-10 border-b border-border-dim">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-[11px] font-bold tracking-widest transition-all relative ${activeTab === tab ? 'text-text-header' : 'text-text-dim hover:text-text-muted'
                }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-brand shadow-[0_0_8px_rgba(217,255,0,0.5)]"></div>
              )}
            </button>
          ))}
        </div>

        <div className="min-h-[400px]">
          <Charts
            activeTab={activeTab}
            patterns={patterns}
            chartData={chart_data}
            userResults={userResults}
            userMetrics={userMetrics}
            isLightMode={isLightMode}
            activeStandard={activeStandard}
          />
        </div>
      </div>

      {/* ── Delete Account Confirmation Modal ── */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-bg-card border border-border-dim rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-text-header">Delete Account</h3>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-widest">
                Type <span className="text-[#E24B4A] font-mono">DELETE</span> to confirm
              </label>
              <input
                type="text"
                value={deleteInput}
                onChange={(e) => setDeleteInput(e.target.value)}
                placeholder="DELETE"
                className="w-full px-4 py-2.5 rounded-lg border border-border-dim bg-bg-main text-text-header text-sm font-mono placeholder:text-text-muted/40 focus:outline-none focus:border-[#E24B4A]/50 transition-colors"
                autoFocus
              />
            </div>

            <div className="flex gap-3 pt-1">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-lg border border-border-dim bg-bg-main text-text-muted text-sm font-semibold hover:border-brand/30 hover:text-brand transition-all active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={deleteInput !== 'DELETE' || deleting}
                className="flex-1 py-2.5 rounded-lg border border-[#E24B4A]/40 bg-[#E24B4A]/10 text-[#E24B4A] text-sm font-semibold hover:bg-[#E24B4A]/20 transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {deleting ? 'Deleting…' : 'Delete My Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;