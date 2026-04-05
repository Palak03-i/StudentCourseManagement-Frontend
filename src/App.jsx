import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:8081/api";

const COLORS = {
  purple: "#7C3AED",
  blue: "#2563EB",
  teal: "#0D9488",
  coral: "#E85D3A",
  pink: "#DB2777",
  amber: "#D97706",
  green: "#16A34A",
  indigo: "#4F46E5",
};

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: "◈", color: COLORS.purple },
  { key: "students", label: "Students", icon: "◉", color: COLORS.blue },
  { key: "courses", label: "Courses", icon: "◎", color: COLORS.teal },
  { key: "departments", label: "Departments", icon: "⬡", color: COLORS.coral },
  { key: "enrollments", label: "Enrollments", icon: "◇", color: COLORS.pink },
  { key: "reportcard", label: "Report Card", icon: "◈", color: COLORS.amber },
  { key: "analytics", label: "Analytics", icon: "◉", color: COLORS.green },
];

function useApi(credentials) {
  const headers = {
    "Content-Type": "application/json",
    Authorization: "Basic " + btoa(credentials.username + ":" + credentials.password),
  };

  const get = (path) =>
    fetch(API_BASE + path, { headers }).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });

  const post = (path, body) =>
    fetch(API_BASE + path, { method: "POST", headers, body: JSON.stringify(body) }).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });

  const put = (path, body) =>
    fetch(API_BASE + path, { method: "PUT", headers, body: JSON.stringify(body) }).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });

  const del = (path) =>
    fetch(API_BASE + path, { method: "DELETE", headers }).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    });

  return { get, post, put, del };
}

function Tag({ color, children }) {
  return (
    <span style={{
      background: color + "20",
      color: color,
      border: "1px solid " + color + "40",
      borderRadius: 20,
      padding: "2px 10px",
      fontSize: 12,
      fontWeight: 600,
      fontFamily: "monospace",
    }}>{children}</span>
  );
}

