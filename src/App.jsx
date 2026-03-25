import { useState, useEffect } from "react";

// ─── Linear-Style Design Tokens ───────────────────────────────────────────────
const G = {
  bg: "#0A0B0E",           
  sidebar: "#111215",      
  surface: "#141518",      
  border: "#26282D",       
  borderHover: "#3A3C43",  
  accent: "#FFFFFF",       
  accentText: "#000000",   
  focus: "#5E6AD2",        
  green: "#4DA76C",        
  red: "#E26363",          
  yellow: "#D9A54C",       
  blue: "#3B82F6",         
  purple: "#8B5CF6",       
  text: "#F1F1F3",         
  textSoft: "#9BA1A6",     
  muted: "#686D73",        
  fontSans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};

// Helper for stage bubble colors
const stageColor = (stage) => {
  switch (stage?.toLowerCase()) {
    case 'validate': return G.purple;
    case 'build': return G.yellow;
    case 'launch': return G.blue;
    case 'scale': return G.green;
    default: return G.textSoft;
  }
};

// ─── Initial Data ─────────────────────────────────────────────────────────────
const INITIAL_VENTURES = [
  { 
    id: 1, name: "Atlas Analytics", stage: "Scale", momentum: 4, rockStatus: "on-track", 
    win: "Deployed predictive models to 3 enterprise clients; Q2 pipeline validated.", 
    blocker: "Data engineering bottleneck: Legacy CRM integrations taking 3x longer than planned.", 
    note: "Integrator Action: Schedule forced-decision workshop on building a universal connector vs. continuing custom setups.", 
    logo: "/AA.jpeg", // <-- Pointing directly to the public folder
    status: "active" 
  },
  { 
    id: 2, name: "Orbit Media", stage: "Build", momentum: 2, rockStatus: "at-risk", 
    win: "Launched redesigned content calendar and social rhythm", 
    blocker: "Head of content role still unfilled — Q2 rock is at risk without it", 
    note: "Urgent: pipeline is drying up. Founder is context-switching too much", 
    logo: "https://api.dicebear.com/7.x/shapes/svg?seed=OrbitMedia&backgroundColor=141518",
    status: "active" 
  },
  { 
    id: 3, name: "Stackform Tech", stage: "Launch", momentum: 5, rockStatus: "on-track", 
    win: "MVP shipped on time. First 3 customers onboarded with zero churn", 
    blocker: "Minor QA issues on mobile — being resolved this sprint", 
    note: "", 
    logo: "https://api.dicebear.com/7.x/shapes/svg?seed=Stackform&backgroundColor=141518",
    status: "active" 
  },
  { 
    id: 4, name: "Meridian Finance", stage: "Validate", momentum: 1, rockStatus: "off-track", 
    win: "Completed 12 ICP discovery interviews", 
    blocker: "Founders misaligned on pricing strategy — key decisions stalled", 
    note: "Needs integrator intervention. Strategy session overdue by 2 weeks", 
    logo: "https://api.dicebear.com/7.x/shapes/svg?seed=Meridian&backgroundColor=141518",
    status: "active" 
  },
];

const INITIAL_BLOCKERS = [
  { id: 101, venture: "Meridian Finance", owner: "Alex (Founder)", blocker: "Founders misaligned on pricing strategy — key decisions stalled", status: "open", ts: "09:15 AM", aiAnalysis: "**CATEGORY**\nDecision Required\n\n**ROOT CAUSE**\nLack of a structured framework to test and validate pricing models safely.\n\n**RESOLUTION PATH**\nStep 1: Schedule 60-min forced-decision workshop — Owner: Integrator — By: 24h\nStep 2: Define MVP pricing test parameters — Owner: Founders — By: 48h\n\n**ESCALATION NEEDED?**\nYes — Blocking core product validation.\n\n**ESTIMATED TIME TO RESOLVE**\n48 hours" },
  { id: 102, venture: "Orbit Media", owner: "Sarah (CEO)", blocker: "Head of content role still unfilled — Q2 rock is at risk without it", status: "open", ts: "10:30 AM", aiAnalysis: "**CATEGORY**\nPeople Issue\n\n**ROOT CAUSE**\nRole requirements are too broad, leading to a weak candidate pipeline.\n\n**RESOLUTION PATH**\nStep 1: Rewrite JD to focus purely on editorial strategy — Owner: Integrator — By: 24h\nStep 2: Tap into specialized media talent networks — Owner: Founders — By: 72h\n\n**ESCALATION NEEDED?**\nYes — Critical dependency for Q2 revenue goals.\n\n**ESTIMATED TIME TO RESOLVE**\n2 weeks" }
];

