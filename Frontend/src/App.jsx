import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Heart,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserRound,
  UserRoundPlus,
  UsersRound,
  X,
} from "lucide-react";
import { listFrom, request } from "./api.js";

const emptyPatient = {
  name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "",
  address: "",
  medical_history: "",
};
const emptyDoctor = {
  name: "",
  specialization: "",
  email: "",
  phone: "",
  years_experience: "0",
};

function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function ageFrom(date) {
  if (!date) return "—";
  const birthday = new Date(`${date}T00:00:00`);
  const now = new Date();
  let age = now.getFullYear() - birthday.getFullYear();
  if (
    now.getMonth() < birthday.getMonth() ||
    (now.getMonth() === birthday.getMonth() && now.getDate() < birthday.getDate())
  ) age -= 1;
  return `${age} yrs`;
}

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      if (mode === "register") {
        await request("/auth/register/", { method: "POST", body: payload });
      }
      const result = await request("/auth/login/", {
        method: "POST",
        body: { email: payload.email, password: payload.password },
      });
      onLogin(result);
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <header className="public-nav">
        <a className="brand" href="#" aria-label="Mr.Doc home">
          <span className="brand-mark"><HeartPulse size={19} strokeWidth={2.2} /></span>
          <span>mr<span className="brand-period">.</span>doc</span>
        </a>
        <span className="nav-note"><span className="tiny-dot" /> A calmer way to care</span>
        <button className="nav-login" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Create an account" : "Log in"} <ArrowRight size={15} />
        </button>
      </header>

      <section className="hero">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <div className="eyebrow"><span className="eyebrow-line" /> A LITTLE MORE HUMAN</div>
          <h1>Care, in<br />good <span>company.</span></h1>
          <p className="hero-lede">
            The people behind every appointment matter. Keep your patients, doctors,
            and the details between them beautifully in sync.
          </p>
          <div className="hero-points">
            <div><span className="point-icon"><UsersRound size={17} /></span><span>Every patient, remembered</span></div>
            <div><span className="point-icon"><Heart size={17} /></span><span>Every connection, considered</span></div>
          </div>
          <div className="hero-footnote"><ShieldCheck size={16} /> Private by design. Yours to care for.</div>
        </motion.div>

        <motion.div
          className="auth-card-wrap"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.13, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <div className="floating-note"><span className="status-pulse" /> Care that feels connected</div>
          <div className="doctor-bubble" aria-hidden="true">
            <div className="doctor-person">
              <span className="doctor-body"><i /></span>
              <span className="doctor-neck" />
              <span className="doctor-face"><i /></span>
              <span className="doctor-hair" />
              <span className="doctor-stethoscope" />
            </div>
          </div>
          <div className="auth-card">
            <div className="auth-card-top">
              <span className="auth-kicker">{mode === "login" ? "WELCOME BACK" : "YOUR PRACTICE, IN GOOD HANDS"}</span>
              <span className="auth-lock"><ShieldCheck size={17} /></span>
            </div>
            <h2>{mode === "login" ? "Good to see you." : "Let’s get started."}</h2>
            <p className="auth-subtitle">
              {mode === "login" ? "Sign in to pick up where care left off." : "A more thoughtful home for your practice."}
            </p>
            <form className="auth-form" onSubmit={submit}>
              {mode === "register" && (
                <label>
                  Your name
                  <input name="name" autoComplete="name" placeholder="Dr. Alex Morgan" required />
                </label>
              )}
              <label>
                Email address
                <input name="email" type="email" autoComplete="email" placeholder="you@yourpractice.com" required />
              </label>
              <label>
                Password
                <input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" minLength="8" required />
              </label>
              {error && <div className="form-error" role="alert">{error}</div>}
              <button className="button button-dark auth-submit" disabled={busy}>
                {busy ? "One moment…" : mode === "login" ? "Sign in" : "Create your account"}
                {!busy && <ArrowRight size={16} />}
              </button>
            </form>
            <div className="auth-switch">
              {mode === "login" ? "New to Mr.Doc?" : "Already have an account?"}
              <button onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }}>
                {mode === "login" ? "Create account" : "Sign in"}
              </button>
            </div>
            <div className="auth-assurance"><ShieldCheck size={14} /> Your patient data stays yours.</div>
          </div>
          <div className="small-note"><span className="mini-avatars"><i>A</i><i>M</i><i>+</i></span><span>Made for the people who care.</span></div>
        </motion.div>
      </section>

      <footer className="public-footer">
        <span>© 2026 Mr.Doc</span><span>Thoughtful care starts here.</span>
        <a href="mailto:hello@mrdoc.care"><CircleHelp size={15} /> Need a hand?</a>
      </footer>
    </main>
  );
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("mrdoc-access") || "");
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mrdoc-user") || "null"); } catch { return null; }
  });
  const [section, setSection] = useState("overview");
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [query, setQuery] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const setAccessToken = useCallback((value) => {
    setToken(value);
    if (!value) {
      setUser(null);
      localStorage.removeItem("mrdoc-user");
      localStorage.removeItem("mrdoc-refresh");
      localStorage.removeItem("mrdoc-access");
    } else {
      localStorage.setItem("mrdoc-access", value);
    }
  }, []);

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const options = { token, onTokenChange: setAccessToken };
      const [patientData, doctorData, mappingData] = await Promise.all([
        request("/patients/", options),
        request("/doctors/", options),
        request("/mappings/", options),
      ]);
      setPatients(listFrom(patientData));
      setDoctors(listFrom(doctorData));
      setMappings(listFrom(mappingData));
    } catch (reason) {
      setError(reason.message);
    } finally {
      setLoading(false);
    }
  }, [token, setAccessToken]);

  useEffect(() => { loadData(); }, [loadData]);

  function onLogin(result) {
    localStorage.setItem("mrdoc-access", result.access);
    localStorage.setItem("mrdoc-refresh", result.refresh);
    localStorage.setItem("mrdoc-user", JSON.stringify(result.user));
    setUser(result.user);
    setToken(result.access);
  }

  async function saveRecord(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    const kind = modal.kind;
    const editing = modal.record;
    const endpoint = kind === "patient" ? "/patients/" : "/doctors/";
    try {
      await request(`${endpoint}${editing ? `${editing.id}/` : ""}`, {
        method: editing ? "PUT" : "POST",
        body: kind === "doctor" ? { ...body, years_experience: Number(body.years_experience) } : body,
        token,
        onTokenChange: setAccessToken,
      });
      setModal(null);
      await loadData();
    } catch (reason) {
      setError(reason.message);
    }
  }

  async function createMapping(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      await request("/mappings/", { method: "POST", body, token, onTokenChange: setAccessToken });
      setModal(null);
      await loadData();
    } catch (reason) {
      setError(reason.message);
    }
  }

  async function removeRecord(kind, id) {
    const label = kind === "patient" ? "patient" : "doctor";
    if (!window.confirm(`Delete this ${label}? This action cannot be undone.`)) return;
    try {
      await request(`/${kind}s/${id}/`, { method: "DELETE", token, onTokenChange: setAccessToken });
      await loadData();
    } catch (reason) {
      setError(reason.message);
    }
  }

  async function removeMapping(id) {
    try {
      await request(`/mappings/${id}/`, { method: "DELETE", token, onTokenChange: setAccessToken });
      await loadData();
    } catch (reason) {
      setError(reason.message);
    }
  }

  const filteredPatients = useMemo(() => patients.filter((patient) =>
    `${patient.name} ${patient.email} ${patient.phone}`.toLowerCase().includes(query.toLowerCase()),
  ), [patients, query]);
  const filteredDoctors = useMemo(() => doctors.filter((doctor) =>
    `${doctor.name} ${doctor.specialization}`.toLowerCase().includes(query.toLowerCase()),
  ), [doctors, query]);

  if (!token) return <AuthPage onLogin={onLogin} />;

  const nav = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "patients", label: "Patients", icon: UsersRound, count: patients.length },
    { key: "doctors", label: "Doctors", icon: Stethoscope },
    { key: "connections", label: "Care connections", icon: Heart, count: mappings.length },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <a className="brand sidebar-brand" href="#" onClick={() => setSection("overview")}>
          <span className="brand-mark"><HeartPulse size={18} strokeWidth={2.2} /></span>
          <span>mr<span className="brand-period">.</span>doc</span>
        </a>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {nav.map(({ key, label, icon: Icon, count }) => (
            <button key={key} className={`side-link ${section === key ? "active" : ""}`} onClick={() => { setSection(key); setMobileMenu(false); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{count > 0 && <small>{count}</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><HeartPulse size={17} /></span>
            <strong>Good care adds up.</strong>
            <p>A little organization makes more room for the human stuff.</p>
          </div>
          <button className="side-link side-utility" onClick={() => setError("For account support, contact hello@mrdoc.care.")}>
            <Settings size={17} /> Settings
          </button>
          <button className="side-link side-utility" onClick={() => setAccessToken("")}>
            <LogOut size={17} /> Sign out
          </button>
          <div className="profile-block">
            <span className="profile-avatar">{initials(user?.name)}</span>
            <span className="profile-info"><strong>{user?.name || "Your account"}</strong><small>{user?.email}</small></span>
            <MoreHorizontal size={18} className="profile-more" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="app-header">
          <button className="mobile-menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{nav.find((item) => item.key === section)?.label}</strong></div>
          <div className="header-actions">
            <div className="header-date"><CalendarDays size={15} /> {new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(new Date())}</div>
            <button className="header-help" aria-label="Help" onClick={() => setError("For account support, contact hello@mrdoc.care.")}><CircleHelp size={18} /></button>
            <span className="profile-avatar header-avatar">{initials(user?.name)}</span>
          </div>
        </header>

        <div className="content-wrap">
          {error && <div className="notice" role="alert"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss"><X size={16} /></button></div>}
          {section === "overview" && (
            <Overview
              user={user}
              patients={patients}
              doctors={doctors}
              mappings={mappings}
              loading={loading}
              onNavigate={setSection}
              onAdd={() => setModal({ kind: "patient" })}
              onAssign={() => setModal({ kind: "mapping" })}
              onViewPatient={(patient) => setModal({ kind: "patient", record: patient })}
            />
          )}
          {section === "patients" && (
            <PatientsView
              patients={filteredPatients}
              query={query}
              setQuery={setQuery}
              loading={loading}
              onAdd={() => setModal({ kind: "patient" })}
              onEdit={(record) => setModal({ kind: "patient", record })}
              onDelete={(id) => removeRecord("patient", id)}
              onAssign={() => setModal({ kind: "mapping" })}
            />
          )}
          {section === "doctors" && (
            <DoctorsView
              doctors={filteredDoctors}
              query={query}
              setQuery={setQuery}
              loading={loading}
              onAdd={() => setModal({ kind: "doctor" })}
              onEdit={(record) => setModal({ kind: "doctor", record })}
              onDelete={(id) => removeRecord("doctor", id)}
            />
          )}
          {section === "connections" && (
            <ConnectionsView
              mappings={mappings}
              loading={loading}
              onAdd={() => setModal({ kind: "mapping" })}
              onRemove={removeMapping}
            />
          )}
        </div>
        <footer className="app-footer"><span>Made with care, for people who care.</span><span><ShieldCheck size={14} /> Your practice stays private</span></footer>
      </main>

      <AnimatePresence>
        {modal && (
          <Modal onClose={() => setModal(null)}>
            {modal.kind === "mapping" ? (
              <MappingForm patients={patients} doctors={doctors} onSubmit={createMapping} onCancel={() => setModal(null)} />
            ) : (
              <RecordForm
                kind={modal.kind}
                record={modal.record}
                onSubmit={saveRecord}
                onCancel={() => setModal(null)}
              />
            )}
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function Overview({ user, patients, doctors, mappings, loading, onNavigate, onAdd, onAssign, onViewPatient }) {
  const today = new Date();
  const date = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(today);
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const hour = today.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const connectedPatients = new Set(mappings.map((mapping) => mapping.patient)).size;

  return (
    <motion.div className="page-enter" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="welcome-row">
        <div><div className="eyebrow">YOUR PRACTICE, AT A GLANCE</div><h1>{greeting}, {firstName}<span className="hello-period">.</span></h1><p className="welcome-sub">{date} <span className="dot-separator">·</span> A good day to make care feel a little closer.</p></div>
        <button className="button button-dark" onClick={onAdd}><Plus size={17} /> Add a patient</button>
      </div>
      <section className="welcome-banner">
        <div className="banner-copy">
          <span className="banner-overline"><span className="status-pulse" /> YOUR CARE DESK</span>
          <h2>Everything in its<br />right place.</h2>
          <p>Your people, their care teams, and the details that keep it all connected.</p>
          <button className="banner-link" onClick={() => onNavigate("patients")}>Explore your patients <ArrowRight size={15} /></button>
        </div>
        <div className="banner-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="art-cross"><span /><i /></div>
          <div className="art-card art-card-one"><span className="art-avatar art-avatar-sage">JM</span><span><b>Care, connected</b><small>One thoughtful step at a time</small></span><Heart size={16} /></div>
          <div className="art-card art-card-two"><span className="art-check"><Check size={13} /></span><span><b>All in good hands</b><small>Your practice is up to date</small></span></div>
        </div>
        <div className="banner-index">01 <span>/</span> 03</div>
      </section>

      <section className="stat-grid" aria-label="Practice summary">
        <StatCard label="Your patients" value={patients.length} icon={UsersRound} note="people in your care" accent="sage" loading={loading} onClick={() => onNavigate("patients")} />
        <StatCard label="Care team" value={doctors.length} icon={Stethoscope} note="doctors in the directory" accent="cream" loading={loading} onClick={() => onNavigate("doctors")} />
        <StatCard label="Connections" value={mappings.length} icon={Heart} note={`${connectedPatients} patients with a care team`} accent="pink" loading={loading} onClick={() => onNavigate("connections")} />
      </section>

      <section className="overview-lower">
        <div className="panel recent-panel">
          <div className="panel-heading"><div><span className="panel-kicker">THE PEOPLE YOU CARE FOR</span><h2>Recently added</h2></div><button className="text-button" onClick={() => onNavigate("patients")}>All patients <ArrowRight size={15} /></button></div>
          {patients.length ? (
            <div className="recent-list">
              {patients.slice(0, 4).map((patient, index) => (
                <button className="recent-row" key={patient.id} onClick={() => onViewPatient(patient)}>
                  <span className={`person-avatar avatar-${index % 4}`}>{initials(patient.name)}</span>
                  <span className="person-main"><strong>{patient.name}</strong><small>{patient.email || patient.phone || "Contact details not added"}</small></span>
                  <span className="patient-age">{ageFrom(patient.date_of_birth)}</span>
                  <ArrowUpRight size={16} className="row-arrow" />
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-inline"><span className="empty-icon"><UserRoundPlus size={20} /></span><strong>Your first patient goes here.</strong><p>Start with one person. The rest falls into place.</p><button className="text-button" onClick={onAdd}>Add your first patient <ArrowRight size={15} /></button></div>
          )}
        </div>
        <div className="panel quick-panel">
          <div className="panel-heading"><div><span className="panel-kicker">A GOOD NEXT STEP</span><h2>Keep care connected</h2></div><span className="quick-stamp"><Activity size={17} /></span></div>
          <p className="quick-description">A thoughtful care team makes all the difference. Bring the right people together.</p>
          <div className="quick-people"><span className="person-avatar avatar-olive"><UserRound size={15} /></span><span className="quick-plus"><Plus size={14} /></span><span className="person-avatar avatar-lilac"><Stethoscope size={15} /></span><span className="quick-caption">patient + doctor</span></div>
          <button className="button button-light quick-button" onClick={doctors.length ? onAssign : () => onNavigate("doctors")}>
            {doctors.length ? "Make a connection" : "Add a doctor first"} <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </motion.div>
  );
}

function StatCard({ label, value, icon: Icon, note, accent, loading, onClick }) {
  return (
    <button className={`stat-card stat-${accent}`} onClick={onClick}>
      <div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={17} strokeWidth={1.8} /></span></div>
      <div className="stat-value">{loading ? <span className="skeleton-value" /> : value}</div>
      <div className="stat-note">{note}<ArrowUpRight size={14} /></div>
    </button>
  );
}

function PageHeading({ kicker, title, description, buttonLabel, onClick, icon: Icon = Plus }) {
  return (
    <div className="page-heading">
      <div><div className="eyebrow">{kicker}</div><h1>{title}<span className="hello-period">.</span></h1><p>{description}</p></div>
      {buttonLabel && <button className="button button-dark" onClick={onClick}><Icon size={17} /> {buttonLabel}</button>}
    </div>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return <label className="search-box"><Search size={16} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>;
}

function PatientsView({ patients, query, setQuery, loading, onAdd, onEdit, onDelete, onAssign }) {
  return (
    <motion.div className="page-enter" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeading kicker="PEOPLE FIRST, ALWAYS" title="Your patients" description="A thoughtful record of the people in your care." buttonLabel="Add a patient" onClick={onAdd} />
      <section className="panel data-panel">
        <div className="data-toolbar"><div className="data-count"><strong>{patients.length}</strong> {patients.length === 1 ? "patient" : "patients"}</div><SearchBox value={query} onChange={setQuery} placeholder="Find someone…" /></div>
        {loading ? <LoadingRows /> : patients.length ? (
          <div className="table-scroll"><table><thead><tr><th>PATIENT</th><th>CONTACT</th><th>AGE</th><th>GENDER</th><th>ADDED</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>{patients.map((patient, index) => <tr key={patient.id}>
              <td><span className="table-person"><span className={`person-avatar avatar-${index % 4}`}>{initials(patient.name)}</span><strong>{patient.name}</strong></span></td>
              <td><span className="table-contact">{patient.email || patient.phone || "—"}</span></td>
              <td>{ageFrom(patient.date_of_birth)}</td><td><span className="soft-tag">{patient.gender?.replaceAll("_", " ") || "Not specified"}</span></td>
              <td>{new Date(patient.created_at).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}</td>
              <td><div className="row-actions"><button title="Assign a doctor" onClick={onAssign}><Heart size={15} /></button><button title="Edit patient" onClick={() => onEdit(patient)}><MoreHorizontal size={17} /></button><button title="Delete patient" onClick={() => onDelete(patient.id)}><Trash2 size={15} /></button></div></td>
            </tr>)}</tbody>
          </table></div>
        ) : <EmptyState icon={UsersRound} title={query ? "No patients found." : "A little space for your first patient."} text={query ? "Try a different name or clear your search." : "Keep the details that make every visit feel personal."} buttonLabel={query ? "" : "Add a patient"} onClick={onAdd} />}
      </section>
    </motion.div>
  );
}

function DoctorsView({ doctors, query, setQuery, loading, onAdd, onEdit, onDelete }) {
  return (
    <motion.div className="page-enter" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeading kicker="GOOD PEOPLE, GOOD CARE" title="Your doctors" description="The clinicians who help make your care feel complete." buttonLabel="Add a doctor" onClick={onAdd} icon={UserRoundPlus} />
      <section className="panel data-panel">
        <div className="data-toolbar"><div className="data-count"><strong>{doctors.length}</strong> {doctors.length === 1 ? "doctor" : "doctors"} in your directory</div><SearchBox value={query} onChange={setQuery} placeholder="Find a doctor…" /></div>
        {loading ? <LoadingRows /> : doctors.length ? (
          <div className="doctor-grid">{doctors.map((doctor, index) => (
            <article className="doctor-card" key={doctor.id}>
              <div className="doctor-card-top"><span className={`doctor-avatar doctor-avatar-${index % 4}`}><Stethoscope size={20} /></span><button className="doctor-menu" onClick={() => onEdit(doctor)} aria-label={`Edit ${doctor.name}`}><MoreHorizontal size={20} /></button></div>
              <span className="doctor-specialty">{doctor.specialization}</span><h3>Dr. {doctor.name}</h3>
              <p>{doctor.email || doctor.phone || "Contact details not added"}</p>
              <div className="doctor-card-foot"><span><Clock3 size={14} /> {doctor.years_experience} years experience</span><button onClick={() => onDelete(doctor.id)} title="Delete doctor"><Trash2 size={15} /></button></div>
            </article>
          ))}</div>
        ) : <EmptyState icon={Stethoscope} title={query ? "No doctors found." : "Good care is a team effort."} text={query ? "Try another name or specialty." : "Add a doctor to start building your care directory."} buttonLabel={query ? "" : "Add a doctor"} onClick={onAdd} />}
      </section>
    </motion.div>
  );
}

function ConnectionsView({ mappings, loading, onAdd, onRemove }) {
  return (
    <motion.div className="page-enter" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeading kicker="BETTER, TOGETHER" title="Care connections" description="The right people, connected around the right care." buttonLabel="Make a connection" onClick={onAdd} icon={Heart} />
      {loading ? <div className="panel"><LoadingRows /></div> : mappings.length ? (
        <div className="connection-grid">{mappings.map((mapping, index) => (
          <article className="connection-card" key={mapping.id}>
            <div className="connection-top"><span className="connection-label"><span className="status-pulse" /> CONNECTED CARE</span><button onClick={() => onRemove(mapping.id)} title="Remove connection"><X size={16} /></button></div>
            <div className="connection-people">
              <span className={`person-avatar avatar-${index % 4}`}>{initials(mapping.patient_name)}</span>
              <span className="connection-line"><i /><Heart size={14} fill="currentColor" /><i /></span>
              <span className={`doctor-avatar doctor-avatar-${(index + 2) % 4}`}><Stethoscope size={18} /></span>
            </div>
            <h3>{mapping.patient_name}</h3>
            <p>Dr. {mapping.doctor_details?.name}</p>
            <span className="connection-specialty">{mapping.doctor_details?.specialization}</span>
            <div className="connection-date">Connected {new Date(mapping.created_at).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" })}</div>
          </article>
        ))}</div>
      ) : <div className="panel"><EmptyState icon={Heart} title="Good things happen when care connects." text="Pair a patient with a doctor to make their care team feel a little closer." buttonLabel="Make a connection" onClick={onAdd} /></div>}
    </motion.div>
  );
}

function LoadingRows() {
  return <div className="loading-rows"><span /><span /><span /><span /></div>;
}

function EmptyState({ icon: Icon, title, text, buttonLabel, onClick }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p>{buttonLabel && <button className="button button-light" onClick={onClick}><Plus size={16} /> {buttonLabel}</button>}</div>;
}

function Modal({ children, onClose }) {
  useEffect(() => {
    function onKey(event) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.div className="modal-card" initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        {children}
      </motion.div>
    </motion.div>
  );
}

function RecordForm({ kind, record, onSubmit, onCancel }) {
  const isPatient = kind === "patient";
  const defaults = record || (isPatient ? emptyPatient : emptyDoctor);
  return (
    <>
      <div className="modal-heading"><span className="modal-icon">{isPatient ? <UsersRound size={19} /> : <Stethoscope size={19} />}</span><span className="panel-kicker">{record ? "KEEPING DETAILS CURRENT" : "A THOUGHTFUL FIRST STEP"}</span><h2>{record ? "A small update." : isPatient ? "Add a patient." : "Add a doctor."}</h2><p>{record ? "The details that help care feel personal." : isPatient ? "Let’s make room for someone in your care." : "Add someone good to your care directory."}</p></div>
      <form className="record-form" onSubmit={onSubmit}>
        <label>{isPatient ? "Patient’s name" : "Doctor’s name"}<input name="name" required defaultValue={defaults.name} placeholder={isPatient ? "Jamie Parker" : "Morgan Patel"} /></label>
        {!isPatient && <label>Specialty<input name="specialization" required defaultValue={defaults.specialization} placeholder="Family medicine" /></label>}
        <div className="form-row">
          <label>Email address<input name="email" type="email" defaultValue={defaults.email} placeholder="name@example.com" /></label>
          <label>Phone<input name="phone" type="tel" defaultValue={defaults.phone} placeholder="+1 (555) 000-0000" /></label>
        </div>
        {isPatient ? (
          <>
            <div className="form-row">
              <label>Date of birth<input name="date_of_birth" type="date" max={new Date().toISOString().slice(0, 10)} defaultValue={defaults.date_of_birth || ""} /></label>
              <label>Gender<select name="gender" defaultValue={defaults.gender || ""}><option value="">Not specified</option><option value="female">Female</option><option value="male">Male</option><option value="non_binary">Non-binary</option><option value="prefer_not_to_say">Prefer not to say</option></select></label>
            </div>
            <label>Address<input name="address" defaultValue={defaults.address} placeholder="Street, city, postcode" /></label>
            <label>Medical notes<textarea name="medical_history" rows="3" defaultValue={defaults.medical_history} placeholder="Anything helpful to remember…" /></label>
          </>
        ) : <label>Years of experience<input name="years_experience" type="number" min="0" max="80" defaultValue={defaults.years_experience ?? 0} /></label>}
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button className="button button-dark">{record ? "Save changes" : isPatient ? "Add patient" : "Add doctor"} <ArrowRight size={15} /></button></div>
      </form>
    </>
  );
}

function MappingForm({ patients, doctors, onSubmit, onCancel }) {
  return (
    <>
      <div className="modal-heading"><span className="modal-icon"><Heart size={19} /></span><span className="panel-kicker">BETTER, TOGETHER</span><h2>Bring care together.</h2><p>Connect a patient with someone on their care team.</p></div>
      {!patients.length || !doctors.length ? (
        <div className="mapping-empty"><p>You’ll need at least one patient and one doctor before making a connection.</p><button className="button button-quiet" onClick={onCancel}>Got it</button></div>
      ) : (
        <form className="record-form" onSubmit={onSubmit}>
          <label>Patient<select name="patient" defaultValue="" required><option value="" disabled>Choose a patient</option>{patients.map((patient) => <option value={patient.id} key={patient.id}>{patient.name}</option>)}</select></label>
          <label>Doctor<select name="doctor" defaultValue="" required><option value="" disabled>Choose a doctor</option>{doctors.map((doctor) => <option value={doctor.id} key={doctor.id}>Dr. {doctor.name} · {doctor.specialization}</option>)}</select></label>
          <div className="connection-preview"><span className="person-avatar avatar-olive"><UserRound size={15} /></span><span className="preview-rule" /><Heart size={15} /><span className="preview-rule" /><span className="doctor-avatar doctor-avatar-1"><Stethoscope size={15} /></span><small>A more connected care team.</small></div>
          <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onCancel}>Cancel</button><button className="button button-dark">Make connection <ArrowRight size={15} /></button></div>
        </form>
      )}
    </>
  );
}

export default App;