function StatCard({ label, value, color, icon }) {
  return (
    <div style={{
      background: "#fff",
      borderRadius: 16,
      padding: "20px 24px",
      borderLeft: "4px solid " + color,
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
      display: "flex",
      alignItems: "center",
      gap: 16,
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: color + "15",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 22, color,
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 700, color: "#1e1e2e", lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>{label}</div>
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 20,
    }}>
      <div style={{
        background: "#fff", borderRadius: 20, padding: 32,
        width: "100%", maxWidth: 480,
        boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#1e1e2e" }}>{title}</h2>
          <button onClick={onClose} style={{
            background: "#f3f4f6", border: "none", borderRadius: 8,
            width: 32, height: 32, cursor: "pointer", fontSize: 18, color: "#6b7280",
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%", padding: "10px 14px", borderRadius: 10,
          border: "1.5px solid #e5e7eb", fontSize: 14, outline: "none",
          boxSizing: "border-box", transition: "border 0.2s",
          fontFamily: "inherit",
        }}
        onFocus={(e) => (e.target.style.border = "1.5px solid " + COLORS.purple)}
        onBlur={(e) => (e.target.style.border = "1.5px solid #e5e7eb")}
      />
    </div>
  );
}

function Btn({ onClick, children, color = COLORS.purple, variant = "solid", small }) {
  const base = {
    border: "none", borderRadius: small ? 8 : 10, cursor: "pointer",
    fontWeight: 600, fontFamily: "inherit",
    padding: small ? "6px 14px" : "11px 22px",
    fontSize: small ? 12 : 14,
    transition: "all 0.15s",
  };
  if (variant === "solid") return (
    <button onClick={onClick} style={{ ...base, background: color, color: "#fff" }}>{children}</button>
  );
  return (
    <button onClick={onClick} style={{ ...base, background: color + "15", color, border: "1px solid " + color + "40" }}>{children}</button>
  );
}

function Alert({ msg, type = "error" }) {
  if (!msg) return null;
  const c = type === "error" ? "#ef4444" : "#16a34a";
  return (
    <div style={{ background: c + "10", border: "1px solid " + c + "30", borderRadius: 10, padding: "10px 14px", fontSize: 13, color: c, marginBottom: 16 }}>
      {msg}
    </div>
  );
}

// ── Login Screen ──────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) return setError("Please enter credentials");
    setLoading(true); setError("");
    try {
      const headers = { Authorization: "Basic " + btoa(username + ":" + password) };
      const r = await fetch(API_BASE + "/students", { headers });
      if (r.ok || r.status === 403) {
        onLogin({ username, password });
      } else {
        setError("Invalid credentials. Please try again.");
      }
    } catch {
      setError("Cannot connect to server. Make sure Spring Boot is running on port 8081.");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div style={{
        background: "#fff", borderRadius: 24, padding: 48, width: "100%", maxWidth: 420,
        boxShadow: "0 24px 80px rgba(0,0,0,0.25)",
      }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg, #667eea, #764ba2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, color: "#fff", margin: "0 auto 16px",
          }}>◈</div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#1e1e2e" }}>Student CMS</h1>
          <p style={{ margin: "8px 0 0", color: "#6b7280", fontSize: 14 }}>Course Management System</p>
        </div>
        <Alert msg={error} />
        <Input label="Username" value={username} onChange={setUsername} placeholder="Enter username" />
        <Input label="Password" value={password} onChange={setPassword} type="password" placeholder="Enter password" />
        <Btn onClick={handleLogin} color={COLORS.purple}>
          {loading ? "Signing in..." : "Sign In"}
        </Btn>
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ api }) {
  const [stats, setStats] = useState({ students: 0, courses: 0, departments: 0, enrollments: 0 });

  useEffect(() => {
    Promise.all([
      api.get("/students").catch(() => []),
      api.get("/courses").catch(() => []),
      api.get("/departments").catch(() => []),
      api.get("/enrollments").catch(() => []),
    ]).then(([s, c, d, e]) =>
      setStats({ students: s.length, courses: c.length, departments: d.length, enrollments: e.length })
    );
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: "#1e1e2e", marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: "#6b7280", marginBottom: 32 }}>Welcome to your Student Course Management System</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
        <StatCard label="Total Students" value={stats.students} color={COLORS.blue} icon="◉" />
        <StatCard label="Total Courses" value={stats.courses} color={COLORS.teal} icon="◎" />
        <StatCard label="Departments" value={stats.departments} color={COLORS.coral} icon="⬡" />
        <StatCard label="Enrollments" value={stats.enrollments} color={COLORS.pink} icon="◇" />
      </div>
      <div style={{ background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
        <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: "#1e1e2e" }}>Quick Access</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
          {NAV_ITEMS.filter(n => n.key !== "dashboard").map(item => (
            <div key={item.key} style={{
              background: item.color + "10", borderRadius: 12, padding: "16px",
              border: "1px solid " + item.color + "30", cursor: "pointer", textAlign: "center",
            }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: item.color }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Generic Table ─────────────────────────────────────────────────────────────
function Table({ columns, data, onEdit, onDelete, isAdmin }) {
  if (!data.length) return (
    <div style={{ textAlign: "center", padding: 48, color: "#9ca3af", fontSize: 14 }}>No records found</div>
  );
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #f3f4f6" }}>
            {columns.map(col => (
              <th key={col.key} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>{col.label}</th>
            ))}
            {isAdmin && <th style={{ padding: "12px 16px" }}></th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id || i} style={{ borderBottom: "1px solid #f9fafb", transition: "background 0.1s" }}
              onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              {columns.map(col => (
                <td key={col.key} style={{ padding: "14px 16px", color: "#374151" }}>
                  {col.render ? col.render(row) : (row[col.key] ?? "—")}
                </td>
              ))}
              {isAdmin && (
                <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                  <span style={{ display: "flex", gap: 8 }}>
                    <Btn onClick={() => onEdit(row)} color={COLORS.blue} variant="ghost" small>Edit</Btn>
                    <Btn onClick={() => onDelete(row.id)} color={COLORS.coral} variant="ghost" small>Delete</Btn>
                  </span>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PageShell({ title, color, onAdd, isAdmin, children }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#1e1e2e", margin: 0 }}>{title}</h1>
        </div>
        {isAdmin && onAdd && (
          <Btn onClick={onAdd} color={color}>+ Add New</Btn>
        )}
      </div>
      <div style={{ background: "#fff", borderRadius: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
}

// ── Students Page ─────────────────────────────────────────────────────────────
function StudentsPage({ api, isAdmin }) {
  const [data, setData] = useState([]);
  const [depts, setDepts] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", departmentId: "" });
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get("/students").then(setData).catch(() => {});
    api.get("/departments").then(setDepts).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ name: "", email: "", phone: "", departmentId: "" }); setError(""); setModal("add"); };
  const openEdit = (row) => {
    setForm({ name: row.name, email: row.email, phone: row.phone, departmentId: row.department?.id || "" });
    setError(""); setModal({ type: "edit", id: row.id });
  };

  const save = async () => {
    const body = { name: form.name, email: form.email, phone: form.phone, department: form.departmentId ? { id: Number(form.departmentId) } : null };
    try {
      if (modal === "add") await api.post("/students", body);
      else await api.put("/students/" + modal.id, body);
      setModal(null); load();
    } catch (e) { setError("Failed to save. Check all fields."); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    await api.del("/students/" + id).catch(() => {});
    load();
  };

  const cols = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name", render: r => <strong style={{ color: "#1e1e2e" }}>{r.name}</strong> },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "department", label: "Department", render: r => r.department ? <Tag color={COLORS.coral}>{r.department.name}</Tag> : "—" },
  ];

  return (
    <PageShell title="Students" color={COLORS.blue} onAdd={openAdd} isAdmin={isAdmin}>
      <Table columns={cols} data={data} onEdit={openEdit} onDelete={del} isAdmin={isAdmin} />
      {modal && (
        <Modal title={modal === "add" ? "Add Student" : "Edit Student"} onClose={() => setModal(null)}>
          <Alert msg={error} />
          <Input label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <Input label="Email" value={form.email} onChange={v => setForm({ ...form, email: v })} />
          <Input label="Phone" value={form.phone} onChange={v => setForm({ ...form, phone: v })} />
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Department</label>
            <select value={form.departmentId} onChange={e => setForm({ ...form, departmentId: e.target.value })}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontSize: 14, fontFamily: "inherit" }}>
              <option value="">-- Select Department --</option>
              {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={save} color={COLORS.blue}>Save</Btn>
            <Btn onClick={() => setModal(null)} color={COLORS.blue} variant="ghost">Cancel</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}

// ── Departments Page ──────────────────────────────────────────────────────────
function DepartmentsPage({ api, isAdmin }) {
  const [data, setData] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");

  const load = useCallback(() => { api.get("/departments").then(setData).catch(() => {}); }, []);
  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ name: "", description: "" }); setError(""); setModal("add"); };
  const openEdit = (row) => { setForm({ name: row.name, description: row.description }); setError(""); setModal({ type: "edit", id: row.id }); };

  const save = async () => {
    try {
      if (modal === "add") await api.post("/departments", form);
      else await api.put("/departments/" + modal.id, form);
      setModal(null); load();
    } catch { setError("Failed to save."); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this department?")) return;
    await api.del("/departments/" + id).catch(() => {});
    load();
  };

  const cols = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name", render: r => <strong style={{ color: "#1e1e2e" }}>{r.name}</strong> },
    { key: "description", label: "Description" },
  ];

  return (
    <PageShell title="Departments" color={COLORS.coral} onAdd={openAdd} isAdmin={isAdmin}>
      <Table columns={cols} data={data} onEdit={openEdit} onDelete={del} isAdmin={isAdmin} />
      {modal && (
        <Modal title={modal === "add" ? "Add Department" : "Edit Department"} onClose={() => setModal(null)}>
          <Alert msg={error} />
          <Input label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <Input label="Description" value={form.description} onChange={v => setForm({ ...form, description: v })} />
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={save} color={COLORS.coral}>Save</Btn>
            <Btn onClick={() => setModal(null)} color={COLORS.coral} variant="ghost">Cancel</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}

// ── Courses Page ──────────────────────────────────────────────────────────────
function CoursesPage({ api, isAdmin }) {
  const [data, setData] = useState([]);
  const [depts, setDepts] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ title: "", code: "", credits: "", departmentId: "" });
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get("/courses").then(setData).catch(() => {});
    api.get("/departments").then(setDepts).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ title: "", code: "", credits: "", departmentId: "" }); setError(""); setModal("add"); };
  const openEdit = (row) => {
    setForm({ title: row.title, code: row.code, credits: row.credits, departmentId: row.department?.id || "" });
    setError(""); setModal({ type: "edit", id: row.id });
  };

  const save = async () => {
    const body = { title: form.title, code: form.code, credits: Number(form.credits), department: form.departmentId ? { id: Number(form.departmentId) } : null };
    try {
      if (modal === "add") await api.post("/courses", body);
      else await api.put("/courses/" + modal.id, body);
      setModal(null); load();
    } catch { setError("Failed to save."); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    await api.del("/courses/" + id).catch(() => {});
    load();
  };

  const cols = [
    { key: "id", label: "ID" },
    { key: "title", label: "Title", render: r => <strong style={{ color: "#1e1e2e" }}>{r.title}</strong> },
    { key: "code", label: "Code", render: r => <Tag color={COLORS.teal}>{r.code}</Tag> },
    { key: "credits", label: "Credits" },
    { key: "department", label: "Department", render: r => r.department ? <Tag color={COLORS.coral}>{r.department.name}</Tag> : "—" },
  ];

  return (
    <PageShell title="Courses" color={COLORS.teal} onAdd={openAdd} isAdmin={isAdmin}>
      <Table columns={cols} data={data} onEdit={openEdit} onDelete={del} isAdmin={isAdmin} />
      {modal && (
        <Modal title={modal === "add" ? "Add Course" : "Edit Course"} onClose={() => setModal(null)}>
          <Alert msg={error} />
          <Input label="Title" value={form.title} onChange={v => setForm({ ...form, title: v })} />
          <Input label="Code" value={form.code} onChange={v => setForm({ ...form, code: v })} />
          <Input label="Credits" value={form.credits} onChange={v => setForm({ ...form, credits: v })} type="number" />
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Department</label>
            <select value={form.departmentId} onChange={e => setForm({ ...form, departmentId: e.target.value })}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontSize: 14, fontFamily: "inherit" }}>
              <option value="">-- Select Department --</option>
              {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={save} color={COLORS.teal}>Save</Btn>
            <Btn onClick={() => setModal(null)} color={COLORS.teal} variant="ghost">Cancel</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}

// ── Enrollments Page ──────────────────────────────────────────────────────────
function EnrollmentsPage({ api, isAdmin }) {
  const [data, setData] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ enrollmentDate: "", grade: "", studentId: "", courseId: "" });
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get("/enrollments").then(setData).catch(() => {});
    api.get("/students").then(setStudents).catch(() => {});
    api.get("/courses").then(setCourses).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ enrollmentDate: "", grade: "", studentId: "", courseId: "" }); setError(""); setModal("add"); };
  const openEdit = (row) => {
    setForm({ enrollmentDate: row.enrollmentDate, grade: row.grade, studentId: row.student?.id || "", courseId: row.course?.id || "" });
    setError(""); setModal({ type: "edit", id: row.id });
  };

  const save = async () => {
    const body = {
      enrollmentDate: form.enrollmentDate, grade: form.grade,
      student: form.studentId ? { id: Number(form.studentId) } : null,
      course: form.courseId ? { id: Number(form.courseId) } : null,
    };
    try {
      if (modal === "add") await api.post("/enrollments", body);
      else await api.put("/enrollments/" + modal.id, body);
      setModal(null); load();
    } catch { setError("Failed to save."); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this enrollment?")) return;
    await api.del("/enrollments/" + id).catch(() => {});
    load();
  };

  const gradeColor = (g) => {
    if (!g) return COLORS.indigo;
    const u = g.toUpperCase();
    if (u === "O" || u === "A+" || u === "A") return COLORS.green;
    if (u === "B+" || u === "B") return COLORS.blue;
    if (u === "C+" || u === "C") return COLORS.amber;
    return COLORS.coral;
  };

  const cols = [
    { key: "id", label: "ID" },
    { key: "student", label: "Student", render: r => r.student?.name || "—" },
    { key: "course", label: "Course", render: r => r.course ? <Tag color={COLORS.teal}>{r.course.title}</Tag> : "—" },
    { key: "grade", label: "Grade", render: r => r.grade ? <Tag color={gradeColor(r.grade)}>{r.grade}</Tag> : "—" },
    { key: "enrollmentDate", label: "Date" },
  ];

  const selectStyle = { width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #e5e7eb", fontSize: 14, fontFamily: "inherit", marginBottom: 16 };

  return (
    <PageShell title="Enrollments" color={COLORS.pink} onAdd={openAdd} isAdmin={isAdmin}>
      <Table columns={cols} data={data} onEdit={openEdit} onDelete={del} isAdmin={isAdmin} />
      {modal && (
        <Modal title={modal === "add" ? "Add Enrollment" : "Edit Enrollment"} onClose={() => setModal(null)}>
          <Alert msg={error} />
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Student</label>
            <select value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} style={selectStyle}>
              <option value="">-- Select Student --</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Course</label>
            <select value={form.courseId} onChange={e => setForm({ ...form, courseId: e.target.value })} style={selectStyle}>
              <option value="">-- Select Course --</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <Input label="Grade" value={form.grade} onChange={v => setForm({ ...form, grade: v })} placeholder="e.g. A+, B, C" />
          <Input label="Enrollment Date" value={form.enrollmentDate} onChange={v => setForm({ ...form, enrollmentDate: v })} placeholder="e.g. 2024-01-10" />
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={save} color={COLORS.pink}>Save</Btn>
            <Btn onClick={() => setModal(null)} color={COLORS.pink} variant="ghost">Cancel</Btn>
          </div>
        </Modal>
      )}
    </PageShell>
  );
}

// ── Report Card Page ──────────────────────────────────────────────────────────
function ReportCardPage({ api }) {
  const [studentId, setStudentId] = useState("");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetch = async () => {
    if (!studentId) return setError("Enter a student ID");
    setLoading(true); setError(""); setReport(null);
    try {
      const r = await api.get("/reports/student/" + studentId);
      setReport(r);
    } catch { setError("Student not found or server error."); }
    setLoading(false);
  };

  const gradeColor = (g) => {
    if (!g) return COLORS.indigo;
    const u = g.toUpperCase();
    if (u === "O" || u === "A+" || u === "A") return COLORS.green;
    if (u === "B+" || u === "B") return COLORS.blue;
    if (u === "C+" || u === "C") return COLORS.amber;
    return COLORS.coral;
  };

  return (
    <div>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: "#1e1e2e", marginBottom: 8 }}>Report Card</h1>
      <p style={{ color: "#6b7280", marginBottom: 28 }}>View academic report for any student</p>

      <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <Input label="Student ID" value={studentId} onChange={setStudentId} placeholder="Enter student ID (e.g. 1)" type="number" />
          </div>
          <div style={{ marginBottom: 16 }}>
            <Btn onClick={fetch} color={COLORS.amber}>{loading ? "Loading..." : "Generate Report"}</Btn>
          </div>
        </div>
        <Alert msg={error} />
      </div>

      {report && (
        <div style={{ background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24, paddingBottom: 24, borderBottom: "1px solid #f3f4f6" }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14, background: COLORS.amber + "20",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, fontWeight: 800, color: COLORS.amber,
            }}>{report.studentName?.[0]}</div>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#1e1e2e" }}>{report.studentName}</h2>
              <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: 13 }}>{report.email} · {report.phone}</p>
              <Tag color={COLORS.coral}>{report.department}</Tag>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 24 }}>
            <StatCard label="Courses Enrolled" value={report.totalCourses} color={COLORS.blue} icon="◎" />
            <StatCard label="Total Credits" value={report.totalCredits} color={COLORS.teal} icon="◈" />
          </div>

          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e1e2e", marginBottom: 14 }}>Course Grades</h3>
          {report.courses?.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {report.courses.map((c, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "14px 18px", borderRadius: 12, background: "#f9fafb",
                  border: "1px solid #f3f4f6",
                }}>
                  <div>
                    <div style={{ fontWeight: 600, color: "#1e1e2e", fontSize: 14 }}>{c.courseTitle}</div>
                    <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                      <Tag color={COLORS.teal}>{c.courseCode}</Tag>
                      <span style={{ marginLeft: 8 }}>{c.credits} credits · {c.enrollmentDate}</span>
                    </div>
                  </div>
                  <Tag color={gradeColor(c.grade)}>{c.grade}</Tag>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#9ca3af", fontSize: 14 }}>No enrollments found.</p>
          )}
        </div>
      )}
    </div>
  );
}