function getRag(v) {
  if (v.momentum <= 2 || v.rockStatus === "off-track") return "red";
  if (v.momentum === 3 || v.rockStatus === "at-risk") return "yellow";
  return "green";
}
const ragColor = r => ({ red: G.red, yellow: G.yellow, green: G.green }[r]);

// ─── API ──────────────────────────────────────────────────────────────────────
async function callOpenAI(prompt) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY; 
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
    body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "user", content: prompt }], max_tokens: 1000, temperature: 0.2 }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.choices?.[0]?.message?.content || "No response.";
}

// ─── Bulletproof SVGs ─────────────────────────────────────────────────────────
const svgBase = { flexShrink: 0, display: "block" };
const Icons = {
  Pulse: () => <svg style={svgBase} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>,
  Flag: () => <svg style={svgBase} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>,
  Plus: () => <svg style={svgBase} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>,
  Edit: () => <svg style={svgBase} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1-1-4 9.5-9.5z"></path></svg>,
  Check: () => <svg style={svgBase} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>,
  ChevronUpDown: () => <svg style={svgBase} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="7 15 12 20 17 15"></polyline><polyline points="7 9 12 4 17 9"></polyline></svg>,
  Inbox: () => <svg style={svgBase} xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>
};

// ─── Shared UI Components ─────────────────────────────────────────────────────
const Label = ({ children }) => <div style={{ fontSize: 11, fontWeight: 600, color: G.textSoft, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>{children}</div>;
const Badge = ({ color = G.textSoft, children }) => <span style={{ color, background: color + "1A", border: `1px solid ${color}33`, borderRadius: 4, padding: "3px 8px", fontSize: 10, fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase" }}>{children}</span>;
const StatusDot = ({ color }) => <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0, boxShadow: `0 0 8px ${color}40` }} />;

const inputBase = { background: G.bg, border: `1px solid ${G.border}`, borderRadius: 6, color: G.text, fontFamily: G.fontSans, fontSize: 13, padding: "10px 12px", outline: "none", width: "100%", boxSizing: "border-box", transition: "all 0.15s" };

const Field = ({ label, value, onChange, placeholder, rows }) => (
  <div style={{ width: "100%" }}>
    <Label>{label}</Label>
    {rows ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{ ...inputBase, resize: "vertical" }} onFocus={e => e.target.style.borderColor = G.focus} onBlur={e => e.target.style.borderColor = G.border} /> : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={inputBase} onFocus={e => e.target.style.borderColor = G.focus} onBlur={e => e.target.style.borderColor = G.border} />}
  </div>
);

const Sel = ({ label, value, onChange, options }) => (
  <div style={{ width: "100%" }}>
    <Label>{label}</Label>
    <select value={value} onChange={e => onChange(e.target.value)} style={{ ...inputBase, cursor: "pointer", appearance: "none" }} onFocus={e => e.target.style.borderColor = G.focus} onBlur={e => e.target.style.borderColor = G.border}>
      {options.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
    </select>
  </div>
);

const Btn = ({ children, onClick, loading, variant = "primary" }) => {
  const isPrimary = variant === "primary";
  const bg = isPrimary ? G.accent : G.surface;
  const color = isPrimary ? G.accentText : G.text;
  const border = isPrimary ? "none" : `1px solid ${G.border}`;
  
  return (
    <button onClick={onClick} disabled={loading} style={{ appearance: "none", outline: "none", background: bg, color, border, borderRadius: 6, padding: "8px 16px", fontFamily: G.fontSans, fontSize: 13, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, transition: "background 0.15s", width: "fit-content", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, boxSizing: "border-box" }}>
      {loading ? "Processing..." : children}
    </button>
  )
};

// Updated Card to handle click states properly
const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{ background: G.surface, border: `1px solid ${G.border}`, borderRadius: 8, padding: "20px", cursor: onClick ? "pointer" : "default", transition: "all 0.15s", ...style }}>{children}</div>
);

