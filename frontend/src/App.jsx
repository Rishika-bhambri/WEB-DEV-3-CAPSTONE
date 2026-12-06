import { useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const getToken = () => localStorage.getItem("ls_token");
async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
const emptyCourse = { title:"", description:"", category:"Programming", instructor:"", duration:"Self-paced", resources:[] };

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("ls_user") || "null"));
  const [authMode, setAuthMode] = useState("login");
  const [auth, setAuth] = useState({ name:"", email:"", password:"" });
  const [tab, setTab] = useState("Dashboard");
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [dashboard, setDashboard] = useState({});
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [assignmentForm, setAssignmentForm] = useState({ title:"", instructions:"", course:"", dueDate:"" });
  const [announcementForm, setAnnouncementForm] = useState({ title:"", message:"", course:"" });
  const [answers, setAnswers] = useState({});
  const [grades, setGrades] = useState({});

  const admin = user?.role === "admin";
  const enrolledIds = useMemo(() => new Set((dashboard.enrolledCourses || []).map(c => c._id)), [dashboard]);

  async function load() {
    if (!user) return;
    try {
      const [c, a, n, d] = await Promise.all([
        request("/courses"), request("/assignments"), request("/announcements"), request("/dashboard")
      ]);
      setCourses(c); setAssignments(a); setAnnouncements(n); setDashboard(d);
    } catch (e) { setMessage(e.message); }
  }
  useEffect(() => { load(); }, [user?.id]);
  async function handleAuth(e) {
    e.preventDefault(); setMessage(""); setBusy(true);
    try {
      const data = await request(`/auth/${authMode === "login" ? "login" : "register"}`, { method:"POST", body:JSON.stringify(auth) });
      localStorage.setItem("ls_token", data.token); localStorage.setItem("ls_user", JSON.stringify(data.user));
      setUser(data.user); setTab("Dashboard"); setMessage(`Welcome, ${data.user.name}!`);
    } catch (e) { setMessage(e.message); } finally { setBusy(false); }
  }
  function logout() { localStorage.removeItem("ls_token"); localStorage.removeItem("ls_user"); setUser(null); setMessage("You have logged out."); }
  async function act(fn, success) {
    setMessage(""); setBusy(true);
    try { await fn(); await load(); if (success) setMessage(success); }
    catch (e) { setMessage(e.message); } finally { setBusy(false); }
  }
  const filteredCourses = courses.filter(c =>
    (!search || `${c.title} ${c.description}`.toLowerCase().includes(search.toLowerCase())) &&
    (!category || c.category === category)
  );
  const categories = [...new Set(courses.map(c => c.category))];

  if (!user) return <div className="auth-page"><div className="auth-card">
    <div className="brand-mark">LS</div><p className="eyebrow">SMART LEARNING MANAGEMENT</p><h1>LearnSphere</h1>
    <p className="muted">Your learning journey, organized.</p>
    <div className="switch"><button className={authMode==="login"?"active":""} onClick={()=>setAuthMode("login")}>Login</button><button className={authMode==="register"?"active":""} onClick={()=>setAuthMode("register")}>Create account</button></div>
    <form onSubmit={handleAuth} className="form">
      {authMode==="register" && <label>Full name<input required value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} placeholder="Your name"/></label>}
      <label>Email<input required type="email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} placeholder="you@example.com"/></label>
      <label>Password<input required minLength="8" type="password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} placeholder="At least 8 characters"/></label>
      <button className="primary full" disabled={busy}>{busy?"Please wait…":authMode==="login"?"Login":"Create account"}</button>
    </form>
    {message && <p className="notice">{message}</p>}
    <p className="tiny">Register as a student, or use the configured admin email for admin access.</p>
  </div></div>;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark small">LS</span><div><b>LearnSphere</b><small>Learning workspace</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      {["Dashboard","Courses","Assignments","Announcements",...(admin?["Manage Courses","Manage Assignments","Post Announcement"]:[])].map(item=><button key={item} className={`nav-item ${tab===item?"selected":""}`} onClick={()=>setTab(item)}><span>{({Dashboard:"◫",Courses:"▤",Assignments:"✓",Announcements:"◉","Manage Courses":"＋","Manage Assignments":"✎","Post Announcement":"✦"})[item]}</span>{item}</button>)}
      <div className="sidebar-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div className="user-mini"><b>{user.name}</b><small>{user.role}</small></div><button className="logout" onClick={logout} title="Log out">↗</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><p className="eyebrow">LEARNING OVERVIEW</p><h2>{tab}</h2></div><div className="top-right"><span className="role-pill">{admin?"Administrator":"Student"}</span><div className="avatar">{user.name?.[0]?.toUpperCase()}</div></div></header>
      {message && <div className="notice" role="status">{message}<button onClick={()=>setMessage("")}>×</button></div>}
      {tab==="Dashboard" && <section>
        <div className="welcome"><div><p className="eyebrow light">YOUR LEARNING SPACE</p><h1>Hello, {user.name.split(" ")[0]} 👋</h1><p>{admin?"Manage courses, support learners and keep the classroom moving.":"Keep building your skills. Every lesson takes you one step further."}</p></div><div className="welcome-icon">✧</div></div>
        <div className="stats">
          <Stat label={admin?"Total courses":"Available courses"} value={dashboard.courseCount??courses.length} icon="▤"/>
          <Stat label={admin?"Assignments":"My assignments"} value={admin?dashboard.assignmentCount??0:dashboard.assignmentCount??assignments.length} icon="✓"/>
          <Stat label={admin?"Submissions":"Submitted"} value={admin?dashboard.submissionCount??0:dashboard.submittedCount??0} icon="↗"/>
          {!admin&&<Stat label="My progress" value={`${dashboard.progress??0}%`} icon="◷"/>}
        </div>
        <div className="section-heading"><div><h3>{admin?"Course management":"Continue learning"}</h3><p className="muted">{admin?"Your learning platform at a glance.":"Explore courses and track your learning progress."}</p></div><button className="text-button" onClick={()=>setTab("Courses")}>Browse courses →</button></div>
        <div className="course-grid">{courses.slice(0,3).map(c=><CourseCard key={c._id} course={c} enrolled={enrolledIds.has(c._id)} admin={admin} onEnroll={()=>act(()=>request(`/courses/${c._id}/enroll`,{method:"POST"}),"Enrolled successfully!")} />)}</div>
        <div className="section-heading"><div><h3>Latest announcements</h3><p className="muted">Updates from your learning space.</p></div></div>
        <div className="announcement-list">{announcements.slice(0,3).map(a=><AnnouncementCard key={a._id} item={a}/>)}</div>
      </section>}
      {tab==="Courses" && <section>
        <div className="section-heading"><div><h3>Explore courses</h3><p className="muted">Find the right course for your next step.</p></div></div>
        <div className="filters"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search courses…"/><select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="course-grid">{filteredCourses.map(c=><CourseCard key={c._id} course={c} enrolled={enrolledIds.has(c._id)} admin={admin} onEnroll={()=>act(()=>request(`/courses/${c._id}/enroll`,{method:"POST"}),"Enrollment successful!")} />)}</div>
        {!filteredCourses.length&&<Empty text="No courses match your search yet."/>}
      </section>}
      {tab==="Assignments" && <section><div className="section-heading"><div><h3>Assignments</h3><p className="muted">Submit your work and review your grades.</p></div></div>
        <div className="stack">{assignments.map(a=><div className="panel" key={a._id}><div className="panel-top"><div><span className="tag">{a.course?.title||"Course"}</span><h3>{a.title}</h3></div><span className="date">{a.dueDate?new Date(a.dueDate).toLocaleDateString():"No due date"}</span></div><p>{a.instructions}</p>
          {admin ? <div className="submissions">{(a.submissions||[]).map(s=><div className="submission" key={s._id}><p><b>Student:</b> {s.student?.name||"Student"} — {s.answer}</p><div className="grade-row"><input type="number" min="0" max="100" placeholder="Grade / 100" value={grades[s._id]?.grade??s.grade??""} onChange={e=>setGrades({...grades,[s._id]:{...grades[s._id],grade:e.target.value}})}/><input placeholder="Feedback" value={grades[s._id]?.feedback??s.feedback??""} onChange={e=>setGrades({...grades,[s._id]:{...grades[s._id],feedback:e.target.value}})}/><button className="primary" onClick={()=>act(()=>request(`/assignments/${a._id}/grade/${s._id}`,{method:"PATCH",body:JSON.stringify(grades[s._id]||{grade:s.grade||0,feedback:s.feedback||""})}),"Grade saved")}>Save grade</button></div></div>)}</div>:
          <><textarea placeholder="Type your answer or paste a submission link…" value={answers[a._id]??a.mySubmission?.answer??""} onChange={e=>setAnswers({...answers,[a._id]:e.target.value})}/><div className="panel-bottom"><span className="muted">{a.mySubmission?`Submitted${a.mySubmission.grade!==null&&a.mySubmission.grade!==undefined?` · Grade: ${a.mySubmission.grade}/100`:" · Awaiting grade"}`:"Not submitted"}</span><button className="primary" onClick={()=>act(()=>request(`/assignments/${a._id}/submit`,{method:"POST",body:JSON.stringify({answer:answers[a._id]||""})}),"Assignment submitted")}>Submit assignment</button></div>{a.mySubmission?.feedback&&<p className="feedback">Teacher feedback: {a.mySubmission.feedback}</p>}</>}
        </div>)}</div>{!assignments.length&&<Empty text="No assignments have been posted yet."/>}
      </section>}
      {tab==="Announcements" && <section><div className="section-heading"><div><h3>Announcements</h3><p className="muted">Important updates from your instructor.</p></div></div><div className="announcement-list">{announcements.map(a=><AnnouncementCard key={a._id} item={a}/>)}</div>{!announcements.length&&<Empty text="No announcements yet."/>}</section>}
      {tab==="Manage Courses" && admin && <section><div className="section-heading"><div><h3>Course library</h3><p className="muted">Create and maintain learning content.</p></div></div>
        <div className="panel"><h3>Add a course</h3><form className="form grid-form" onSubmit={e=>{e.preventDefault();act(async()=>{await request("/courses",{method:"POST",body:JSON.stringify(courseForm)});setCourseForm(emptyCourse)},"Course created")}}>
          <label>Course title<input required value={courseForm.title} onChange={e=>setCourseForm({...courseForm,title:e.target.value})}/></label><label>Category<input required value={courseForm.category} onChange={e=>setCourseForm({...courseForm,category:e.target.value})}/></label><label>Instructor<input required value={courseForm.instructor} onChange={e=>setCourseForm({...courseForm,instructor:e.target.value})}/></label><label>Duration<input value={courseForm.duration} onChange={e=>setCourseForm({...courseForm,duration:e.target.value})}/></label><label className="wide">Description<textarea required value={courseForm.description} onChange={e=>setCourseForm({...courseForm,description:e.target.value})}/></label><button className="primary">Create course</button>
        </form></div><div className="stack">{courses.map(c=><div className="manage-row" key={c._id}><div><b>{c.title}</b><small>{c.category} · {c.enrolledStudents?.length||0} students</small></div><button className="danger" onClick={()=>act(()=>request(`/courses/${c._id}`,{method:"DELETE"}),"Course deleted")}>Delete</button></div>)}</div>
      </section>}
      {tab==="Manage Assignments" && admin && <section><div className="panel"><h3>Create assignment</h3><form className="form" onSubmit={e=>{e.preventDefault();act(async()=>{await request("/assignments",{method:"POST",body:JSON.stringify(assignmentForm)});setAssignmentForm({title:"",instructions:"",course:"",dueDate:""})},"Assignment created")}}>
        <label>Assignment title<input required value={assignmentForm.title} onChange={e=>setAssignmentForm({...assignmentForm,title:e.target.value})}/></label><label>Course<select required value={assignmentForm.course} onChange={e=>setAssignmentForm({...assignmentForm,course:e.target.value})}><option value="">Select course</option>{courses.map(c=><option value={c._id} key={c._id}>{c.title}</option>)}</select></label><label>Due date<input type="date" value={assignmentForm.dueDate} onChange={e=>setAssignmentForm({...assignmentForm,dueDate:e.target.value})}/></label><label>Instructions<textarea required value={assignmentForm.instructions} onChange={e=>setAssignmentForm({...assignmentForm,instructions:e.target.value})}/></label><button className="primary">Publish assignment</button>
      </form></div></section>}
      {tab==="Post Announcement" && admin && <section><div className="panel"><h3>Post an announcement</h3><form className="form" onSubmit={e=>{e.preventDefault();act(async()=>{await request("/announcements",{method:"POST",body:JSON.stringify(announcementForm)});setAnnouncementForm({title:"",message:"",course:""})},"Announcement posted")}}>
        <label>Title<input required value={announcementForm.title} onChange={e=>setAnnouncementForm({...announcementForm,title:e.target.value})}/></label><label>Message<textarea required value={announcementForm.message} onChange={e=>setAnnouncementForm({...announcementForm,message:e.target.value})}/></label><label>Course (optional)<select value={announcementForm.course} onChange={e=>setAnnouncementForm({...announcementForm,course:e.target.value})}><option value="">All courses</option>{courses.map(c=><option value={c._id} key={c._id}>{c.title}</option>)}</select></label><button className="primary">Publish announcement</button>
      </form></div></section>}
      <footer>LearnSphere · Smart Learning Management System <span>Built for learning</span></footer>
    </main>
  </div>;
}

