import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const [comments, setComments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [commentsRes, analyticsRes] = await Promise.all([
        fetch('http://localhost:8000/comments'),
        fetch('http://localhost:8000/analytics')
      ]);
      
      if (commentsRes.ok) {
        setComments(await commentsRes.json());
      }
      if (analyticsRes.ok) {
        setAnalytics(await analyticsRes.json());
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-brand-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  // Prepare data for Pie Chart
  const pieData = analytics ? [
    { name: 'Approved', value: analytics.safe_count },
    { name: 'Rejected', value: analytics.toxic_count }
  ] : [];
  const pieColors = ['#10b981', '#ef4444'];

  // Prepare data for Bar Chart (Count of dominant labels)
  const labelCounts = {}
  comments.forEach(c => {
    labelCounts[c.dominant_label] = (labelCounts[c.dominant_label] || 0) + 1;
  });
  const barData = Object.keys(labelCounts).map(key => ({
    name: key,
    count: labelCounts[key]
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Moderation Dashboard</h1>
          <p className="text-slate-500 mt-1">Real-time overview of content moderation AI decisions.</p>
        </div>
        <button 
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh Data
        </button>
      </div>

      {/* Analytics Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Total Comments</div>
            <div className="mt-2 text-3xl font-black text-slate-900">{analytics.total_comments}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden">
            <div className="text-sm font-semibold text-emerald-600 uppercase tracking-wide">Safe (Approved)</div>
            <div className="mt-2 text-3xl font-black text-slate-900">{analytics.safe_count}</div>
            <div className="absolute right-0 bottom-0 w-16 h-16 bg-emerald-50 rounded-tl-full blur-xl -mr-4 -mb-4"></div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden">
            <div className="text-sm font-semibold text-red-600 uppercase tracking-wide">Toxic (Rejected)</div>
            <div className="mt-2 text-3xl font-black text-slate-900">{analytics.toxic_count}</div>
            <div className="absolute right-0 bottom-0 w-16 h-16 bg-red-50 rounded-tl-full blur-xl -mr-4 -mb-4"></div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="text-sm font-semibold text-amber-600 uppercase tracking-wide">Avg Toxicity</div>
            <div className="mt-2 text-3xl font-black text-slate-900">{(analytics.avg_toxicity * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="text-sm font-semibold text-brand-600 uppercase tracking-wide">Common Label</div>
            <div className="mt-2 text-2xl font-bold text-slate-900 capitalize truncate">{analytics.most_common_label}</div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 lg:col-span-1">
           <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">Approval Ratio</h3>
           <div className="h-64">
              {pieData.length > 0 && pieData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
              )}
           </div>
           {pieData.length > 0 && pieData.some(d => d.value > 0) && (
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2 text-sm"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> Approved</div>
                <div className="flex items-center gap-2 text-sm"><span className="w-3 h-3 rounded-full bg-red-500"></span> Rejected</div>
              </div>
           )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 lg:col-span-2">
           <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">Dominant Toxicity Labels</h3>
           <div className="h-64">
              {barData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0"/>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 12}} allowDecimals={false} />
                    <RechartsTooltip cursor={{fill: '#F1F5F9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}/>
                    <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
              )}
           </div>
        </div>
      </div>

      {/* Moderation Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="text-lg font-bold text-slate-800">All Comments Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <th className="px-6 py-4 font-semibold">Comment</th>
                <th className="px-6 py-4 font-semibold">Date & Time</th>
                <th className="px-6 py-4 font-semibold text-center">Score</th>
                <th className="px-6 py-4 font-semibold text-center">Label</th>
                <th className="px-6 py-4 font-semibold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {comments.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">No comments logged yet.</td>
                </tr>
              ) : (
                comments.map((comment) => {
                  const isRejected = comment.status === 'rejected';
                  return (
                    <tr key={comment.id} className={`hover:bg-slate-50 transition-colors ${isRejected ? 'bg-red-50/30' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-2">
                           <div className={`mt-1 flex-shrink-0 w-2 h-2 rounded-full ${isRejected ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
                           <p className={`text-sm ${isRejected ? 'text-red-900 font-medium' : 'text-slate-800'}`}>{comment.text}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(comment.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-sm font-mono ${isRejected ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                          {(comment.toxicity_score * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {comment.dominant_label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          isRejected ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {isRejected ? 'Rejected' : 'Approved'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
};

export default Dashboard;