const PreformattedText = ({ children }) => (
  <pre style={{ fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace", fontSize: 12, color: G.textSoft, lineHeight: 1.6, whiteSpace: "pre-wrap", margin: 0, background: G.bg, padding: 16, borderRadius: 6, border: `1px solid ${G.border}` }}>{children}</pre>
);

// ─── Main Views ───────────────────────────────────────────────────────────────

function PortfolioPulse({ ventures }) {
  const [filter, setFilter] = useState("all"); // 'all', 'green', 'yellow', 'red'

  const activeVentures = ventures.filter(v => v.status === "active");
  const counts = { 
    green: activeVentures.filter(v => getRag(v) === "green").length, 
    yellow: activeVentures.filter(v => getRag(v) === "yellow").length, 
    red: activeVentures.filter(v => getRag(v) === "red").length 
  };

  const displayedVentures = filter === "all" ? activeVentures : activeVentures.filter(v => getRag(v) === filter);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ borderBottom: `1px solid ${G.border}`, paddingBottom: 24, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: G.text, margin: "0 0 6px 0", letterSpacing: "-0.01em" }}>Portfolio Pulse</h2>
          <div style={{ fontSize: 13, color: G.textSoft }}>Week 13 · Q2 2026 · Tracking {activeVentures.length} Active Ventures</div>
        </div>
        {filter !== "all" && (
           <Btn variant="secondary" onClick={() => setFilter("all")}>Clear Filter</Btn>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {[
          { label: "On Track", color: G.green, filterKey: "green", count: counts.green }, 
          { label: "At Risk", color: G.yellow, filterKey: "yellow", count: counts.yellow }, 
          { label: "Needs Attention", color: G.red, filterKey: "red", count: counts.red }
        ].map(s => {
          const isActiveFilter = filter === s.filterKey;
          const isFaded = filter !== "all" && filter !== s.filterKey;

          return (
            <Card 
              key={s.label} 
              onClick={() => setFilter(isActiveFilter ? "all" : s.filterKey)}
              style={{ 
                padding: "16px", display: "flex", alignItems: "center", justifyContent: "space-between",
                borderColor: isActiveFilter ? s.color : G.border,
                opacity: isFaded ? 0.4 : 1,
                transform: isActiveFilter ? "translateY(-2px)" : "none",
                boxShadow: isActiveFilter ? `0 4px 12px ${s.color}15` : "none"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <StatusDot color={s.color} />
                <div style={{ fontSize: 13, fontWeight: 500, color: isActiveFilter ? G.text : G.textSoft }}>{s.label}</div>
              </div>
              <div style={{ fontSize: 24, fontWeight: 500, color: isActiveFilter ? s.color : G.text, lineHeight: 1 }}>{s.count}</div>
            </Card>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 16 }}>
        {displayedVentures.map(v => {
          const rag = getRag(v);
          const rc = ragColor(rag);
          return (
            <Card key={v.id} style={{ display: "flex", flexDirection: "column", gap: 0, padding: 0 }}>
              <div style={{ padding: "16px 20px", borderBottom: `1px solid ${G.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <StatusDot color={rc} />
                  {v.logo ? (
                    <img src={v.logo} alt={v.name} style={{ width: 20, height: 20, borderRadius: 4, objectFit: "cover", backgroundColor: G.surfaceAlt }} />
                  ) : (
                     <div style={{ width: 20, height: 20, borderRadius: 4, background: G.border, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 600, color: G.textSoft }}>
                       {v.name.charAt(0)}
                     </div>
                  )}
                  <span style={{ fontSize: 14, fontWeight: 600, color: G.text }}>{v.name}</span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <Badge color={stageColor(v.stage)}>{v.stage}</Badge>
                </div>
              </div>

              <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, color: G.textSoft, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    <span>Momentum</span>
                    <span>{v.momentum}/5</span>
                  </div>
                  <div style={{ display: "flex", gap: 4, height: 4 }}>
                    {[1,2,3,4,5].map(i => <div key={i} style={{ flex: 1, borderRadius: 2, background: i <= v.momentum ? G.textSoft : G.borderHover }} />)}
                  </div>
                </div>

                {v.win && <div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: G.textSoft, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Recent Win</div>
                  <div style={{ fontSize: 13, color: G.text, lineHeight: 1.5 }}>{v.win}</div>
                </div>}
                {v.blocker && <div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: G.red, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Active Blocker</div>
                  <div style={{ fontSize: 13, color: G.text, lineHeight: 1.5 }}>{v.blocker}</div>
                </div>}
              </div>
            </Card>
          );
        })}
        {displayedVentures.length === 0 && (
          <div style={{ gridColumn: "1 / -1", padding: "40px", textAlign: "center", color: G.textSoft, border: `1px dashed ${G.border}`, borderRadius: 8 }}>
            No ventures match this filter.
          </div>
        )}
      </div>
    </div>
  );
}

function IntakeReview({ ventures, approveVenture }) {
  const reviewVentures = ventures.filter(v => v.status === "review");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 800 }}>
      <div style={{ borderBottom: `1px solid ${G.border}`, paddingBottom: 24, marginBottom: 8 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: G.text, margin: "0 0 6px 0", letterSpacing: "-0.01em" }}>Intake Review</h2>
        <div style={{ fontSize: 13, color: G.textSoft }}>New ventures awaiting Integrator approval</div>
      </div>

      {reviewVentures.length === 0 ? (
        <Card style={{ textAlign: "center", padding: "48px 20px" }}>
           <div style={{ color: G.green, marginBottom: 12, display: "flex", justifyContent: "center" }}><Icons.Check /></div>
           <div style={{ fontSize: 14, fontWeight: 500, color: G.text }}>No pending reviews</div>
           <div style={{ color: G.textSoft, fontSize: 13, marginTop: 4 }}>All newly intaked ventures have been processed.</div>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {reviewVentures.map(v => (
            <Card key={v.id} style={{ display: "flex", flexDirection: "column", gap: 20, borderLeft: `3px solid ${G.focus}` }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                     <img src={v.logo} alt={v.name} style={{ width: 28, height: 28, borderRadius: 6, objectFit: "cover", backgroundColor: G.surfaceAlt }} />
                     <span style={{ fontSize: 16, fontWeight: 600 }}>{v.name}</span>
                     <Badge color={stageColor(v.stage)}>{v.stage}</Badge>
                  </div>
                  <div style={{ fontSize: 12, color: G.muted }}>Just now</div>
               </div>
               
               <div style={{ background: G.bg, padding: 16, borderRadius: 6, border: `1px solid ${G.border}` }}>
                 <div style={{ fontSize: 10, fontWeight: 600, color: G.red, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Initial Blocker Identified</div>
                 <div style={{ fontSize: 13, color: G.text, lineHeight: 1.5 }}>"{v.blocker}"</div>
               </div>
               
               <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
                  <Btn variant="primary" onClick={() => approveVenture(v.id)}><Icons.Check /> Approve & Move to Pulse</Btn>
               </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function VentureIntake({ addVenture, navigateTo }) {
  const empty = { name: "", stage: "Validate", model: "", team: "", blockers: "", goal: "" };
  const [form, setForm] = useState(empty);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const set = k => v => setForm(f => ({ ...f, [k]: v }));

  async function run() {
    setLoading(true); setOutput("");
    try {
      const result = await callOpenAI(`You are an EOS integrator onboarding a new venture into a studio. Venture: ${form.name}, Stage: ${form.stage}, Business model: ${form.model}, Team: ${form.team}, Blockers: ${form.blockers}, 90-day goal: ${form.goal}. Output a structured execution plan exactly like this: \n\n**TOP 3 ROCKS (90-Day)**\nRock 1: [title] | Owner: [role] | Done when: [outcome]\n[etc]\n\n**WEEKLY KPI SCORECARD**\n1. [KPI name] — Target: [target]\n[etc]\n\n**RECOMMENDED CADENCE**\nDaily: [what]\nWeekly: [what]\nMonthly: [what]\n\n**#1 INTEGRATOR PRIORITY**\n[One crisp sentence]`);
      setOutput(result);
      
      // Added to the 'review' queue instead of active
      addVenture({
        id: Date.now(), name: form.name, stage: form.stage, momentum: 3, rockStatus: "on-track",
        win: "Successfully onboarded to Mission Control", blocker: form.blockers, note: "Initial execution plan generated.", 
        logo: `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(form.name)}&backgroundColor=141518`,
        status: "review" 
      });
    } catch (err) { setOutput(`Error: ${err.message}`); }
    setLoading(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 700 }}>
      <div style={{ borderBottom: `1px solid ${G.border}`, paddingBottom: 24, marginBottom: 8 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: G.text, margin: "0 0 6px 0", letterSpacing: "-0.01em" }}>Venture Intake</h2>
        <div style={{ fontSize: 13, color: G.textSoft }}>Systematize zero-to-one onboarding</div>
      </div>

      {!output ? (
        <Card style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <Field label="Venture name" value={form.name} onChange={set("name")} placeholder="e.g. Clearpath B2B" />
            <Sel label="Stage" value={form.stage} onChange={set("stage")} options={[{ v: "Validate", l: "Validate" }, { v: "Build", l: "Build" }, { v: "Launch", l: "Launch" }, { v: "Scale", l: "Scale" }]} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
             <Field label="Business model" value={form.model} onChange={set("model")} placeholder="e.g. B2B SaaS" />
             <Field label="Team structure" value={form.team} onChange={set("team")} placeholder="e.g. 2 founders" />
          </div>
          <Field label="Current top blockers" value={form.blockers} onChange={set("blockers")} placeholder="What is slowing them down today?" rows={2} />
          <Field label="90-day goal" value={form.goal} onChange={set("goal")} placeholder="What does success look like in 3 months?" rows={2} />
          
          <div style={{ paddingTop: 8 }}>
            <Btn onClick={run} loading={loading}>Generate Execution Plan</Btn>
          </div>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <Card>
            <div style={{ fontSize: 13, fontWeight: 500, color: G.text, marginBottom: 16 }}>Execution Plan Generated</div>
            <PreformattedText>{output}</PreformattedText>
          </Card>
          <div style={{ display: "flex", gap: 12 }}>
            <Btn variant="secondary" onClick={() => { setOutput(""); setForm(empty); }}>New Intake</Btn>
            <Btn variant="primary" onClick={() => navigateTo('review')}>Go to Intake Review</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

function FounderBlockerLog({ addBlocker, ventures }) {
  const empty = { venture: "", owner: "", blocker: "", context: "" };
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const set = k => v => setForm(f => ({ ...f, [k]: v }));

  // Dynamically pull active ventures for the dropdown
  const ventureOptions = [
    { v: "", l: "Select a Venture..." },
    ...ventures.filter(v => v.status === "active").map(v => ({ v: v.name, l: v.name }))
  ];

  async function run() {
    if (!form.venture) return alert("Please select a venture.");
    
    setLoading(true); setSuccess(false);
    try {
      const result = await callOpenAI(`You are an EOS integrator analyzing a blocker. Venture: ${form.venture}, Owner: ${form.owner}, Blocker: ${form.blocker}, Context: ${form.context}. Analyze and respond in exactly this format: \n\n**CATEGORY**\n[Resource Gap / Clarity Gap / Dependency / Decision Required / Process Missing / People Issue / External Factor]\n\n**ROOT CAUSE**\n[One sentence]\n\n**RESOLUTION PATH**\nStep 1: [action] — Owner: [who] — By: [timeframe]\n[etc]\n\n**ESCALATION NEEDED?**\n[Yes/No] — [Reason]\n\n**ESTIMATED TIME TO RESOLVE**\n[Time] — [Reason]`);
      addBlocker({ id: Date.now(), venture: form.venture, owner: form.owner, blocker: form.blocker, status: "open", ts: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), aiAnalysis: result });
      setSuccess(true);
      setForm(empty);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) { alert("Error connecting to AI."); }
    setLoading(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 600 }}>
      <div style={{ borderBottom: `1px solid ${G.border}`, paddingBottom: 24, marginBottom: 8 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: G.text, margin: "0 0 6px 0", letterSpacing: "-0.01em" }}>Log a Blocker</h2>
        <div style={{ fontSize: 13, color: G.textSoft }}>Founder View: Submit issues to the Integrator</div>
      </div>

      <Card style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Swapped text input for dynamic dropdown */}
          <Sel label="Venture" value={form.venture} onChange={set("venture")} options={ventureOptions} />
          <Field label="Your Name" value={form.owner} onChange={set("owner")} placeholder="e.g. Alex (Founder)" />
        </div>
        <Field label="Describe the blocker" value={form.blocker} onChange={set("blocker")} placeholder="What is entirely stalled?" rows={3} />
        <Field label="Additional context" value={form.context} onChange={set("context")} placeholder="Relevant goals, deadlines, or dependencies" rows={2} />
        
        <div style={{ display: "flex", alignItems: "center", gap: 16, paddingTop: 8 }}>
            <Btn onClick={run} loading={loading}>Submit to Integrator</Btn>
            {success && <div style={{ display: "flex", alignItems: "center", gap: 6, color: G.green, fontSize: 12, fontWeight: 500 }}><Icons.Check /> Sent to Desk</div>}
        </div>
      </Card>
    </div>
  );
}

function EscalationDesk({ blockers, resolveBlocker }) {
  const openBlockers = blockers.filter(b => b.status === "open");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 800 }}>
      <div style={{ borderBottom: `1px solid ${G.border}`, paddingBottom: 24, marginBottom: 8 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: G.text, margin: "0 0 6px 0", letterSpacing: "-0.01em" }}>Escalation Desk</h2>
        <div style={{ fontSize: 13, color: G.textSoft }}>Integrator View: Active Blockers & AI Root Cause Analysis</div>
      </div>

      {openBlockers.length === 0 ? (
        <Card style={{ textAlign: "center", padding: "48px 20px" }}>
           <div style={{ color: G.green, marginBottom: 12, display: "flex", justifyContent: "center" }}><Icons.Check /></div>
           <div style={{ fontSize: 14, fontWeight: 500, color: G.text }}>Queue is clear</div>
           <div style={{ color: G.textSoft, fontSize: 13, marginTop: 4 }}>No active blockers across the portfolio.</div>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {openBlockers.map(b => (
            <Card key={b.id} style={{ display: "flex", flexDirection: "column", gap: 20, borderLeft: `3px solid ${G.red}` }}>
               <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                     <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{b.venture}</span>
                        <Badge>Reported by {b.owner}</Badge>
                     </div>
                     <div style={{ fontSize: 13, color: G.text, lineHeight: 1.5 }}>"{b.blocker}"</div>
                  </div>
                  <div style={{ fontSize: 12, color: G.muted }}>{b.ts}</div>
               </div>
               
               <div>
                 <div style={{ fontSize: 10, fontWeight: 600, color: G.textSoft, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>AI Resolution Framework</div>
                 <PreformattedText>{b.aiAnalysis}</PreformattedText>
               </div>
               
               <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <Btn variant="secondary" onClick={() => resolveBlocker(b.id)}><Icons.Check /> Mark as Resolved</Btn>
               </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── App Shell (Layout & State) ───────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("pulse");
  const [ventures, setVentures] = useState(INITIAL_VENTURES);
  const [blockers, setBlockers] = useState(INITIAL_BLOCKERS);

  const addVenture = (v) => setVentures(prev => [v, ...prev]);
  const approveVenture = (id) => setVentures(prev => prev.map(v => v.id === id ? { ...v, status: 'active' } : v));
  const addBlocker = (b) => setBlockers(prev => [b, ...prev]);
  const resolveBlocker = (id) => setBlockers(prev => prev.map(b => b.id === id ? { ...b, status: "resolved" } : b));

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap";
    document.head.appendChild(link);

    const style = document.createElement("style");
    style.textContent = `
      * { box-sizing: border-box; }
      html, body, #root { 
        margin: 0 !important; padding: 0 !important; width: 100vw !important; height: 100vh !important; 
        background: ${G.bg} !important; overflow: hidden !important; 
        text-align: left !important; display: block !important;
      }
      ::selection { background: ${G.focus}; color: white; }
      ::-webkit-scrollbar { width: 6px; height: 6px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: ${G.border}; border-radius: 3px; }
      ::-webkit-scrollbar-thumb:hover { background: ${G.borderHover}; }
    `;
    document.head.appendChild(style);
  }, []);

  const openBlockerCount = blockers.filter(b => b.status === "open").length;
  const reviewCount = ventures.filter(v => v.status === "review").length;

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw", background: G.bg, color: G.text, fontFamily: G.fontSans }}>
      
      {/* Sidebar Navigation */}
      <div style={{ width: 240, background: G.sidebar, borderRight: `1px solid ${G.border}`, display: "flex", flexDirection: "column", flexShrink: 0, zIndex: 10 }}>
        
        {/* Workspace Switcher */}
        <div style={{ padding: "16px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: G.surface, border: `1px solid ${G.border}`, borderRadius: 6, cursor: "pointer", boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img src="/PP.jpeg" alt="Portfolio Play Logo" style={{ width: 20, height: 20, borderRadius: 4, flexShrink: 0, objectFit: "cover" }} />
              <span style={{ fontSize: 13, fontWeight: 500, color: G.text }}>Portfolio Play</span>
            </div>
            <span style={{ color: G.muted, display: "flex" }}><Icons.ChevronUpDown /></span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: "8px 12px" }}>
          <div style={{ padding: "8px 12px 4px 12px", fontSize: 11, fontWeight: 600, color: G.muted, letterSpacing: "0.04em", textTransform: "uppercase" }}>Your views</div>
          <NavItem active={tab === "pulse"} onClick={() => setTab("pulse")} icon={<Icons.Pulse />}>Portfolio Pulse</NavItem>
          <NavItem active={tab === "review"} onClick={() => setTab("review")} icon={<Icons.Inbox />}>
            <span>Intake Review</span>
            {reviewCount > 0 && <span style={{ background: G.focus, color: G.accentText, padding: "0 6px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{reviewCount}</span>}
          </NavItem>
          <NavItem active={tab === "escalation"} onClick={() => setTab("escalation")} icon={<Icons.Flag />}>
            <span>Escalation Desk</span>
            {openBlockerCount > 0 && <span style={{ background: G.accent, color: G.accentText, padding: "0 6px", borderRadius: 12, fontSize: 11, fontWeight: 600 }}>{openBlockerCount}</span>}
          </NavItem>
          
          <div style={{ padding: "16px 12px 4px 12px", fontSize: 11, fontWeight: 600, color: G.muted, letterSpacing: "0.04em", textTransform: "uppercase" }}>Workspace</div>
          <NavItem active={tab === "intake"} onClick={() => setTab("intake")} icon={<Icons.Plus />}>Intake Venture</NavItem>
          <NavItem active={tab === "log"} onClick={() => setTab("log")} icon={<Icons.Edit />}>Log a Blocker</NavItem>
        </div>
        
        <div style={{ marginTop: "auto", padding: "16px", borderTop: `1px solid ${G.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px", borderRadius: 6, cursor: "pointer", transition: "background 0.15s" }}>
            <img src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?ixlib=rb-4.0.3&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt="Arun Baburaj" style={{ width: 24, height: 24, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
            <span style={{ fontSize: 13, fontWeight: 500, color: G.text }}>Arun Baburaj</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex" }}>
        <div style={{ width: "100%", maxWidth: 1100, padding: "48px 56px" }}>
          {tab === "pulse" && <PortfolioPulse ventures={ventures} />}
          {tab === "review" && <IntakeReview ventures={ventures} approveVenture={approveVenture} />}
          {tab === "intake" && <VentureIntake addVenture={addVenture} navigateTo={setTab} />}
          {tab === "log" && <FounderBlockerLog addBlocker={addBlocker} ventures={ventures} />}
          {tab === "escalation" && <EscalationDesk blockers={blockers} resolveBlocker={resolveBlocker} />}
        </div>
      </div>
      
    </div>
  );
}

const NavItem = ({ active, onClick, icon, children }) => (
  <button onClick={onClick} style={{ appearance: "none", outline: "none", display: "flex", alignItems: "center", gap: 10, width: "100%", background: active ? "#1F2127" : "transparent", border: "none", color: active ? G.text : G.textSoft, fontFamily: G.fontSans, fontSize: 13, fontWeight: 500, padding: "8px 12px", cursor: "pointer", transition: "all 0.1s", textAlign: "left", borderRadius: 6, boxSizing: "border-box" }}>
    <span style={{ color: active ? G.text : G.muted, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon}</span>
    <span style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{children}</span>
  </button>
);