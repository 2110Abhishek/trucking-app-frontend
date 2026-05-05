import React from 'react';

const ELDLog = ({ logs, date }) => {
  const statuses = ['off_duty', 'sleeper_berth', 'driving', 'on_duty'];
  
  const width = 1000;
  const height = 300;
  const margin = { top: 50, right: 80, bottom: 40, left: 150 };
  
  const graphWidth = width - margin.left - margin.right;
  const graphHeight = height - margin.top - margin.bottom;
  const rowHeight = graphHeight / 4;

  const getRowY = (status) => {
    return margin.top + statuses.indexOf(status) * rowHeight + rowHeight / 2;
  };

  const getX = (hour) => {
    return margin.left + (hour / 24) * graphWidth;
  };

  // Convert ISO logs to segments on this specific date
  const dateStr = new Date(date).toISOString().split('T')[0];
  
  const processDaySegments = () => {
    const segments = [];
    logs.forEach(log => {
      // These logs are already filtered for the specific day by the parent component
      segments.push(log);
    });
    return segments;
  };

  const daySegments = processDaySegments();

  const totals = daySegments.reduce((acc, log) => {
    acc[log.status] = (acc[log.status] || 0) + log.duration;
    return acc;
  }, {});

  const formatDuration = (hours) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}:${m.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white p-8 border-2 border-slate-900 mb-12 font-mono overflow-x-auto min-w-[1050px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex justify-between items-start border-b-4 border-slate-900 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tighter">DRIVER'S DAILY LOG</h2>
          <div className="flex gap-4 mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <span>Date: <span className="text-slate-900">{date}</span></span>
            <span>Driver ID: <span className="text-slate-900">7749-TX</span></span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Hours</div>
          <div className="text-3xl font-black text-slate-900">24.0</div>
        </div>
      </div>

      <div className="relative bg-white border border-slate-200">
        <svg width={width} height={height} className="mx-auto select-none overflow-visible">
          {/* Main Container */}
          <rect x={margin.left} y={margin.top} width={graphWidth} height={graphHeight} fill="#fff" stroke="#000" strokeWidth="2" />
          
          {/* Horizontal Row Dividers */}
          {statuses.map((status, i) => {
            const y = margin.top + i * rowHeight;
            const label = {
              'off_duty': 'OFF DUTY',
              'sleeper_berth': 'SLEEPER',
              'driving': 'DRIVING',
              'on_duty': 'ON DUTY'
            }[status];

            return (
              <g key={status}>
                <text x={10} y={y + rowHeight/2 + 4} className="text-[11px] font-black fill-slate-800">{label}</text>
                <line x1={margin.left} y1={y} x2={width - margin.right} y2={y} stroke="#000" strokeWidth="1" strokeOpacity="0.1" />
                
                {/* Total Column */}
                <rect x={width - margin.right} y={y} width={70} height={rowHeight} fill="#fcfcfc" stroke="#000" strokeWidth="1" />
                <text x={width - margin.right + 35} y={y + rowHeight/2 + 5} textAnchor="middle" className="text-xs font-black fill-slate-900">
                  {formatDuration(totals[status] || 0)}
                </text>
              </g>
            );
          })}
          
          <text x={width - margin.right + 35} y={margin.top - 15} textAnchor="middle" className="text-[10px] font-bold fill-slate-400">TOTAL</text>

          {/* Hour Grid Lines */}
          {[...Array(25)].map((_, hour) => {
            const x = getX(hour);
            const isMajor = hour % 2 === 0;
            const isNoon = hour === 12;
            const isMidnight = hour === 0 || hour === 24;
            
            return (
              <g key={`h-${hour}`}>
                <line x1={x} y1={margin.top} x2={x} y2={margin.top + graphHeight} stroke="#000" strokeWidth={isMajor ? 1 : 0.2} strokeOpacity={isMajor ? 0.2 : 0.5} />
                <text x={x} y={margin.top - 10} textAnchor="middle" className={`text-[10px] font-black ${isNoon || isMidnight ? 'fill-black' : 'fill-slate-400'}`}>
                  {isMidnight ? 'MID' : isNoon ? 'NOON' : hour}
                </text>
                
                {/* Quarter-hour ticks */}
                {hour < 24 && [0.25, 0.5, 0.75].map(offset => (
                  <line key={offset} x1={getX(hour + offset)} y1={margin.top} x2={getX(hour + offset)} y2={margin.top + 10} stroke="#000" strokeWidth="0.5" strokeOpacity="0.2" />
                ))}
              </g>
            );
          })}

          {/* DUTY STATUS GRAPH - SHARP VERTICAL TRANSITIONS */}
          <g>
            {daySegments.map((segment, index) => {
              const y = getRowY(segment.status);
              const x1 = getX(segment.start_hour);
              const x2 = getX(segment.end_hour);

              return (
                <g key={`seg-${index}`}>
                  {/* Horizontal Duty Line */}
                  <line x1={x1} y1={y} x2={x2} y2={y} stroke="#000" strokeWidth="4" strokeLinecap="square" />
                  
                  {/* Strict Vertical Drop-line to next status */}
                  {index < daySegments.length - 1 && (
                    <line 
                      x1={x2} 
                      y1={y} 
                      x2={x2} 
                      y2={getRowY(daySegments[index + 1].status)} 
                      stroke="#000" 
                      strokeWidth="2" 
                    />
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-8 text-[10px] font-bold uppercase tracking-widest text-slate-500">
        <div className="border-t-2 border-slate-900 pt-2">Carrier Name & Address</div>
        <div className="border-t-2 border-slate-900 pt-2 text-right">Main Office Address</div>
      </div>
    </div>
  );
};

export default ELDLog;
