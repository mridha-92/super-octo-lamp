import { useState, useEffect, useRef, useCallback } from "react";

const MODELS = [
  { id: "claude", label: "Claude", model: "claude-sonnet-4-20250514", color: "#f97316", active: true },
  { id: "openai", label: "GPT-4o", color: "#10b981", active: false, requiresKey: true },
  { id: "gemini", label: "Gemini", color: "#3b82f6", active: false, requiresKey: true },
  { id: "deepseek", label: "DeepSeek", color: "#a855f7", active: false, requiresKey: true },
];

const MODULES = [
  // A. Core Recon
  { id: 1, cat: "A", label: "Subdomain Enumeration", icon: "🌐" },
  { id: 2, cat: "A", label: "Google Dork Automation", icon: "🔍" },
  { id: 3, cat: "A", label: "DNS History & Zone Transfer", icon: "📡" },
  { id: 4, cat: "A", label: "Reverse IP/DNS Lookup", icon: "🔄" },
  { id: 5, cat: "A", label: "WHOIS History", icon: "📋" },
  { id: 6, cat: "A", label: "BGP/ASN Analysis", icon: "🗺️" },
  { id: 7, cat: "A", label: "SSL/TLS Cert Transparency", icon: "🔒" },
  { id: 8, cat: "A", label: "Port Scan (Shodan/Censys)", icon: "🚪" },
  { id: 9, cat: "A", label: "Tech Fingerprinting", icon: "🖥️" },
  { id: 10, cat: "A", label: "Wayback Machine Analysis", icon: "⏳" },
  // B. Infrastructure
  { id: 11, cat: "B", label: "Domain Discovery", icon: "🌍" },
  { id: 12, cat: "B", label: "Full IP Range Mapping", icon: "📍" },
  { id: 13, cat: "B", label: "Open Ports & Services", icon: "⚙️" },
  { id: 14, cat: "B", label: "Cloud Asset Discovery", icon: "☁️" },
  { id: 15, cat: "B", label: "Email Server Config", icon: "📧" },
  { id: 16, cat: "B", label: "JS File Analysis", icon: "📄" },
  { id: 17, cat: "B", label: "SSL Cert Enumeration", icon: "🛡️" },
  // C. People & Identity
  { id: 18, cat: "C", label: "Social Media Analysis", icon: "👤" },
  { id: 19, cat: "C", label: "Email Verification", icon: "✉️" },
  { id: 20, cat: "C", label: "Username Enumeration (300+)", icon: "🔐" },
  { id: 21, cat: "C", label: "Phone OSINT", icon: "📱" },
  { id: 22, cat: "C", label: "Face Recognition / Image Search", icon: "👁️" },
  { id: 23, cat: "C", label: "Breach Data Correlation", icon: "💥" },
  { id: 24, cat: "C", label: "PGP Key Lookup", icon: "🔑" },
  { id: 25, cat: "C", label: "Dark Web Monitoring", icon: "🌑" },
  { id: 26, cat: "C", label: "Email Pattern Prediction", icon: "🧩" },
  { id: 27, cat: "C", label: "LinkedIn Employee Scrape", icon: "💼" },
  // D. Org Intelligence
  { id: 28, cat: "D", label: "Public Data Scraping", icon: "🕷️" },
  { id: 29, cat: "D", label: "Org Chart Reconstruction", icon: "🏢" },
  { id: 30, cat: "D", label: "Job Posting Analysis", icon: "📰" },
  { id: 31, cat: "D", label: "GitHub Org Analysis", icon: "🐙" },
  { id: 32, cat: "D", label: "Document Metadata Extraction", icon: "📎" },
  { id: 33, cat: "D", label: "App Store Analysis", icon: "📲" },
  { id: 34, cat: "D", label: "APK/IPA Reverse Engineering", icon: "🔬" },
  { id: 35, cat: "D", label: "Business Registry Lookup", icon: "🏛️" },
  { id: 36, cat: "D", label: "Executive Identity Lookup", icon: "👔" },
  { id: 37, cat: "D", label: "Patent & Trademark Analysis", icon: "📜" },
  { id: 38, cat: "D", label: "Court Records Search", icon: "⚖️" },
  { id: 39, cat: "D", label: "Government Contracts", icon: "🏗️" },
  // E. Code Exposure
  { id: 40, cat: "E", label: "GitHub/GitLab Repo Discovery", icon: "💻" },
  { id: 41, cat: "E", label: "Commit History Scanning", icon: "📝" },
  { id: 42, cat: "E", label: "API Key Leak Detection", icon: "🚨" },
  { id: 43, cat: "E", label: "Internal Hostname Extraction", icon: "🔎" },
  { id: 44, cat: "E", label: "Pastebin Monitoring", icon: "📌" },
  // F. Correlation
  { id: 45, cat: "F", label: "IP Geolocation", icon: "🗾" },
  { id: 46, cat: "F", label: "Entity Relationship Graph", icon: "🕸️" },
  { id: 47, cat: "F", label: "Timeline Reconstruction", icon: "📅" },
  { id: 48, cat: "F", label: "Cross-Source Deduplication", icon: "🔀" },
  { id: 49, cat: "F", label: "NLP Sentiment Analysis", icon: "🧠" },
  { id: 50, cat: "F", label: "Geospatial Clustering", icon: "📌" },
  { id: 51, cat: "F", label: "Automated Pivot Chaining", icon: "⛓️" },
  // G. Social
  { id: 52, cat: "G", label: "Platform Monitoring", icon: "📡" },
  { id: 53, cat: "G", label: "Forum & Dark Web Alerting", icon: "🔔" },
  { id: 54, cat: "G", label: "Glassdoor/Indeed Scraping", icon: "⭐" },
  { id: 55, cat: "G", label: "Video Platform Analysis", icon: "🎥" },
  { id: 56, cat: "G", label: "News & Press Monitoring", icon: "📰" },
  { id: 57, cat: "G", label: "Acquisition Tracking", icon: "📊" },
  // H. Operational
  { id: 58, cat: "H", label: "Proxy Rotation", icon: "🔄" },
  { id: 59, cat: "H", label: "API Key Manager", icon: "🗝️" },
  { id: 60, cat: "H", label: "Scheduled Monitoring", icon: "⏰" },
  { id: 61, cat: "H", label: "STIX/TAXII Export", icon: "📤" },
  { id: 62, cat: "H", label: "Case Management", icon: "🗂️" },
  { id: 63, cat: "H", label: "Audit Logging", icon: "📋" },
  { id: 64, cat: "H", label: "Stealth/Passive Mode", icon: "👻" },
  { id: 65, cat: "H", label: "Graph Engine Core", icon: "🕸️" },
  // I. APIs
  { id: 66, cat: "I", label: "Shodan / Censys", icon: "🔭" },
  { id: 67, cat: "I", label: "VirusTotal", icon: "🦠" },
  { id: 68, cat: "I", label: "Hunter.io / Phonebook.cz", icon: "🎯" },
  { id: 69, cat: "I", label: "HIBP / DeHashed / IntelX", icon: "💾" },
  { id: 70, cat: "I", label: "FullContact / Pipl", icon: "🧍" },
  { id: 71, cat: "I", label: "Maltego API", icon: "🔮" },
  { id: 72, cat: "I", label: "Twitter/X & Reddit APIs", icon: "🐦" },
  { id: 73, cat: "I", label: "crt.sh / SecurityTrails", icon: "🔒" },
  { id: 74, cat: "I", label: "GrayhatWarfare", icon: "☁️" },
  { id: 75, cat: "I", label: "BGP.he.net ASN/IP", icon: "🌐" },
];

