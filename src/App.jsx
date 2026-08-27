import { useState, useEffect, useRef } from "react";

/* ─────────────── Design tokens ─────────────── */
const C = {
  bg:       "#13172a",
  surface:  "#1a1f38",
  raised:   "#1f2540",
  hover:    "#252c4a",
  border:   "rgba(110,125,240,0.13)",
  border2:  "rgba(130,145,255,0.20)",
  blue:     "#60a5fa",
  blueDim:  "rgba(96,165,250,0.11)",
  blueMid:  "rgba(96,165,250,0.20)",
  red:      "#f87171",
  redDim:   "rgba(248,113,113,0.11)",
  purple:   "#a78bfa",
  purDim:   "rgba(167,139,250,0.11)",
  green:    "#34d399",
  greenDim: "rgba(52,211,153,0.11)",
  teal:     "#2dd4bf",
  tealDim:  "rgba(45,212,191,0.11)",
  t1: "#dde3f5",
  t2: "#6b7a9e",
  t3: "#38435e",
};
const R    = 10;
const mono = "'IBM Plex Mono','Fira Mono',monospace";
const sans = "'Inter',system-ui,sans-serif";

/* ─── Global animation styles ─── */
const ANIM_STYLES = `
  @keyframes fadeScaleIn {
    from { opacity:0; transform:scale(0.97) translateY(6px); }
    to   { opacity:1; transform:scale(1)    translateY(0);   }
  }
  @keyframes slideDown {
    from { opacity:0; transform:translateX(-50%) translateY(-14px); }
    to   { opacity:1; transform:translateX(-50%) translateY(0);     }
  }
  @keyframes pillFlip {
    0%   { opacity:0; transform:scale(0.85); }
    100% { opacity:1; transform:scale(1);    }
  }
  @keyframes logAppear {
    from { opacity:0; transform:translateX(-6px); }
    to   { opacity:1; transform:translateX(0);    }
  }
  .panel-enter { animation: fadeScaleIn 0.18s cubic-bezier(0.16,1,0.3,1) forwards; }
  .banner-enter { animation: slideDown 0.22s cubic-bezier(0.16,1,0.3,1) forwards; }
  .pill-flip { animation: pillFlip 0.25s ease forwards; }
  .log-line  { animation: logAppear 0.14s ease forwards; }
  .overlay-bg { animation: fadeScaleIn 0.14s ease forwards; }
  tr { transition: background 0.12s ease; }
  button, [role=button] { transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease; }
`;

const Icon = ({ d, size=15, sw=1.6 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);

const IC = {
  grid:   <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  arrow:  <path d="M5 12h14M12 5l7 7-7 7"/>,
  wave:   <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
  bell:   <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>,
  layout: <><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></>,
  search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  cog:    <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></>,
  check:  <polyline points="20 6 9 17 4 12"/>,
  xmark:  <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  warn:   <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  cal:    <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
  chev:   <polyline points="6 9 12 15 18 9"/>,
  inbox:  <><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/></>,
  refresh:<><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></>,
  zap:    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>,
  alert:  <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  fix:    <><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></>,
  monitor:<><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></>,
  close:  <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  db:     <><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></>,
};

/* ─── Data ─── */
const PIPELINES_DATA = [
  { id:4821, name:"kafka_prod_ingestion",  type:"streaming", status:"Failed",   duration:"10h 30m", updated:"Just now",    stages:["ok","fail","warn","ok"]  },
  { id:4820, name:"user_events_pipeline",  type:"streaming", status:"Success",  duration:"8h 12m",  updated:"4 min ago",   stages:["ok","ok","ok","ok"]      },
  { id:4819, name:"daily_batch_transform", type:"batch",     status:"Pending",  duration:"—",       updated:"12 min ago",  stages:["ok","ok","skip","skip"]  },
  { id:4818, name:"crm_migration_v2",      type:"migration", status:"Approved", duration:"22h 05m", updated:"Yesterday",   stages:["ok","ok","ok","ok"]      },
  { id:4817, name:"analytics_etl_job",     type:"etl",       status:"Failed",   duration:"3h 44m",  updated:"2 hours ago", stages:["ok","fail","skip","skip"] },
  { id:4816, name:"s3_export_pipeline",    type:"batch",     status:"Success",  duration:"1h 08m",  updated:"3 hours ago", stages:["ok","ok","ok","ok"]      },
];

const TROUBLE = {
  streaming: { icon:"wave",    iconColor:C.blue,   dimColor:C.blueDim, count:24,
    rows:[{name:"kafka_prod_inge…",pct:100,errors:"10 err",level:"high"},
          {name:"user_events_pip…",pct:60, errors:"6 err", level:"med"},
          {name:"realtime_cdc_st…",pct:40, errors:"4 err", level:"low"}] },
  batch:     { icon:"monitor", iconColor:C.purple, dimColor:C.purDim,  count:5,
    rows:[{name:"daily_batch_tra…",pct:80, errors:"8 err", level:"high"},
          {name:"s3_export_pipel…",pct:50, errors:"5 err", level:"med"},
          {name:"archive_sync_jo…",pct:30, errors:"3 err", level:"low"}] },
};

const STATUS_CFG = {
  Failed:   { pill:{bg:C.redDim,  color:C.red,    border:"rgba(248,113,113,0.22)"}, actions:["Debug","Retry"], primary:0  },
  Success:  { pill:{bg:"rgba(255,255,255,0.04)", color:C.t2, border:C.border},      actions:[], primary:-1 },
  Pending:  { pill:{bg:C.purDim,  color:C.purple, border:"rgba(167,139,250,0.22)"}, actions:["Cancel"],       primary:-1 },
  Approved: { pill:{bg:C.blueDim, color:C.blue,   border:"rgba(96,165,250,0.22)"},  actions:[], primary:-1 },
};

const STAGE_STYLE = {
  ok:   { bg:"rgba(255,255,255,0.04)", color:C.t2,     icon:"check" },
  fail: { bg:C.redDim,                 color:C.red,    icon:"xmark" },
  warn: { bg:C.purDim,                 color:C.purple, icon:"warn"  },
  skip: { bg:"transparent",            color:C.t3,     icon:"xmark" },
};

const LOGS = [
  { t:"14:02:11", level:"ERROR", msg:"Connection pool exhausted — max 50 reached" },
  { t:"14:02:14", level:"ERROR", msg:"Schema mismatch: user_id expected INT64, got STRING" },
  { t:"14:02:15", level:"INFO",  msg:"Retry attempt 1/3 — partition kafka_0" },
  { t:"14:02:17", level:"ERROR", msg:"Deserialization failed on record offset 4821930" },
  { t:"14:02:19", level:"INFO",  msg:"Retry attempt 2/3 — partition kafka_0" },
  { t:"14:02:21", level:"ERROR", msg:"Batch partition kafka_0 failed after 3 retries" },
  { t:"14:02:27", level:"ERROR", msg:"Dead letter queue threshold exceeded: 1,240 records" },
];

const STAGES_INFO = [
  { id:"S1", name:"Ingest",    status:"ok",    dur:"2h 10m", note:"Healthy"             },
  { id:"S2", name:"Transform", status:"error", dur:"—",      note:"Schema error"        },
  { id:"S3", name:"Validate",  status:"skip",  dur:"—",      note:"Blocked by S2"       },
  { id:"S4", name:"Enrich",    status:"skip",  dur:"—",      note:"Blocked by S2"       },
  { id:"S5", name:"Load",      status:"skip",  dur:"—",      note:"Blocked by S2"       },
];

/* ─── Shared style objects ─── */
const card        = { background:C.surface, border:`1px solid ${C.border2}`, borderRadius:R, display:"flex", flexDirection:"column" };
const raisedCard  = { background:C.raised,  border:`1px solid ${C.border}`,  borderRadius:R, display:"flex", flexDirection:"column" };
const panelHeader = {
  display:"flex", alignItems:"center", padding:"11px 16px",
  borderBottom:`1px solid ${C.border}`, flexShrink:0,
  background:C.raised, borderRadius:`${R}px ${R}px 0 0`, gap:8,
};

/* ─── Atoms ─── */
function SbBtn({ ik, active }) {
  const [h,sH] = useState(false);
  return (
    <div onMouseEnter={()=>sH(true)} onMouseLeave={()=>sH(false)}
      style={{ width:36, height:36, borderRadius:8, display:"flex", alignItems:"center",
        justifyContent:"center", cursor:"pointer",
        background:active?C.blueDim:h?C.hover:"transparent",
        color:active?C.blue:h?C.t1:C.t3 }}>
      <Icon d={IC[ik]}/>
    </div>
  );
}

function IBtn({ ik, notif, shortcut }) {
  const [h,sH] = useState(false);
  return (
    <div title={shortcut} onMouseEnter={()=>sH(true)} onMouseLeave={()=>sH(false)}
      style={{ position:"relative", width:30, height:30, borderRadius:7, display:"flex",
        alignItems:"center", justifyContent:"center", cursor:"pointer",
        background:h?C.hover:"transparent", color:h?C.t1:C.t2 }}>
      <Icon d={IC[ik]} size={14}/>
      {notif && <span style={{ position:"absolute", top:6, right:6, width:5, height:5,
        borderRadius:"50%", background:C.red, border:`1.5px solid ${C.raised}` }}/>}
    </div>
  );
}

function StageIcon({ type }) {
  const s = STAGE_STYLE[type] || STAGE_STYLE.skip;
  return (
    <div style={{ width:22, height:22, borderRadius:5, display:"flex", alignItems:"center",
      justifyContent:"center", background:s.bg, color:s.color, flexShrink:0 }}>
      <Icon d={IC[s.icon]} size={11} sw={2}/>
    </div>
  );
}

function StatusPill({ status, animKey }) {
  const s = STATUS_CFG[status]?.pill || {};
  return (
    <span key={animKey} className={animKey ? "pill-flip" : ""}
      style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 9px",
        borderRadius:100, fontSize:11, fontWeight:500,
        background:s.bg, color:s.color, border:`1px solid ${s.border}` }}>
      <span style={{ width:5, height:5, borderRadius:"50%", background:"currentColor", flexShrink:0 }}/>
      {status}
    </span>
  );
}