// ── Analytics Page ────────────────────────────────────────────────────────────
function AnalyticsPage({ api }) {
  const [deptId, setDeptId] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    if (!deptId) return setError("Enter a department ID");
    setLoading(true); setError(""); setData(null);
    try {
      const r = await api.get("/analytics/department/" + deptId);
      setData(r);
    } catch { setError("Department not found or server error."); }
    setLoading(false);
  };

  const gradeColors = [COLORS.green, COLORS.blue, COLORS.teal, COLORS.amber, COLORS.coral, COLORS.pink, COLORS.purple, COLORS.indigo];

  return (
    <div>
      <h1 style={{ fontSize: 26, fontWeight: 800, color: "#1e1e2e", marginBottom: 8 }}>Department Analytics</h1>
      <p style={{ color: "#6b7280", marginBottom: 28 }}>Real-time insights for any department</p>

      <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: 24 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <Input label="Department ID" value={deptId} onChange={setDeptId} placeholder="Enter department ID (e.g. 1)" type="number" />
          </div>
          <div style={{ marginBottom: 16 }}>
            <Btn onClick={fetchData} color={COLORS.green}>{loading ? "Loading..." : "View Analytics"}</Btn>
          </div>
        </div>
        <Alert msg={error} />
      </div>

      {data && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ background: "linear-gradient(135deg, " + COLORS.green + ", " + COLORS.teal + ")", borderRadius: 16, padding: 28, color: "#fff" }}>
            <h2 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800 }}>{data.departmentName}</h2>
            <p style={{ margin: 0, opacity: 0.85, fontSize: 14 }}>{data.description}</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
            <StatCard label="Total Students" value={data.totalStudents} color={COLORS.blue} icon="◉" />
            <StatCard label="Total Courses" value={data.totalCourses} color={COLORS.teal} icon="◎" />
            <StatCard label="Credits Offered" value={data.totalCreditsOffered} color={COLORS.purple} icon="◈" />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Top Performing Student</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.amber }}>{data.topPerformingStudent}</div>
            </div>
            <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Most Enrolled Course</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.coral }}>{data.mostEnrolledCourse}</div>
            </div>
          </div>

          {data.gradeDistribution && Object.keys(data.gradeDistribution).length > 0 && (
            <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, color: "#1e1e2e" }}>Grade Distribution</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {Object.entries(data.gradeDistribution).map(([grade, count], i) => (
                  <div key={grade} style={{
                    background: gradeColors[i % gradeColors.length] + "15",
                    border: "1px solid " + gradeColors[i % gradeColors.length] + "30",
                    borderRadius: 12, padding: "12px 20px", textAlign: "center",
                  }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: gradeColors[i % gradeColors.length] }}>{count}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#6b7280", marginTop: 2 }}>Grade {grade}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.studentSummaries?.length > 0 && (
            <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, color: "#1e1e2e" }}>Student Summaries</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {data.studentSummaries.map((s, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderRadius: 12, background: "#f9fafb" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 10, background: COLORS.green + "20",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontWeight: 700, fontSize: 14, color: COLORS.green,
                      }}>{s.studentName?.[0]}</div>
                      <div>
                        <div style={{ fontWeight: 600, color: "#1e1e2e", fontSize: 14 }}>{s.studentName}</div>
                        <div style={{ fontSize: 12, color: "#6b7280" }}>{s.email}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
                      <span style={{ fontSize: 12, color: "#6b7280", marginRight: 4 }}>{s.coursesEnrolled} courses</span>
                      {s.grades?.map((g, j) => <Tag key={j} color={gradeColors[j % gradeColors.length]}>{g}</Tag>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── App Shell ─────────────────────────────────────────────────────────────────
export default function App() {
  const [credentials, setCredentials] = useState(null);
  const [page, setPage] = useState("dashboard");

  if (!credentials) return <LoginScreen onLogin={setCredentials} />;

  const api = useApi(credentials);
  const isAdmin = credentials.username.toLowerCase().includes("admin");

  const pages = {
    dashboard: <Dashboard api={api} />,
    students: <StudentsPage api={api} isAdmin={isAdmin} />,
    courses: <CoursesPage api={api} isAdmin={isAdmin} />,
    departments: <DepartmentsPage api={api} isAdmin={isAdmin} />,
    enrollments: <EnrollmentsPage api={api} isAdmin={isAdmin} />,
    reportcard: <ReportCardPage api={api} />,
    analytics: <AnalyticsPage api={api} />,
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f6fa", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {/* Sidebar */}
      <div style={{
        width: 240, background: "#1e1e2e", display: "flex", flexDirection: "column",
        padding: "24px 0", position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 100,
      }}>
        <div style={{ padding: "0 20px 24px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #667eea, #764ba2)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#fff",
            }}>◈</div>
            <div>
              <div style={{ fontWeight: 800, color: "#fff", fontSize: 14 }}>Student CMS</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }}>Management System</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {NAV_ITEMS.map(item => {
            const active = page === item.key;
            return (
              <button key={item.key} onClick={() => setPage(item.key)} style={{
                display: "flex", alignItems: "center", gap: 10, width: "100%",
                padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer",
                background: active ? item.color + "25" : "transparent",
                color: active ? item.color : "rgba(255,255,255,0.55)",
                fontSize: 14, fontWeight: active ? 600 : 400,
                fontFamily: "inherit", marginBottom: 2, transition: "all 0.15s",
                borderLeft: active ? "3px solid " + item.color : "3px solid transparent",
              }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,0.05)" }}>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 2 }}>Logged in as</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{credentials.username}</div>
            <div style={{ fontSize: 11, color: isAdmin ? COLORS.amber : COLORS.teal, marginTop: 2 }}>
              {isAdmin ? "ADMIN" : "USER"}
            </div>
          </div>
          <button onClick={() => setCredentials(null)} style={{
            width: "100%", marginTop: 8, padding: "8px 12px", borderRadius: 10,
            border: "1px solid rgba(255,255,255,0.1)", background: "transparent",
            color: "rgba(255,255,255,0.4)", fontSize: 13, cursor: "pointer", fontFamily: "inherit",
          }}>Sign Out</button>
        </div>
      </div>

      {/* Main */}
      <div style={{ marginLeft: 240, flex: 1, padding: 32, maxWidth: "calc(100% - 240px)" }}>
        {pages[page]}
      </div>
    </div>
  );
}