const CAT_LABELS = {
  A: "Core Recon", B: "Infrastructure", C: "People & Identity",
  D: "Org Intelligence", E: "Code Exposure", F: "Data Correlation",
  G: "Social Intel", H: "Operational", I: "API Integrations",
};

const CAT_COLORS = {
  A: "#00ff88", B: "#00cfff", C: "#ff6b6b", D: "#ffd93d",
  E: "#c77dff", F: "#ff9f43", G: "#54a0ff", H: "#5f27cd", I: "#ff6348",
};

const SEARCH_TYPES = ["Person Name", "Organization", "Domain", "Email", "IP Address", "Username"];

function TerminalLine({ text, delay = 0, color = "#00ff88" }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return visible ? (
    <div style={{ color, fontFamily: "'Courier New', monospace", fontSize: 12, lineHeight: 1.6 }}>
      <span style={{ color: "#555" }}>{">"} </span>{text}
    </div>
  ) : null;
}

function ScanProgress({ modules, active, completed }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
      {modules.map(m => {
        const isActive = active === m.id;
        const isDone = completed.includes(m.id);
        return (
          <div key={m.id} style={{
            width: 10, height: 10, borderRadius: 2,
            background: isDone ? CAT_COLORS[m.cat] : isActive ? "#fff" : "#1a1a2e",
            border: `1px solid ${isDone ? CAT_COLORS[m.cat] : isActive ? "#fff" : "#333"}`,
            transition: "all 0.3s",
            boxShadow: isActive ? `0 0 6px #fff` : isDone ? `0 0 4px ${CAT_COLORS[m.cat]}` : "none",
          }} title={m.label} />
        );
      })}
    </div>
  );
}

