import { useState, useEffect, useCallback } from "react";
import { login, logout, getStoredUser, isLoggedIn } from "./api/authService";
import { getMembers, createMember, updateMember, updateMemberStatus, uploadMemberPhoto, deleteMemberPhoto } from "./api/memberService";
import { getTrainers, createTrainer, updateTrainer, deleteTrainer } from "./api/trainerService";
import { getClasses, createClass } from "./api/classService";
import { getAttendance, markAttendance, markBulkAttendance } from "./api/attendanceService";
import { getPayments, createPayment, updatePayment, deletePayment, getRevenueStats } from "./api/paymentService";
import { getNotifications, sendNotification } from "./api/notificationService";
import { getDashboardData } from "./api/reportService";
import { getPlans, createPlan, updatePlan, deletePlan, togglePlan } from "./api/planService";

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{--bg:#0a0a0c;--surface:#111115;--card:#18181e;--border:#2a2a35;--accent:#e8ff47;--accent2:#ff4d6d;--accent3:#47c8ff;--text:#f0f0f5;--muted:#7a7a90;--success:#47ffb0;--warning:#ffb347;}
body{background:var(--bg);color:var(--text);font-family:'DM Sans',sans-serif;}
.gym-app{display:flex;min-height:100vh;}
.sidebar{width:240px;min-height:100vh;background:var(--surface);border-right:1px solid var(--border);display:flex;flex-direction:column;position:fixed;left:0;top:0;z-index:100;transition:transform .3s;}
.sidebar-logo{padding:24px 24px 18px;font-family:'Bebas Neue',sans-serif;font-size:28px;color:var(--accent);letter-spacing:2px;border-bottom:1px solid var(--border);}
.sidebar-logo span{color:var(--accent2);}
.sidebar-nav{flex:1;padding:12px 0;overflow-y:auto;}
.nav-section{font-size:10px;text-transform:uppercase;letter-spacing:2px;color:var(--muted);padding:10px 24px 4px;}
.nav-item{display:flex;align-items:center;gap:12px;padding:9px 24px;cursor:pointer;font-size:13px;font-weight:500;color:var(--muted);border-left:3px solid transparent;transition:all .2s;}
.nav-item:hover{color:var(--text);background:rgba(255,255,255,.04);}
.nav-item.active{color:var(--accent);border-left-color:var(--accent);background:rgba(232,255,71,.06);}
.nav-icon{font-size:16px;width:20px;text-align:center;}
.nav-badge{background:var(--accent2);color:#fff;border-radius:10px;font-size:10px;font-weight:700;padding:1px 6px;margin-left:auto;}
.sidebar-footer{padding:16px 24px;border-top:1px solid var(--border);}
.admin-badge{display:flex;align-items:center;gap:10px;background:var(--card);padding:10px 14px;border-radius:10px;}
.admin-avatar{width:32px;height:32px;border-radius:50%;background:var(--accent);color:#000;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;}
.admin-name{font-size:13px;font-weight:600;}
.admin-role{font-size:11px;color:var(--muted);}
.main-content{margin-left:240px;flex:1;padding:32px;min-height:100vh;}
.page-header{margin-bottom:24px;}
.page-title{font-family:'Bebas Neue',sans-serif;font-size:40px;letter-spacing:1px;}
.page-title span{color:var(--accent);}
.page-sub{color:var(--muted);font-size:14px;margin-top:4px;}
.card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:20px;transition:border-color .2s;}
.card:hover{border-color:rgba(232,255,71,.2);}
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px;}
.stat-card{position:relative;overflow:hidden;}
.stat-card::after{content:'';position:absolute;top:-30px;right:-30px;width:100px;height:100px;border-radius:50%;opacity:.08;}
.stat-card.a::after{background:var(--accent)}.stat-card.b::after{background:var(--accent2)}.stat-card.c::after{background:var(--accent3)}.stat-card.d::after{background:var(--success);}
.stat-label{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:1px;}
.stat-value{font-family:'Bebas Neue',sans-serif;font-size:44px;line-height:1;margin:6px 0 4px;}
.stat-card.a .stat-value{color:var(--accent)}.stat-card.b .stat-value{color:var(--accent2)}.stat-card.c .stat-value{color:var(--accent3)}.stat-card.d .stat-value{color:var(--success);}
.stat-change{font-size:12px;color:var(--success);}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px;}
.grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-bottom:20px;}
.table-wrap{overflow-x:auto;}
table{width:100%;border-collapse:collapse;font-size:14px;}
th{text-align:left;padding:10px 14px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--muted);border-bottom:1px solid var(--border);}
td{padding:11px 14px;border-bottom:1px solid rgba(42,42,53,.8);}
tr:last-child td{border-bottom:none;}
tr:hover td{background:rgba(255,255,255,.02);}
.badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;letter-spacing:.5px;}
.badge-active{background:rgba(71,255,176,.15);color:var(--success);}
.badge-inactive{background:rgba(255,77,109,.15);color:var(--accent2);}
.badge-pending{background:rgba(255,179,71,.15);color:var(--warning);}
.badge-expired{background:rgba(120,120,120,.15);color:var(--muted);}
.badge-premium{background:rgba(232,255,71,.15);color:var(--accent);}
.badge-basic{background:rgba(71,200,255,.15);color:var(--accent3);}
.btn{padding:9px 20px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;border:none;transition:all .2s;font-family:'DM Sans',sans-serif;}
.btn-primary{background:var(--accent);color:#000;}.btn-primary:hover{background:#d4eb2e;transform:translateY(-1px);}
.btn-outline{background:transparent;color:var(--text);border:1px solid var(--border);}.btn-outline:hover{border-color:var(--accent);color:var(--accent);}
.btn-danger{background:rgba(255,77,109,.15);color:var(--accent2);border:1px solid rgba(255,77,109,.3);}.btn-danger:hover{background:rgba(255,77,109,.25);}
.btn-sm{padding:5px 12px;font-size:12px;}
.form-group{margin-bottom:14px;}
label{display:block;font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:5px;}
input,select,textarea{width:100%;padding:9px 13px;background:var(--surface);border:1px solid var(--border);border-radius:8px;color:var(--text);font-size:14px;font-family:'DM Sans',sans-serif;outline:none;transition:border-color .2s;}
input:focus,select:focus,textarea:focus{border-color:var(--accent);}
select option{background:var(--surface);}
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:200;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);}
.modal{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:28px;width:520px;max-width:95vw;max-height:92vh;overflow-y:auto;}
.modal-title{font-family:'Bebas Neue',sans-serif;font-size:26px;margin-bottom:18px;color:var(--accent);}
.modal-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:18px;}
.progress-bar{height:6px;background:var(--border);border-radius:3px;overflow:hidden;}
.progress-fill{height:100%;border-radius:3px;transition:width .5s;}
.section-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;}
.section-title{font-size:15px;font-weight:600;}
.avatar{width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0;}
.bar-chart{display:flex;align-items:flex-end;gap:8px;height:130px;}
.bar-col{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;}
.bar{width:100%;border-radius:4px 4px 0 0;transition:height .6s;min-height:4px;}
.bar-label{font-size:10px;color:var(--muted);}
.loader{display:flex;align-items:center;justify-content:center;padding:36px;color:var(--muted);font-size:14px;}
.error-box{background:rgba(255,77,109,.1);border:1px solid rgba(255,77,109,.3);border-radius:8px;padding:11px 15px;color:var(--accent2);font-size:13px;margin-bottom:14px;}
.success-box{background:rgba(71,255,176,.1);border:1px solid rgba(71,255,176,.3);border-radius:8px;padding:11px 15px;color:var(--success);font-size:13px;margin-bottom:14px;}
.mobile-menu-btn{display:none;position:fixed;top:16px;left:16px;z-index:300;background:var(--accent);color:#000;border:none;border-radius:8px;width:40px;height:40px;font-size:18px;cursor:pointer;}
.login-page{min-height:100vh;display:flex;align-items:center;justify-content:center;background:var(--bg);}
.login-card{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:40px;width:400px;max-width:95vw;}
.alert-expired{background:rgba(120,120,120,.1);border:1px solid rgba(120,120,120,.3);border-radius:10px;padding:11px 15px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;}
.alert-critical{background:rgba(255,77,109,.08);border:1px solid rgba(255,77,109,.4);border-radius:10px;padding:11px 15px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;}
.alert-warning{background:rgba(255,179,71,.08);border:1px solid rgba(255,179,71,.4);border-radius:10px;padding:11px 15px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;}
.alert-notice{background:rgba(71,200,255,.08);border:1px solid rgba(71,200,255,.3);border-radius:10px;padding:11px 15px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;}
.plan-card{border-radius:16px;padding:22px;border:1px solid var(--border);background:var(--card);position:relative;overflow:hidden;transition:all .25s;}
.plan-card:hover{transform:translateY(-3px);box-shadow:0 10px 36px rgba(0,0,0,.35);}
.plan-glow{position:absolute;top:-40px;right:-40px;width:120px;height:120px;border-radius:50%;opacity:.1;}
.plan-inactive{opacity:.5;}
.color-swatch{width:26px;height:26px;border-radius:50%;cursor:pointer;border:2px solid transparent;transition:border-color .2s;flex-shrink:0;}
.color-swatch.selected{border-color:#fff;}
.tag-chip{display:flex;align-items:center;gap:4px;padding:3px 10px;background:var(--card);border:1px solid var(--border);border-radius:20px;font-size:12px;}
.tag-chip button{background:none;border:none;cursor:pointer;color:var(--muted);font-size:14px;line-height:1;padding:0;}
.toggle{width:44px;height:24px;border-radius:12px;cursor:pointer;transition:background .2s;position:relative;flex-shrink:0;}
.toggle-thumb{width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .2s;}
.notif-dot{width:8px;height:8px;border-radius:50%;margin-top:5px;flex-shrink:0;}
.photo-upload-wrap{position:relative;display:inline-block;cursor:pointer;}
.photo-upload-wrap:hover .photo-overlay{opacity:1;}
.photo-overlay{position:absolute;inset:0;border-radius:50%;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s;font-size:18px;}
.member-photo{width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid var(--border);}
.member-photo-lg{width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--border);}
.photo-input{display:none;}
.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;}
.cal-hdr{text-align:center;font-size:10px;color:var(--muted);padding:4px;font-weight:600;}
.cal-cell{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:7px;font-size:12px;cursor:pointer;border:1px solid transparent;transition:all .2s;}
.cal-cell:hover{border-color:var(--accent);color:var(--accent);}
.cal-cell.today{background:var(--accent);color:#000;font-weight:700;}
.cal-cell.has-class{background:rgba(71,200,255,.15);color:var(--accent3);border-color:rgba(71,200,255,.3);}
@media(max-width:900px){
  .sidebar{transform:translateX(-100%)}.sidebar.open{transform:translateX(0)}
  .main-content{margin-left:0;padding:20px;padding-top:64px}
  .stats-grid{grid-template-columns:repeat(2,1fr)}
  .grid-2,.grid-3{grid-template-columns:1fr}
  .mobile-menu-btn{display:flex;align-items:center;justify-content:center;}
}
::-webkit-scrollbar{width:6px;height:6px;}
::-webkit-scrollbar-track{background:var(--surface);}
::-webkit-scrollbar-thumb{background:var(--border);border-radius:3px;}
`;

// ── Constants ─────────────────────────────────────────────────────────────────
const AC = ["#e8ff47","#47c8ff","#ff4d6d","#47ffb0","#ffb347","#c084fc"];
const PC = ["#e8ff47","#47c8ff","#ff4d6d","#47ffb0","#ffb347","#c084fc","#fb7185","#34d399"];
const CC = {Yoga:"#47ffb0",Cardio:"#ff4d6d",Dance:"#c084fc",Strength:"#e8ff47",Flexibility:"#47c8ff",HIIT:"#ffb347",Pilates:"#7dd3fc",Other:"#888"};
const MO = ["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const aC  = (n="") => AC[n.charCodeAt(0)%AC.length];
const ini = (n="") => n.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);
const cur = (n)    => `\u20B9${Number(n||0).toLocaleString("en-IN")}`;
const fdt = (d)    => d?new Date(d).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}):"--";
const dl  = (d)    => d?Math.ceil((new Date(d)-new Date())/864e5):null;

// ── Shared UI ─────────────────────────────────────────────────────────────────
const Ldr = () => <div className="loader">Loading...</div>;
const Err = ({m}) => m?<div className="error-box">&#9888; {m}</div>:null;
const Ok  = ({m}) => m?<div className="success-box">&#10003; {m}</div>:null;

function SC({label,value,change,c}) {
  return <div className={`card stat-card ${c}`}><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-change">{change}</div></div>;
}
function Modal({title,children,onClose,w=520}) {
  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal" style={{width:w}}><div className="modal-title">{title}</div>{children}</div>
    </div>
  );
}
function Tog({on,fn}) {
  return <div className="toggle" style={{background:on?"var(--success)":"var(--border)"}} onClick={fn}><div className="toggle-thumb" style={{left:on?23:3}}/></div>;
}
function ExAlert({m}) {
  const d=m.daysLeft,cls=d<=0?"alert-expired":d<=2?"alert-critical":d<=5?"alert-warning":"alert-notice";
  const col=d<=0?"var(--muted)":d<=2?"var(--accent2)":d<=5?"var(--warning)":"var(--accent3)";
  const lbl=d<=0?`Expired ${Math.abs(d)}d ago`:d===0?"TODAY":`${d}d left`;
  return <div className={cls}><div><div style={{fontWeight:600,fontSize:13}}>{m.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>{m.plan} &middot; {fdt(m.endDate)}</div></div><span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:col,flexShrink:0,marginLeft:10}}>{lbl}</span></div>;
}

// ═══════════════════════════════════════════════
// LOGIN
// ═══════════════════════════════════════════════
function Login({onLogin}) {
  const [f,sf]=useState({email:"admin@ironforge.com",password:"admin123"});
  const [ld,sld]=useState(false); const [er,ser]=useState("");
  const go=async()=>{sld(true);ser("");try{const r=await login(f.email,f.password);if(r.success)onLogin(r.user);else ser(r.message||"Login failed");}catch(e){ser(e.response?.data?.message||"Cannot connect to server");}sld(false);};
  return <div className="login-page"><div className="login-card">
    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:36,color:"var(--accent)",letterSpacing:3,marginBottom:4}}>IRON<span style={{color:"var(--accent2)"}}>FORGE</span></div>
    <div style={{color:"var(--muted)",fontSize:14,marginBottom:28}}>Gym Management — Admin Login</div>
    <Err m={er}/>
    <div className="form-group"><label>Email</label><input value={f.email} onChange={e=>sf({...f,email:e.target.value})}/></div>
    <div className="form-group"><label>Password</label><input type="password" value={f.password} onChange={e=>sf({...f,password:e.target.value})} onKeyDown={e=>e.key==="Enter"&&go()}/></div>
    <button className="btn btn-primary" style={{width:"100%",padding:12}} onClick={go} disabled={ld}>{ld?"Logging in...":"Login"}</button>
    <div style={{marginTop:12,fontSize:11,color:"var(--muted)",textAlign:"center"}}>Default: admin@ironforge.com / admin123</div>
  </div></div>;
}

// ═══════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════
function Dashboard() {
  const [data,sd]=useState(null); const [ld,sld]=useState(true); const [er,ser]=useState(""); const [tab,stab]=useState("expiring");
  useEffect(()=>{getDashboardData().then(r=>sd(r.data)).catch(e=>ser(e.response?.data?.message||"Failed")).finally(()=>sld(false));},[]);
  if(ld) return <Ldr/>; if(er) return <Err m={er}/>; if(!data) return null;
  const wk=data.charts?.weekAttendance||[],rv=data.charts?.revenueChart||[];
  const mwk=Math.max(...wk.map(d=>d.count),1),mrv=Math.max(...rv.map(d=>d.total),1);
  const al=data.expiryAlerts||{expiringSoon:[],alreadyExpired:[],totalAlerts:0};
  const list=tab==="expiring"?al.expiringSoon||[]:al.alreadyExpired||[];
  return (<div>
    <div className="page-header"><div className="page-title">DASH<span>BOARD</span></div><div className="page-sub">{new Date().toDateString()}</div></div>
    {al.totalAlerts>0&&<div style={{background:"rgba(255,77,109,.06)",border:"1px solid rgba(255,77,109,.3)",borderRadius:14,padding:"14px 20px",marginBottom:22,display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}>
      <div style={{fontSize:26}}>&#128276;</div>
      <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15,color:"var(--accent2)"}}>Membership Expiry Alert</div>
        <div style={{fontSize:13,color:"var(--muted)",marginTop:2}}>
          {al.alreadyExpired?.length>0&&<span style={{color:"var(--accent2)"}}>&#9888; {al.alreadyExpired.length} expired &nbsp;</span>}
          {al.expiringSoon?.length>0&&<span style={{color:"var(--warning)"}}>&#9200; {al.expiringSoon.length} expiring within 7 days</span>}
        </div></div>
      <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:40,color:"var(--accent2)"}}>{al.totalAlerts}</span>
    </div>}
    <div className="stats-grid">
      <SC label="Total Members"   value={data.members?.total||0}          change={`+${data.members?.newThisMonth||0} this month`} c="a"/>
      <SC label="Active Today"    value={data.attendance?.today||0}        change="checked in"                                    c="b"/>
      <SC label="Monthly Revenue" value={cur(data.revenue?.thisMonth)}     change="this month"                                    c="c"/>
      <SC label="Expiry Alerts"   value={al.totalAlerts||0}               change="need attention"                                c="d"/>
    </div>
    <div className="grid-2">
      <div className="card">
        <div className="section-header"><div className="section-title">&#128276; Membership Expiry</div>
          <div style={{display:"flex",gap:4,background:"var(--surface)",padding:4,borderRadius:8}}>
            {[["expiring","Expiring",al.expiringSoon?.length||0,"var(--warning)"],["expired","Expired",al.alreadyExpired?.length||0,"var(--accent2)"]].map(([k,l,n,cl])=>(
              <button key={k} onClick={()=>stab(k)} className="btn btn-sm" style={{background:tab===k?"var(--card)":"transparent",border:tab===k?"1px solid var(--border)":"none",color:tab===k?cl:"var(--muted)"}}>{l} ({n})</button>
            ))}
          </div></div>
        {list.length===0?<div style={{textAlign:"center",padding:"28px 0",color:"var(--muted)"}}><div style={{fontSize:28,marginBottom:8}}>&#10003;</div><div style={{fontSize:13}}>{tab==="expiring"?"No memberships expiring soon!":"No expired memberships!"}</div></div>
          :<div style={{maxHeight:300,overflowY:"auto"}}>{list.map(m=><ExAlert key={m._id} m={m}/>)}</div>}
      </div>
      <div className="card">
        <div className="section-header"><div className="section-title">Weekly Attendance</div><span className="badge badge-active">Live</span></div>
        <div className="bar-chart">{wk.map((d,i)=><div className="bar-col" key={i}>
          <div style={{fontSize:10,color:"var(--muted)",marginBottom:2}}>{d.count}</div>
          <div className="bar" style={{height:`${(d.count/mwk)*100}%`,background:i===wk.length-1?"var(--accent)":"var(--accent3)"}}/>
          <div className="bar-label">{d.day}</div></div>)}</div>
      </div>
    </div>
    <div className="grid-3">
      <div className="card" style={{gridColumn:"1/3"}}>
        <div className="section-title" style={{marginBottom:14}}>Revenue Trend (6 Months)</div>
        <div className="bar-chart">{rv.length>0?rv.map((d,i)=><div className="bar-col" key={i}>
          <div style={{fontSize:10,color:"var(--muted)",marginBottom:2}}>{(d.total/1000).toFixed(0)}k</div>
          <div className="bar" style={{height:`${(d.total/mrv)*100}%`,background:"linear-gradient(to top,var(--accent2),var(--accent))"}}/>
          <div className="bar-label">{MO[d._id?.month]}</div></div>)
          :<div style={{color:"var(--muted)",fontSize:13}}>No revenue data</div>}</div>
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Member Status</div>
        {[["Active",data.members?.active,"var(--success)"],["Inactive",data.members?.inactive,"var(--accent2)"],["Pending",data.members?.pending,"var(--warning)"]].map(([l,v,cl])=>(
          <div key={l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:8,height:8,borderRadius:2,background:cl}}/><span style={{fontSize:13}}>{l}</span></div>
            <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:cl}}>{v||0}</span>
          </div>))}
        <div style={{paddingTop:10,borderTop:"1px solid var(--border)",display:"flex",justifyContent:"space-between",fontSize:12,color:"var(--muted)"}}>
          <span>Premium: <b style={{color:"var(--accent)"}}>{data.members?.premium||0}</b></span>
          <span>Basic: <b style={{color:"var(--accent3)"}}>{data.members?.basic||0}</b></span>
        </div>
      </div>
    </div>
  </div>);
}

// ═══════════════════════════════════════════════
// MEMBERS
// ═══════════════════════════════════════════════
function Members() {
  const EMPTY_F = {name:"",email:"",phone:"","membership.plan":"","assignedTrainer":""};

  const [rows,sr]      = useState([]);
  const [tr,str]       = useState([]);
  const [pl,spl]       = useState([]);
  const [ld,sld]       = useState(true);
  const [srch,ss]      = useState("");
  const [fs,sfs]       = useState("");
  const [er,ser]       = useState("");
  const [ok,sok]       = useState("");
  const [f,sf]         = useState(EMPTY_F);
  const [addModal,sAdd]      = useState(false);
  const [editTarget,sET]     = useState(null);
  const [viewTarget,sVT]     = useState(null);
  const [delTarget,sDT]      = useState(null);
  const [photoPreview,sPP]   = useState(null);  // base64 preview before save
  const [photoFile,sPF]      = useState(null);   // File object
  const [uploading,sUpl]     = useState(false);

  const API_BASE = "http://localhost:5000";

  const fetchMembers = useCallback(async () => {
    sld(true);
    try {
      const p = {};
      if(srch) p.search = srch;
      if(fs)   p.status = fs;
      const r = await getMembers(p);
      sr(r.data||[]);
    } catch { ser("Failed to load members"); }
    sld(false);
  },[srch,fs]);

  useEffect(()=>{ fetchMembers(); },[fetchMembers]);
  useEffect(()=>{
    getTrainers().then(r=>str(r.data||[])).catch(()=>{});
    getPlans(true).then(r=>spl(r.data||[])).catch(()=>{});
  },[]);

  // ── photo helpers ──
  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if(!file) return;
    if(file.size > 5*1024*1024){ ser("Image must be under 5MB"); return; }
    sPF(file);
    const reader = new FileReader();
    reader.onload = (ev) => sPP(ev.target.result);
    reader.readAsDataURL(file);
  };

  const uploadPhoto = async (memberId) => {
    if(!photoFile) return;
    sUpl(true);
    try {
      await uploadMemberPhoto(memberId, photoFile);
    } catch(e) {
      ser("Photo upload failed: " + (e.response?.data?.message||e.message));
    }
    sUpl(false);
  };

  const removePhoto = async (member) => {
    try {
      await deleteMemberPhoto(member._id);
      sok("Photo removed!"); fetchMembers(); setTimeout(()=>sok(""),2500);
    } catch(e){ ser("Failed to remove photo"); }
  };

  const resetPhotoState = () => { sPP(null); sPF(null); };

  // ── photo avatar component (used in table + modals) ──
  const MemberAvatar = ({ member, size=36, large=false }) => {
    const photoUrl = member?.profilePhoto ? `${API_BASE}${member.profilePhoto}` : null;
    const sz = large ? 80 : size;
    const fs2 = large ? 26 : 13;
    if(photoUrl) return (
      <img
        src={photoUrl}
        alt={member.name}
        className={large?"member-photo-lg":"member-photo"}
        style={{width:sz,height:sz,flexShrink:0}}
        onError={e=>{ e.target.style.display="none"; e.target.nextSibling.style.display="flex"; }}
      />
    );
    return (
      <div className="avatar" style={{background:aC(member?.name||""),color:"#000",width:sz,height:sz,fontSize:fs2,flexShrink:0}}>
        {ini(member?.name||"")}
      </div>
    );
  };

  // ── clickable upload avatar (in modals) ──
  const PhotoUploadAvatar = ({ existingPhoto, name="" }) => {
    const display = photoPreview || (existingPhoto ? `${API_BASE}${existingPhoto}` : null);
    return (
      <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:20}}>
        <div className="photo-upload-wrap" onClick={()=>document.getElementById("photoInput").click()}>
          {display ? (
            <img src={display} alt="preview" className="member-photo-lg" style={{width:80,height:80}}/>
          ) : (
            <div className="avatar" style={{background:aC(name),color:"#000",width:80,height:80,fontSize:26}}>{ini(name)||"👤"}</div>
          )}
          <div className="photo-overlay">📷</div>
        </div>
        <div>
          <div style={{fontWeight:600,fontSize:14,marginBottom:4}}>{display?"Change Photo":"Add Photo"}</div>
          <div style={{fontSize:11,color:"var(--muted)",marginBottom:8}}>JPG, PNG or WebP · Max 5MB</div>
          <button type="button" className="btn btn-outline btn-sm" onClick={()=>document.getElementById("photoInput").click()}>
            📷 {display?"Change":"Upload"} Photo
          </button>
        </div>
        <input
          id="photoInput"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="photo-input"
          onChange={handlePhotoSelect}
        />
      </div>
    );
  };

  // ── CRUD ──
  const openAdd = () => { sf(EMPTY_F); resetPhotoState(); ser(""); sAdd(true); };
  const openEdit = (m) => {
    sf({
      name:               m.name||"",
      email:              m.email||"",
      phone:              m.phone||"",
      "membership.plan":  m.membership?.plan||"",
      assignedTrainer:    m.assignedTrainer?._id||m.assignedTrainer||"",
    });
    resetPhotoState(); ser(""); sET(m);
  };

  const handleAdd = async () => {
    ser("");
    if(!f.name||!f.email){ ser("Name and email are required"); return; }
    try {
      const res = await createMember({
        name:f.name, email:f.email, phone:f.phone,
        membership:{ plan: f["membership.plan"] },
        assignedTrainer: f.assignedTrainer||undefined,
      });
      // Upload photo if selected
      if(photoFile && res.data?._id) await uploadPhoto(res.data._id);
      sok("Member added!"); sAdd(false); sf(EMPTY_F); resetPhotoState();
      fetchMembers(); setTimeout(()=>sok(""),3000);
    } catch(e){ ser(e.response?.data?.message||"Failed to add member"); }
  };

  const handleEdit = async () => {
    ser("");
    if(!f.name||!f.email){ ser("Name and email are required"); return; }
    try {
      await updateMember(editTarget._id, {
        name:f.name, email:f.email, phone:f.phone,
        membership:{ plan: f["membership.plan"] },
        assignedTrainer: f.assignedTrainer||undefined,
      });
      // Upload new photo if selected
      if(photoFile) await uploadPhoto(editTarget._id);
      sok("Member updated!"); sET(null); resetPhotoState();
      fetchMembers(); setTimeout(()=>sok(""),3000);
    } catch(e){ ser(e.response?.data?.message||"Failed to update"); }
  };

  const handleDelete = async () => {
    try {
      await updateMemberStatus(delTarget._id, "inactive");
      sok("Member deactivated!"); sDT(null);
      fetchMembers(); setTimeout(()=>sok(""),2500);
    } catch(e){ ser("Failed"); sDT(null); }
  };

  const MemberForm = ({ isEdit=false }) => (
    <>
      <PhotoUploadAvatar existingPhoto={isEdit ? editTarget?.profilePhoto : null} name={f.name}/>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Full Name *</label>
          <input value={f.name} onChange={e=>sf({...f,name:e.target.value})} placeholder="e.g. Priya Sharma"/>
        </div>
        <div className="form-group"><label>Email *</label>
          <input type="email" value={f.email} onChange={e=>sf({...f,email:e.target.value})} placeholder="member@email.com"/>
        </div>
      </div>
      <div className="form-group"><label>Phone</label>
        <input value={f.phone} onChange={e=>sf({...f,phone:e.target.value})} placeholder="+91 98765 43210"/>
      </div>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Membership Plan</label>
          <select value={f["membership.plan"]} onChange={e=>sf({...f,"membership.plan":e.target.value})}>
            <option value="">-- Select Plan --</option>
            {pl.map(p=><option key={p._id} value={p.name}>{p.name}</option>)}
          </select>
        </div>
        <div className="form-group"><label>Assign Trainer</label>
          <select value={f.assignedTrainer} onChange={e=>sf({...f,assignedTrainer:e.target.value})}>
            <option value="">-- No Trainer --</option>
            {tr.map(t=><option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
        </div>
      </div>
    </>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-title">MEM<span>BERS</span></div>
        <div className="page-sub">{rows.length} members</div>
      </div>
      <Ok m={ok}/><Err m={er}/>

      {/* toolbar */}
      <div style={{display:"flex",gap:12,marginBottom:18,flexWrap:"wrap",alignItems:"center"}}>
        <input placeholder="Search name, email, phone..." value={srch} onChange={e=>ss(e.target.value)} style={{maxWidth:280}}/>
        <select value={fs} onChange={e=>sfs(e.target.value)} style={{width:"auto"}}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="pending">Pending</option>
        </select>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Member</button>
      </div>

      {/* table */}
      <div className="card">
        {ld ? <Ldr/> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Member</th><th>Plan</th><th>Trainer</th><th>Expiry</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {rows.length===0
                  ? <tr><td colSpan={6} style={{textAlign:"center",color:"var(--muted)",padding:30}}>No members found</td></tr>
                  : rows.map(m => {
                      const d  = dl(m.membership?.endDate);
                      const ec = d==null?"var(--muted)":d<=0?"var(--accent2)":d<=7?"var(--warning)":d<=14?"#ffcc44":"var(--muted)";
                      return (
                        <tr key={m._id}>
                          <td>
                            <div style={{display:"flex",alignItems:"center",gap:10}}>
                              <MemberAvatar member={m}/>
                              <div>
                                <div style={{fontWeight:600}}>{m.name}</div>
                                <div style={{fontSize:11,color:"var(--muted)"}}>{m.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`badge badge-${m.membership?.plan?.toLowerCase().includes("premium")?"premium":"basic"}`}>
                              {m.membership?.plan||"--"}
                            </span>
                          </td>
                          <td style={{fontSize:13}}>{m.assignedTrainer?.name||"--"}</td>
                          <td>
                            <div style={{fontSize:12,color:ec}}>
                              <div>{fdt(m.membership?.endDate)}</div>
                              <div style={{fontSize:11}}>{d!=null?(d<=0?`Expired ${Math.abs(d)}d ago`:`${d}d left`):"--"}</div>
                            </div>
                          </td>
                          <td><span className={`badge badge-${m.membership?.status||"pending"}`}>{m.membership?.status||"pending"}</span></td>
                          <td>
                            <div style={{display:"flex",gap:6}}>
                              <button className="btn btn-outline btn-sm" onClick={()=>sVT(m)} title="View">👁</button>
                              <button className="btn btn-outline btn-sm" onClick={()=>openEdit(m)} title="Edit">✏</button>
                              <select
                                value={m.membership?.status||"pending"}
                                onChange={e=>updateMemberStatus(m._id,e.target.value).then(fetchMembers)}
                                style={{padding:"4px 8px",fontSize:11,borderRadius:6,background:"var(--surface)",border:"1px solid var(--border)",color:"var(--text)"}}
                              >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="pending">Pending</option>
                                <option value="expired">Expired</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                }
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Add Modal ── */}
      {addModal && (
        <Modal title="ADD NEW MEMBER" onClose={()=>{ sAdd(false); resetPhotoState(); }} w={540}>
          <Err m={er}/>
          <MemberForm isEdit={false}/>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>{ sAdd(false); resetPhotoState(); }}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAdd} disabled={uploading}>
              {uploading?"Uploading...":"Add Member"}
            </button>
          </div>
        </Modal>
      )}

      {/* ── Edit Modal ── */}
      {editTarget && (
        <Modal title="EDIT MEMBER" onClose={()=>{ sET(null); resetPhotoState(); }} w={540}>
          <Err m={er}/>
          <MemberForm isEdit={true}/>
          {/* photo remove button if has existing photo */}
          {editTarget.profilePhoto && !photoPreview && (
            <div style={{marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:12,color:"var(--muted)"}}>Current photo saved</span>
              <button className="btn btn-danger btn-sm" onClick={()=>removePhoto(editTarget)}>Remove Photo</button>
            </div>
          )}
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>{ sET(null); resetPhotoState(); }}>Cancel</button>
            <button className="btn btn-primary" onClick={handleEdit} disabled={uploading}>
              {uploading?"Uploading...":"Save Changes"}
            </button>
          </div>
        </Modal>
      )}

      {/* ── View Modal ── */}
      {viewTarget && (
        <Modal title="MEMBER PROFILE" onClose={()=>sVT(null)} w={480}>
          <div style={{display:"flex",gap:16,alignItems:"flex-start",marginBottom:20}}>
            <div style={{position:"relative"}}>
              <MemberAvatar member={viewTarget} large={true}/>
              {/* quick photo upload button on view modal */}
              <label
                htmlFor="viewPhotoInput"
                style={{position:"absolute",bottom:0,right:0,width:26,height:26,borderRadius:"50%",background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:13}}
                title="Change photo"
              >📷</label>
              <input id="viewPhotoInput" type="file" accept="image/*" className="photo-input"
                onChange={async(e)=>{
                  const file=e.target.files[0];
                  if(!file) return;
                  try {
                    await uploadMemberPhoto(viewTarget._id, file);
                    sok("Photo updated!"); fetchMembers();
                    // Update viewTarget photo
                    const r = await getMembers({search:viewTarget.name});
                    const updated = (r.data||[]).find(m=>m._id===viewTarget._id);
                    if(updated) sVT(updated);
                    setTimeout(()=>sok(""),2500);
                  } catch(e){ ser("Upload failed"); }
                }}
              />
            </div>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,fontSize:18,marginBottom:4}}>{viewTarget.name}</div>
              <div style={{fontSize:13,color:"var(--muted)",marginBottom:6}}>{viewTarget.email}</div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                <span className={`badge badge-${viewTarget.membership?.plan?.toLowerCase().includes("premium")?"premium":"basic"}`}>{viewTarget.membership?.plan}</span>
                <span className={`badge badge-${viewTarget.membership?.status||"pending"}`}>{viewTarget.membership?.status}</span>
              </div>
            </div>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
            {[
              ["📱 Phone",    viewTarget.phone||"--"],
              ["🏋️ Trainer",  viewTarget.assignedTrainer?.name||"--"],
              ["📅 Joined",   fdt(viewTarget.createdAt)],
              ["⏰ Expires",  fdt(viewTarget.membership?.endDate)],
            ].map(([lbl,val])=>(
              <div key={lbl} style={{background:"var(--surface)",borderRadius:8,padding:"10px 12px"}}>
                <div style={{fontSize:11,color:"var(--muted)",marginBottom:2}}>{lbl}</div>
                <div style={{fontSize:13,fontWeight:600}}>{val}</div>
              </div>
            ))}
          </div>

          {(() => {
            const d = dl(viewTarget.membership?.endDate);
            if(d==null) return null;
            const col = d<=0?"var(--accent2)":d<=7?"var(--warning)":d<=14?"#ffcc44":"var(--success)";
            const msg = d<=0?`Expired ${Math.abs(d)} days ago`:d===0?"Expires TODAY":`${d} days remaining`;
            return (
              <div style={{background:`${col}15`,border:`1px solid ${col}40`,borderRadius:8,padding:"10px 14px",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:13}}>Membership validity</span>
                <span style={{fontWeight:700,color:col,fontSize:13}}>{msg}</span>
              </div>
            );
          })()}

          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>sVT(null)}>Close</button>
            <button className="btn btn-primary" onClick={()=>{ sVT(null); openEdit(viewTarget); }}>✏ Edit Member</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// SCHEDULE
// ═══════════════════════════════════════════════
function Schedule() {
  const [cls,sc]=useState([]); const [tr,str]=useState([]); const [ld,sld]=useState(true);
  const [modal,sm]=useState(false); const [er,ser]=useState(""); const [ok,sok]=useState("");
  const [f,sf]=useState({name:"",category:"Cardio",trainer:"",startTime:"",endTime:"",days:"",capacity:15,description:"",level:"all"});
  useEffect(()=>{Promise.all([getClasses().then(r=>sc(r.data||[])),getTrainers().then(r=>str(r.data||[]))]).catch(()=>ser("Failed")).finally(()=>sld(false));},[]);
  const add=async()=>{ser("");if(!f.name||!f.trainer){ser("Name and trainer required");return;}try{await createClass({name:f.name,category:f.category,trainer:f.trainer,description:f.description,level:f.level,schedule:{days:f.days.split(",").map(d=>d.trim()).filter(Boolean),startTime:f.startTime,endTime:f.endTime},capacity:Number(f.capacity)});const r=await getClasses();sc(r.data||[]);sok("Class added!");sm(false);setTimeout(()=>sok(""),3000);}catch(e){ser(e.response?.data?.message||"Failed");}};
  const today=new Date().getDate();
  return (<div>
    <div className="page-header"><div className="page-title">CLASS <span>SCHEDULE</span></div><div className="page-sub">Manage fitness classes</div></div>
    <Ok m={ok}/><Err m={er}/>
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16}}><button className="btn btn-primary" onClick={()=>sm(true)}>+ New Class</button></div>
    <div className="grid-2" style={{marginBottom:20}}>
      <div className="card">
        <div className="section-header"><div className="section-title">February 2026</div><span className="badge badge-active">{cls.length} classes</span></div>
        <div className="cal-grid">
          {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><div key={d} className="cal-hdr">{d}</div>)}
          {Array.from({length:28},(_,i)=>i+1).map(d=><div key={d} className={`cal-cell${d===today?" today":[3,5,7,10,12,14,17,19,21,24,26].includes(d)?" has-class":""}`}>{d}</div>)}
        </div>
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Class Categories</div>
        {Object.entries(CC).filter(([k])=>k!=="Other").map(([cat,clr])=>{const n=cls.filter(c=>c.category===cat).length;if(!n)return null;return(
          <div key={cat} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:8,height:8,borderRadius:2,background:clr}}/><span style={{fontSize:13}}>{cat}</span></div>
            <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,color:clr}}>{n}</span>
          </div>);})}
        {cls.length===0&&<div style={{color:"var(--muted)",fontSize:13}}>No classes yet</div>}
      </div>
    </div>
    <div className="card">
      <div className="section-header"><div className="section-title">All Classes</div></div>
      {ld?<Ldr/>:<div className="table-wrap"><table>
        <thead><tr><th>Class</th><th>Category</th><th>Trainer</th><th>Days</th><th>Time</th><th>Capacity</th><th>Enrolled</th></tr></thead>
        <tbody>{cls.length===0?<tr><td colSpan={7} style={{textAlign:"center",color:"var(--muted)",padding:28}}>No classes yet</td></tr>
          :cls.map(c=><tr key={c._id}>
            <td><div style={{fontWeight:600}}>{c.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>{c.level}</div></td>
            <td><span style={{fontSize:11,padding:"2px 9px",borderRadius:20,background:`${CC[c.category]||"#888"}22`,color:CC[c.category]||"#888"}}>{c.category}</span></td>
            <td style={{fontSize:13}}>{c.trainer?.name||"--"}</td>
            <td style={{fontSize:12,color:"var(--muted)"}}>{c.schedule?.days?.join(", ")||"--"}</td>
            <td style={{fontSize:12}}>{c.schedule?.startTime} - {c.schedule?.endTime}</td>
            <td style={{textAlign:"center"}}>{c.capacity}</td>
            <td><div style={{display:"flex",alignItems:"center",gap:8}}><div className="progress-bar" style={{width:55}}><div className="progress-fill" style={{width:`${c.capacity?(c.enrolledCount/c.capacity)*100:0}%`,background:c.enrolledCount/c.capacity>.8?"var(--accent2)":"var(--accent3)"}}/></div><span style={{fontSize:12}}>{c.enrolledCount||0}/{c.capacity}</span></div></td>
          </tr>)}</tbody></table></div>}
    </div>
    {modal&&<Modal title="ADD CLASS" onClose={()=>sm(false)}><Err m={er}/>
      <div className="form-group"><label>Class Name *</label><input value={f.name} onChange={e=>sf({...f,name:e.target.value})}/></div>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Category</label><select value={f.category} onChange={e=>sf({...f,category:e.target.value})}>{Object.keys(CC).map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="form-group"><label>Level</label><select value={f.level} onChange={e=>sf({...f,level:e.target.value})}><option value="all">All Levels</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></div>
      </div>
      <div className="form-group"><label>Trainer *</label><select value={f.trainer} onChange={e=>sf({...f,trainer:e.target.value})}><option value="">-- Select Trainer --</option>{tr.map(t=><option key={t._id} value={t._id}>{t.name}</option>)}</select></div>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Start Time</label><input value={f.startTime} onChange={e=>sf({...f,startTime:e.target.value})} placeholder="06:00"/></div>
        <div className="form-group"><label>End Time</label><input value={f.endTime} onChange={e=>sf({...f,endTime:e.target.value})} placeholder="07:00"/></div>
      </div>
      <div className="form-group"><label>Days (comma separated)</label><input value={f.days} onChange={e=>sf({...f,days:e.target.value})} placeholder="Monday, Wednesday, Friday"/></div>
      <div className="form-group"><label>Capacity</label><input type="number" value={f.capacity} onChange={e=>sf({...f,capacity:e.target.value})}/></div>
      <div className="form-group"><label>Description</label><input value={f.description} onChange={e=>sf({...f,description:e.target.value})}/></div>
      <div className="modal-actions"><button className="btn btn-outline" onClick={()=>sm(false)}>Cancel</button><button className="btn btn-primary" onClick={add}>Add Class</button></div>
    </Modal>}
  </div>);
}

// ═══════════════════════════════════════════════
// ATTENDANCE
// ═══════════════════════════════════════════════
function Attendance() {
  const [mbs,smb]=useState([]); const [att,sat]=useState([]); const [ld,sld]=useState(true);
  const [date,sd]=useState(new Date().toISOString().split("T")[0]);
  const [er,ser]=useState(""); const [ok,sok]=useState("");
  const fetch=useCallback(async()=>{sld(true);try{const[mr,ar]=await Promise.all([getMembers({status:"active",limit:100}),getAttendance({date})]);smb(mr.data||[]);sat(ar.data||[]);}catch{ser("Failed");}sld(false);},[date]);
  useEffect(()=>{fetch();},[fetch]);
  const isp=(id)=>att.some(a=>a.member?._id===id||a.member===id);
  const tog=async(id)=>{if(isp(id)){ser("Cannot undo attendance");setTimeout(()=>ser(""),3e3);return;}try{await markAttendance(id,"gym");const r=await getAttendance({date});sat(r.data||[]);sok("Marked!");setTimeout(()=>sok(""),2e3);}catch(e){ser(e.response?.data?.message||"Failed");setTimeout(()=>ser(""),3e3);}};
  const all=async()=>{const u=mbs.filter(m=>!isp(m._id)).map(m=>m._id);if(!u.length){sok("All marked!");setTimeout(()=>sok(""),2e3);return;}try{await markBulkAttendance(u,"gym",date);const r=await getAttendance({date});sat(r.data||[]);sok(`Marked ${u.length} present!`);setTimeout(()=>sok(""),3e3);}catch{ser("Bulk failed");}};
  const pc=mbs.filter(m=>isp(m._id)).length;
  return (<div>
    <div className="page-header"><div className="page-title">ATTEN<span>DANCE</span></div><div className="page-sub">Daily member check-ins</div></div>
    <Ok m={ok}/><Err m={er}/>
    <div style={{display:"flex",gap:12,marginBottom:18,alignItems:"center",flexWrap:"wrap"}}>
      <input type="date" value={date} onChange={e=>sd(e.target.value)} style={{width:"auto"}}/>
      <span className="badge badge-active">{pc} Present</span>
      <span className="badge badge-inactive">{mbs.length-pc} Absent</span>
      <button className="btn btn-primary btn-sm" onClick={all}>&#10003; Mark All Present</button>
    </div>
    {ld?<Ldr/>:<div className="card"><div className="table-wrap"><table>
      <thead><tr><th>Member</th><th>Plan</th><th>Trainer</th><th>Today</th></tr></thead>
      <tbody>{mbs.length===0?<tr><td colSpan={4} style={{textAlign:"center",color:"var(--muted)",padding:28}}>No active members</td></tr>
        :mbs.map(m=><tr key={m._id}>
          <td><div style={{display:"flex",alignItems:"center",gap:10}}><div className="avatar" style={{background:aC(m.name),color:"#000"}}>{ini(m.name)}</div><div><div style={{fontWeight:600}}>{m.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>{m.email}</div></div></div></td>
          <td><span className={`badge badge-${m.membership?.plan?.includes("Premium")?"premium":"basic"}`}>{m.membership?.plan}</span></td>
          <td style={{fontSize:13}}>{m.assignedTrainer?.name||"--"}</td>
          <td><Tog on={isp(m._id)} fn={()=>tog(m._id)}/></td>
        </tr>)}</tbody></table></div></div>}
  </div>);
}

// ═══════════════════════════════════════════════
// BILLING
// ═══════════════════════════════════════════════
function Billing() {
  const [pay,sp]   = useState([]);
  const [mbs,smb]  = useState([]);
  const [pl,spl]   = useState([]);
  const [st,sst]   = useState(null);
  const [ld,sld]   = useState(true);
  const [er,ser]   = useState("");
  const [ok,sok]   = useState("");
  // modals
  const [addModal,sAdd]  = useState(false);
  const [editTarget,sET] = useState(null); // payment being edited
  const [delTarget,sDT]  = useState(null); // payment being deleted

  const EMPTY_F = {memberId:"",plan:"",paymentMethod:"cash",transactionId:"",notes:""};
  const [f,sf] = useState(EMPTY_F);

  const fetchAll = async () => {
    try {
      const [pr,mr,plr,str] = await Promise.all([
        getPayments({limit:100}),
        getMembers({limit:200}),
        getPlans(true),
        getRevenueStats(),
      ]);
      sp(pr.data||[]);
      smb(mr.data||[]);
      spl(plr.data||[]);
      sst(str.data);
    } catch(e) { ser("Failed to load billing data"); }
    sld(false);
  };
  useEffect(()=>{ fetchAll(); },[]);

  // ── open add modal ──
  const openAdd = () => { sf(EMPTY_F); ser(""); sAdd(true); };

  // ── open edit modal ──
  const openEdit = (p) => {
    sET(p);
    sf({
      memberId:      p.member?._id || p.member || "",
      plan:          p.plan || "",
      amount:        p.amount || "",
      paymentMethod: p.paymentMethod || "cash",
      transactionId: p.transactionId || "",
      status:        p.status || "paid",
      notes:         p.notes || "",
    });
    ser("");
  };

  // ── record new payment ──
  const handleAdd = async () => {
    ser("");
    if(!f.memberId||!f.plan){ ser("Select member and plan"); return; }
    try {
      await createPayment(f);
      sok("Payment recorded!"); sAdd(false); sf(EMPTY_F);
      await fetchAll(); setTimeout(()=>sok(""),3000);
    } catch(e){ ser(e.response?.data?.message||"Failed to record payment"); }
  };

  // ── save edited payment ──
  const handleEdit = async () => {
    ser("");
    if(!f.plan){ ser("Plan is required"); return; }
    try {
      await updatePayment(editTarget._id, {
        plan:          f.plan,
        amount:        f.amount ? Number(f.amount) : undefined,
        paymentMethod: f.paymentMethod,
        transactionId: f.transactionId,
        status:        f.status,
        notes:         f.notes,
      });
      sok("Payment updated!"); sET(null); sf(EMPTY_F);
      await fetchAll(); setTimeout(()=>sok(""),3000);
    } catch(e){ ser(e.response?.data?.message||"Failed to update"); }
  };

  // ── delete payment ──
  const handleDelete = async () => {
    try {
      await deletePayment(delTarget._id);
      sok("Payment deleted!"); sDT(null);
      await fetchAll(); setTimeout(()=>sok(""),3000);
    } catch(e){ ser(e.response?.data?.message||"Failed to delete"); sDT(null); }
  };

  const planColor = (name="") => pl.find(p=>p.name===name)?.color || "var(--accent3)";
  const statusBadge = (s) => s==="paid"?"active":s==="pending"?"pending":"inactive";

  return (<div>
    <div className="page-header">
      <div className="page-title">BILL<span>ING</span></div>
      <div className="page-sub">Payments, invoices &amp; corrections</div>
    </div>
    <Ok m={ok}/><Err m={er}/>

    {/* Stats */}
    <div className="stats-grid">
      <SC label="This Month"    value={cur(st?.currentMonth)}                             change="collected"  c="a"/>
      <SC label="Total Records" value={pay.length}                                        change="all time"   c="b"/>
      <SC label="Pending"       value={pay.filter(p=>p.status==="pending").length}        change="unpaid"     c="c"/>
      <SC label="Paid"          value={pay.filter(p=>p.status==="paid").length}           change="completed"  c="d"/>
    </div>

    <div className="grid-2">
      {/* Plan prices sidebar */}
      <div className="card">
        <div className="section-header">
          <div className="section-title">Membership Plans</div>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Record Payment</button>
        </div>
        {pl.length===0 && <div style={{color:"var(--muted)",fontSize:13}}>No active plans. Create plans first.</div>}
        {pl.map(p=>(
          <div key={p._id} style={{padding:"11px 14px",marginBottom:8,background:"var(--surface)",borderRadius:10,border:"1px solid var(--border)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <span style={{fontWeight:600,color:p.color}}>{p.name}</span>
              <div style={{fontSize:11,color:"var(--muted)"}}>{p.duration?.value} {p.duration?.unit}</div>
            </div>
            <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,color:p.color}}>{cur(p.amount)}</span>
          </div>
        ))}
      </div>

      {/* Payments table with Edit + Delete */}
      <div className="card">
        <div className="section-header">
          <div className="section-title">Recent Payments</div>
          <span style={{fontSize:12,color:"var(--muted)"}}>{pay.length} total</span>
        </div>
        {ld ? <Ldr/> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Plan</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pay.length===0 && <tr><td colSpan={6} style={{textAlign:"center",color:"var(--muted)",padding:24}}>No payments yet</td></tr>}
                {pay.map(p=>(
                  <tr key={p._id}>
                    <td>
                      <div style={{fontWeight:600,fontSize:13}}>{p.member?.name||"--"}</div>
                      <div style={{fontSize:11,color:"var(--muted)"}}>{fdt(p.createdAt)}</div>
                    </td>
                    <td>
                      <span style={{fontSize:11,padding:"2px 9px",borderRadius:20,background:`${planColor(p.plan)}22`,color:planColor(p.plan),fontWeight:600}}>
                        {p.plan}
                      </span>
                    </td>
                    <td style={{fontWeight:700,color:"var(--accent)"}}>{cur(p.amount)}</td>
                    <td style={{fontSize:12,color:"var(--muted)",textTransform:"capitalize"}}>{p.paymentMethod}</td>
                    <td><span className={`badge badge-${statusBadge(p.status)}`}>{p.status}</span></td>
                    <td>
                      <div style={{display:"flex",gap:6}}>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={()=>openEdit(p)}
                          title="Edit payment"
                        >&#9998;</button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={()=>sDT(p)}
                          title="Delete payment"
                        >&#128465;</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>

    {/* ── Add Payment Modal ── */}
    {addModal && (
      <Modal title="RECORD PAYMENT" onClose={()=>sAdd(false)}>
        <Err m={er}/>
        <div className="form-group">
          <label>Member *</label>
          <select value={f.memberId} onChange={e=>sf({...f,memberId:e.target.value})}>
            <option value="">-- Select Member --</option>
            {mbs.map(m=><option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Plan *</label>
          <select value={f.plan} onChange={e=>sf({...f,plan:e.target.value})}>
            <option value="">-- Select Plan --</option>
            {pl.map(p=><option key={p._id} value={p.name}>{p.name} — {cur(p.amount)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Payment Method</label>
          <select value={f.paymentMethod} onChange={e=>sf({...f,paymentMethod:e.target.value})}>
            <option value="cash">Cash</option><option value="upi">UPI</option>
            <option value="card">Card</option><option value="netbanking">Net Banking</option><option value="cheque">Cheque</option>
          </select>
        </div>
        <div className="form-group">
          <label>Transaction ID (optional)</label>
          <input value={f.transactionId} onChange={e=>sf({...f,transactionId:e.target.value})} placeholder="UPI / card ref number"/>
        </div>
        <div className="form-group">
          <label>Notes (optional)</label>
          <input value={f.notes} onChange={e=>sf({...f,notes:e.target.value})} placeholder="Any remarks..."/>
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={()=>sAdd(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAdd}>Record Payment</button>
        </div>
      </Modal>
    )}

    {/* ── Edit Payment Modal ── */}
    {editTarget && (
      <Modal title="EDIT PAYMENT" onClose={()=>sET(null)}>
        <Err m={er}/>
        <div style={{background:"var(--surface)",borderRadius:10,padding:"10px 14px",marginBottom:16,fontSize:13}}>
          <span style={{color:"var(--muted)"}}>Invoice: </span>
          <strong>{editTarget.invoiceNumber}</strong>
          <span style={{color:"var(--muted)",marginLeft:12}}>Member: </span>
          <strong>{editTarget.member?.name}</strong>
        </div>
        <div className="form-group">
          <label>Plan *</label>
          <select value={f.plan} onChange={e=>sf({...f,plan:e.target.value})}>
            <option value="">-- Select Plan --</option>
            {pl.map(p=><option key={p._id} value={p.name}>{p.name} — {cur(p.amount)}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Amount (&#8377;) — leave blank to use plan price</label>
          <input type="number" value={f.amount} onChange={e=>sf({...f,amount:e.target.value})} placeholder={`Auto: ${cur(pl.find(p=>p.name===f.plan)?.amount||0)}`}/>
        </div>
        <div className="form-group">
          <label>Payment Method</label>
          <select value={f.paymentMethod} onChange={e=>sf({...f,paymentMethod:e.target.value})}>
            <option value="cash">Cash</option><option value="upi">UPI</option>
            <option value="card">Card</option><option value="netbanking">Net Banking</option><option value="cheque">Cheque</option>
          </select>
        </div>
        <div className="form-group">
          <label>Status</label>
          <select value={f.status} onChange={e=>sf({...f,status:e.target.value})}>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
        <div className="form-group">
          <label>Transaction ID</label>
          <input value={f.transactionId} onChange={e=>sf({...f,transactionId:e.target.value})} placeholder="UPI / card ref"/>
        </div>
        <div className="form-group">
          <label>Notes</label>
          <input value={f.notes} onChange={e=>sf({...f,notes:e.target.value})} placeholder="Reason for correction..."/>
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={()=>sET(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleEdit}>Save Changes</button>
        </div>
      </Modal>
    )}

    {/* ── Delete Confirmation Modal ── */}
    {delTarget && (
      <Modal title="DELETE PAYMENT" onClose={()=>sDT(null)} w={420}>
        <div style={{background:"rgba(255,77,109,.08)",border:"1px solid rgba(255,77,109,.3)",borderRadius:10,padding:"14px 16px",marginBottom:16}}>
          <div style={{fontWeight:600,fontSize:14,color:"var(--accent2)",marginBottom:6}}>&#9888; This action cannot be undone</div>
          <div style={{fontSize:13,color:"var(--muted)"}}>The member's membership dates will be reverted to their previous payment.</div>
        </div>
        <div style={{fontSize:14,marginBottom:6}}>
          <span style={{color:"var(--muted)"}}>Member: </span><strong>{delTarget.member?.name}</strong>
        </div>
        <div style={{fontSize:14,marginBottom:6}}>
          <span style={{color:"var(--muted)"}}>Plan: </span><strong>{delTarget.plan}</strong>
        </div>
        <div style={{fontSize:14,marginBottom:6}}>
          <span style={{color:"var(--muted)"}}>Amount: </span><strong style={{color:"var(--accent)"}}>{cur(delTarget.amount)}</strong>
        </div>
        <div style={{fontSize:14,marginBottom:16}}>
          <span style={{color:"var(--muted)"}}>Invoice: </span><strong>{delTarget.invoiceNumber}</strong>
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={()=>sDT(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete}>Delete Payment</button>
        </div>
      </Modal>
    )}
  </div>);
}

// ═══════════════════════════════════════════════
// TRAINERS
// ═══════════════════════════════════════════════
function Trainers() {
  const EMPTY = {name:"",email:"",phone:"",specialty:"",experience:"0",salary:"",bio:"",status:"active",certifications:""};

  const [tr,  str] = useState([]);
  const [ld,  sld] = useState(true);
  const [er,  ser] = useState("");
  const [ok,  sok] = useState("");
  const [f,   sf]  = useState(EMPTY);
  const [addModal,  sAdd] = useState(false);
  const [editTarget,sET]  = useState(null);
  const [delTarget, sDT]  = useState(null);
  const [viewTarget,sVT]  = useState(null); // detail view

  const fetchTrainers = useCallback(async () => {
    sld(true);
    try { const r = await getTrainers(); str(r.data||[]); }
    catch { ser("Failed to load trainers"); }
    sld(false);
  }, []);

  useEffect(() => { fetchTrainers(); }, [fetchTrainers]);

  // ── helpers ──
  const toPayload = (form) => ({
    name:           form.name.trim(),
    email:          form.email.trim(),
    phone:          form.phone.trim(),
    specialty:      form.specialty.trim(),
    experience:     Number(form.experience) || 0,
    salary:         form.salary ? Number(form.salary) : undefined,
    bio:            form.bio.trim(),
    status:         form.status,
    certifications: form.certifications ? form.certifications.split(",").map(c=>c.trim()).filter(Boolean) : [],
  });

  const openAdd  = () => { sf(EMPTY); ser(""); sAdd(true); };
  const openEdit = (t) => {
    sf({
      name:           t.name||"",
      email:          t.email||"",
      phone:          t.phone||"",
      specialty:      t.specialty||"",
      experience:     String(t.experience||0),
      salary:         t.salary ? String(t.salary) : "",
      bio:            t.bio||"",
      status:         t.status||"active",
      certifications: (t.certifications||[]).join(", "),
    });
    ser(""); sET(t);
  };

  // ── CRUD ──
  const handleAdd = async () => {
    ser("");
    if(!f.name||!f.email||!f.specialty){ ser("Name, email and specialty are required"); return; }
    try {
      await createTrainer(toPayload(f));
      sok("Trainer added successfully!"); sAdd(false); sf(EMPTY);
      fetchTrainers(); setTimeout(()=>sok(""),3000);
    } catch(e){ ser(e.response?.data?.message||"Failed to add trainer"); }
  };

  const handleEdit = async () => {
    ser("");
    if(!f.name||!f.email||!f.specialty){ ser("Name, email and specialty are required"); return; }
    try {
      await updateTrainer(editTarget._id, toPayload(f));
      sok("Trainer updated!"); sET(null); sf(EMPTY);
      fetchTrainers(); setTimeout(()=>sok(""),3000);
    } catch(e){ ser(e.response?.data?.message||"Failed to update"); }
  };

  const handleDelete = async () => {
    try {
      await deleteTrainer(delTarget._id);
      sok("Trainer removed!"); sDT(null);
      fetchTrainers(); setTimeout(()=>sok(""),3000);
    } catch(e){ ser(e.response?.data?.message||"Failed to delete"); sDT(null); }
  };

  const handleToggleStatus = async (t) => {
    const newStatus = t.status==="active" ? "inactive" : "active";
    try {
      await updateTrainer(t._id, { status: newStatus });
      sok(`Trainer ${newStatus==="active"?"activated":"deactivated"}!`);
      fetchTrainers(); setTimeout(()=>sok(""),2500);
    } catch(e){ ser("Status update failed"); }
  };

  // ── reusable form fields ──
  const TrainerForm = () => (
    <>
      <Err m={er}/>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Full Name *</label>
          <input value={f.name} onChange={e=>sf({...f,name:e.target.value})} placeholder="e.g. Rahul Sharma"/>
        </div>
        <div className="form-group"><label>Email *</label>
          <input type="email" value={f.email} onChange={e=>sf({...f,email:e.target.value})} placeholder="trainer@gym.com"/>
        </div>
      </div>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Phone</label>
          <input value={f.phone} onChange={e=>sf({...f,phone:e.target.value})} placeholder="+91 98765 43210"/>
        </div>
        <div className="form-group"><label>Specialty *</label>
          <input value={f.specialty} onChange={e=>sf({...f,specialty:e.target.value})} placeholder="e.g. Yoga &amp; Pilates"/>
        </div>
      </div>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Experience (years)</label>
          <input type="number" min="0" max="50" value={f.experience} onChange={e=>sf({...f,experience:e.target.value})}/>
        </div>
        <div className="form-group"><label>Monthly Salary (&#8377;)</label>
          <input type="number" min="0" value={f.salary} onChange={e=>sf({...f,salary:e.target.value})} placeholder="Optional"/>
        </div>
      </div>
      <div className="form-group"><label>Status</label>
        <select value={f.status} onChange={e=>sf({...f,status:e.target.value})}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="on-leave">On Leave</option>
        </select>
      </div>
      <div className="form-group"><label>Certifications (comma separated)</label>
        <input value={f.certifications} onChange={e=>sf({...f,certifications:e.target.value})} placeholder="ACE, NASM, CrossFit L1"/>
      </div>
      <div className="form-group"><label>Bio</label>
        <textarea rows={3} value={f.bio} onChange={e=>sf({...f,bio:e.target.value})} style={{resize:"vertical"}} placeholder="Brief introduction..."/>
      </div>
    </>
  );

  const statusBadgeClass = (s) => s==="active"?"active":s==="on-leave"?"pending":"inactive";
  const statusColor = (s) => s==="active"?"var(--success)":s==="on-leave"?"var(--warning)":"var(--accent2)";

  return (
    <div>
      <div className="page-header">
        <div className="page-title">TRAIN<span>ERS</span></div>
        <div className="page-sub">{tr.length} trainers · Manage profiles, assignments &amp; details</div>
      </div>
      <Ok m={ok}/><Err m={er}/>

      <div style={{display:"flex",justifyContent:"flex-end",marginBottom:20}}>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Trainer</button>
      </div>

      {ld ? <Ldr/> : <>
        {/* ── Trainer Cards ── */}
        <div className="grid-3" style={{marginBottom:24}}>
          {tr.map((t,i) => {
            const cl = AC[i % AC.length];
            return (
              <div key={t._id} className="card" style={{position:"relative",overflow:"hidden"}}>
                {/* glow */}
                <div style={{position:"absolute",top:-30,right:-30,width:100,height:100,borderRadius:"50%",background:cl,opacity:.07}}/>

                {/* header row */}
                <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:14}}>
                  <div className="avatar" style={{background:cl,color:"#000",width:52,height:52,fontSize:18,flexShrink:0}}>{ini(t.name)}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontWeight:700,fontSize:15,marginBottom:2}}>{t.name}</div>
                    <div style={{fontSize:12,color:cl,fontWeight:600}}>{t.specialty}</div>
                    <div style={{fontSize:11,color:"var(--muted)",marginTop:2}}>{t.email}</div>
                  </div>
                  <span className={`badge badge-${statusBadgeClass(t.status)}`} style={{flexShrink:0}}>{t.status}</span>
                </div>

                {/* bio */}
                {t.bio && <div style={{fontSize:12,color:"var(--muted)",marginBottom:12,fontStyle:"italic",lineHeight:1.5}}>"{t.bio.slice(0,80)}{t.bio.length>80?"...":""}"</div>}

                {/* stats row */}
                <div style={{display:"flex",gap:0,marginBottom:14,background:"var(--surface)",borderRadius:10,overflow:"hidden"}}>
                  {[
                    ["Members", t.memberCount||0, cl],
                    ["Exp", `${t.experience||0}yr`, "var(--accent3)"],
                    ["Rating", `⭐${(t.rating||0).toFixed(1)}`, "var(--warning)"],
                  ].map(([lbl,val,color],idx) => (
                    <div key={lbl} style={{flex:1,textAlign:"center",padding:"10px 0",borderRight:idx<2?"1px solid var(--border)":"none"}}>
                      <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,color}}>{val}</div>
                      <div style={{fontSize:10,color:"var(--muted)"}}>{lbl}</div>
                    </div>
                  ))}
                </div>

                {/* certifications */}
                {t.certifications?.length>0 && (
                  <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:12}}>
                    {t.certifications.map((c,i)=>(
                      <span key={i} style={{fontSize:10,padding:"2px 8px",borderRadius:20,background:`${cl}22`,color:cl,fontWeight:600}}>{c}</span>
                    ))}
                  </div>
                )}

                {/* actions */}
                <div style={{display:"flex",gap:6,paddingTop:12,borderTop:"1px solid var(--border)"}}>
                  <button className="btn btn-outline btn-sm" style={{flex:1}} onClick={()=>sVT(t)}>
                    &#128065; View
                  </button>
                  <button className="btn btn-outline btn-sm" style={{flex:1}} onClick={()=>openEdit(t)}>
                    &#9998; Edit
                  </button>
                  <button
                    className="btn btn-sm"
                    style={{flex:1,background:t.status==="active"?"rgba(255,179,71,.15)":"rgba(71,255,176,.15)",color:t.status==="active"?"var(--warning)":"var(--success)",border:`1px solid ${t.status==="active"?"rgba(255,179,71,.3)":"rgba(71,255,176,.3)"}`}}
                    onClick={()=>handleToggleStatus(t)}
                  >
                    {t.status==="active"?"Deactivate":"Activate"}
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={()=>sDT(t)}>&#128465;</button>
                </div>
              </div>
            );
          })}
          {tr.length===0 && (
            <div style={{gridColumn:"1/-1",textAlign:"center",color:"var(--muted)",padding:48}}>
              <div style={{fontSize:40,marginBottom:12}}>🏋️</div>
              <div style={{fontSize:15,fontWeight:600,marginBottom:6}}>No trainers yet</div>
              <div style={{fontSize:13}}>Click "Add Trainer" to get started</div>
            </div>
          )}
        </div>

        {/* ── Trainers Table ── */}
        {tr.length>0 && (
          <div className="card">
            <div className="section-header">
              <div className="section-title">All Trainers</div>
              <span style={{fontSize:12,color:"var(--muted)"}}>{tr.length} total</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Trainer</th>
                    <th>Specialty</th>
                    <th>Phone</th>
                    <th>Experience</th>
                    <th>Members</th>
                    <th>Rating</th>
                    <th>Salary</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tr.map(t => (
                    <tr key={t._id}>
                      <td>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <div className="avatar" style={{background:aC(t.name),color:"#000",width:32,height:32,fontSize:12}}>{ini(t.name)}</div>
                          <div>
                            <div style={{fontWeight:600}}>{t.name}</div>
                            <div style={{fontSize:11,color:"var(--muted)"}}>{t.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{fontSize:13}}>{t.specialty}</td>
                      <td style={{fontSize:13,color:"var(--muted)"}}>{t.phone||"--"}</td>
                      <td style={{fontSize:13}}>{t.experience||0} yrs</td>
                      <td style={{textAlign:"center",fontWeight:600}}>{t.memberCount||0}</td>
                      <td style={{fontSize:13}}>⭐ {(t.rating||0).toFixed(1)} <span style={{fontSize:11,color:"var(--muted)"}}>({t.ratingCount||0})</span></td>
                      <td style={{fontSize:13}}>{t.salary ? `₹${Number(t.salary).toLocaleString()}` : "--"}</td>
                      <td>
                        <span className={`badge badge-${statusBadgeClass(t.status)}`}>{t.status}</span>
                      </td>
                      <td>
                        <div style={{display:"flex",gap:6}}>
                          <button className="btn btn-outline btn-sm" onClick={()=>openEdit(t)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={()=>sDT(t)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </>}

      {/* ── Add Modal ── */}
      {addModal && (
        <Modal title="ADD TRAINER" onClose={()=>sAdd(false)} w={560}>
          <TrainerForm/>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>sAdd(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAdd}>Add Trainer</button>
          </div>
        </Modal>
      )}

      {/* ── Edit Modal ── */}
      {editTarget && (
        <Modal title="EDIT TRAINER" onClose={()=>sET(null)} w={560}>
          <TrainerForm/>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>sET(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleEdit}>Save Changes</button>
          </div>
        </Modal>
      )}

      {/* ── View Detail Modal ── */}
      {viewTarget && (
        <Modal title="TRAINER PROFILE" onClose={()=>sVT(null)} w={500}>
          {(() => {
            const t   = viewTarget;
            const cl  = AC[tr.indexOf(t) % AC.length] || "var(--accent)";
            return (
              <>
                <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:20}}>
                  <div className="avatar" style={{background:cl,color:"#000",width:64,height:64,fontSize:22,flexShrink:0}}>{ini(t.name)}</div>
                  <div>
                    <div style={{fontWeight:700,fontSize:18}}>{t.name}</div>
                    <div style={{fontSize:13,color:cl,fontWeight:600,marginBottom:2}}>{t.specialty}</div>
                    <span className={`badge badge-${statusBadgeClass(t.status)}`}>{t.status}</span>
                  </div>
                </div>

                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
                  {[
                    ["📧 Email",     t.email||"--"],
                    ["📱 Phone",     t.phone||"--"],
                    ["📅 Experience",`${t.experience||0} years`],
                    ["💰 Salary",    t.salary?`₹${Number(t.salary).toLocaleString()}`:"--"],
                    ["👥 Members",   t.memberCount||0],
                    ["⭐ Rating",    `${(t.rating||0).toFixed(1)} (${t.ratingCount||0} reviews)`],
                  ].map(([lbl,val])=>(
                    <div key={lbl} style={{background:"var(--surface)",borderRadius:8,padding:"10px 12px"}}>
                      <div style={{fontSize:11,color:"var(--muted)",marginBottom:3}}>{lbl}</div>
                      <div style={{fontSize:13,fontWeight:600}}>{val}</div>
                    </div>
                  ))}
                </div>

                {t.certifications?.length>0 && (
                  <div style={{marginBottom:14}}>
                    <div style={{fontSize:11,color:"var(--muted)",marginBottom:6,textTransform:"uppercase",letterSpacing:1}}>Certifications</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                      {t.certifications.map((c,i)=>(
                        <span key={i} style={{fontSize:12,padding:"3px 10px",borderRadius:20,background:`${cl}22`,color:cl,fontWeight:600}}>{c}</span>
                      ))}
                    </div>
                  </div>
                )}

                {t.bio && (
                  <div style={{background:"var(--surface)",borderRadius:8,padding:"12px 14px",marginBottom:16}}>
                    <div style={{fontSize:11,color:"var(--muted)",marginBottom:4,textTransform:"uppercase",letterSpacing:1}}>Bio</div>
                    <div style={{fontSize:13,lineHeight:1.6,color:"var(--text)"}}>{t.bio}</div>
                  </div>
                )}

                <div style={{fontSize:11,color:"var(--muted)",textAlign:"right"}}>
                  Joined: {fdt(t.createdAt)}
                </div>

                <div className="modal-actions">
                  <button className="btn btn-outline" onClick={()=>sVT(null)}>Close</button>
                  <button className="btn btn-primary" onClick={()=>{ sVT(null); openEdit(t); }}>&#9998; Edit Profile</button>
                </div>
              </>
            );
          })()}
        </Modal>
      )}

      {/* ── Delete Confirmation ── */}
      {delTarget && (
        <Modal title="REMOVE TRAINER" onClose={()=>sDT(null)} w={420}>
          <div style={{background:"rgba(255,77,109,.08)",border:"1px solid rgba(255,77,109,.3)",borderRadius:10,padding:"14px 16px",marginBottom:16}}>
            <div style={{fontWeight:600,color:"var(--accent2)",marginBottom:4}}>⚠ Are you sure?</div>
            <div style={{fontSize:13,color:"var(--muted)"}}>
              This will remove <strong style={{color:"var(--text)"}}>{delTarget.name}</strong> from the system.
              {delTarget.memberCount>0 && (
                <span style={{display:"block",marginTop:6,color:"var(--warning)"}}>
                  ⚠ This trainer has <strong>{delTarget.memberCount}</strong> assigned member(s). Their trainer assignment will be cleared.
                </span>
              )}
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
            {[
              ["Trainer", delTarget.name],
              ["Specialty", delTarget.specialty||"--"],
              ["Members", delTarget.memberCount||0],
              ["Status", delTarget.status],
            ].map(([l,v])=>(
              <div key={l} style={{background:"var(--surface)",borderRadius:8,padding:"8px 12px"}}>
                <div style={{fontSize:11,color:"var(--muted)"}}>{l}</div>
                <div style={{fontSize:13,fontWeight:600}}>{v}</div>
              </div>
            ))}
          </div>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={()=>sDT(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete}>Remove Trainer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
// MEMBERSHIP PLANS
// ═══════════════════════════════════════════════
function MembershipPlans() {
  const [pl,spl]=useState([]); const [ld,sld]=useState(true); const [modal,sm]=useState(false);
  const [ep,sep]=useState(null); const [dt,sdt]=useState(null); const [er,ser]=useState(""); const [ok,sok]=useState(""); const [fi,sfi]=useState("");
  const EM={name:"",description:"",amount:"",duration:{value:1,unit:"months"},features:[],color:"#e8ff47",classAccess:"unlimited",classesPerWeek:"",trainerSessions:0,isActive:true};
  const [f,sf]=useState(EM);
  const fetch=useCallback(async()=>{sld(true);try{const r=await getPlans();spl(r.data||[]);}catch{ser("Failed");}sld(false);},[]);
  useEffect(()=>{fetch();},[fetch]);
  const openA=()=>{sep(null);sf(EM);sfi("");ser("");sm(true);};
  const openE=(p)=>{sep(p);sf({name:p.name,description:p.description||"",amount:p.amount,duration:{value:p.duration.value,unit:p.duration.unit},features:[...(p.features||[])],color:p.color||"#e8ff47",classAccess:p.classAccess||"unlimited",classesPerWeek:p.classesPerWeek||"",trainerSessions:p.trainerSessions||0,isActive:p.isActive});sfi("");ser("");sm(true);};
  const addF=()=>{if(!fi.trim())return;sf(x=>({...x,features:[...x.features,fi.trim()]}));sfi("");};
  const rmF=(i)=>sf(x=>({...x,features:x.features.filter((_,j)=>j!==i)}));
  const save=async()=>{ser("");if(!f.name||!f.amount){ser("Name and amount required");return;}const p={...f,amount:Number(f.amount),duration:{value:Number(f.duration.value),unit:f.duration.unit},classesPerWeek:f.classesPerWeek?Number(f.classesPerWeek):null,trainerSessions:Number(f.trainerSessions)||0};try{if(ep)await updatePlan(ep._id,p);else await createPlan(p);sok(ep?"Updated!":"Created!");sm(false);fetch();setTimeout(()=>sok(""),3e3);}catch(e){ser(e.response?.data?.message||"Failed");}};
  const tog=async(p)=>{try{await togglePlan(p._id);sok(`${p.isActive?"Deactivated":"Activated"}!`);fetch();setTimeout(()=>sok(""),2e3);}catch{ser("Failed");}};
  const del=async()=>{try{await deletePlan(dt._id);sok("Deleted!");sdt(null);fetch();setTimeout(()=>sok(""),2e3);}catch(e){ser(e.response?.data?.message||"Cannot delete");sdt(null);}};
  const dl2=(p)=>`${p.duration?.value} ${p.duration?.value===1?p.duration?.unit?.replace(/s$/,""):p.duration?.unit}`;
  return (<div>
    <div className="page-header"><div className="page-title">MEMBERSHIP <span>PLANS</span></div><div className="page-sub">Create and manage pricing packages</div></div>
    <Ok m={ok}/><Err m={er}/>
    <div style={{display:"flex",justifyContent:"flex-end",marginBottom:20}}><button className="btn btn-primary" onClick={openA}>+ Create Plan</button></div>
    {ld?<Ldr/>:<>
      <div className="grid-3" style={{marginBottom:24}}>
        {pl.map(p=><div key={p._id} className={`plan-card${!p.isActive?" plan-inactive":""}`}>
          <div className="plan-glow" style={{background:p.color}}/>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
            <div><div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,color:p.color,letterSpacing:1}}>{p.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>{dl2(p)}</div></div>
            <span style={{fontSize:10,padding:"2px 8px",borderRadius:20,background:p.isActive?"rgba(71,255,176,.15)":"rgba(120,120,120,.15)",color:p.isActive?"var(--success)":"var(--muted)",fontWeight:600}}>{p.isActive?"ACTIVE":"OFF"}</span>
          </div>
          <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:40,color:p.color,lineHeight:1,marginBottom:4}}>
            &#8377;{Number(p.amount).toLocaleString()}<span style={{fontFamily:"DM Sans",fontSize:12,color:"var(--muted)",marginLeft:4}}>/{p.duration?.unit?.replace(/s$/,"")}</span>
          </div>
          {p.description&&<div style={{fontSize:12,color:"var(--muted)",marginBottom:10}}>{p.description}</div>}
          <div style={{marginBottom:14}}>{(p.features||[]).map((ft,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:5,fontSize:12,marginBottom:4}}><span style={{color:p.color}}>&#10003;</span><span>{ft}</span></div>)}</div>
          <div style={{display:"flex",gap:10,marginBottom:14,paddingTop:12,borderTop:"1px solid var(--border)"}}>
            {[[p.subscriberCount||0,"Members"],[p.classesPerWeek==null?"∞":p.classesPerWeek,"Classes/wk"],[!p.trainerSessions?"∞":p.trainerSessions,"PT"]].map(([v,l])=>(
              <div key={l} style={{textAlign:"center",flex:1}}><div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,color:p.color}}>{v}</div><div style={{fontSize:10,color:"var(--muted)"}}>{l}</div></div>))}
          </div>
          <div style={{display:"flex",gap:6}}>
            <button className="btn btn-outline btn-sm" style={{flex:1}} onClick={()=>openE(p)}>&#9998; Edit</button>
            <button className="btn btn-sm" style={{flex:1,background:p.isActive?"rgba(255,179,71,.15)":"rgba(71,255,176,.15)",color:p.isActive?"var(--warning)":"var(--success)",border:`1px solid ${p.isActive?"rgba(255,179,71,.3)":"rgba(71,255,176,.3)"}`}} onClick={()=>tog(p)}>{p.isActive?"Deactivate":"Activate"}</button>
            <button className="btn btn-danger btn-sm" onClick={()=>sdt(p)}>&#128465;</button>
          </div>
        </div>)}
        {pl.length===0&&<div style={{gridColumn:"1/-1",textAlign:"center",color:"var(--muted)",padding:40}}>No plans yet. Create one!</div>}
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Plans Summary</div>
        <div className="table-wrap"><table>
          <thead><tr><th>Plan</th><th>Duration</th><th>Amount</th><th>Members</th><th>Classes/wk</th><th>PT Sessions</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{pl.map(p=><tr key={p._id}>
            <td><div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:10,height:10,borderRadius:2,background:p.color}}/><span style={{fontWeight:600}}>{p.name}</span></div></td>
            <td style={{fontSize:13}}>{dl2(p)}</td>
            <td style={{fontWeight:700,color:p.color}}>&#8377;{Number(p.amount).toLocaleString()}</td>
            <td style={{textAlign:"center"}}>{p.subscriberCount||0}</td>
            <td style={{textAlign:"center"}}>{p.classesPerWeek==null?"Unlimited":p.classesPerWeek}</td>
            <td style={{textAlign:"center"}}>{!p.trainerSessions?"Unlimited":p.trainerSessions}</td>
            <td><span className={`badge badge-${p.isActive?"active":"inactive"}`}>{p.isActive?"Active":"Inactive"}</span></td>
            <td><div style={{display:"flex",gap:6}}><button className="btn btn-outline btn-sm" onClick={()=>openE(p)}>Edit</button><button className="btn btn-danger btn-sm" onClick={()=>sdt(p)}>Del</button></div></td>
          </tr>)}</tbody></table></div>
      </div>
    </>}
    {modal&&<Modal title={ep?"EDIT PLAN":"CREATE PLAN"} onClose={()=>sm(false)} w={560}><Err m={er}/>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Plan Name *</label><input value={f.name} onChange={e=>sf({...f,name:e.target.value})} placeholder="e.g. Premium"/></div>
        <div className="form-group"><label>Amount (&#8377;) *</label><input type="number" value={f.amount} onChange={e=>sf({...f,amount:e.target.value})} placeholder="1999"/></div>
      </div>
      <div className="form-group"><label>Description</label><input value={f.description} onChange={e=>sf({...f,description:e.target.value})}/></div>
      <div className="form-group"><label>Duration *</label>
        <div style={{display:"flex",gap:8}}>
          <input type="number" min="1" value={f.duration.value} onChange={e=>sf({...f,duration:{...f.duration,value:e.target.value}})} style={{width:80,flex:"0 0 80px"}}/>
          <select value={f.duration.unit} onChange={e=>sf({...f,duration:{...f.duration,unit:e.target.value}})}><option value="days">Days</option><option value="weeks">Weeks</option><option value="months">Months</option><option value="years">Years</option></select>
        </div>
      </div>
      <div className="grid-2" style={{gap:12,marginBottom:0}}>
        <div className="form-group"><label>Class Access</label><select value={f.classAccess} onChange={e=>sf({...f,classAccess:e.target.value})}><option value="none">No Classes</option><option value="limited">Limited/Week</option><option value="unlimited">Unlimited</option></select></div>
        {f.classAccess==="limited"&&<div className="form-group"><label>Classes/Week</label><input type="number" min="1" value={f.classesPerWeek} onChange={e=>sf({...f,classesPerWeek:e.target.value})}/></div>}
      </div>
      <div className="form-group"><label>Trainer Sessions (0 = Unlimited)</label><input type="number" min="0" value={f.trainerSessions} onChange={e=>sf({...f,trainerSessions:e.target.value})}/></div>
      <div className="form-group"><label>Features</label>
        <div style={{display:"flex",gap:8,marginBottom:8}}><input value={fi} onChange={e=>sfi(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addF()} placeholder="Type feature, press Enter..."/><button className="btn btn-outline btn-sm" style={{flexShrink:0}} onClick={addF}>Add</button></div>
        {f.features.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:6}}>{f.features.map((ft,i)=><div key={i} className="tag-chip"><span>{ft}</span><button onClick={()=>rmF(i)}>&#215;</button></div>)}</div>}
      </div>
      <div className="form-group"><label>Color</label><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{PC.map(c=><div key={c} className={`color-swatch${f.color===c?" selected":""}`} style={{background:c}} onClick={()=>sf({...f,color:c})}/>)}</div></div>
      <div className="form-group"><label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",textTransform:"none",letterSpacing:0,fontSize:13,color:"var(--text)",fontWeight:500}}><input type="checkbox" checked={f.isActive} onChange={e=>sf({...f,isActive:e.target.checked})} style={{width:"auto"}}/>Active (available to members)</label></div>
      <div className="modal-actions"><button className="btn btn-outline" onClick={()=>sm(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>{ep?"Update Plan":"Create Plan"}</button></div>
    </Modal>}
    {dt&&<Modal title="DELETE PLAN" onClose={()=>sdt(null)} w={420}>
      <p style={{marginBottom:14,color:"var(--muted)",fontSize:14}}>Delete <strong style={{color:"var(--text)"}}>{dt.name}</strong>?{dt.subscriberCount>0&&<span style={{color:"var(--accent2)",display:"block",marginTop:8}}>&#9888; {dt.subscriberCount} active member(s) on this plan. Cannot delete.</span>}</p>
      <div className="modal-actions"><button className="btn btn-outline" onClick={()=>sdt(null)}>Cancel</button>{!dt.subscriberCount&&<button className="btn btn-danger" onClick={del}>Delete</button>}</div>
    </Modal>}
  </div>);
}

// ═══════════════════════════════════════════════
// REPORTS
// ═══════════════════════════════════════════════
function Reports() {
  const [data,sd]=useState(null); const [rev,sr]=useState(null); const [ld,sld]=useState(true); const [er,ser]=useState("");
  useEffect(()=>{Promise.all([getDashboardData().then(r=>sd(r.data)),getRevenueStats().then(r=>sr(r.data))]).catch(e=>ser("Failed")).finally(()=>sld(false));},[]);
  if(ld) return <Ldr/>; if(er) return <Err m={er}/>;
  const rd=rev?.monthlyRevenue||[],bp=rev?.revenueByPlan||[];
  const mrv=Math.max(...rd.map(d=>d.total),1),mbp=Math.max(...bp.map(d=>d.total),1);
  return (<div>
    <div className="page-header"><div className="page-title">ANALYTICS &amp; <span>REPORTS</span></div><div className="page-sub">Real-time business insights</div></div>
    <div className="stats-grid">
      <SC label="Total Members"  value={data?.members?.total||0}            change="registered"  c="a"/>
      <SC label="Active Members" value={data?.members?.active||0}           change="current"     c="b"/>
      <SC label="Monthly Revenue" value={cur(data?.revenue?.thisMonth)}     change="this month"  c="c"/>
      <SC label="Today Check-ins" value={data?.attendance?.today||0}        change="present"     c="d"/>
    </div>
    <div className="grid-2">
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Monthly Revenue</div>
        <div className="bar-chart">{rd.length>0?rd.map((d,i)=><div className="bar-col" key={i}>
          <div style={{fontSize:10,color:"var(--muted)",marginBottom:2}}>{(d.total/1000).toFixed(0)}k</div>
          <div className="bar" style={{height:`${(d.total/mrv)*100}%`,background:"linear-gradient(to top,var(--accent2),var(--accent))"}}/>
          <div className="bar-label">{MO[d._id?.month]}</div></div>)
          :<div style={{color:"var(--muted)",fontSize:13,padding:16}}>No revenue data. Record payments to see charts.</div>}</div>
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Revenue by Plan</div>
        {bp.length>0?bp.map(r=><div key={r._id} style={{marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:13}}>{r._id}</span><span style={{fontSize:13,fontWeight:600}}>{cur(r.total)}</span></div>
          <div className="progress-bar"><div className="progress-fill" style={{width:`${(r.total/mbp)*100}%`,background:"var(--accent3)"}}/></div>
        </div>):<div style={{color:"var(--muted)",fontSize:13}}>No plan data</div>}
      </div>
    </div>
    <div className="grid-3">
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Membership Split</div>
        <div style={{display:"flex",gap:12,alignItems:"center"}}>
          <svg width={90} height={90} viewBox="0 0 36 36">
            <circle cx={18} cy={18} r={15.9} fill="none" stroke="var(--border)" strokeWidth={3}/>
            <circle cx={18} cy={18} r={15.9} fill="none" stroke="var(--accent)" strokeWidth={3}
              strokeDasharray={`${data?.members?.total?(data.members.premium/data.members.total)*100:60} 100`}
              strokeLinecap="round" transform="rotate(-90 18 18)"/>
          </svg>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}><div style={{width:10,height:10,borderRadius:2,background:"var(--accent)"}}/><span style={{fontSize:13}}>Premium — {data?.members?.premium||0}</span></div>
            <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:10,height:10,borderRadius:2,background:"var(--accent3)"}}/><span style={{fontSize:13}}>Basic — {data?.members?.basic||0}</span></div>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Gym Summary</div>
        {[["Total Members",data?.members?.total||0,"var(--accent)"],["Active Trainers",data?.trainers?.active||0,"var(--accent3)"],["Total Classes",data?.classes?.total||0,"var(--success)"],["Today Present",data?.attendance?.today||0,"var(--warning)"]].map(([l,v,c])=>(
          <div key={l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <span style={{fontSize:13}}>{l}</span><span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,color:c}}>{v}</span>
          </div>))}
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Export Reports</div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {["Member Report","Attendance Report","Revenue Report","Expiry Report"].map(r=><button key={r} className="btn btn-outline" style={{textAlign:"left",fontSize:13}}>&#128229; {r}</button>)}
        </div>
      </div>
    </div>
  </div>);
}

// ═══════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════
function NotificationsPage() {
  const [nt,snt]=useState([]); const [ld,sld]=useState(true); const [ok,sok]=useState(""); const [er,ser]=useState("");
  const [f,sf]=useState({title:"",message:"",type:"reminder",recipient:"all"});
  useEffect(()=>{getNotifications().then(r=>snt(r.data||[])).catch(()=>ser("Failed")).finally(()=>sld(false));},[]);
  const send=async()=>{ser("");if(!f.title||!f.message){ser("Title and message required");return;}try{const r=await sendNotification(f);sok(r.message||"Sent!");sf({title:"",message:"",type:"reminder",recipient:"all"});const u=await getNotifications();snt(u.data||[]);setTimeout(()=>sok(""),3e3);}catch(e){ser(e.response?.data?.message||"Failed");}};
  const DC={payment:"#ffb347",class:"#47c8ff",attendance:"#e8ff47",promotion:"#c084fc",system:"#7a7a90",reminder:"#47ffb0"};
  return (<div>
    <div className="page-header"><div className="page-title">NOTIFI<span>CATIONS</span></div><div className="page-sub">{nt.length} notifications in system</div></div>
    <Ok m={ok}/><Err m={er}/>
    <div className="grid-2">
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Sent Notifications</div>
        {ld?<Ldr/>:nt.length===0?<div style={{color:"var(--muted)",fontSize:13,padding:20}}>No notifications yet</div>
          :nt.map(n=><div key={n._id} style={{display:"flex",gap:12,alignItems:"flex-start",padding:"11px 0",borderBottom:"1px solid var(--border)"}}>
            <div style={{width:8,height:8,borderRadius:"50%",background:DC[n.type]||"#888",marginTop:5,flexShrink:0}}/>
            <div><div style={{fontWeight:600,fontSize:13}}>{n.title}</div><div style={{fontSize:12,color:"var(--muted)"}}>{n.message}</div>
              <div style={{fontSize:11,color:"var(--muted)",marginTop:2}}>{new Date(n.createdAt).toLocaleString()} &middot; To: <b>{n.recipient}</b></div></div>
          </div>)}
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:14}}>Send Notification</div>
        <div className="form-group"><label>Title</label><input value={f.title} onChange={e=>sf({...f,title:e.target.value})} placeholder="e.g. Payment Reminder"/></div>
        <div className="form-group"><label>Type</label><select value={f.type} onChange={e=>sf({...f,type:e.target.value})}><option value="reminder">Reminder</option><option value="payment">Payment</option><option value="class">Class</option><option value="promotion">Promotion</option><option value="system">System</option></select></div>
        <div className="form-group"><label>Send To</label><select value={f.recipient} onChange={e=>sf({...f,recipient:e.target.value})}><option value="all">All Members</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="premium">Premium</option><option value="basic">Basic</option><option value="overdue">Overdue/Expired</option></select></div>
        <div className="form-group"><label>Message</label><textarea rows={4} value={f.message} onChange={e=>sf({...f,message:e.target.value})} style={{resize:"vertical"}}/></div>
        <button className="btn btn-primary" style={{width:"100%"}} onClick={send}>Send Notification</button>
      </div>
    </div>
  </div>);
}

// ═══════════════════════════════════════════════
// MAIN APP  — all 9 pages in sidebar
// ═══════════════════════════════════════════════
const NAV=[
  {key:"dashboard",    icon:"⊞", label:"Dashboard"},
  {key:"members",      icon:"👥", label:"Members"},
  {key:"schedule",     icon:"📅", label:"Schedule"},
  {key:"attendance",   icon:"✅", label:"Attendance"},
  {key:"billing",      icon:"💳", label:"Billing"},
  {key:"trainers",     icon:"🏋️", label:"Trainers"},
  {key:"plans",        icon:"📋", label:"Membership Plans"},
  {key:"reports",      icon:"📊", label:"Reports"},
  {key:"notifications",icon:"🔔", label:"Notifications"},
];
const PAGES={dashboard:Dashboard,members:Members,schedule:Schedule,attendance:Attendance,billing:Billing,trainers:Trainers,plans:MembershipPlans,reports:Reports,notifications:NotificationsPage};

export default function App() {
  const [page,sp]=useState("dashboard"); const [open,so]=useState(false);
  const [user,su]=useState(getStoredUser()); const [alc,sac]=useState(0);
  useEffect(()=>{if(!isLoggedIn())return;getDashboardData().then(r=>sac(r.data?.expiryAlerts?.totalAlerts||0)).catch(()=>{});},[]);
  if(!isLoggedIn()||!user) return <><style>{STYLE}</style><Login onLogin={u=>{su(u);window.location.reload();}}/></>;
  const Page=PAGES[page]||Dashboard;
  return (<>
    <style>{STYLE}</style>
    <div className="gym-app">
      <button className="mobile-menu-btn" onClick={()=>so(!open)}>&#9776;</button>
      <div className={`sidebar${open?" open":""}`}>
        <div className="sidebar-logo">IRON<span>FORGE</span></div>
        <nav className="sidebar-nav">
          <div className="nav-section">Main Menu</div>
          {NAV.map(item=>(
            <div key={item.key} className={`nav-item${page===item.key?" active":""}`} onClick={()=>{sp(item.key);so(false);}}>
              <span className="nav-icon">{item.icon}</span>{item.label}
              {item.key==="dashboard"&&alc>0&&<span className="nav-badge">{alc}</span>}
            </div>))}
        </nav>
        <div className="sidebar-footer">
          <div className="admin-badge">
            <div className="admin-avatar">{ini(user.name)}</div>
            <div><div className="admin-name">{user.name}</div><div className="admin-role">{user.role}</div></div>
          </div>
          <button className="btn btn-danger btn-sm" style={{width:"100%",marginTop:10}} onClick={logout}>Logout</button>
        </div>
      </div>
      <main className="main-content"><Page/></main>
    </div>
  </>);
}