function Stat({label,value,icon}) { return <div className="stat-card"><div className="stat-icon">{icon}</div><p>{label}</p><strong>{value}</strong></div>; }
function CourseCard({course,enrolled,admin,onEnroll}) {
  return <article className="course-card"><div className="course-art"><span>{course.category}</span><div className="art-symbol">✧</div></div><div className="course-content"><div className="course-meta"><span>{course.duration||"Self-paced"}</span><span>◉ {course.enrolledStudents?.length||0} learners</span></div><h3>{course.title}</h3><p>{course.description}</p><div className="course-bottom"><span className="instructor">By {course.instructor}</span>{!admin&&<button disabled={enrolled} className={enrolled?"enrolled":"text-button"} onClick={onEnroll}>{enrolled?"Enrolled":"Enroll →"}</button>}</div>{course.resources?.length>0&&<details><summary>Learning resources ({course.resources.length})</summary>{course.resources.map(r=><p key={r._id}><a href={r.url} target="_blank" rel="noreferrer">{r.title}</a></p>)}</details>}</div></article>;
}
function AnnouncementCard({item}) { return <article className="announcement"><div className="announcement-icon">✦</div><div><h3>{item.title}</h3><p>{item.message}</p><small>{item.course?.title||"All courses"} · {new Date(item.createdAt).toLocaleDateString()}</small></div></article>; }
function Empty({text}) { return <div className="empty">{text}</div>; }