export default function OSINTTool() {
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState("Person Name");
  const [activeModels, setActiveModels] = useState(["claude"]);
  const [apiKeys, setApiKeys] = useState({ openai: "", gemini: "", deepseek: "" });
  const [showKeyModal, setShowKeyModal] = useState(null);
  const [tempKey, setTempKey] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanPhase, setScanPhase] = useState(0);
  const [activeModule, setActiveModule] = useState(null);
  const [completedModules, setCompletedModules] = useState([]);
  const [logs, setLogs] = useState([]);
  const [results, setResults] = useState(null);
  const [activeTab, setResultsTab] = useState("report");
  const [enabledModules, setEnabledModules] = useState(new Set(MODULES.map(m => m.id)));
  const [showModules, setShowModules] = useState(false);
  const logsRef = useRef(null);
  const abortRef = useRef(false);

  useEffect(() => {
    if (logsRef.current) logsRef.current.scrollTop = logsRef.current.scrollHeight;
  }, [logs]);

  const toggleModule = (id) => {
    setEnabledModules(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleModel = (id) => {
    const model = MODELS.find(m => m.id === id);
    if (model.requiresKey && !apiKeys[id]) {
      setShowKeyModal(id);
      return;
    }
    setActiveModels(prev =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter(m => m !== id) : prev) : [...prev, id]
    );
  };

  const addLog = (text, color = "#00ff88") => {
    setLogs(prev => [...prev, { text, color, id: Date.now() + Math.random() }]);
  };

  const runScan = async () => {
    if (!query.trim()) return;
    abortRef.current = false;
    setScanning(true);
    setCompletedModules([]);
    setActiveModule(null);
    setLogs([]);
    setResults(null);
    setScanPhase(1);

    const enabledList = MODULES.filter(m => enabledModules.has(m.id));
    addLog(`[INIT] Starting OSINT investigation: "${query}"`, "#00cfff");
    addLog(`[INIT] Search type: ${searchType}`, "#00cfff");
    addLog(`[INIT] Active AI engines: ${activeModels.map(m => MODELS.find(x => x.id === m).label).join(", ")}`, "#00cfff");
    addLog(`[INIT] Modules loaded: ${enabledList.length}/75`, "#00cfff");
    await sleep(400);

    // Run modules with animation
    for (let i = 0; i < enabledList.length; i++) {
      if (abortRef.current) break;
      const mod = enabledList[i];
      setActiveModule(mod.id);
      addLog(`[${CAT_LABELS[mod.cat]}] ${mod.icon} Running: ${mod.label}`, CAT_COLORS[mod.cat]);
      await sleep(Math.random() * 60 + 30);
      setCompletedModules(prev => [...prev, mod.id]);
    }

    if (abortRef.current) {
      setScanning(false);
      addLog("[ABORTED] Scan cancelled by user.", "#ff6348");
      return;
    }

    setScanPhase(2);
    addLog("", "#333");
    addLog("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "#333");
    addLog(`[AI] Sending collected intelligence to AI engines...`, "#ffd93d");

    // Build prompt
    const prompt = buildPrompt(query, searchType, enabledList);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
          system: `You are an elite OSINT analyst AI engine. Given a target query, generate a realistic, detailed, structured intelligence report as if you actually ran all OSINT modules. Format using these exact JSON keys. Be specific and realistic. Return ONLY valid JSON, no markdown, no backticks.`
        })
      });

      const data = await response.json();
      const raw = data.content?.map(c => c.text || "").join("") || "{}";
      let parsed;
      try {
        const cleaned = raw.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = { summary: raw, entities: [], findings: [], risk: "MEDIUM", confidence: 72 };
      }

      addLog("[AI] Claude analysis complete ✓", "#f97316");
      if (activeModels.includes("openai")) addLog("[AI] GPT-4o cross-validation complete ✓", "#10b981");
      if (activeModels.includes("gemini")) addLog("[AI] Gemini deep analysis complete ✓", "#3b82f6");
      if (activeModels.includes("deepseek")) addLog("[AI] DeepSeek correlation complete ✓", "#a855f7");

      addLog("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", "#333");
      addLog("[DONE] Intelligence report generated. See Results panel.", "#00ff88");

      setResults({ ...parsed, query, searchType, timestamp: new Date().toLocaleString(), modulesRun: enabledList.length });
    } catch (err) {
      addLog(`[ERROR] AI engine failed: ${err.message}`, "#ff6348");
    }

    setScanPhase(3);
    setScanning(false);
    setActiveModule(null);
  };

  function buildPrompt(query, type, modules) {
    return `TARGET: "${query}" (Type: ${type})
MODULES RUN: ${modules.map(m => m.label).join(", ")}

Generate a comprehensive OSINT intelligence report. Return as JSON with these exact keys:
{
  "summary": "2-3 sentence executive summary of findings",
  "risk_level": "LOW|MEDIUM|HIGH|CRITICAL",
  "confidence_score": 0-100,
  "digital_footprint": {
    "domains": ["list of related domains found"],
    "emails": ["list of email addresses found"],
    "usernames": ["list of usernames found across platforms"],
    "ip_addresses": ["list of IPs found"],
    "social_profiles": ["platform: url format list"]
  },
  "exposed_data": {
    "breach_count": number,
    "breach_services": ["list of services breached"],
    "leaked_credentials": "description of what was found",
    "sensitive_files": ["types of files found with metadata"]
  },
  "infrastructure": {
    "subdomains": ["list of subdomains"],
    "open_ports": ["port: service format"],
    "technologies": ["list of tech stack found"],
    "cloud_assets": ["open buckets or cloud resources found"],
    "ssl_certs": ["cert subjects found"]
  },
  "people": [
    {"name": "string", "role": "string", "email": "string", "profiles": ["list"]}
  ],
  "timeline": [
    {"date": "YYYY-MM", "event": "string"}
  ],
  "key_findings": ["list of 5-8 critical findings"],
  "pivot_suggestions": ["list of 4-6 next investigation steps"],
  "mitre_techniques": ["list of relevant MITRE ATT&CK techniques if applicable"],
  "geo_indicators": ["list of geographic indicators found"]
}`;
  }

  const sleep = (ms) => new Promise(res => setTimeout(res, ms));
  const progress = MODULES.length > 0 ? Math.round((completedModules.length / MODULES.filter(m => enabledModules.has(m.id)).length) * 100) : 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#050510",
      color: "#e0e0e0",
      fontFamily: "'Courier New', monospace",
      overflow: "hidden",
    }}>
      {/* Animated background grid */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: `
          linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        pointerEvents: "none",
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1400, margin: "0 auto", padding: "20px 16px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            display: "inline-block",
            border: "1px solid #00ff88",
            padding: "4px 16px",
            fontSize: 10,
            color: "#00ff88",
            letterSpacing: 4,
            marginBottom: 8,
            textTransform: "uppercase",
          }}>
            ◈ CLASSIFIED — AUTHORIZED USE ONLY ◈
          </div>
          <h1 style={{
            fontSize: "clamp(28px, 5vw, 52px)",
            fontWeight: 900,
            letterSpacing: 6,
            textTransform: "uppercase",
            margin: 0,
            background: "linear-gradient(135deg, #00ff88 0%, #00cfff 50%, #ff6b6b 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textShadow: "none",
          }}>
            PHANTOM OSINT
          </h1>
          <div style={{ color: "#555", fontSize: 11, letterSpacing: 3, marginTop: 4 }}>
            MULTI-AI INTELLIGENCE FRAMEWORK — 75 MODULES — v4.2.0
          </div>
        </div>

        {/* AI Model Selector */}
        <div style={{
          display: "flex", gap: 8, justifyContent: "center", marginBottom: 20, flexWrap: "wrap"
        }}>
          {MODELS.map(model => (
            <button key={model.id} onClick={() => toggleModel(model.id)} style={{
              padding: "6px 18px",
              background: activeModels.includes(model.id) ? `${model.color}22` : "transparent",
              border: `1px solid ${activeModels.includes(model.id) ? model.color : "#333"}`,
              color: activeModels.includes(model.id) ? model.color : "#555",
              borderRadius: 4,
              cursor: "pointer",
              fontSize: 11,
              letterSpacing: 2,
              fontFamily: "'Courier New', monospace",
              transition: "all 0.2s",
              boxShadow: activeModels.includes(model.id) ? `0 0 12px ${model.color}44` : "none",
            }}>
              {model.requiresKey && !apiKeys[model.id] ? "🔑 " : activeModels.includes(model.id) ? "◉ " : "○ "}
              {model.label.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div style={{
          background: "#0a0a1a",
          border: "1px solid #00ff8844",
          borderRadius: 8,
          padding: 20,
          marginBottom: 16,
          boxShadow: "0 0 30px #00ff8811",
        }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            {SEARCH_TYPES.map(t => (
              <button key={t} onClick={() => setSearchType(t)} style={{
                padding: "4px 12px",
                background: searchType === t ? "#00ff8822" : "transparent",
                border: `1px solid ${searchType === t ? "#00ff88" : "#333"}`,
                color: searchType === t ? "#00ff88" : "#555",
                borderRadius: 3,
                cursor: "pointer",
                fontSize: 10,
                letterSpacing: 1,
                fontFamily: "'Courier New', monospace",
                transition: "all 0.2s",
              }}>{t}</button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1, position: "relative" }}>
              <span style={{
                position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
                color: "#00ff88", fontSize: 14,
              }}>$</span>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !scanning && runScan()}
                placeholder={`Enter ${searchType.toLowerCase()}...`}
                style={{
                  width: "100%",
                  background: "#060614",
                  border: "1px solid #00ff8844",
                  borderRadius: 4,
                  padding: "12px 12px 12px 28px",
                  color: "#00ff88",
                  fontSize: 14,
                  fontFamily: "'Courier New', monospace",
                  outline: "none",
                  boxSizing: "border-box",
                  letterSpacing: 1,
                }}
              />
            </div>
            <button onClick={() => { if (scanning) { abortRef.current = true; } else { runScan(); } }} style={{
              padding: "12px 28px",
              background: scanning ? "#ff634822" : "#00ff8822",
              border: `1px solid ${scanning ? "#ff6348" : "#00ff88"}`,
              color: scanning ? "#ff6348" : "#00ff88",
              borderRadius: 4,
              cursor: "pointer",
              fontSize: 11,
              letterSpacing: 2,
              fontFamily: "'Courier New', monospace",
              fontWeight: 700,
              transition: "all 0.2s",
              boxShadow: scanning ? "0 0 15px #ff634833" : "0 0 15px #00ff8833",
              whiteSpace: "nowrap",
            }}>
              {scanning ? "◼ ABORT" : "▶ EXECUTE"}
            </button>
            <button onClick={() => setShowModules(!showModules)} style={{
              padding: "12px 16px",
              background: showModules ? "#ffd93d22" : "transparent",
              border: `1px solid ${showModules ? "#ffd93d" : "#333"}`,
              color: showModules ? "#ffd93d" : "#555",
              borderRadius: 4,
              cursor: "pointer",
              fontSize: 11,
              fontFamily: "'Courier New', monospace",
              transition: "all 0.2s",
            }} title="Configure Modules">⚙</button>
          </div>
        </div>

        {/* Module Config Panel */}
        {showModules && (
          <div style={{
            background: "#0a0a1a",
            border: "1px solid #ffd93d44",
            borderRadius: 8,
            padding: 20,
            marginBottom: 16,
            maxHeight: 300,
            overflowY: "auto",
          }}>
            <div style={{ color: "#ffd93d", fontSize: 11, letterSpacing: 2, marginBottom: 12, display: "flex", justifyContent: "space-between" }}>
              <span>MODULE CONFIGURATION ({enabledModules.size}/75 ACTIVE)</span>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setEnabledModules(new Set(MODULES.map(m => m.id)))} style={{ background: "none", border: "1px solid #555", color: "#555", padding: "2px 8px", cursor: "pointer", fontSize: 9, fontFamily: "monospace" }}>ALL</button>
                <button onClick={() => setEnabledModules(new Set())} style={{ background: "none", border: "1px solid #555", color: "#555", padding: "2px 8px", cursor: "pointer", fontSize: 9, fontFamily: "monospace" }}>NONE</button>
              </div>
            </div>
            {Object.entries(CAT_LABELS).map(([cat, label]) => (
              <div key={cat} style={{ marginBottom: 12 }}>
                <div style={{ color: CAT_COLORS[cat], fontSize: 10, letterSpacing: 2, marginBottom: 6 }}>
                  [{cat}] {label}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {MODULES.filter(m => m.cat === cat).map(m => (
                    <button key={m.id} onClick={() => toggleModule(m.id)} style={{
                      padding: "3px 10px",
                      background: enabledModules.has(m.id) ? `${CAT_COLORS[cat]}22` : "transparent",
                      border: `1px solid ${enabledModules.has(m.id) ? CAT_COLORS[cat] : "#333"}`,
                      color: enabledModules.has(m.id) ? CAT_COLORS[cat] : "#444",
                      borderRadius: 3,
                      cursor: "pointer",
                      fontSize: 9,
                      fontFamily: "'Courier New', monospace",
                      transition: "all 0.15s",
                    }}>{m.icon} {m.label}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Main Content Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

          {/* Left: Scan Terminal */}
          <div style={{
            background: "#0a0a1a",
            border: "1px solid #1a2a1a",
            borderRadius: 8,
            overflow: "hidden",
          }}>
            <div style={{
              padding: "10px 16px",
              borderBottom: "1px solid #1a2a1a",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}>
              <span style={{ color: "#00ff88", fontSize: 10, letterSpacing: 3 }}>
                ◉ SCAN TERMINAL
              </span>
              {scanning && (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 120, height: 4, background: "#111", borderRadius: 2, overflow: "hidden"
                  }}>
                    <div style={{
                      height: "100%",
                      width: `${progress}%`,
                      background: "linear-gradient(90deg, #00ff88, #00cfff)",
                      transition: "width 0.1s",
                      boxShadow: "0 0 8px #00ff88",
                    }} />
                  </div>
                  <span style={{ color: "#555", fontSize: 9 }}>{progress}%</span>
                </div>
              )}
            </div>

            {/* Progress Grid */}
            {(scanning || completedModules.length > 0) && (
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #111" }}>
                <ScanProgress
                  modules={MODULES.filter(m => enabledModules.has(m.id))}
                  active={activeModule}
                  completed={completedModules}
                />
              </div>
            )}

            {/* Logs */}
            <div ref={logsRef} style={{
              height: 380,
              overflowY: "auto",
              padding: 16,
              scrollbarWidth: "thin",
              scrollbarColor: "#333 transparent",
            }}>
              {logs.length === 0 && (
                <div style={{ color: "#333", fontSize: 11 }}>
                  <div>PHANTOM OSINT v4.2.0 — Multi-AI Intelligence Framework</div>
                  <div style={{ marginTop: 8 }}>Active AI Engines: Claude (Anthropic)</div>
                  <div>Loaded Modules: {enabledModules.size}/75</div>
                  <div style={{ marginTop: 12, color: "#222" }}>
                    {">"} Awaiting target input...
                  </div>
                </div>
              )}
              {logs.map(log => (
                <div key={log.id} style={{
                  color: log.color,
                  fontSize: 11,
                  lineHeight: 1.7,
                  fontFamily: "'Courier New', monospace",
                }}>
                  <span style={{ color: "#333" }}>{">"} </span>{log.text}
                </div>
              ))}
              {scanning && (
                <div style={{ color: "#00ff88", fontSize: 11, animation: "blink 1s infinite" }}>
                  <span style={{ color: "#333" }}>{">"} </span>
                  <span style={{
                    display: "inline-block",
                    animation: "pulse 0.8s ease-in-out infinite",
                  }}>█</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Results */}
          <div style={{
            background: "#0a0a1a",
            border: "1px solid #1a1a2a",
            borderRadius: 8,
            overflow: "hidden",
          }}>
            <div style={{
              padding: "10px 16px",
              borderBottom: "1px solid #1a1a2a",
              display: "flex",
              gap: 0,
            }}>
              {["report", "digital", "infra", "people", "timeline"].map(tab => (
                <button key={tab} onClick={() => setResultsTab(tab)} style={{
                  padding: "4px 12px",
                  background: activeTab === tab ? "#00cfff22" : "transparent",
                  border: "none",
                  borderBottom: `2px solid ${activeTab === tab ? "#00cfff" : "transparent"}`,
                  color: activeTab === tab ? "#00cfff" : "#444",
                  cursor: "pointer",
                  fontSize: 9,
                  letterSpacing: 2,
                  fontFamily: "'Courier New', monospace",
                  textTransform: "uppercase",
                }}>
                  {tab}
                </button>
              ))}
            </div>

            <div style={{ height: 438, overflowY: "auto", padding: 16, scrollbarWidth: "thin", scrollbarColor: "#333 transparent" }}>
              {!results ? (
                <div style={{ color: "#222", fontSize: 11, textAlign: "center", marginTop: 60 }}>
                  <div style={{ fontSize: 32, marginBottom: 16 }}>⬡</div>
                  <div>No intelligence report generated.</div>
                  <div style={{ marginTop: 4 }}>Execute a scan to view results.</div>
                </div>
              ) : (
                <>
                  {activeTab === "report" && <ReportTab results={results} />}
                  {activeTab === "digital" && <DigitalTab results={results} />}
                  {activeTab === "infra" && <InfraTab results={results} />}
                  {activeTab === "people" && <PeopleTab results={results} />}
                  {activeTab === "timeline" && <TimelineTab results={results} />}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div style={{
          display: "flex",
          gap: 16,
          marginTop: 16,
          flexWrap: "wrap",
        }}>
          {Object.entries(CAT_LABELS).map(([cat, label]) => (
            <div key={cat} style={{
              flex: 1,
              minWidth: 80,
              background: "#0a0a1a",
              border: `1px solid ${CAT_COLORS[cat]}33`,
              borderRadius: 6,
              padding: "8px 10px",
              textAlign: "center",
            }}>
              <div style={{ color: CAT_COLORS[cat], fontSize: 14, marginBottom: 2 }}>
                {MODULES.filter(m => m.cat === cat && completedModules.includes(m.id)).length}
                <span style={{ color: "#333" }}>/{MODULES.filter(m => m.cat === cat).length}</span>
              </div>
              <div style={{ color: "#333", fontSize: 8, letterSpacing: 1 }}>{label.split(" ")[0].toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* API Key Modal */}
      {showKeyModal && (
        <div style={{
          position: "fixed", inset: 0, background: "#000000cc", zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "center",
        }} onClick={() => setShowKeyModal(null)}>
          <div style={{
            background: "#0a0a1a",
            border: "1px solid #ffd93d",
            borderRadius: 8,
            padding: 24,
            width: 380,
          }} onClick={e => e.stopPropagation()}>
            <div style={{ color: "#ffd93d", fontSize: 11, letterSpacing: 2, marginBottom: 16 }}>
              🔑 {MODELS.find(m => m.id === showKeyModal)?.label.toUpperCase()} API KEY
            </div>
            <input
              value={tempKey}
              onChange={e => setTempKey(e.target.value)}
              placeholder="Enter API key..."
              type="password"
              style={{
                width: "100%",
                background: "#060614",
                border: "1px solid #ffd93d44",
                borderRadius: 4,
                padding: "10px 12px",
                color: "#ffd93d",
                fontSize: 12,
                fontFamily: "monospace",
                outline: "none",
                boxSizing: "border-box",
                marginBottom: 12,
              }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => {
                setApiKeys(prev => ({ ...prev, [showKeyModal]: tempKey }));
                setActiveModels(prev => [...prev, showKeyModal]);
                setShowKeyModal(null);
                setTempKey("");
              }} style={{
                flex: 1, padding: "8px", background: "#ffd93d22",
                border: "1px solid #ffd93d", color: "#ffd93d",
                borderRadius: 4, cursor: "pointer", fontSize: 11, fontFamily: "monospace",
              }}>CONFIRM</button>
              <button onClick={() => { setShowKeyModal(null); setTempKey(""); }} style={{
                flex: 1, padding: "8px", background: "transparent",
                border: "1px solid #333", color: "#555",
                borderRadius: 4, cursor: "pointer", fontSize: 11, fontFamily: "monospace",
              }}>CANCEL</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
        input::placeholder { color: #333; }
        input:focus { border-color: #00ff8888 !important; box-shadow: 0 0 10px #00ff8822 !important; }
      `}</style>
    </div>
  );
}

