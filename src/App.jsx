import React, { useState, useMemo } from 'react';
import axios from 'axios';
import { 
  MapPin, Truck, Clock, Navigation, Activity, 
  Fuel, User, ShieldCheck, AlertCircle, Calendar,
  ChevronRight, Map as MapIcon, List, CheckCircle2,
  Info, History, Gauge, AlertTriangle
} from 'lucide-react';
import Map from './components/Map';
import ELDLog from './components/ELDLog';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/calculate-route/';

function App() {
  const [formData, setFormData] = useState({
    current_location: 'Los Angeles, CA',
    pickup_location: 'Las Vegas, NV',
    dropoff_location: 'New York, NY',
    cycle_used: 15.0
  });

  const [loading, setLoading] = useState(false);
  const [routeData, setRouteData] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('logs');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setRouteData(null);
    
    try {
      const response = await axios.post(API_URL, formData);
      if (response.data && response.data.logs) {
        setRouteData(response.data);
      } else {
        throw new Error('Invalid response structure');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'HOS Simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  const dailyLogs = useMemo(() => {
    if (!routeData || !Array.isArray(routeData.logs)) return {};
    const days = {};
    routeData.logs.forEach(log => {
      const start = new Date(log.start_time);
      const end = new Date(log.end_time);
      let current = new Date(start);
      while (current < end) {
        const dateStr = current.toISOString().split('T')[0];
        const nextMidnight = new Date(current);
        nextMidnight.setUTCHours(24, 0, 0, 0);
        const segmentEnd = end < nextMidnight ? end : nextMidnight;
        
        const startHour = current.getUTCHours() + current.getUTCMinutes() / 60;
        const endHourRaw = segmentEnd.getUTCHours() + segmentEnd.getUTCMinutes() / 60;
        const endHour = (segmentEnd.getUTCHours() === 0 && segmentEnd.getUTCMinutes() === 0 && current < segmentEnd) ? 24.0 : endHourRaw;
        
        if (!days[dateStr]) days[dateStr] = [];
        days[dateStr].push({
          status: log.status,
          start_hour: startHour,
          end_hour: endHour,
          duration: Math.max(0, endHour - startHour)
        });
        current = nextMidnight;
      }
    });
    return days;
  }, [routeData]);

  return (
    <div className="flex h-screen bg-slate-100 text-slate-900 font-sans overflow-hidden">
      
      {/* SIDEBAR */}
      <div className="w-80 lg:w-96 bg-slate-900 text-white shadow-2xl z-20 flex flex-col">
        <div className="p-8 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-500 rounded text-slate-900">
              <Truck size={24} strokeWidth={3} />
            </div>
            <h1 className="text-xl font-black tracking-tight">HOS ENGINE <span className="text-emerald-500">PRO</span></h1>
          </div>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Compliance Dashboard v3.1</p>
        </div>

        <div className="p-8 flex-1 overflow-y-auto space-y-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {['current_location', 'pickup_location', 'dropoff_location'].map((field) => (
                <div key={field} className="relative">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 block">{field.replace('_', ' ')}</label>
                  <input type="text" name={field} value={formData[field]} onChange={handleChange} 
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm font-bold text-white focus:ring-2 focus:ring-emerald-500 transition-all outline-none placeholder:text-slate-600" required />
                </div>
              ))}

              <div className="relative">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Starting Cycle (Used)</label>
                <div className="flex items-center gap-3">
                  <input type="number" step="0.1" name="cycle_used" value={formData.cycle_used} onChange={handleChange} 
                    className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm font-bold text-white focus:ring-2 focus:ring-emerald-500 outline-none" required />
                  <div className="text-xs font-black text-slate-600 uppercase">HRS</div>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className={`w-full py-4 rounded-lg font-black text-slate-900 shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 ${loading ? 'bg-slate-700 cursor-not-allowed text-slate-400' : 'bg-emerald-500 hover:bg-emerald-400'}`}>
              {loading ? 'SIMULATING...' : 'GENERATE AUDIT'}
            </button>
          </form>

          {error && (
            <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-lg flex items-start gap-3 text-red-400 text-xs animate-in slide-in-from-top-2">
              <AlertCircle size={16} className="shrink-0" />
              <p className="font-bold uppercase tracking-tight">{error}</p>
            </div>
          )}

          {routeData && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className={`p-5 rounded-lg border-2 ${routeData.summary.final_cycle_used > 65 ? 'bg-amber-950/20 border-amber-900/50' : 'bg-emerald-950/20 border-emerald-900/50'}`}>
                <h3 className={`text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2 ${routeData.summary.final_cycle_used > 65 ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {routeData.summary.final_cycle_used > 65 ? <AlertTriangle size={14} /> : <ShieldCheck size={14} />} 
                  {routeData.summary.final_cycle_used > 65 ? 'Cycle Warning' : 'Compliance Verified'}
                </h3>
                <div className="text-lg font-black text-white">
                  {routeData.summary.final_cycle_used > 65 ? 'Critical Cycle Usage' : 'Route Fully Compliant'}
                </div>
                <p className={`text-[10px] font-bold mt-1 ${routeData.summary.final_cycle_used > 65 ? 'text-amber-400/70' : 'text-emerald-400/70'}`}>
                  {routeData.summary.final_cycle_used > 65 ? 'Cycle hours near 70h limit. Shutdown imminent.' : '11h / 14h / 8h rules satisfied.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                  <div className="text-[10px] font-black text-slate-500 uppercase mb-1">Total Miles</div>
                  <div className="text-xl font-black text-white">{routeData.summary.total_distance_miles}</div>
                </div>
                <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                  <div className="text-[10px] font-black text-slate-500 uppercase mb-1">End Cycle</div>
                  <div className="text-xl font-black text-emerald-500">{routeData.summary.final_cycle_used}h</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MAIN VIEW */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* NAV TABS */}
        <div className="bg-white border-b-2 border-slate-200 px-10 py-6 flex justify-between items-center z-10">
          <div className="flex gap-10">
            {['logs', 'timeline', 'map'].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)} 
                className={`text-[11px] font-black uppercase tracking-[0.2em] pb-6 -mb-6 transition-all border-b-4 ${activeTab === tab ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
              >
                {tab === 'logs' ? 'Daily Logs' : tab === 'timeline' ? 'Audit Timeline' : 'Route Map'}
              </button>
            ))}
          </div>
          
          {routeData && (
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black tracking-widest uppercase">
                {Object.keys(dailyLogs).length} Trip Days
              </div>
            </div>
          )}
        </div>

        {/* VIEWPORT */}
        <div className="flex-1 overflow-y-auto p-12">
          
          {loading && (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-slate-900 border-t-emerald-500 rounded-full animate-spin" />
              <p className="text-slate-900 font-black text-xs uppercase tracking-widest">Running Compliance Matrix...</p>
            </div>
          )}

          {!routeData && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-6">
              <div className="p-10 border-4 border-dashed border-slate-200 rounded-[2.5rem]">
                <Activity size={80} strokeWidth={1.5} className="text-slate-200" />
              </div>
              <p className="font-black uppercase tracking-widest text-slate-400 text-sm">System Ready for Audit Request</p>
            </div>
          )}

          {routeData && activeTab === 'logs' && (
            <div className="space-y-12 max-w-5xl mx-auto pb-20">
              {Object.keys(dailyLogs).sort().map(date => (
                <ELDLog key={date} date={date} logs={dailyLogs[date]} />
              ))}
            </div>
          )}

          {routeData && activeTab === 'timeline' && (
            <div className="max-w-4xl mx-auto pb-20">
              <div className="bg-white border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
                <div className="p-8 bg-slate-900 text-white border-b-4 border-slate-900">
                  <h3 className="font-black uppercase tracking-widest text-xl">Regulatory Execution Path</h3>
                  <p className="text-[10px] text-emerald-500 font-black mt-1 uppercase tracking-[0.2em]">Validated Timeline</p>
                </div>
                
                <div className="divide-y-2 divide-slate-100">
                  {routeData.timeline.map((event, idx) => (
                    <div key={idx} className="p-8 flex items-start gap-10 hover:bg-slate-50 transition-all">
                      <div className="w-32 shrink-0">
                        <div className="text-lg font-black text-slate-900 tabular-nums">
                          {new Date(event.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                        </div>
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">
                          {new Date(event.time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100">
                          <div className="text-[9px] font-black text-slate-300 uppercase">Cycle Rem</div>
                          <div className={`text-xs font-black ${event.cycle_remaining < 5 ? 'text-red-500' : 'text-slate-600'}`}>
                            {event.cycle_remaining.toFixed(1)}h
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${
                            event.status === 'driving' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            event.status === 'on_duty' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-50 text-slate-500 border-slate-200'
                          }`}>
                            {event.status}
                          </span>
                          <span className="text-base font-black text-slate-900 leading-tight">{event.description}</span>
                        </div>
                        
                        {event.reason && (
                          <div className="bg-slate-50 p-4 border-l-4 border-slate-900 mt-4">
                            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                              <Info size={12} /> Compliance Reason
                            </div>
                            <div className="text-xs font-bold text-slate-700">{event.reason}</div>
                          </div>
                        )}

                        {event.location && (
                          <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-4 font-black uppercase">
                            <MapPin size={12} /> {event.location}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0 flex flex-col items-end gap-2">
                         <div className="text-[9px] font-black text-slate-300 uppercase">Mile</div>
                         <div className="text-sm font-black text-slate-900">{Math.round(event.distance_at_event)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {routeData && activeTab === 'map' && (
            <div className="h-full min-h-[700px] border-4 border-slate-900 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
               <Map 
                routeGeometry={routeData.route_geometry} 
                stops={[...routeData.stops, ...routeData.extra_markers]} 
              />
            </div>
          )}

        </div>
      </div>

    </div>
  );
}

export default App;
