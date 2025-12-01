import React, { useMemo, useState, useEffect } from "react";

// ------------------------------------------------------------
// AgriTrace – Single-file React demo (no Tailwind, no external libs)
// Features:
// - Top navigation with role switcher & page tabs
// - Dashboard with KPI cards, alerts, and a live SVG map of trucks
// - Product Traceability timeline with temperature chart & certs
// - Inventory Management table with search/filter/export
// - Role-specific views for Farmer, Distributor, Retailer (QR verify)
// ------------------------------------------------------------

export default function AgriTrace() {
  const [page, setPage] = useState("dashboard");
  const [role, setRole] = useState("Distributor");
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div className="app">
      <StyleTag />
      <TopBar role={role} setRole={setRole} page={page} setPage={setPage} theme={theme} setTheme={setTheme} />

      <div className="container">
        {page === "dashboard" && <Dashboard role={role} />}
        {page === "traceability" && <TraceabilityView />}
        {page === "inventory" && <InventoryManagement role={role} />}
        {page === "roles" && <RolesHub role={role} setRole={setRole} />}
      </div>
      <Footer />
    </div>
  );
}

// ------------------------------------------------------------
// Global Styles (CSS-in-file)
// ------------------------------------------------------------
function StyleTag() {
  return (
    <style>{`
:root {
  --bg: #f6f3ea;            /* beige base */
  --panel: #ffffff;          /* panels */
  --ink: #332d28;            /* deep brown text */
  --muted: #6a5f55;          /* muted text */
  --green: #2e7d32;          /* forest */
  --brown: #5d4037;          /* earth */
  --accent: #ff9800;         /* harvest orange */
  --accent-2: #ffd54f;       /* sunlight yellow */
  --ok: #2e7d32;
  --warn: #ff9800;
  --danger: #c62828;
  --border: #e6dfd2;
  --shadow: 0 8px 24px rgba(0,0,0,0.08);
}

[data-theme="dark"]:root {
  --bg: #1b1a18;
  --panel: #24221f;
  --ink: #f0eade;
  --muted: #b8ad9f;
  --green: #7ccf86;
  --brown: #b68f81;
  --accent: #ffb74d;
  --accent-2: #ffe082;
  --border: #3a362f;
  --shadow: 0 6px 18px rgba(0,0,0,0.3);
}

* { box-sizing: border-box; }
html, body, #root, .app { height: 100%; }
body {
  margin: 0;
  font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, "Helvetica Neue", Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Emoji";
  background: var(--bg);
  color: var(--ink);
}
.app { display: flex; flex-direction: column; }
.container { max-width: 1200px; margin: 24px auto; padding: 0 16px; width: 100%; }

.topbar {
  position: sticky; top: 0; z-index: 10; backdrop-filter: saturate(1.2) blur(6px);
  background: color-mix(in oklab, var(--bg) 70%, #fff 30%);
  border-bottom: 1px solid var(--border);
}
.topbar-inner { display:flex; align-items:center; justify-content: space-between; gap: 16px; max-width: 1200px; margin: 0 auto; padding: 12px 16px; }
.brand { display:flex; align-items:center; gap: 10px; font-weight: 800; letter-spacing: 0.2px; }
.leaf { width: 28px; height: 28px; border-radius: 8px; background: linear-gradient(135deg, var(--green), var(--brown)); box-shadow: var(--shadow); position: relative; }
.leaf:after { content:""; position:absolute; inset: 4px 8px; border-radius: 10px; background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), transparent 40%); mix-blend-mode: overlay;}
.brand small { color: var(--muted); font-weight: 600; }

.tabs { display:flex; gap: 6px; flex-wrap: wrap; }
.tab-btn {
  appearance: none; border: 1px solid var(--border); background: var(--panel); color: var(--ink);
  padding: 8px 12px; border-radius: 12px; box-shadow: var(--shadow); cursor: pointer; font-weight: 600;
}
.tab-btn.active { background: var(--accent); border-color: var(--accent); color: #1e1207; }

.controls { display:flex; align-items:center; gap: 8px; }
.select, .button {
  border: 1px solid var(--border); background: var(--panel); color: var(--ink); padding: 8px 12px; border-radius: 12px; cursor: pointer; font-weight: 600; box-shadow: var(--shadow);
}
.switch { display:inline-flex; align-items:center; gap: 8px; padding: 4px; border-radius: 999px; border: 1px solid var(--border); }
.switch button { border:none; background: transparent; padding: 6px 10px; border-radius: 999px; font-weight: 700; cursor: pointer; }
.switch button.active { background: var(--accent-2); }

.grid { display: grid; gap: 16px; }
.grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (max-width: 980px){ .grid-3 { grid-template-columns: 1fr; } .grid-2 { grid-template-columns: 1fr; } }

.card { background: var(--panel); border: 1px solid var(--border); border-radius: 16px; padding: 16px; box-shadow: var(--shadow); }
.card h3 { margin: 0 0 8px 0; font-size: 16px; color: var(--muted); }
.kpi { display:flex; align-items:center; justify-content: space-between; }
.kpi .big { font-family: "Roboto Mono", ui-monospace, Menlo, Consolas, monospace; font-size: 28px; font-weight: 800; }
.trend { height: 36px; width: 120px; }

.badge { display:inline-flex; align-items:center; gap:6px; border-radius:999px; padding: 6px 10px; font-size: 12px; font-weight:700; }
.badge.ok { background: color-mix(in oklab, var(--ok) 25%, transparent); color: var(--ok); border: 1px solid color-mix(in oklab, var(--ok) 40%, transparent); }
.badge.warn { background: color-mix(in oklab, var(--warn) 20%, transparent); color: var(--warn); border: 1px solid color-mix(in oklab, var(--warn) 35%, transparent); }
.badge.danger { background: color-mix(in oklab, var(--danger) 15%, transparent); color: var(--danger); border: 1px solid color-mix(in oklab, var(--danger) 30%, transparent); }

.progress { height: 10px; background: #e9e1d5; border-radius: 999px; position: relative; overflow: hidden; border:1px solid var(--border); }
.progress > span { position:absolute; left:0; top:0; bottom:0; width: 40%; background: linear-gradient(90deg, var(--green), var(--accent)); border-radius: 999px; }

.list { display:flex; flex-direction: column; gap: 10px; }
.list-item { display:flex; justify-content: space-between; align-items:center; padding: 10px 0; border-bottom: 1px dashed var(--border); }

.table { width: 100%; border-collapse: collapse; }
.table th, .table td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
.table th { background: color-mix(in oklab, var(--panel) 70%, var(--bg) 30%); position: sticky; top: 0; z-index: 1; }
.table tr:hover { background: color-mix(in oklab, var(--panel) 85%, var(--bg) 15%); }

.chip { padding: 4px 10px; border-radius: 999px; font-weight: 700; border:1px solid var(--border); }
.chip.instock { background: color-mix(in oklab, var(--green) 15%, transparent); color: var(--ok); }
.chip.transit { background: color-mix(in oklab, var(--accent) 15%, transparent); color: var(--warn); }
.chip.await { background: color-mix(in oklab, var(--brown) 12%, transparent); color: var(--brown); }

.map { height: 320px; border-radius: 16px; border: 1px solid var(--border); background: linear-gradient(160deg, #e7e0d0, #f6f3ea); box-shadow: var(--shadow); position: relative; }
.map svg { width: 100%; height: 100%; display:block; }
.map .legend { position:absolute; bottom: 10px; right: 10px; background: var(--panel); padding: 8px 10px; border-radius: 10px; border:1px solid var(--border); box-shadow: var(--shadow); font-size: 12px; }

.timeline { display:flex; gap: 12px; flex-wrap: wrap; align-items: stretch; }
.step { flex:1 1 240px; background: var(--panel); border:1px solid var(--border); border-radius: 16px; padding: 12px; position: relative; box-shadow: var(--shadow); }
.step:after { content:""; position:absolute; right:-6px; top: calc(50% - 6px); width: 12px; height: 12px; background: var(--accent); border-radius: 50%; }
.step:last-child:after { display:none; }
.step h4 { margin: 0 0 6px 0; }

.section-title { display:flex; align-items:center; justify-content: space-between; margin: 8px 0 12px; }
.toolbar { display:flex; gap: 8px; flex-wrap: wrap; }
.input, .select, .button { outline: none; }
.input { padding: 8px 12px; border-radius: 12px; border:1px solid var(--border); background: var(--panel); min-width: 220px; }
.button.primary { background: var(--accent); border-color: var(--accent); }
.button.ghost { background: transparent; }

.footer { text-align:center; color: var(--muted); border-top: 1px solid var(--border); padding: 16px; margin-top: auto; }

.code { font-family: ui-monospace, Menlo, Consolas, monospace; padding: 2px 6px; border-radius: 8px; background: color-mix(in oklab, var(--panel) 60%, var(--bg) 40%); border:1px solid var(--border); }

.small { font-size: 12px; color: var(--muted); }

`}</style>
  );
}