function ABtn({ label, primary, onClick, shortcut }) {
  const [h,sH] = useState(false);
  return (
    <button title={shortcut} onClick={onClick}
      onMouseEnter={()=>sH(true)} onMouseLeave={()=>sH(false)}
      style={{ padding:"3px 10px", borderRadius:6, fontSize:11, fontWeight:500,
        cursor:"pointer", fontFamily:sans, lineHeight:"18px",
        background:primary?C.blueMid:h?C.hover:C.raised,
        border:`1px solid ${primary?"rgba(96,165,250,0.38)":h?C.border2:C.border}`,
        color:primary?C.blue:h?C.t1:C.t2 }}>
      {label}
      {shortcut && h && (
        <span style={{ marginLeft:5, fontSize:9, color:primary?C.blue:C.t3,
          background:"rgba(255,255,255,0.06)", borderRadius:3, padding:"0 4px" }}>
          {shortcut}
        </span>
      )}
    </button>
  );
}

function Chip({ label, count, color, active, onClick }) {
  const [h,sH] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={()=>sH(true)} onMouseLeave={()=>sH(false)}
      style={{ display:"flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:6,
        fontSize:11, cursor:"pointer", fontFamily:sans,
        background:active?C.blueDim:h?C.hover:"transparent",
        border:`1px solid ${active?"rgba(96,165,250,0.32)":h?C.border2:C.border}`,
        color:active?C.blue:h?C.t1:C.t2 }}>
      {color && <span style={{ width:5, height:5, borderRadius:"50%", background:color, flexShrink:0 }}/>}
      {label}
      <span style={{ fontFamily:mono, fontSize:10, color:active?C.blue:C.t3, marginLeft:1 }}>{count}</span>
    </button>
  );
}