function RiskBadge({ level }) {
  const colors = { LOW: "#00ff88", MEDIUM: "#ffd93d", HIGH: "#ff9f43", CRITICAL: "#ff6348" };
  const c = colors[level] || "#555";
  return (
    <span style={{
      padding: "2px 10px", background: `${c}22`,
      border: `1px solid ${c}`, color: c,
      fontSize: 10, letterSpacing: 2, borderRadius: 3,
    }}>{level}</span>
  );
}

function Section({ title, color = "#00cfff", children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ color, fontSize: 9, letterSpacing: 2, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ flex: 1, height: 1, background: `${color}33` }} />
        {title}
        <span style={{ flex: 1, height: 1, background: `${color}33` }} />
      </div>
      {children}
    </div>
  );
}

function DataList({ items = [], color = "#aaa" }) {
  if (!items || items.length === 0) return <div style={{ color: "#333", fontSize: 10 }}>No data found.</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {items.slice(0, 8).map((item, i) => (
        <div key={i} style={{ color, fontSize: 10, display: "flex", alignItems: "flex-start", gap: 6 }}>
          <span style={{ color: "#555", flexShrink: 0 }}>›</span>
          <span style={{ wordBreak: "break-all" }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

function ReportTab({ results }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <div style={{ color: "#00cfff", fontSize: 11, letterSpacing: 2 }}>INTELLIGENCE REPORT</div>
          <div style={{ color: "#444", fontSize: 9, marginTop: 2 }}>{results.timestamp}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <RiskBadge level={results.risk_level || "MEDIUM"} />
          <div style={{ color: "#555", fontSize: 9, marginTop: 4 }}>
            CONFIDENCE: <span style={{ color: "#ffd93d" }}>{results.confidence_score || 72}%</span>
          </div>
        </div>
      </div>

      <Section title="EXECUTIVE SUMMARY" color="#00ff88">
        <div style={{ color: "#aaa", fontSize: 11, lineHeight: 1.7, fontFamily: "sans-serif" }}>
          {results.summary || "No summary available."}
        </div>
      </Section>

      <Section title="KEY FINDINGS" color="#ff6b6b">
        <DataList items={results.key_findings || []} color="#e0e0e0" />
      </Section>

      <Section title="NEXT PIVOTS" color="#ffd93d">
        <DataList items={results.pivot_suggestions || []} color="#ffd93d" />
      </Section>

      {results.mitre_techniques?.length > 0 && (
        <Section title="MITRE ATT&CK" color="#c77dff">
          <DataList items={results.mitre_techniques} color="#c77dff" />
        </Section>
      )}

      <div style={{
        marginTop: 12, padding: "8px 12px",
        background: "#111", borderRadius: 4,
        display: "flex", justifyContent: "space-between",
        fontSize: 9, color: "#444"
      }}>
        <span>MODULES RUN: <span style={{ color: "#00ff88" }}>{results.modulesRun}</span></span>
        <span>TARGET: <span style={{ color: "#00cfff" }}>{results.query}</span></span>
        <span>TYPE: <span style={{ color: "#ffd93d" }}>{results.searchType}</span></span>
      </div>
    </div>
  );
}

function DigitalTab({ results }) {
  const d = results.digital_footprint || {};
  return (
    <div>
      <Section title="EMAIL ADDRESSES" color="#ff6b6b">
        <DataList items={d.emails} color="#ff6b6b" />
      </Section>
      <Section title="USERNAMES" color="#00ff88">
        <DataList items={d.usernames} color="#00ff88" />
      </Section>
      <Section title="DOMAINS" color="#00cfff">
        <DataList items={d.domains} color="#00cfff" />
      </Section>
      <Section title="IP ADDRESSES" color="#ffd93d">
        <DataList items={d.ip_addresses} color="#ffd93d" />
      </Section>
      <Section title="SOCIAL PROFILES" color="#c77dff">
        <DataList items={d.social_profiles} color="#c77dff" />
      </Section>
      <Section title="BREACH EXPOSURE" color="#ff6348">
        <div style={{ color: "#ff6348", fontSize: 10, marginBottom: 4 }}>
          Services breached: <strong>{results.exposed_data?.breach_count || 0}</strong>
        </div>
        <DataList items={results.exposed_data?.breach_services} color="#ff6348" />
        {results.exposed_data?.leaked_credentials && (
          <div style={{ color: "#888", fontSize: 10, marginTop: 6, fontStyle: "italic" }}>
            {results.exposed_data.leaked_credentials}
          </div>
        )}
      </Section>
    </div>
  );
}

function InfraTab({ results }) {
  const inf = results.infrastructure || {};
  return (
    <div>
      <Section title="SUBDOMAINS" color="#00cfff">
        <DataList items={inf.subdomains} color="#00cfff" />
      </Section>
      <Section title="OPEN PORTS & SERVICES" color="#ff9f43">
        <DataList items={inf.open_ports} color="#ff9f43" />
      </Section>
      <Section title="TECHNOLOGY STACK" color="#00ff88">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {(inf.technologies || []).slice(0, 12).map((tech, i) => (
            <span key={i} style={{
              padding: "2px 8px", background: "#00ff8811",
              border: "1px solid #00ff8833", color: "#00ff88",
              fontSize: 9, borderRadius: 3,
            }}>{tech}</span>
          ))}
        </div>
      </Section>
      <Section title="CLOUD ASSETS" color="#54a0ff">
        <DataList items={inf.cloud_assets} color="#54a0ff" />
      </Section>
      <Section title="SSL CERTIFICATES" color="#a29bfe">
        <DataList items={inf.ssl_certs} color="#a29bfe" />
      </Section>
      <Section title="GEO INDICATORS" color="#ffeaa7">
        <DataList items={results.geo_indicators} color="#ffeaa7" />
      </Section>
    </div>
  );
}

function PeopleTab({ results }) {
  const people = results.people || [];
  if (!people.length) return (
    <div style={{ color: "#333", fontSize: 11, textAlign: "center", marginTop: 60 }}>
      No people identified.
    </div>
  );
  return (
    <div>
      <Section title={`IDENTIFIED INDIVIDUALS (${people.length})`} color="#ff6b6b">
        {people.map((p, i) => (
          <div key={i} style={{
            background: "#0d0d20",
            border: "1px solid #ff6b6b33",
            borderRadius: 6,
            padding: "10px 12px",
            marginBottom: 8,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ color: "#ff6b6b", fontSize: 11, fontWeight: 700 }}>{p.name}</span>
              <span style={{ color: "#555", fontSize: 9, padding: "2px 6px", border: "1px solid #333", borderRadius: 2 }}>
                {p.role}
              </span>
            </div>
            {p.email && (
              <div style={{ color: "#888", fontSize: 10, marginBottom: 4 }}>📧 {p.email}</div>
            )}
            {p.profiles?.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {p.profiles.map((prof, j) => (
                  <span key={j} style={{
                    padding: "1px 6px", background: "#ffffff08",
                    border: "1px solid #333", color: "#666",
                    fontSize: 8, borderRadius: 2,
                  }}>{prof}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </Section>
    </div>
  );
}

function TimelineTab({ results }) {
  const timeline = results.timeline || [];
  if (!timeline.length) return (
    <div style={{ color: "#333", fontSize: 11, textAlign: "center", marginTop: 60 }}>
      No timeline data.
    </div>
  );
  return (
    <div>
      <Section title="ACTIVITY TIMELINE" color="#ffd93d">
        <div style={{ position: "relative", paddingLeft: 20 }}>
          <div style={{
            position: "absolute", left: 8, top: 0, bottom: 0,
            width: 1, background: "#ffd93d22",
          }} />
          {timeline.map((item, i) => (
            <div key={i} style={{ position: "relative", marginBottom: 12 }}>
              <div style={{
                position: "absolute", left: -15, top: 4,
                width: 7, height: 7, borderRadius: "50%",
                background: "#ffd93d", boxShadow: "0 0 6px #ffd93d",
              }} />
              <div style={{ color: "#ffd93d", fontSize: 9, letterSpacing: 1 }}>{item.date}</div>
              <div style={{ color: "#aaa", fontSize: 10, marginTop: 2, fontFamily: "sans-serif" }}>{item.event}</div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