// ------------------------------------------------------------
// Top Bar
// ------------------------------------------------------------
function TopBar({ role, setRole, page, setPage, theme, setTheme }) {
  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "traceability", label: "Traceability" },
    { id: "inventory", label: "Inventory" },
    { id: "roles", label: "Roles" },
  ];
  return (
    <div className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <div className="leaf" />
          <div>
            AgriTrace <small>Supply Chain</small>
          </div>
        </div>
        <div className="tabs">
          {tabs.map((t) => (
            <button key={t.id} className={`tab-btn ${page === t.id ? "active" : ""}`} onClick={() => setPage(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="controls">
          <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
            <option>Farmer</option>
            <option>Distributor</option>
            <option>Retailer</option>
          </select>
          <div className="switch" role="radiogroup" aria-label="Theme">
            <button className={theme === "light" ? "active" : ""} onClick={() => setTheme("light")}>Light</button>
            <button className={theme === "dark" ? "active" : ""} onClick={() => setTheme("dark")}>Dark</button>
          </div>
          <button className="button">Notifications</button>
          <button className="button">Profile</button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// Dashboard
// ------------------------------------------------------------
function Dashboard({ role }) {
  const [invPct, setInvPct] = useState(62);
  const [activeShipments, setActiveShipments] = useState(14);
  const [alerts, setAlerts] = useState([
    { id: 1, text: "Temp breach on Batch #AT-1042 (3 min)" },
    { id: 2, text: "Delay on Route D7 (ETA +20m)" },
  ]);

  return (
    <div className="grid grid-3">
      <Card>
        <h3>Active Shipments</h3>
        <div className="kpi">
          <span className="big">{activeShipments}</span>
          <Sparkline values={[5,8,7,9,12,9,14]} />
        </div>
        <div className="small">{role} view</div>
      </Card>
      <Card>
        <h3>Inventory Levels</h3>
        <div className="kpi" style={{gap:12}}>
          <span className="big">{invPct}%</span>
          <div className="progress"><span style={{width: `${invPct}%`}} /></div>
        </div>
        <div className="small">Capacity usage across facilities</div>
      </Card>
      <Card>
        <h3>Recent Alerts</h3>
        <div className="list">
          {alerts.map(a => (
            <div className="list-item" key={a.id}>
              <span>{a.text}</span>
              <span className="badge warn">Alert</span>
            </div>
          ))}
        </div>
      </Card>

      <Card style={{ gridColumn: "1 / -1" }}>
        <div className="section-title">
          <h3>Live Fleet Map</h3>
          <div className="toolbar">
            <button className="button">All</button>
            <button className="button">Farmers</button>
            <button className="button">Distributors</button>
            <button className="button">Retailers</button>
          </div>
        </div>
        <LiveMap />
      </Card>

      <Card>
        <h3>Recent Activity</h3>
        <ul className="list">
          <li className="list-item"><span>Batch <span className="code">AT-1103</span> harvested by Rajesh</span><span className="small">2h ago</span></li>
          <li className="list-item"><span>Dispatched from GreenLeaf Facility</span><span className="small">1h ago</span></li>
          <li className="list-item"><span>Arrived at Hub-4</span><span className="small">10m ago</span></li>
        </ul>
      </Card>
      <Card>
        <h3>Upcoming Deliveries</h3>
        <ul className="list">
          <li className="list-item"><span>Retailer R-102 (Delhi)</span><span className="badge ok">ETA 35m</span></li>
          <li className="list-item"><span>Retailer R-219 (Jaipur)</span><span className="badge warn">ETA 1h 10m</span></li>
          <li className="list-item"><span>Retailer R-078 (Lucknow)</span><span className="badge ok">ETA 55m</span></li>
        </ul>
      </Card>
    </div>
  );
}

function Card({ children, style }) { return <div className="card" style={style}>{children}</div>; }

function Sparkline({ values }) {
  const points = values.map((v, i) => `${(i/(values.length-1))*120},${36 - (v/14)*36}`).join(" ");
  return (
    <svg className="trend" viewBox="0 0 120 36" preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" opacity="0.9" />
    </svg>
  );
}

// Live SVG Map with moving trucks
function LiveMap() {
  const [trucks, setTrucks] = useState(() => (
    Array.from({length: 7}).map((_,i) => ({
      id: i+1,
      x: Math.random()*100,
      y: Math.random()*100,
      status: i%3===0?"ok": i%3===1?"warn":"danger"
    }))
  ));

  useEffect(() => {
    const t = setInterval(() => {
      setTrucks(prev => prev.map(t => ({
        ...t,
        x: (t.x + Math.random()*6 - 3 + 100) % 100,
        y: (t.y + Math.random()*6 - 3 + 100) % 100,
      })));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="map" role="img" aria-label="Live delivery trucks map">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* background grid */}
        {[...Array(10)].map((_,i)=> (
          <line key={`v${i}`} x1={i*10} y1={0} x2={i*10} y2={100} stroke="#d3c7b3" strokeWidth="0.3" />
        ))}
        {[...Array(10)].map((_,i)=> (
          <line key={`h${i}`} x1={0} y1={i*10} x2={100} y2={i*10} stroke="#d3c7b3" strokeWidth="0.3" />
        ))}
        {/* sample hubs */}
        <circle cx="20" cy="30" r="3" fill="#8d6e63" />
        <circle cx="78" cy="70" r="3" fill="#8d6e63" />
        <text x="22" y="28" fontSize="3" fill="#6a5f55">Hub-1</text>
        <text x="80" y="68" fontSize="3" fill="#6a5f55">Hub-4</text>
        {trucks.map(t => (
          <g key={t.id} transform={`translate(${t.x} ${t.y})`}>
            <rect x="-2.5" y="-1.8" width="5" height="3.6" rx="0.6" fill={t.status==="ok"?"#2e7d32": t.status==="warn"?"#ff9800":"#c62828"} />
            <circle cx="-1.2" cy="2.2" r="0.7" fill="#333" />
            <circle cx="1.5" cy="2.2" r="0.7" fill="#333" />
          </g>
        ))}
      </svg>
      <div className="legend">
        <span className="badge ok">On Time</span>{' '}
        <span className="badge warn">Delay</span>{' '}
        <span className="badge danger">Issue</span>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// Traceability View
// ------------------------------------------------------------
function TraceabilityView() {
  const batch = {
    id: "AT-1103",
    product: "Organic Tomatoes",
    farmer: { name: "Rajesh Kumar", location: "Nashik, IN" },
    processor: { name: "GreenLeaf Facility", certs: ["ISO 22000", "Organic India"] },
    distributor: { name: "Sunrise Logistics", route: "D7" },
    retailer: { name: "FreshMart - Delhi", storeId: "R-102" },
    temperature: Array.from({length: 24}).map((_,i)=> ({ t: i, c: 8 + Math.sin(i/3)*2 + (i>15?0.5:0) })),
  };

  return (
    <div className="grid">
      <Card>
        <div className="section-title">
          <div>
            <h3>Batch <span className="code">{batch.id}</span> — {batch.product}</h3>
            <div className="small">Complete farm-to-shelf journey</div>
          </div>
          <div className="toolbar">
            <button className="button">Download QR</button>
            <button className="button primary">Export PDF</button>
          </div>
        </div>
        <div className="timeline">
          <div className="step">
            <h4>Harvested</h4>
            <div className="small">by <strong>{batch.farmer.name}</strong> • {batch.farmer.location}</div>
            <div className="badge ok" style={{marginTop:8}}>Quality OK</div>
            <div className="small" style={{marginTop:8}}>Harvest Date: 03 Sep 2025, 06:20</div>
          </div>
          <div className="step">
            <h4>Processed</h4>
            <div className="small">at <strong>{batch.processor.name}</strong></div>
            <div style={{display:'flex', gap:6, marginTop:8, flexWrap:'wrap'}}>
              {batch.processor.certs.map(c => <span key={c} className="badge ok">{c}</span>)}
            </div>
            <div className="small" style={{marginTop:8}}>Lot QA #: GL-7782</div>
          </div>
          <div className="step">
            <h4>Shipped</h4>
            <div className="small">by <strong>{batch.distributor.name}</strong> • Route {batch.distributor.route}</div>
            <div className="badge warn" style={{marginTop:8}}>In Transit</div>
            <div className="small" style={{marginTop:8}}>GPS updated 3 min ago</div>
          </div>
          <div className="step">
            <h4>Stocked</h4>
            <div className="small">at <strong>{batch.retailer.name}</strong> (<span className="code">{batch.retailer.storeId}</span>)</div>
            <div className="badge ok" style={{marginTop:8}}>Verified Authentic</div>
            <div className="small" style={{marginTop:8}}>Shelf Temp: 9–11°C</div>
          </div>
        </div>
      </Card>

      <div className="grid grid-2">
        <Card>
          <h3>Temperature Log (°C)</h3>
          <TempChart data={batch.temperature} />
          <div className="small">Target range 7–12°C • Alerts on deviation</div>
        </Card>
        <Card>
          <h3>Certificates</h3>
          <ul className="list">
            <li className="list-item"><span>ISO 22000 Food Safety</span><span className="badge ok">Valid</span></li>
            <li className="list-item"><span>Organic India</span><span className="badge ok">Valid</span></li>
            <li className="list-item"><span>Cold Chain Compliance</span><span className="badge warn">Renewal in 10d</span></li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

function TempChart({ data }) {
  const path = useMemo(() => {
    if (!data?.length) return "";
    const w = 540, h = 160, p = 12;
    const xs = data.map(d => d.t), ys = data.map(d => d.c);
    const xmin = Math.min(...xs), xmax = Math.max(...xs);
    const ymin = Math.min(...ys), ymax = Math.max(...ys);
    const sx = (x) => p + (x - xmin) / (xmax - xmin || 1) * (w - 2*p);
    const sy = (y) => h - p - (y - ymin) / (ymax - ymin || 1) * (h - 2*p);
    return data.map((d,i) => `${i===0?"M":"L"}${sx(d.t)},${sy(d.c)}`).join(" ");
  }, [data]);

  return (
    <svg viewBox="0 0 540 160" style={{width:'100%', height:160}}>
      <rect x="0" y="0" width="540" height="160" fill="none" stroke="var(--border)" />
      {/* y bands */}
      <rect x="0" y="24" width="540" height="112" fill="none" />
      <line x1="0" y1="130" x2="540" y2="130" stroke="var(--border)" />
      <line x1="0" y1="90" x2="540" y2="90" stroke="var(--border)" />
      <line x1="0" y1="50" x2="540" y2="50" stroke="var(--border)" />
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth="3" />
    </svg>
  );
}

// ------------------------------------------------------------
// Inventory Management
// ------------------------------------------------------------
function InventoryManagement({ role }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [rows, setRows] = useState(() => sampleInventory());

  const filtered = rows.filter(r =>
    (status === "All" || r.status === status) &&
    (r.product.toLowerCase().includes(query.toLowerCase()) ||
     r.batch.toLowerCase().includes(query.toLowerCase()))
  );

  function exportCSV() {
    const csv = [
      ["Product","Quantity","Batch ID","Harvest Date","Status"],
      ...filtered.map(r => [r.product, r.qty, r.batch, r.harvest, r.status]),
    ].map(row => row.map(cell => `"${String(cell).replaceAll('"','\"')}"`).join(",")).join("\n");
    const blob = new Blob([csv], {type:"text/csv"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'inventory.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid">
      <Card>
        <div className="section-title">
          <h3>Inventory Management <span className="small">({role} view)</span></h3>
          <div className="toolbar">
            <input className="input" placeholder="Search product or batch…" value={query} onChange={e=>setQuery(e.target.value)} />
            <select className="select" value={status} onChange={e=>setStatus(e.target.value)}>
              <option>All</option>
              <option>In Stock</option>
              <option>In Transit</option>
              <option>Awaiting Pickup</option>
            </select>
            <button className="button" onClick={()=> setRows(r => [{...newRow()}, ...r])}>+ Add New Batch</button>
            <button className="button primary" onClick={exportCSV}>Export CSV</button>
          </div>
        </div>
        <div style={{maxHeight: 420, overflow: 'auto', borderRadius:12, border:'1px solid var(--border)'}}>
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Batch ID</th>
                <th>Harvest Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r,i) => (
                <tr key={r.batch}>
                  <td>{r.product}</td>
                  <td>{r.qty}</td>
                  <td><span className="code">{r.batch}</span></td>
                  <td>{r.harvest}</td>
                  <td><StatusChip status={r.status} /></td>
                  <td>
                    <button className="button ghost" onClick={()=>alert(`Details for ${r.batch}`)}>Details</button>{' '}
                    <button className="button" onClick={()=> setRows(prev => prev.filter(x=>x.batch!==r.batch))}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function StatusChip({ status }) {
  const cls = status === "In Stock" ? "instock" : status === "In Transit" ? "transit" : "await";
  return <span className={`chip ${cls}`}>{status}</span>;
}

function sampleInventory() {
  return [
    { product:"Tomatoes", qty: 420, batch:"AT-1103", harvest:"03 Sep 2025", status:"In Transit" },
    { product:"Potatoes", qty: 800, batch:"AT-1099", harvest:"02 Sep 2025", status:"In Stock" },
    { product:"Onions", qty: 610, batch:"AT-1098", harvest:"02 Sep 2025", status:"In Stock" },
    { product:"Spinach", qty: 180, batch:"AT-1101", harvest:"03 Sep 2025", status:"Awaiting Pickup" },
    { product:"Carrots", qty: 300, batch:"AT-1102", harvest:"03 Sep 2025", status:"In Transit" },
  ];
}

function newRow(){
  const id = Math.floor(Math.random()*9000)+1000;
  const items = ["Tomatoes","Potatoes","Onions","Spinach","Carrots","Cucumbers"]; 
  const status = ["In Stock","In Transit","Awaiting Pickup"][Math.floor(Math.random()*3)];
  return { product: items[Math.floor(Math.random()*items.length)], qty: Math.floor(Math.random()*700)+120, batch: `AT-${id}`, harvest: new Date().toLocaleDateString(), status };
}

// ------------------------------------------------------------
// Roles Hub
// ------------------------------------------------------------
function RolesHub({ role, setRole }) {
  return (
    <div className="grid">
      <Card>
        <div className="section-title">
          <h3>User Roles</h3>
          <div className="toolbar">
            <select className="select" value={role} onChange={e=>setRole(e.target.value)}>
              <option>Farmer</option>
              <option>Distributor</option>
              <option>Retailer</option>
            </select>
          </div>
        </div>
        {role === "Farmer" && <FarmerView />}
        {role === "Distributor" && <DistributorView />}
        {role === "Retailer" && <RetailerView />}
      </Card>
    </div>
  );
}

function FarmerView() {
  const [form, setForm] = useState({ product: "Tomatoes", qty: 200, date: new Date().toISOString().slice(0,10), photo: null });
  return (
    <div className="grid grid-2">
      <Card>
        <h3>Add New Harvest</h3>
        <div className="list">
          <label>Product<br /><input className="input" value={form.product} onChange={e=>setForm({...form, product:e.target.value})} /></label>
          <label>Quantity (kg)<br /><input type="number" className="input" value={form.qty} onChange={e=>setForm({...form, qty:e.target.valueAsNumber})} /></label>
          <label>Harvest Date<br /><input type="date" className="input" value={form.date} onChange={e=>setForm({...form, date:e.target.value})} /></label>
          <label>Photo (optional)<br /><input type="file" className="input" onChange={e=>setForm({...form, photo:e.target.files?.[0]||null})} /></label>
          <div style={{display:'flex', gap:8}}>
            <button className="button primary" onClick={()=> alert("Harvest added! Batch ID: AT-" + (Math.floor(Math.random()*9000)+1000))}>Save Harvest</button>
            <button className="button" onClick={()=> alert("Pickup scheduled for tomorrow 9:00 AM")}>Schedule Pickup</button>
          </div>
        </div>
      </Card>
      <Card>
        <h3>My Recent Harvests</h3>
        <table className="table">
          <thead><tr><th>Product</th><th>Qty</th><th>Batch</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>Tomatoes</td><td>200</td><td><span className="code">AT-1103</span></td><td><span className="chip await">Awaiting Pickup</span></td></tr>
            <tr><td>Spinach</td><td>120</td><td><span className="code">AT-1097</span></td><td><span className="chip instock">Collected</span></td></tr>
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function DistributorView() {
  const [optimize, setOptimize] = useState(false);
  return (
    <div className="grid">
      <Card>
        <div className="section-title">
          <h3>Logistics Management</h3>
          <div className="toolbar">
            <button className="button" onClick={()=>setOptimize(o=>!o)}>{optimize?"Optimized":"Optimize Routes"}</button>
            <button className="button primary" onClick={()=> alert("Routes updated to drivers")}>Dispatch</button>
          </div>
        </div>
        <LiveMap />
        <div className="grid grid-2" style={{marginTop:12}}>
          <Card>
            <h3>Active Shipments</h3>
            <ul className="list">
              <li className="list-item"><span>AT-1103 → R-102 (Delhi)</span><span className="badge warn">ETA 35m</span></li>
              <li className="list-item"><span>AT-1102 → R-219 (Jaipur)</span><span className="badge ok">ETA 1h 05m</span></li>
              <li className="list-item"><span>AT-1099 → R-078 (Lucknow)</span><span className="badge ok">ETA 58m</span></li>
            </ul>
          </Card>
          <Card>
            <h3>Route Optimization</h3>
            <p className="small">Drag markers in the map above to simulate rerouting. {optimize?"Optimization applied: +7% efficiency":"Not optimized"}.</p>
            <div style={{display:'flex', gap:8}}>
              <span className="badge ok">Fuel ↓ 5%</span>
              <span className="badge ok">Time ↓ 7%</span>
              <span className="badge warn">Load 82%</span>
            </div>
          </Card>
        </div>
      </Card>
    </div>
  );
}

function RetailerView() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  function verify() {
    if (!code) return;
    // mock: codes starting with AT-11 are authentic, else alert
    setResult(code.startsWith("AT-11") ? { status: "Authentic", batch: code } : { status: "Alert", batch: code });
  }
  return (
    <div className="grid grid-2">
      <Card>
        <h3>Incoming Shipments</h3>
        <ul className="list">
          <li className="list-item"><span>AT-1103 (Tomatoes)</span><span className="badge ok">ETA 35m</span></li>
          <li className="list-item"><span>AT-1102 (Carrots)</span><span className="badge warn">ETA 1h 10m</span></li>
        </ul>
      </Card>
      <Card>
        <h3>QR Code Scan</h3>
        <p className="small">Enter or paste Batch ID (mock scanner)</p>
        <div className="toolbar">
          <input className="input" placeholder="e.g., AT-1103" value={code} onChange={e=>setCode(e.target.value)} />
          <button className="button primary" onClick={verify}>Verify</button>
        </div>
        {result && (
          <div style={{marginTop:12}}>
            <div className={`badge ${result.status === 'Authentic' ? 'ok' : 'danger'}`}>
              {result.status}
            </div>
            <div className="small" style={{marginTop:8}}>Batch: <span className="code">{result.batch}</span></div>
            <button className="button" style={{marginTop:10}} onClick={()=>alert("Opening traceability view…")}>View Journey</button>
          </div>
        )}
      </Card>
    </div>
  );
}

// ------------------------------------------------------------
// Footer
// ------------------------------------------------------------
function Footer(){
  return (
    <div className="footer small">© {new Date().getFullYear()} AgriTrace. Built with React. Earth tones • Orange accents.</div>
  );
}