/* ─── TroubleRow ─── */
function TroubleRow({ row, isLast }) {
  const [h,sH] = useState(false);
  const barColor  = l => l==="high"?C.blue:l==="med"?C.purple:C.t3;
  const textColor = l => l==="high"?C.t1:l==="med"?C.t2:C.t3;
  return (
    <div onMouseEnter={()=>sH(true)} onMouseLeave={()=>sH(false)}
      style={{ padding:"7px 10px", display:"flex", alignItems:"center", gap:8,
        borderBottom:isLast?"none":`1px solid ${C.border}`,
        background:h?C.hover:"transparent", cursor:"pointer" }}>
      <span style={{ flex:1, fontSize:11, color:textColor(row.level), fontFamily:mono,
        fontWeight:row.level==="high"?500:400,
        overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{row.name}</span>
      <div style={{ width:40, height:2, background:C.border, borderRadius:2, flexShrink:0 }}>
        <div style={{ width:`${row.pct}%`, height:"100%", borderRadius:2, background:barColor(row.level) }}/>
      </div>
      <span style={{ fontSize:10, fontFamily:mono, fontWeight:500,
        color:textColor(row.level), whiteSpace:"nowrap", minWidth:36 }}>{row.errors}</span>
    </div>
  );
}

function TroubleGroup({ gk, data }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ marginBottom:6 }}>
      <div onClick={()=>setOpen(o=>!o)}
        style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"7px 10px", background:C.raised, border:`1px solid ${C.border}`,
          borderRadius:open?`${R}px ${R}px 0 0`:R, cursor:"pointer" }}>
        <div style={{ display:"flex", alignItems:"center", gap:7 }}>
          <div style={{ width:16, height:16, borderRadius:4, display:"flex", alignItems:"center",
            justifyContent:"center", background:data.dimColor, color:data.iconColor }}>
            <Icon d={IC[data.icon]} size={9} sw={1.8}/>
          </div>
          <span style={{ fontSize:12, fontWeight:600, color:C.t1 }}>
            {gk.charAt(0).toUpperCase()+gk.slice(1)}
          </span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
          <span style={{ fontSize:10, fontFamily:mono, color:C.t2,
            background:"rgba(255,255,255,0.05)", borderRadius:4, padding:"1px 6px" }}>{data.count}</span>
          <span style={{ fontSize:9, color:C.t3, display:"inline-block",
            transform:open?"rotate(180deg)":"rotate(0deg)", transition:"transform 0.15s" }}>▾</span>
        </div>
      </div>
      {open && (
        <div style={{ border:`1px solid ${C.border}`, borderTop:"none",
          borderRadius:`0 0 ${R}px ${R}px`, overflow:"hidden" }}>
          {data.rows.map((row,i) => (
            <TroubleRow key={i} row={row} isLast={i===data.rows.length-1}/>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── AI Insight Feed ─── */
function InsightFeed({ onOpenDebug, pulse }) {
  return (
    <div style={{ ...card, flex:1, overflow:"hidden" }}>
      <div style={{ ...panelHeader }}>
        <div style={{ width:20, height:20, borderRadius:5, background:"rgba(96,165,250,0.12)",
          display:"flex", alignItems:"center", justifyContent:"center", color:C.blue }}>
          <Icon d={IC.zap} size={11}/>
        </div>
        <span style={{ fontSize:13, fontWeight:700, color:C.t1, letterSpacing:"-0.02em", flex:1 }}>AI Insights</span>
        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <span style={{ fontSize:9, color:C.t3, fontFamily:mono, letterSpacing:"0.04em" }}>LIVE</span>
          <div style={{ width:6, height:6, borderRadius:"50%", background:C.green,
            boxShadow:pulse?`0 0 7px ${C.green}`:"none", transition:"box-shadow 0.7s" }}/>
        </div>
      </div>

      <div style={{ flex:1, overflowY:"auto", padding:"10px 12px",
        display:"flex", flexDirection:"column", gap:7 }}>

        {/* Urgent */}
        <div onClick={onOpenDebug} style={{ cursor:"pointer",
          background:"rgba(248,113,113,0.07)", border:`1px solid rgba(248,113,113,0.32)`,
          borderRadius:8, padding:"11px 12px",
          boxShadow:pulse?`0 0 16px rgba(248,113,113,0.12)`:"none", transition:"box-shadow 0.7s" }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:7 }}>
            <div style={{ padding:"1px 7px", borderRadius:4, background:C.redDim,
              fontSize:9, fontWeight:700, color:C.red, letterSpacing:"0.04em" }}>URGENT</div>
            <span style={{ fontSize:10, fontFamily:mono, color:C.t3 }}>2 min ago</span>
            <span style={{ marginLeft:"auto", fontSize:10, color:C.blue, fontWeight:500 }}>
              View details →
            </span>
          </div>
          <div style={{ fontSize:12, fontWeight:600, color:C.t1, marginBottom:4, letterSpacing:"-0.01em" }}>
            kafka_prod_ingestion — error spike
          </div>
          <div style={{ fontSize:11, color:C.t2, lineHeight:1.6, marginBottom:9 }}>
            Error rate +340% over 8 min. 3 downstream stages at risk.
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:7 }}>
            <div style={{ flex:1, height:2, background:C.border, borderRadius:2 }}>
              <div style={{ width:"82%", height:"100%", background:C.red, borderRadius:2 }}/>
            </div>
            <span style={{ fontSize:10, fontFamily:mono, color:C.red, fontWeight:600 }}>82% severity</span>
          </div>
        </div>

        {/* Trend */}
        <div style={{ ...raisedCard, padding:"11px 12px", gap:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
            <div style={{ padding:"1px 7px", borderRadius:4, background:C.tealDim,
              fontSize:9, fontWeight:700, color:C.teal, letterSpacing:"0.04em" }}>TREND</div>
            <span style={{ fontSize:10, fontFamily:mono, color:C.t3 }}>18 min ago</span>
          </div>
          <div style={{ fontSize:12, fontWeight:600, color:C.t1, marginBottom:3, letterSpacing:"-0.01em" }}>
            Streaming latency +12%
          </div>
          <div style={{ fontSize:11, color:C.t2, lineHeight:1.55 }}>
            Gradual drift over 48h. Below threshold — monitoring.
          </div>
        </div>

        <div style={{ height:1, background:C.border, margin:"2px 0" }}/>

        <div style={{ fontSize:10, fontWeight:600, color:C.t3, letterSpacing:"0.06em",
          textTransform:"uppercase", paddingBottom:4 }}>Troubleshooting</div>
        {Object.entries(TROUBLE).map(([k,v]) => <TroubleGroup key={k} gk={k} data={v}/>)}
      </div>
    </div>
  );
}

/* ─── Quick-Edit Wizard ─── */
function QuickEditPanel({ pipeline, onClose, onResolved }) {
  const [applying, setApplying] = useState(false);
  const [applied,  setApplied]  = useState(false);
  const [view,     setView]     = useState("individual");
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, []);

  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  function applyFix() {
    setApplying(true);
    setTimeout(() => { setApplying(false); setApplied(true); }, 1800);
    setTimeout(() => onResolved(), 3200);
  }

  const stageColor = { ok:C.green, error:C.red, skip:C.t3 };
  const teamRows = [
    { owner:"you",   name:"kafka_prod_ingestion", type:"streaming", status:"Failed",  errors:10 },
    { owner:"alice", name:"analytics_etl_job",    type:"etl",       status:"Failed",  errors:2  },
    { owner:"bob",   name:"crm_migration_v2",      type:"migration", status:"Success", errors:0  },
    { owner:"carol", name:"s3_export_pipeline",    type:"batch",     status:"Success", errors:0  },
  ];
  const pillColor = { Failed:C.red, Success:C.green, Pending:C.purple };

  return (
    <div className="overlay-bg" style={{ position:"absolute", inset:0, zIndex:20,
      background:"rgba(8,11,22,0.72)", backdropFilter:"blur(6px)",
      display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
      <div className="panel-enter" style={{ width:"100%", maxWidth:900, height:"100%", maxHeight:560,
        ...card, boxShadow:"0 24px 80px rgba(0,0,0,0.7)" }}>

        {/* Header */}
        <div style={{ ...panelHeader, justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:26, height:26, borderRadius:6, background:C.redDim,
              display:"flex", alignItems:"center", justifyContent:"center", color:C.red }}>
              <Icon d={IC.fix} size={13}/>
            </div>
            <div>
              <div style={{ fontSize:13, fontWeight:700, color:C.t1, letterSpacing:"-0.02em" }}>
                {pipeline.name}
              </div>
              <div style={{ fontSize:10, color:C.t3 }}>Debug · Diagnose and repair in one view</div>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ display:"flex", background:C.surface, border:`1px solid ${C.border}`,
              borderRadius:6, padding:2 }}>
              {["individual","team"].map(v => (
                <button key={v} onClick={()=>setView(v)}
                  style={{ padding:"3px 12px", borderRadius:5, fontSize:11, fontWeight:600,
                    cursor:"pointer", fontFamily:sans, border:"none",
                    background:view===v?C.blue:"transparent",
                    color:view===v?"#fff":C.t2 }}>
                  {v==="individual"?"Individual":"Team"}
                </button>
              ))}
            </div>
            {applied && (
              <div className="pill-flip" style={{ display:"flex", alignItems:"center", gap:5,
                padding:"3px 10px", borderRadius:100, background:C.greenDim,
                border:`1px solid rgba(52,211,153,0.28)` }}>
                <Icon d={IC.check} size={11} sw={2.5}/>
                <span style={{ fontSize:11, color:C.green, fontWeight:600 }}>Auto-fixed</span>
              </div>
            )}
            <div onClick={onClose} title="Close (Esc)"
              style={{ width:26, height:26, borderRadius:5, display:"flex", alignItems:"center",
                justifyContent:"center", cursor:"pointer", color:C.t3,
                border:`1px solid ${C.border}` }}>
              <Icon d={IC.close} size={12}/>
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ flex:1, overflow:"hidden" }}>
          {view === "individual" ? (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", height:"100%" }}>

              {/* Left — logs */}
              <div style={{ display:"flex", flexDirection:"column",
                borderRight:`1px solid ${C.border}`, overflow:"hidden" }}>
                <div style={{ padding:"9px 14px", flexShrink:0, borderBottom:`1px solid ${C.border}`,
                  display:"flex", alignItems:"center", gap:8, background:C.bg }}>
                  <div style={{ width:6, height:6, borderRadius:"50%", background:C.red,
                    boxShadow:`0 0 5px ${C.red}` }}/>
                  <span style={{ fontSize:11, fontWeight:600, color:C.t1 }}>Live Error Logs</span>
                  <span style={{ marginLeft:"auto", fontSize:10, fontFamily:mono, color:C.red }}>
                    {LOGS.filter(l=>l.level==="ERROR").length} errors
                  </span>
                </div>
                <div ref={logRef} style={{ flex:1, overflowY:"auto", padding:"4px 0",
                  fontFamily:mono, fontSize:10, background:C.bg }}>
                  {LOGS.map((log,i) => (
                    <div key={i} className="log-line" style={{ padding:"5px 14px",
                      display:"flex", gap:10, animationDelay:`${i*0.04}s`,
                      background:log.level==="ERROR"?"rgba(248,113,113,0.04)":"transparent",
                      borderLeft:`2px solid ${log.level==="ERROR"?C.red:"transparent"}` }}>
                      <span style={{ color:C.t3, flexShrink:0 }}>{log.t}</span>
                      <span style={{ color:log.level==="ERROR"?C.red:C.t2,
                        fontWeight:log.level==="ERROR"?600:400, flexShrink:0, width:40 }}>{log.level}</span>
                      <span style={{ color:C.t2 }}>{log.msg}</span>
                    </div>
                  ))}
                  {applied && (
                    <div className="log-line" style={{ padding:"5px 14px", display:"flex", gap:10,
                      borderLeft:`2px solid ${C.green}`, background:"rgba(52,211,153,0.05)" }}>
                      <span style={{ color:C.t3, flexShrink:0 }}>14:03:41</span>
                      <span style={{ color:C.green, fontWeight:600, flexShrink:0, width:40 }}>INFO</span>
                      <span style={{ color:C.green }}>Schema fix applied — pipeline recovering…</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right — stages + fix */}
              <div style={{ display:"flex", flexDirection:"column", overflow:"hidden" }}>
                <div style={{ padding:"9px 14px", flexShrink:0,
                  borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center",
                  justifyContent:"space-between" }}>
                  <span style={{ fontSize:11, fontWeight:600, color:C.t1 }}>Pipeline Stages</span>
                  <span style={{ fontSize:10, color:C.t3 }}>{pipeline.name}</span>
                </div>
                <div style={{ flex:1, overflowY:"auto", padding:"10px 14px",
                  display:"flex", flexDirection:"column", gap:5 }}>
                  {STAGES_INFO.map(s => (
                    <div key={s.id} style={{ padding:"9px 12px", borderRadius:7,
                      background:s.status==="error"?"rgba(248,113,113,0.06)":C.raised,
                      border:`1px solid ${s.status==="error"?"rgba(248,113,113,0.25)":C.border}` }}>
                      <div style={{ display:"flex", justifyContent:"space-between",
                        alignItems:"center", marginBottom:3 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                          <div style={{ width:7, height:7, borderRadius:"50%",
                            background:stageColor[s.status] }}/>
                          <span style={{ fontSize:11, fontWeight:600, color:C.t1,
                            letterSpacing:"-0.01em" }}>{s.id} · {s.name}</span>
                        </div>
                        <span style={{ fontSize:10, fontFamily:mono,
                          color:stageColor[s.status], fontWeight:600 }}>
                          {s.status.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ fontSize:10, color:C.t2 }}>
                        <span style={{ fontFamily:mono, color:C.t1 }}>{s.dur}</span>
                        <span style={{ marginLeft:10 }}>{s.note}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ padding:"10px 14px", flexShrink:0, borderTop:`1px solid ${C.border}` }}>
                  <div style={{ fontFamily:mono, fontSize:11, color:C.teal, padding:"8px 12px",
                    background:C.bg, borderRadius:6, border:`1px solid ${C.border}`, marginBottom:8,
                    lineHeight:1.8 }}>
                    ALTER TABLE kafka_events<br/>ALTER COLUMN user_id INT64;
                  </div>
                  <button onClick={applyFix} disabled={applying||applied}
                    title="Auto-fix (⌘↵)"
                    style={{ width:"100%", padding:"8px", borderRadius:7, fontSize:12, fontWeight:600,
                      cursor:applied?"default":"pointer", fontFamily:sans,
                      background:applied?C.greenDim:applying?"rgba(96,165,250,0.14)":C.blue,
                      border:`1px solid ${applied?"rgba(52,211,153,0.28)":applying?"rgba(96,165,250,0.35)":"transparent"}`,
                      color:applied?C.green:applying?C.blue:"#fff", transition:"all 0.18s" }}>
                    {applied?"✓ Auto-fixed":applying?"Running auto-fix…":"Auto-fix"}
                    {!applied&&!applying&&<span style={{ marginLeft:8, fontSize:10,
                      color:"rgba(255,255,255,0.45)" }}>⌘↵</span>}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display:"grid", gridTemplateColumns:"200px 1fr",
              height:"100%", overflow:"hidden" }}>

              {/* Left — team health summary */}
              <div style={{ borderRight:`1px solid ${C.border}`, padding:"20px 16px",
                display:"flex", flexDirection:"column", gap:16, background:C.bg,
                overflowY:"auto" }}>
                <div>
                  <div style={{ fontSize:10, fontWeight:600, color:C.t3, letterSpacing:"0.06em",
                    textTransform:"uppercase", marginBottom:12 }}>Team Health</div>
                  {[
                    { label:"Total pipelines", val:"8",  color:C.t1  },
                    { label:"Failed",          val:"2",  color:C.red  },
                    { label:"Pending",         val:"1",  color:C.purple },
                    { label:"Healthy",         val:"5",  color:C.t2  },
                  ].map(s => (
                    <div key={s.label} style={{ display:"flex", justifyContent:"space-between",
                      alignItems:"center", padding:"7px 0",
                      borderBottom:`1px solid ${C.border}` }}>
                      <span style={{ fontSize:11, color:C.t2 }}>{s.label}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:s.color,
                        fontFamily:mono, letterSpacing:"-0.01em" }}>{s.val}</span>
                    </div>
                  ))}
                </div>

                {/* Scope verdict */}
                <div style={{ padding:"12px", borderRadius:8,
                  background:"rgba(248,113,113,0.07)",
                  border:`1px solid rgba(248,113,113,0.2)` }}>
                  <div style={{ fontSize:10, fontWeight:700, color:C.red, letterSpacing:"0.05em",
                    marginBottom:5 }}>SCOPE: ISOLATED</div>
                  <div style={{ fontSize:11, color:C.t2, lineHeight:1.6 }}>
                    Failure is limited to your pipeline. Alice has an unrelated issue.
                  </div>
                </div>

                {/* Member status pills */}
                <div>
                  <div style={{ fontSize:10, fontWeight:600, color:C.t3, letterSpacing:"0.06em",
                    textTransform:"uppercase", marginBottom:10 }}>Members</div>
                  {[
                    { name:"you",   status:"Failed",  avatar:"Y" },
                    { name:"alice", status:"Failed",  avatar:"A" },
                    { name:"bob",   status:"Success", avatar:"B" },
                    { name:"carol", status:"Success", avatar:"C" },
                  ].map(m => {
                    const sc = { Failed:C.red, Success:C.green, Pending:C.purple };
                    const isYou = m.name==="you";
                    return (
                      <div key={m.name} style={{ display:"flex", alignItems:"center", gap:8,
                        marginBottom:7, padding:"6px 8px", borderRadius:7,
                        background:isYou?"rgba(96,165,250,0.06)":"transparent",
                        border:`1px solid ${isYou?C.border2:"transparent"}` }}>
                        <div style={{ width:24, height:24, borderRadius:"50%", flexShrink:0,
                          background:isYou?C.blue:C.raised,
                          display:"flex", alignItems:"center", justifyContent:"center",
                          fontSize:10, fontWeight:700, color:isYou?"#fff":C.t2 }}>
                          {m.avatar}
                        </div>
                        <span style={{ flex:1, fontSize:11, color:isYou?C.t1:C.t2,
                          fontWeight:isYou?600:400 }}>{m.name}</span>
                        <div style={{ width:6, height:6, borderRadius:"50%",
                          background:sc[m.status]||C.t3 }}/>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right — pipeline list */}
              <div style={{ display:"flex", flexDirection:"column", overflow:"hidden" }}>
                {/* Column headers */}
                <div style={{ display:"grid",
                  gridTemplateColumns:"1fr 100px 72px 80px",
                  padding:"8px 16px", borderBottom:`1px solid ${C.border}`,
                  background:C.raised, flexShrink:0 }}>
                  {["Pipeline","Status","Errors","Owner"].map(h => (
                    <div key={h} style={{ fontSize:9, fontWeight:600, textTransform:"uppercase",
                      letterSpacing:"0.06em", color:C.t3 }}>{h}</div>
                  ))}
                </div>

                <div style={{ flex:1, overflowY:"auto" }}>
                  {teamRows.map((p,i) => {
                    const isYou = p.owner==="you";
                    const pc = { Failed:C.red, Success:C.t2, Pending:C.purple };
                    const pb = { Failed:C.redDim, Success:"rgba(255,255,255,0.04)", Pending:C.purDim };
                    const pbord = { Failed:"rgba(248,113,113,0.22)", Success:C.border, Pending:"rgba(167,139,250,0.22)" };
                    return (
                      <div key={i} style={{ display:"grid",
                        gridTemplateColumns:"1fr 100px 72px 80px",
                        padding:"10px 16px", borderBottom:`1px solid ${C.border}`,
                        background:isYou?"rgba(96,165,250,0.04)":"transparent",
                        alignItems:"center" }}>
                        {/* Pipeline name */}
                        <div>
                          <div style={{ fontSize:12, fontWeight:isYou?600:400, color:C.t1,
                            fontFamily:mono, letterSpacing:"-0.01em",
                            overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                            {p.name}
                            {isYou && <span style={{ marginLeft:8, fontSize:9, color:C.blue,
                              fontWeight:600, background:C.blueDim, padding:"1px 5px",
                              borderRadius:3, letterSpacing:"0.03em" }}>YOU</span>}
                          </div>
                          <div style={{ fontSize:10, color:C.t3, marginTop:2 }}>{p.type||"streaming"}</div>
                        </div>
                        {/* Status pill */}
                        <div>
                          <span style={{ display:"inline-flex", alignItems:"center", gap:5,
                            padding:"2px 9px", borderRadius:100, fontSize:11, fontWeight:500,
                            background:pb[p.status], color:pc[p.status]||C.t2,
                            border:`1px solid ${pbord[p.status]}` }}>
                            <span style={{ width:5, height:5, borderRadius:"50%",
                              background:"currentColor", flexShrink:0 }}/>
                            {p.status}
                          </span>
                        </div>
                        {/* Errors */}
                        <div style={{ fontSize:12, fontFamily:mono, fontWeight:p.errors>0?600:400,
                          color:p.errors>0?C.red:C.t3 }}>
                          {p.errors>0?`${p.errors} err`:"—"}
                        </div>
                        {/* Owner avatar */}
                        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                          <div style={{ width:20, height:20, borderRadius:"50%",
                            background:isYou?C.blue:C.raised,
                            display:"flex", alignItems:"center", justifyContent:"center",
                            fontSize:9, fontWeight:700,
                            color:isYou?"#fff":C.t2, flexShrink:0 }}>
                            {p.owner[0].toUpperCase()}
                          </div>
                          <span style={{ fontSize:11, color:isYou?C.blue:C.t2,
                            fontWeight:isYou?600:400 }}>{p.owner}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Pipeline Canvas Panel ─── */
function PipelineCanvasPanel({ pipeline, onClose, onDebug }) {
  const isFailed = pipeline.status === "Failed";

  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Node geometry — precisely calculated
  // Parent card: left:20, top:48, width:190, height:~92 → bottom-center: (115, 140)
  // Child group: left:248, top:170, each card ~80px tall with 8px gap
  //   Card 1 center-left: (248, 170+8+40) = (248, 218)
  //   Card 2 center-left: (248, 170+8+80+8+40) = (248, 306)
  // Stem: x=115, y=140 → y=306 (reaching bottom branch)
  // Branch 1: x=115,y=218 → x=248,y=218
  // Branch 2: x=115,y=306 → x=248,y=306
  const STEM_X = 115, STEM_Y_START = 140, STEM_Y_END = 306;
  const BR1_Y = 218, BR2_Y = 306;
  const CHILD_LEFT = 248;

  const childCards = [
    { title:"COMPLETED",   name:"Rheos-SQL",      sub:"10 tasks succeeded · 11/15 1:00 PM", icon:"db",      status:"ok"    },
    { title:"IN PROGRESS", name:"hd-aggregation", sub:"1 task failed · 11/15 1:00 PM",      icon:"layout",  status:"error" },
  ];

  const failedStages = [
    { id:"S1", status:"Failed",   dur:"10 hrs, 30 mins" },
    { id:"S2", status:"Success",  dur:"10 hrs, 30 mins" },
    { id:"S3", status:"Pending",  dur:"10 hrs, 30 mins" },
    { id:"S4", status:"Approved", dur:"10 hrs, 30 mins" },
    { id:"S5", status:"Failed",   dur:"10 hrs, 30 mins" },
    { id:"S6", status:"Success",  dur:"10 hrs, 30 mins" },
  ];

  const barData = [
    { label:"Batch",     pct:58, s1:28, s2:18, s3:12 },
    { label:"Streaming", pct:78, s1:38, s2:24, s3:16 },
    { label:"Integrate", pct:38, s1:18, s2:12, s3:8  },
    { label:"Migration", pct:48, s1:22, s2:16, s3:10 },
  ];

  const pillColor = { Failed:C.red, Success:C.t2, Pending:C.purple, Approved:C.blue };

  return (
    <div className="overlay-bg" style={{ position:"absolute", inset:0, zIndex:20,
      background:"rgba(8,11,22,0.74)", backdropFilter:"blur(6px)",
      display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
      <div className="panel-enter" style={{ width:"100%", maxWidth:960, height:"100%", maxHeight:600,
        ...card, boxShadow:"0 32px 80px rgba(0,0,0,0.7)", overflow:"hidden" }}>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"12px 18px", borderBottom:`1px solid ${C.border}`,
          background:C.raised, flexShrink:0 }}>
          <div>
            <div style={{ fontSize:14, fontWeight:700, color:C.t1, letterSpacing:"-0.02em" }}>
              {pipeline.name}
            </div>
            <div style={{ fontSize:10, color:C.t3, marginTop:2 }}>
              #{pipeline.id} · {pipeline.type} · Pipeline Status
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <StatusPill status={pipeline.status}/>
            {isFailed && (
              <button onClick={onDebug}
                style={{ padding:"5px 16px", borderRadius:6, fontSize:11, fontWeight:600,
                  cursor:"pointer", fontFamily:sans, background:C.blue, border:"none",
                  color:"#fff", letterSpacing:"-0.01em" }}>
                Open Debug
              </button>
            )}
            <div onClick={onClose} title="Close (Esc)"
              style={{ width:26, height:26, borderRadius:5, display:"flex",
                alignItems:"center", justifyContent:"center", cursor:"pointer",
                color:C.t3, border:`1px solid ${C.border}` }}>
              <Icon d={IC.close} size={12}/>
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ flex:1, overflow:"hidden", display:"grid", gridTemplateColumns:"1fr 248px" }}>

          {/* ── Canvas ── */}
          <div style={{ position:"relative", background:C.bg,
            borderRight:`1px solid ${C.border}`, overflow:"hidden" }}>

            {/* Dot grid */}
            <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%",
              pointerEvents:"none", opacity:0.35 }}>
              <defs>
                <pattern id="dotgrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="0.8" fill={C.t3}/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#dotgrid)"/>
            </svg>

            {/* Connectors — precisely aligned to node geometry */}
            <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }}>
              {/* Vertical stem */}
              <line x1={STEM_X} y1={STEM_Y_START} x2={STEM_X} y2={STEM_Y_END}
                stroke={C.border2} strokeWidth="1.5"/>
              {/* Horizontal branch 1 → top child */}
              <line x1={STEM_X} y1={BR1_Y} x2={CHILD_LEFT} y2={BR1_Y}
                stroke={C.border2} strokeWidth="1.5"/>
              {/* Horizontal branch 2 → bottom child */}
              <line x1={STEM_X} y1={BR2_Y} x2={CHILD_LEFT} y2={BR2_Y}
                stroke={C.border2} strokeWidth="1.5"/>
              {/* Branch endpoint dots */}
              <circle cx={CHILD_LEFT} cy={BR1_Y} r="3.5" fill={C.blue}/>
              <circle cx={CHILD_LEFT} cy={BR2_Y} r="3.5" fill={isFailed?C.red:C.blue}/>
              {/* Stem start dot */}
              <circle cx={STEM_X} cy={STEM_Y_START} r="3" fill={C.border2}/>
              {/* Task count badge — centered on stem */}
              <rect x={STEM_X-36} y={(BR1_Y+BR2_Y)/2-10} width="72" height="20"
                rx="5" fill={C.raised} stroke={C.border2} strokeWidth="1"/>
              <text x={STEM_X} y={(BR1_Y+BR2_Y)/2+4} textAnchor="middle"
                fill={C.blue} fontSize="9" fontWeight="600" fontFamily="IBM Plex Mono,monospace">
                10/11 tasks
              </text>
            </svg>

            {/* Parent node */}
            <div style={{ position:"absolute", left:20, top:48, width:190,
              padding:"12px 14px", background:C.surface, borderRadius:10,
              border:`1px solid ${C.border2}`, boxShadow:"0 4px 20px rgba(0,0,0,0.3)" }}>
              <div style={{ display:"flex", alignItems:"center", gap:9, marginBottom:7 }}>
                <div style={{ width:32, height:32, borderRadius:8, flexShrink:0,
                  background:"linear-gradient(135deg,#7c5cd4,#4a7dfa)",
                  display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <Icon d={IC.grid} size={14} sw={1.8}/>
                </div>
                <div>
                  <div style={{ fontSize:9, color:C.t3, fontWeight:600,
                    letterSpacing:"0.05em", marginBottom:2 }}>IN PROGRESS</div>
                  <div style={{ fontSize:12, fontWeight:700, color:C.t1,
                    letterSpacing:"-0.01em" }}>hdfs_pronto</div>
                </div>
              </div>
              <div style={{ fontSize:10, color:C.t2, lineHeight:1.55 }}>
                10 tasks succeeded · 11/15 1:00 PM
              </div>
            </div>

            {/* Child card group */}
            <div style={{ position:"absolute", left:CHILD_LEFT, top:170, right:14,
              border:`1px solid rgba(96,165,250,0.18)`, borderRadius:10, padding:8,
              background:"rgba(96,165,250,0.02)", display:"flex", flexDirection:"column", gap:8 }}>
              {childCards.map((c,i) => (
                <div key={i} style={{ background:C.surface, borderRadius:8,
                  padding:"11px 12px", display:"flex", alignItems:"center", gap:9,
                  border:`1px solid ${c.status==="error"?"rgba(248,113,113,0.22)":C.border}` }}>
                  <div style={{ width:28, height:28, borderRadius:7, flexShrink:0, background:C.blueDim,
                    display:"flex", alignItems:"center", justifyContent:"center", color:C.blue }}>
                    <Icon d={IC[c.icon]} size={13}/>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:9, color:C.t3, fontWeight:600,
                      letterSpacing:"0.04em", marginBottom:2 }}>{c.title}</div>
                    <div style={{ fontSize:12, fontWeight:600, color:C.t1,
                      letterSpacing:"-0.01em" }}>{c.name}</div>
                    <div style={{ fontSize:10, color:C.t2, marginTop:2 }}>{c.sub}</div>
                  </div>
                  <div style={{ width:20, height:20, borderRadius:"50%", flexShrink:0,
                    background:c.status==="ok"?C.blueDim:C.redDim,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    color:c.status==="ok"?C.blue:C.red }}>
                    <Icon d={c.status==="ok"?IC.check:IC.alert} size={10} sw={2.2}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right sidebar ── */}
          <div style={{ display:"flex", flexDirection:"column", overflow:"hidden",
            background:C.surface }}>

            {/* Bar chart */}
            <div style={{ padding:"16px 16px 14px", borderBottom:`1px solid ${C.border}`,
              flexShrink:0 }}>
              <div style={{ fontSize:12, fontWeight:700, color:C.t1, letterSpacing:"-0.02em",
                marginBottom:2 }}>Stage Duration</div>
              <div style={{ fontSize:10, color:C.t3, marginBottom:14 }}>By pipeline type</div>
              <div style={{ display:"flex", gap:8 }}>
                {barData.map(b => (
                  <div key={b.label} style={{ flex:1 }}>
                    <div style={{ width:"100%", height:88, display:"flex",
                      flexDirection:"column", justifyContent:"flex-end",
                      gap:1.5, marginBottom:8 }}>
                      <div style={{ width:"100%", height:`${b.s3}%`, borderRadius:"3px 3px 0 0",
                        background:"rgba(210,222,248,0.38)" }}/>
                      <div style={{ width:"100%", height:`${b.s2}%`, background:"#7360c8" }}/>
                      <div style={{ width:"100%", height:`${b.s1}%`, background:"#4a3ba0",
                        borderRadius:"0 0 3px 3px" }}/>
                    </div>
                    <div style={{ fontSize:12, fontWeight:700, color:C.t1,
                      fontFamily:mono, letterSpacing:"-0.01em", marginBottom:2 }}>{b.pct}%</div>
                    <div style={{ fontSize:9, color:C.t3, textTransform:"uppercase",
                      letterSpacing:"0.04em" }}>{b.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage table */}
            <div style={{ flex:1, overflowY:"auto" }}>
              <div style={{ display:"grid", gridTemplateColumns:"40px 1fr 1fr",
                padding:"7px 16px", borderBottom:`1px solid ${C.border}`,
                background:C.raised, position:"sticky", top:0 }}>
                {["Stage","Status","Duration"].map(h => (
                  <div key={h} style={{ fontSize:9, fontWeight:600, textTransform:"uppercase",
                    letterSpacing:"0.06em", color:C.t3 }}>{h}</div>
                ))}
              </div>
              {failedStages.map((s,i) => (
                <div key={s.id} style={{ display:"grid", gridTemplateColumns:"40px 1fr 1fr",
                  padding:"8px 16px", borderBottom:`1px solid ${C.border}` }}>
                  <div style={{ fontSize:11, fontWeight:600, color:C.t2, fontFamily:mono }}>{s.id}</div>
                  <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                    <span style={{ width:5, height:5, borderRadius:"50%", flexShrink:0,
                      background:pillColor[s.status] }}/>
                    <span style={{ fontSize:11, color:pillColor[s.status], fontWeight:500 }}>{s.status}</span>
                  </div>
                  <div style={{ fontSize:11, color:C.t2, fontFamily:mono }}>{s.dur}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Resolution banner ─── */
function ResolutionBanner({ onDismiss }) {
  return (
    <div className="banner-enter" style={{ position:"absolute", top:12, left:"50%",
      transform:"translateX(-50%)", zIndex:30, background:C.raised,
      border:`1px solid rgba(52,211,153,0.32)`, borderRadius:R,
      padding:"11px 18px", display:"flex", alignItems:"center", gap:14,
      boxShadow:"0 8px 32px rgba(0,0,0,0.5)", minWidth:440, maxWidth:560 }}>
      <div style={{ width:28, height:28, borderRadius:7, background:C.greenDim,
        display:"flex", alignItems:"center", justifyContent:"center", color:C.green }}>
        <Icon d={IC.check} size={14} sw={2.5}/>
      </div>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:13, fontWeight:700, color:C.green,
          letterSpacing:"-0.02em" }}>Issue resolved</div>
        <div style={{ fontSize:11, color:C.t2, marginTop:2 }}>
          kafka_prod_ingestion recovered · ~20 min · 0 tab switches
        </div>
      </div>
      <div onClick={onDismiss} style={{ cursor:"pointer", color:C.t3, padding:4 }}>
        <Icon d={IC.close} size={12}/>
      </div>
    </div>
  );
}

/* ─── Pipeline row ─── */
function PipelineRow({ row, onDetail, onDebug, resolved }) {
  const [h,sH] = useState(false);
  const cfg       = STATUS_CFG[row.status] || {};
  const showActs  = row.status==="Failed" || row.status==="Pending";
  const isFixed   = resolved && row.status==="Failed" && row.name==="kafka_prod_ingestion";

  return (
    <tr onClick={()=>onDetail(row)} onMouseEnter={()=>sH(true)} onMouseLeave={()=>sH(false)}
      style={{ borderBottom:`1px solid ${C.border}`,
        background:isFixed?"rgba(52,211,153,0.04)":h?C.hover:"transparent",
        cursor:"pointer" }}>
      <td style={{ padding:"11px 16px" }}>
        <div style={{ fontFamily:mono, fontWeight:500,
          color:isFixed?C.green:C.t1, fontSize:12, letterSpacing:"-0.01em" }}>
          {row.name}
          {isFixed && <span style={{ fontSize:10, color:C.green, marginLeft:6,
            fontWeight:600 }}>✓ fixed</span>}
        </div>
        <div style={{ fontSize:10, color:C.t3, marginTop:2 }}>#{row.id} · {row.type}</div>
      </td>
      <td style={{ padding:"11px 16px" }}>
        <StatusPill status={isFixed?"Success":row.status} animKey={isFixed?"fixed":undefined}/>
      </td>
      <td style={{ padding:"11px 16px", fontFamily:mono, color:C.t2, fontSize:12 }}>{row.duration}</td>
      <td style={{ padding:"11px 16px" }}>
        <div style={{ color:C.t2, display:"flex", alignItems:"center", gap:5, fontSize:11 }}>
          <Icon d={IC.cal} size={11} sw={1.5}/>{row.updated}
        </div>
      </td>
      <td style={{ padding:"11px 16px" }}>
        <div style={{ display:"flex", gap:3 }}>
          {row.stages.map((s,i) => <StageIcon key={i} type={isFixed?"ok":s}/>)}
        </div>
      </td>
      <td style={{ padding:"11px 16px", width:130 }}>
        {showActs && !isFixed && (
          <div style={{ display:"flex", gap:5 }}>
            {cfg.actions?.map((a,i) => (
              <ABtn key={a} label={a} primary={i===cfg.primary}
                shortcut={a==="Debug"?"D":undefined}
                onClick={e=>{ e.stopPropagation(); if(a==="Debug") onDebug(row); }}/>
            ))}
          </div>
        )}
      </td>
    </tr>
  );
}

/* ─── Empty state ─── */
function EmptyState() {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-start",
      justifyContent:"center", flex:1, gap:10, padding:"32px 24px" }}>
      <div style={{ width:36, height:36, borderRadius:9, background:C.raised,
        border:`1px solid ${C.border2}`, display:"flex", alignItems:"center",
        justifyContent:"center", color:C.t3 }}>
        <Icon d={IC.inbox} size={18}/>
      </div>
      <div style={{ fontSize:13, fontWeight:600, color:C.t2 }}>No pipelines found</div>
      <div style={{ fontSize:11, color:C.t3, lineHeight:1.7, maxWidth:220 }}>
        Adjust your filters or check back once runs are queued.
      </div>
    </div>
  );
}

/* ══════════════════ ROOT ══════════════════ */
export default function PipelineDashboard() {
  const [filter,         setFilter]         = useState("All");
  const [sortCol,        setSortCol]        = useState("Pipeline");
  const [detailPipeline, setDetailPipeline] = useState(null);
  const [debugPipeline,  setDebugPipeline]  = useState(null);
  const [resolved,       setResolved]       = useState(false);
  const [showBanner,     setShowBanner]     = useState(false);
  const [pulse,          setPulse]          = useState(true);

  useEffect(() => {
    const t = setInterval(() => setPulse(p=>!p), 1200);
    return () => clearInterval(t);
  }, []);

  function handleResolved() {
    setResolved(true);
    setDebugPipeline(null);
    setShowBanner(true);
    setTimeout(() => setShowBanner(false), 6000);
  }

  const filters = [
    { label:"All",     count:41, color:null     },
    { label:"Failed",  count:8,  color:C.red    },
    { label:"Pending", count:5,  color:C.purple },
    { label:"Success", count:28, color:C.t2     },
  ];
  const cols = ["Pipeline","Status","Duration","Last Updated","Stages",""];
  const rows = filter==="All" ? PIPELINES_DATA : PIPELINES_DATA.filter(p=>p.status===filter);

  const statCells = [
    { label:"Pipeline Duration", val:"36m 11s", sub:null,
      badge:{ label:"▲ +4m vs yesterday", color:C.red, bg:C.redDim } },
    { label:"Failed Requests",   val:"324",     sub:"avg latency 28ms" },
    { label:"Server Response",   val:"142ms",   sub:"p95: 380ms · p99: 640ms" },
    { label:"Active Pipelines",  val:"41",      sub:"6 paused · 2 queued" },
  ];

  return (
    <>
      <style>{ANIM_STYLES}</style>
      <div style={{ width:"100vw", height:"100vh", background:"#0c0f1e",
        display:"flex", alignItems:"center", justifyContent:"center" }}>

        <div style={{ display:"grid", gridTemplateColumns:"46px 1fr",
          width:"min(1120px,100vw)", height:"min(740px,100vh)",
          overflow:"hidden", background:C.bg, color:C.t1, fontFamily:sans, fontSize:13,
          lineHeight:1.5, borderRadius:12, boxShadow:"0 24px 80px rgba(0,0,0,0.6)",
          position:"relative" }}>

          {/* Sidebar */}
          <aside style={{ background:C.raised, borderRight:`1px solid ${C.border}`,
            display:"flex", flexDirection:"column", alignItems:"center", padding:"12px 0", gap:3 }}>
            <SbBtn ik="grid" active/>
            <SbBtn ik="arrow"/>
            <div style={{ width:20, height:1, background:C.border, margin:"6px 0" }}/>
            <SbBtn ik="wave"/>
            <SbBtn ik="bell"/>
            <div style={{ flex:1 }}/>
            <SbBtn ik="cog"/>
          </aside>

          {/* Main */}
          <div style={{ display:"flex", flexDirection:"column", overflow:"hidden", position:"relative" }}>

            {/* Topbar */}
            <header style={{ height:46, flexShrink:0, borderBottom:`1px solid ${C.border}`,
              display:"flex", alignItems:"center", gap:10, padding:"0 16px", background:C.raised }}>
              <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:12 }}>
                <span style={{ color:C.t3 }}>Workspace</span>
                <span style={{ color:C.t3, fontSize:10 }}>/</span>
                <span style={{ color:C.t1, fontWeight:600, letterSpacing:"-0.01em" }}>Pipeline Summary</span>
              </div>
              <div style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"2px 8px",
                borderRadius:5,
                background:resolved?"rgba(52,211,153,0.09)":C.redDim,
                border:`1px solid ${resolved?"rgba(52,211,153,0.26)":"rgba(248,113,113,0.18)"}` }}>
                <span style={{ width:5, height:5, borderRadius:"50%",
                  background:resolved?C.green:C.red, flexShrink:0 }}/>
                <span style={{ fontSize:10, color:resolved?C.green:C.red, fontWeight:600 }}>
                  {resolved?"0 active failures":"8 active failures"}
                </span>
              </div>
              <div style={{ flex:1, maxWidth:280, marginLeft:6, position:"relative" }}>
                <span style={{ position:"absolute", left:8, top:"50%", transform:"translateY(-50%)",
                  display:"flex", color:C.t3 }}>
                  <Icon d={IC.search} size={12} sw={1.8}/>
                </span>
                <input placeholder="Search pipelines…"
                  style={{ width:"100%", boxSizing:"border-box", background:C.surface,
                    border:`1px solid ${C.border}`, borderRadius:7,
                    padding:"5px 10px 5px 27px", fontFamily:sans,
                    fontSize:12, color:C.t1, outline:"none", transition:"border-color 0.15s" }}
                  onFocus={e => e.target.style.borderColor="rgba(96,165,250,0.38)"}
                  onBlur={e  => e.target.style.borderColor=C.border}/>
              </div>
              <div style={{ flex:1 }}/>
              <span style={{ fontSize:10, color:C.t3, fontFamily:mono }}>Synced 2m ago</span>
              <div style={{ display:"flex", gap:1 }}>
                <IBtn ik="refresh" shortcut="⌘R"/>
                <IBtn ik="bell" notif shortcut="⌘⇧N"/>
                <IBtn ik="layout" shortcut="⌘⇧L"/>
              </div>
            </header>

            {/* Body */}
            <div style={{ flex:1, overflow:"hidden", display:"grid",
              gridTemplateColumns:"minmax(0,1fr) 252px", gap:10, padding:"10px 12px 12px" }}>

              {/* Left */}
              <div style={{ overflow:"hidden", display:"flex", flexDirection:"column", gap:10 }}>

                {/* Stat strip — same card system as table */}
                <div style={{ ...card, flexDirection:"row" }}>
                  {statCells.map((s,i,arr) => (
                    <div key={s.label} style={{ flex:1, display:"flex", flexDirection:"column",
                      alignItems:"flex-start", justifyContent:"center", padding:"14px 18px",
                      borderRight:i<arr.length-1?`1px solid ${C.border}`:"none" }}>
                      <div style={{ fontSize:10, fontWeight:500, letterSpacing:"0.06em",
                        textTransform:"uppercase", color:C.t3, marginBottom:6 }}>{s.label}</div>
                      <div style={{ fontFamily:mono, fontSize:22, fontWeight:700,
                        color:C.t1, lineHeight:1, letterSpacing:"-0.02em" }}>{s.val}</div>
                      {s.sub && <div style={{ fontSize:10, marginTop:4, color:C.t2,
                        fontFamily:mono }}>{s.sub}</div>}
                      {s.badge && (
                        <div style={{ marginTop:6, display:"inline-flex", alignItems:"center",
                          padding:"2px 7px", borderRadius:4, background:s.badge.bg }}>
                          <span style={{ fontSize:10, color:s.badge.color,
                            fontWeight:600 }}>{s.badge.label}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Table card */}
                <div style={{ ...card, flex:1, overflow:"hidden" }}>
                  <div style={{ ...panelHeader }}>
                    <span style={{ fontSize:13, fontWeight:700, color:C.t1, letterSpacing:"-0.02em" }}>
                      Pipeline Instance
                    </span>
                    <div style={{ display:"flex", gap:4, marginLeft:4 }}>
                      {filters.map(f =>
                        <Chip key={f.label} {...f} active={filter===f.label}
                          onClick={()=>setFilter(f.label)}/>
                      )}
                    </div>
                    <div style={{ flex:1 }}/>
                    <select style={{ background:C.surface, border:`1px solid ${C.border}`,
                      borderRadius:6, padding:"4px 9px", fontSize:11, color:C.t1,
                      fontFamily:sans, outline:"none", cursor:"pointer" }}>
                      <option>Most Recent</option>
                      <option>Oldest First</option>
                      <option>By Duration</option>
                    </select>
                  </div>

                  <div style={{ flex:1, overflowY:"auto" }}>
                    {rows.length===0 ? <EmptyState/> : (
                      <table style={{ width:"100%", borderCollapse:"collapse" }}>
                        <thead>
                          <tr style={{ background:C.raised, position:"sticky", top:0, zIndex:2 }}>
                            {cols.map(col => (
                              <th key={col} onClick={()=>col&&setSortCol(col)}
                                style={{ padding:"8px 16px", textAlign:"left", fontSize:10,
                                  fontWeight:600, letterSpacing:"0.06em", textTransform:"uppercase",
                                  whiteSpace:"nowrap", borderBottom:`1px solid ${C.border}`,
                                  cursor:col?"pointer":"default", userSelect:"none",
                                  color:sortCol===col?C.t1:C.t3, transition:"color 0.12s" }}>
                                {col}
                                {sortCol===col&&col&&
                                  <span style={{ marginLeft:3, color:C.blue }}>↑</span>}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map(r => (
                            <PipelineRow key={r.id} row={r} resolved={resolved}
                              onDetail={p => setDetailPipeline(p)}
                              onDebug={p  => setDebugPipeline(p)}/>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>

              {/* Right — insight feed */}
              <div style={{ display:"flex", flexDirection:"column", overflow:"hidden" }}>
                <InsightFeed
                  onOpenDebug={() => setDebugPipeline(PIPELINES_DATA[0])}
                  pulse={pulse}/>
              </div>
            </div>
          </div>

          {/* Canvas overlay */}
          {detailPipeline && !debugPipeline && (
            <PipelineCanvasPanel
              pipeline={detailPipeline}
              onClose={() => setDetailPipeline(null)}
              onDebug={() => { setDebugPipeline(detailPipeline); setDetailPipeline(null); }}/>
          )}

          {/* Quick-Edit overlay */}
          {debugPipeline && (
            <QuickEditPanel
              pipeline={debugPipeline}
              onClose={() => setDebugPipeline(null)}
              onResolved={handleResolved}/>
          )}

          {/* Resolution banner */}
          {showBanner && (
            <ResolutionBanner onDismiss={() => setShowBanner(false)}/>
          )}
        </div>
      </div>
    </>
  );
}