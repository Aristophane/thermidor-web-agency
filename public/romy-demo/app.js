import { startGuide, guideDismissed, replayGuide } from './guide.js';

const normalizeAccountEmail = email => String(email ?? '').trim().toLowerCase();


import {TYPES,CONTRACTS,parseDate,isoDate,dateFr,holidays,measureLeave,overlaps,balances,projectedLeaveBalance,closeEmployment,seed,leaveUnit,leaveAmount,leaveCounter,leaveAvailability,leaveRequestError,FAMILY_EVENTS,familyEvent,usesHourlyRtt,earnsHourlyRtt,rttBalanceKey,annualPaidLeaveDays,initializeLeavePeriods,updatePaidLeavePeriod,initializeRttAccrual,updateRttAccrual,removeLegacyLeave,removeLegacyLeaveCounters} from './domain.js';
import {commonSeniorityRule,initializeAnnualRightsRules,renewManagedRights,validateRightsRule,calculateRights,rightsPreview,applyRightsRule,validateManagedAbsence,rightsMetadataForRule,rightsPeriod} from './rights.js';
import {renderRightsEditor,renderRightsPreview,rightsCanApply,renderRightsHistory,renderRightsApplication} from './rights-ui.js';
import {actorRole,canExportLeaves,canReviewEmployee,canCancelLeave,canRequestLeaveCancellation,canDecideLeaveCancellation,changeLeaveCancellation,canDecideLeave,canRejectLeave,canSeeLeaveNature,visibleLeave,leaveApprover,sharedLeave,leaveHistoryName,reconcileAdminLeaves,recordLeaveWithoutApproval} from './permissions.js';
import {leaveWorkbook} from './leave-xlsx.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const themeOptions=[['light','Clair','sun'],['dark','Sombre','moon']];
let theme=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
function applyTheme(){
  document.documentElement.dataset.theme=theme;
  $('meta[name="theme-color"]').content=theme==='dark'?'#111c28':'#0075BD';
  for(const button of $$('.theme-switch button')){
    button.setAttribute('aria-pressed',String(button.dataset.themeValue===theme));
  }
}
applyTheme();
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/><path d="M8 15h2m4 0h2m-8 3h2"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="9" cy="7" r="4"/>',inbox:'<path d="m3 12 3-9h12l3 9v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 12h5l2 3h4l2-3h5"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2"/>',sliders:'<path d="M4 21v-7m0-5V3m8 18v-9m0-5V3m8 18v-5m0-5V3M1 14h6m2-7h6m2 9h6"/>',plug:'<path d="M9 3v5m6-5v5M7 8h10v4a5 5 0 0 1-10 0zM12 17v4"/>',search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',down:'<path d="m7 10 5 5 5-5"/>',left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4m0 3h.01"/>',check:'<path d="m5 12 4 4L19 6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m8 12 3 3 5-6"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 5 9 7 9-7"/>',refresh:'<path d="M20 7v5h-5M4 17v-5h5M6 6a8 8 0 0 1 13 4M5 14a8 8 0 0 0 13 4"/>',logout:'<path d="M9 21H4V3h5m5 14 5-5-5-5m-6 5h11"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',edit:'<path d="m16 3 5 5-12 12-6 1 1-6zM13 6l5 5"/>',file:'<path d="M14 2H5v20h14V7zM14 2v6h5M8 12h8m-8 4h8"/>',building:'<path d="M4 21V3h12v18M16 9h4v12M2 21h20M8 7h4m-4 4h4m-4 4h4m-4 6v-3h4v3"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>'};
const icon=(name,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">${icons[name]||icons.grid}</svg>`;
// Standalone trial. The browser owns this session until reload.
const employeeDeletionEnabled=false;
const TODAY='2026-10-16';
let sessionEmployeeId=2;
const currentId=()=>sessionEmployeeId||9;
const isAdmin=()=>actorRole(db,sessionEmployeeId)==='admin';
const isManager=()=>actorRole(db,sessionEmployeeId)==='manager';
const fullCalendar=()=>isAdmin()||isManager();
const canExport=()=>canExportLeaves(db,sessionEmployeeId);
const visibleAbsence=r=>visibleLeave(db,sessionEmployeeId,r,TODAY);
const canSeeDetails=r=>canSeeLeaveNature(db,sessionEmployeeId,r);
const mayDecide=r=>canDecideLeave(db,sessionEmployeeId,r);
const approverLabel=e=>full(leaveApprover(db,e));
const managerApproverId=()=>leaveApprover(db,{role:'manager'})?.id;
const viewType=r=>{
  if(r.shared)return {name:'Absent',short:'Absent',color:'blue',counter:null};
  if(!r.imported)return canSeeDetails(r)?TYPES[r.type]:{name:'Absent',short:'Absent',color:'blue',counter:null};
  const {label}=r.imported;
  const type=label==='RTT'?TYPES.RTT:Object.values(TYPES).find(type=>type.name===label);
  return {name:label,short:type?.short||label,color:type?.color||'rose'};
};
const db=seed();
initializeLeavePeriods(db,TODAY);
initializeRttAccrual(db,TODAY);
initializeAnnualRightsRules(db);
renewManagedRights(db,TODAY);
reconcileAdminLeaves(db,TODAY);
const state={page:'personnel',month:parseDate(TODAY).getMonth(),year:parseDate(TODAY).getFullYear(),calendarView:'planning',search:'',employeeSearch:'',requestStatus:'all',rulesTab:'cp',mobileOpen:false,step:1,draft:null};
const names={overview:'Vue d’ensemble',calendrier:'Congés & absences',collaborateurs:'Collaborateurs',nouveau:'Nouveau collaborateur',demandes:'Demandes de congés',personnel:'Mon espace',regles:'Règles & contrats',pointages:'Contrôle des pointages'};
const employee=id=>db.employees.find(e=>e.id===Number(id));const full=e=>e?`${e.first} ${e.last}`.trim():'Salarié archivé';
const fmt=n=>Number(n).toLocaleString('fr-FR',{maximumFractionDigits:2});
const role=e=>({employee:'Collaborateur',manager:'Manager',admin:'Administrateur'}[e.role]);
const cpUnit=()=>db.settings?.unit==='ouvrables'?'ouvrables':'ouvres';
const cpUnitLabel=()=>cpUnit()==='ouvrables'?'jours ouvrables':'jours ouvrés';
const leaveUnitLabel=unit=>({heures:'h',ouvrables:'j. ouvrables',ouvres:'j. ouvrés'})[unit];
const durationUnit=unit=>unit==='heures'?'h':'j.';
const importedDuration=entry=>entry.amount==null?'':(Number(entry.amount).toLocaleString('fr-FR',{maximumFractionDigits:10})+' '+entry.unit).trim();
const leaveDuration=r=>r.imported?importedDuration(r.imported):fmt(leaveAmount(r))+' '+durationUnit(r.unit);
const contract=e=>{const base=CONTRACTS.find(c=>c.id===e.contract)||CONTRACTS.at(-1);return e.contract==='specifique'&&e.customContract?{...base,label:e.customContract}:base;};
const avatar=(e,extra='')=>`<span class="avatar ${esc(e.color||'green')} ${extra}">${esc((e.first?.[0]||'')+(e.last?.[0]||''))}</span>`;
const badge=(text,color='')=>`<span class="badge ${color}">${esc(text)}</span>`;
const canSeeCancellation=r=>isAdmin()||r.employeeId===sessionEmployeeId;
const cancellationPending=r=>r.status==='approved'&&r.cancellation?.status==='pending'&&canSeeCancellation(r);
const requestStatusMatches=(r,status)=>status==='all'||r.status===status||(status==='pending'&&cancellationPending(r));
const pending=()=>db.requests.filter(r=>isManager()?mayDecide(r):canSeeDetails(r)&&requestStatusMatches(r,'pending'));
const activeEmployees=()=>db.employees.filter(e=>e.active&&!e.accountOnly);
const options=(arr,value)=>arr.map(a=>{const [v,l]=Array.isArray(a)?a:[a,a];return `<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(l)}</option>`}).join('');
const btn=(text,action,kind='',extra='')=>`<button type="button" class="btn ${kind}" data-action="${action}" ${extra}>${text}</button>`;
const themeSwitch=()=>`<div class="theme-switch" role="group" aria-label="Thème d’affichage">${themeOptions.map(([value,label,iconName])=>
  `<button type="button" data-action="set-theme" data-theme-value="${value}" aria-pressed="${value===theme}" aria-label="Thème ${label.toLowerCase()}" title="${label}">${icon(iconName)}</button>`
).join('')}</div>`;
function persist(action){if(action)db.audit.unshift({date:new Date().toISOString(),text:action});}
let toastTimer;
function toast(text,{error=false}={}){
  const t=$('#toast');
  t.setAttribute('aria-hidden',String(error));
  t.textContent=text;
  t.classList.toggle('is-error',error);
  t.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove('visible'),4300);
}
function navigate(page){closeDrawer();state.page=page;state.mobileOpen=false;if(page==='demandes'&&isManager()){state.requestScope='assigned';state.requestStatus='pending';}if(page==='nouveau'&&!state.draft)startEmployee();render();window.scrollTo(0,0);}
function header(title,subtitle,actions='',eyebrow=''){return `<div class="page-header"><div>${eyebrow?`<div class="eyebrow">${eyebrow}</div>`:''}<h1>${title}</h1><p>${subtitle}</p></div>${actions?`<div class="page-actions">${actions}</div>`:''}</div>`;}
function navItem(page,label,ico,count=''){return `<button class="nav-item ${state.page===page||(state.page==='nouveau'&&page==='collaborateurs')?'active':''}" data-action="navigate" data-page="${page}" ${state.page===page?'aria-current="page"':''}>${icon(ico)}<span>${label}</span>${count?`<span class="nav-count">${count}</span>`:''}</button>`;}
function render(){
  db.rightsRules ||= [];
  if(!db.rightsRules.some(rule=>rule.kind==='seniority'&&rule.common)){
    const rule=commonSeniorityRule(db.rightsRules);
    db.rightsRules=db.rightsRules.filter(item=>item.id!==rule.id).concat(rule);
  }db.rightsApplications ||= [];
  for(const rule of db.rightsRules){rule.openEnded ??= false;rule.selectionMode ||= 'manual';}
  if(state.page==='historique'){
    state.page='calendrier';
    history.replaceState(null,'','#/calendrier');
  }
  if(!isAdmin()&&!['calendrier','personnel','demandes'].includes(state.page))state.page='personnel';
  if(employee(currentId()).accountOnly&&state.page==='personnel')state.page='calendrier';
  if(!names[state.page])state.page='calendrier';
  $('#app').innerHTML=`<div class="shell">${state.mobileOpen?'<div class="mobile-nav-shade" data-action="menu"></div>':''}<aside class="sidebar ${state.mobileOpen?'mobile-open':''}" aria-label="Navigation principale"><div class="brand"><span class="brand-mark">r</span>romy<span style="font-size:8px;letter-spacing:1px;align-self:flex-start;margin-top:8px;margin-left:2px;color:var(--muted)">RH</span></div><div class="workspace"><span class="initial">AD</span><div><strong>Atelier Démo</strong><small>Gestion RH</small></div>${icon('down')}</div><p class="nav-section">VOTRE ESPACE</p><nav>${isAdmin()?navItem('overview','Vue d’ensemble','grid'):''}${navItem('calendrier','Calendrier','calendar')}${isAdmin()?navItem('collaborateurs','Collaborateurs','users'):''}${navItem('demandes',isManager()?'Demandes à valider':'Demandes','inbox',pending().length)}${employee(currentId()).accountOnly?'':navItem('personnel','Mon espace','user')}${isAdmin()?`<div class="nav-secondary"><p class="nav-section">ADMINISTRATION</p>${navItem('regles','Règles & contrats','sliders')}</div>`:''}</nav><div class="sidebar-bottom"><button class="help-link" data-action="help">${icon('help')}Un coup de main ?</button><div class="profile">${avatar(employee(currentId()))}<div><div class="profile-name">${esc(full(employee(currentId())))}</div><div class="profile-role">${isAdmin()?'Administrateur':isManager()?'Manager':'Collaborateur'}</div></div></div></div></aside><div class="main-wrap"><header class="topbar"><div class="breadcrumb"><button class="icon-btn mobile-menu" data-action="menu" aria-label="Ouvrir la navigation">${icon('menu')}</button><span class="desktop-crumb">Atelier Démo</span><span class="slash desktop-crumb">/</span><strong>${names[state.page]}</strong></div><div class="top-actions">${themeSwitch()}${isAdmin()?`<button class="icon-btn global-search" data-action="global-search" aria-label="Rechercher un collaborateur">${icon('search')}</button>`:''}<button class="icon-btn" data-action="navigate" data-page="demandes" aria-label="Voir les demandes en attente">${icon('bell')}${pending().length?'<span class="notification-dot"></span>':''}</button><span class="admin-label">${isAdmin()?"Vue administrateur":isManager()?"Vue manager":"Vue salarié"}</span></div></header><main class="content" id="main" tabindex="-1">${trialTip()}${pageContent()}</main></div></div>`;
}
function pageContent(){return ({calendrier:calendarPage,collaborateurs:employeesPage,nouveau:employeeForm,demandes:requestsPage,regles:rulesPage,personnel:()=>personalPage()+personalLeaveHistory(),overview:overviewPage}[state.page]||calendarPage)();}

function calendarPeople(){
  const {start,end}=monthRange();
  const formerIds=fullCalendar()?new Set(db.requests.filter(r=>r.status==='approved'&&r.start<=end&&r.end>=start).map(r=>r.employeeId)):new Set();
  const search=state.search.toLocaleLowerCase('fr');
  return db.employees.filter(e=>!e.accountOnly&&(e.active||formerIds.has(e.id))&&full(e).toLocaleLowerCase('fr').includes(search));
}
function periodLabel(){return new Date(state.year,state.month,1).toLocaleDateString('fr-FR',{month:'long',year:'numeric'}).replace(/^./,x=>x.toUpperCase());}
function monthRange(){const start=isoDate(new Date(state.year,state.month,1,12));const end=isoDate(new Date(state.year,state.month+1,0,12));return {start,end,count:parseDate(end).getDate()};}
function calendarRequests(people){
  const ids=new Set(people.map(e=>e.id)),{start,end}=monthRange();
  return db.requests.filter(r=>ids.has(r.employeeId)&&['pending','approved'].includes(r.status)&&r.start<=end&&r.end>=start)
    .map(r=>{
      if(isAdmin()||r.employeeId===currentId())return visibleAbsence(r);
      if(!employee(r.employeeId)?.active)return null;
      const shared=sharedLeave(r,TODAY);
      return shared&&{...shared,shared:true};
    }).filter(r=>r&&r.start<=end);
}
const calendarPerson=r=>r.person||employee(r.employeeId);
const calendarDetailAction=r=>r.imported?'imported-leave-detail':r.shared?'shared-leave-detail':'request-detail';
const calendarDetailAttrs=r=>`data-action="${calendarDetailAction(r)}" data-id="${r.id}" aria-haspopup="dialog"`;
const calendarStatus=r=>r.imported?'Importé':r.status==='pending'?'En attente':'Validé';
const calendarDuration=r=>!r.shared&&(r.imported||canSeeDetails(r))?leaveDuration(r):'';
const calendarPeriod=r=>r.imported?dateFr(r.start):dateFr(r.start)+' → '+dateFr(r.end);
function calendarData(){
  const people=calendarPeople(), requests=calendarRequests(people);
  if(!db.leaveHistory?.length)return {people,requests};
  const {start,end}=monthRange(), search=leaveHistoryName(state.search);
  const byName=new Map(db.employees.filter(person=>!person.accountOnly).map(person=>[leaveHistoryName(full(person)),person]));
  const peopleById=new Map(people.map(person=>[person.id,person]));
  for(const [id,entry] of db.leaveHistory.entries()){
    if(entry.date<start||entry.date>end)continue;
    const name=leaveHistoryName(entry.person||'');
    const person=entry.employeeId!=null?employee(entry.employeeId):byName.get(name)||{id:'imported:'+name,first:entry.person,last:'',color:'neutral',imported:true};
    if(!person||(!name.includes(search)&&!leaveHistoryName(full(person)).includes(search)))continue;
    peopleById.set(person.id,person);
    requests.push({id,employeeId:person.id,person,start:entry.date,end:entry.date,imported:entry,shared:entry.employeeId!=null&&!Object.hasOwn(entry,'label')});
  }
  return {people:[...peopleById.values()],requests:requests.sort((a,b)=>a.start.localeCompare(b.start))};
}
function calendarPeriodPicker(){
  if(!db.leaveHistory?.length)return `<span class="period-title">${periodLabel()}</span>`;
  const months=Array.from({length:12},(_,month)=>[month,new Date(state.year,month,1).toLocaleDateString('fr-FR',{month:'long'})]);
  const years=new Set([state.year,parseDate(TODAY).getFullYear()]);
  for(const entry of db.leaveHistory)years.add(Number(entry.date.slice(0,4)));
  for(const request of db.requests){years.add(parseDate(request.start).getFullYear());years.add(parseDate(request.end).getFullYear());}
  return `<select id="calendar-month" aria-label="Mois">${options(months,state.month)}</select>
    <select id="calendar-year" aria-label="Année">${options([...years].sort((a,b)=>b-a),state.year)}</select>`;
}
function legend(){
  const items=isAdmin()||isManager()
    ? [['Congés payés',''],['RTT / repos','blue'],['Ancienneté','cyan'],['Autres absences','rose'],['En attente','pending']]
    : [['Absence confirmée','blue'],['Mes demandes en attente','pending']];
  items.push(['Jour férié chômé','holiday']);
  return `<div class="legend">${items.map(([text,cls])=>`<span class="legend-item"><span class="legend-swatch ${cls}"></span>${text}</span>`).join('')}</div>`;
}
function calendarHolidays(holidayDates){
  const days=Object.entries(holidayDates).sort(([a],[b])=>a.localeCompare(b));
  if(!days.length)return '';
  return `<div class="calendar-holidays"><strong>Jours fériés du mois</strong><ul role="list">${days.map(([date,name])=>
    `<li><time datetime="${date}">${dateFr(date,{day:'numeric',month:'long'})}</time> · ${esc(name)}</li>`
  ).join('')}</ul></div>`;
}
function calendarPage(){
  const excel=state.calendarView==='list';
  const exportLabel=excel?'Exporter en Excel':'Exporter en CSV';
  const exportButton=canExport()?btn(`${icon('download')}<span class="export-label">${exportLabel}</span>`,'export','','aria-label="'+exportLabel+'" title="Exporter les absences du mois selon la recherche en cours"'):'';
  return `${header('Congés & absences',fullCalendar()?'Consultez les absences passées et à venir dans le planning de l’entreprise.':'Retrouvez votre historique et consultez les absences confirmées de vos collègues à partir d’aujourd’hui.',exportButton+btn(`${icon('plus')}Nouvelle absence`,'new-absence','primary'))}<div class="tabs" role="tablist" aria-label="Vue du calendrier">${[['planning','Planning des absences','users'],['month','Vue mensuelle','calendar'],['list','Liste des absences','list']].map(([v,l,i])=>`<button class="tab ${state.calendarView===v?'active':''}" role="tab" aria-selected="${state.calendarView===v}" data-action="calendar-view" data-view="${v}">${icon(i)}${l}</button>`).join('')}</div><div class="toolbar"><div class="period-controls">${calendarPeriodPicker()}<button class="icon-btn" data-action="month" data-delta="-1" aria-label="Mois précédent">${icon('left')}</button><button class="icon-btn" data-action="month" data-delta="1" aria-label="Mois suivant">${icon('right')}</button><button class="today-btn" data-action="today">Aujourd’hui</button></div><div class="filters"><label class="search-wrap">${icon('search')}<span class="sr-only">Rechercher dans le planning</span><input id="calendar-search" placeholder="Rechercher…" value="${esc(state.search)}"></label></div></div><div id="calendar-body">${calendarBody()}</div>`;
}
function calendarBody(){
  const {people,requests}=calendarData();
  const importedToday=new Set((db.leaveHistory||[]).filter(entry=>entry.date===TODAY).map(entry=>entry.employeeId));
  const absent=people.filter(e=>e.active&&(importedToday.has(e.id)||db.requests.some(r=>r.employeeId===e.id&&r.status==='approved'&&r.start<=TODAY&&r.end>=TODAY&&visibleAbsence(r))));
  const {start,end}=monthRange();
  const holidayDates=Object.fromEntries(Object.entries(holidays(state.year)).filter(([date])=>date>=start&&date<=end));
  const content=state.calendarView==='month'?monthGrid(requests,holidayDates):state.calendarView==='list'?requestTable(requests):timeline(people,requests,holidayDates);
  return `<section class="calendar-panel" aria-label="Absences de ${esc(periodLabel())}">${calendarHolidays(holidayDates)}${content}${state.calendarView==='list'?'':`<footer class="calendar-footer">${legend()}<span class="muted">${people.length} collaborateurs · Comines</span></footer>`}</section>${state.calendarView==='list'?'':`<p class="calendar-note">${icon('info')}Les jours grisés correspondent aux jours de repos.</p>`}<div class="bottom-strip"><div class="people-status"><div class="avatar-stack">${absent.slice(0,3).map(e=>avatar(e)).join('')}</div><span><strong>${absent.length} ${absent.length===1?'personne absente':'personnes absentes'}</strong> aujourd’hui <span class="muted">· ${dateFr(TODAY,{weekday:'long',day:'numeric',month:'long'})}</span></span></div><button class="inline-link" data-action="navigate" data-page="demandes">${isAdmin()||isManager()?pending().length+' demandes à examiner':'Mes demandes'} ${icon('arrow')}</button></div>`;
}
const calendarDayClass=(date,weekend,holiday)=>`${holiday?'holiday':weekend?'weekend':''}${date===TODAY?' today':''}`;
function timeline(people,requests,holidayDates){
  const {start,end,count}=monthRange();
  const days=Array.from({length:count},(_,i)=>{
    const date=new Date(state.year,state.month,i+1,12),key=isoDate(date),weekday=date.getDay(),holiday=holidayDates[key];
    return {key,day:i+1,weekday,holiday,classes:calendarDayClass(key,[0,6].includes(weekday),holiday)};
  });
  if(!people.length)return empty('Aucun collaborateur trouvé','Essayez un autre nom.');
  const desktop=`<div class="desktop-timeline calendar-overflow"><div class="timeline" style="--days:${count}"><div class="timeline-header"><div class="person-header">Collaborateurs <span>${people.length}</span></div>${days.map(({key,day,weekday,holiday,classes})=>
    `<div class="day-head ${classes}" title="${esc(dateFr(key,{weekday:'long',day:'numeric',month:'long'}))}${holiday?' · '+esc(holiday):''}"><span>${['D','L','M','M','J','V','S'][weekday]}</span><strong>${day}</strong>${holiday?`<span class="holiday-marker">Férié<span class="sr-only"> · ${esc(holiday)}</span></span>`:''}</div>`
  ).join('')}</div>${people.map(person=>timelineRow(person,requests.filter(r=>r.employeeId===person.id),days,start,end)).join('')}</div></div>`;
  const mobileRows=[...requests].sort((a,b)=>a.start.localeCompare(b.start)).map(r=>{
    const person=calendarPerson(r),duration=calendarDuration(r);
    return `<button class="mobile-absence" ${calendarDetailAttrs(r)}>${avatar(person)}<span class="details"><strong>${esc(full(person))}</strong><small>${calendarPeriod(r)}${duration?' · '+esc(duration):''}</small><small>${esc(viewType(r).name)}</small></span>${badge(calendarStatus(r),r.imported?'':r.status==='pending'?'sand':'green')}</button>`;
  }).join('');
  return desktop+`<div class="mobile-list">${mobileRows||empty('Aucune absence ce mois-ci','Vous pouvez ajouter une absence ou changer de période.')}</div>`;
}
function timelineRow(person,requests,days,start,end){
  const trackEnds=[];
  const bars=[...requests].sort((a,b)=>a.start.localeCompare(b.start)).map(r=>{
    let track=trackEnds.findIndex(last=>last<r.start);
    if(track===-1)track=trackEnds.length;
    trackEnds[track]=r.end;
    const first=parseDate(r.start<start?start:r.start).getDate();
    const len=parseDate(r.end>end?end:r.end).getDate()-first+1;
    const type=viewType(r),duration=calendarDuration(r),status=calendarStatus(r);
    const title=[type.name,duration,status].filter(Boolean).join(' · ');
    return `<button class="leave-bar ${type.color} ${r.status==='pending'?'pending':''} ${r.last==='am'?'half':''} ${len===1?'single-day':''}" style="grid-row:${track+1};grid-column:${first+1}/span ${len}" ${calendarDetailAttrs(r)} aria-label="${esc(full(person)+', '+calendarPeriod(r)+', '+title)}" title="${esc(title)}">${r.status==='pending'?'◷ ':''}${esc(len>1?type.short:type.short.slice(0,3))}${len>3&&duration?' · '+esc(duration):''}</button>`;
  }).join('');
  const label=`${avatar(person)}<span class="person-text"><strong>${esc(full(person))}</strong><small>${person.imported?'Archive':person.active?esc(person.job)+(person.ratio<100?' · '+person.ratio+' %':''):'Contrat terminé'}</small></span>`;
  const personCell=person.imported?`<div class="person-cell">${label}</div>`:`<button class="person-cell" data-action="employee-detail" data-id="${person.id}">${label}</button>`;
  const cells=days.map(({key,classes},i)=>`<div class="timeline-cell ${classes}" style="grid-column:${i+2}" ${person.imported?'':`data-action="cell-absence" data-id="${person.id}" data-date="${key}" title="Nouvelle absence · ${esc(full(person))} · ${dateFr(key)}"`}></div>`).join('');
  return `<div class="timeline-row${trackEnds.length>1?' with-overlaps':''}" style="--leave-tracks:${trackEnds.length}">${personCell}${cells}${bars}</div>`;
}
function monthGrid(requests,holidayDates){
  const {count}=monthRange(),first=(new Date(state.year,state.month,1).getDay()+6)%7,total=Math.ceil((first+count)/7)*7;
  return `<div class="month-grid">${['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'].map(l=>`<div class="month-heading">${l.slice(0,3)}.</div>`).join('')}${Array.from({length:total},(_,i)=>{
    const day=i-first+1;
    if(day<1||day>count)return '<div class="month-day blank"></div>';
    const date=isoDate(new Date(state.year,state.month,day,12)),holiday=holidayDates[date];
    const events=requests.filter(r=>r.start<=date&&r.end>=date).map(r=>{
      const person=calendarPerson(r),type=viewType(r),pending=r.status==='pending';
      return `<button class="month-event ${type.color} ${pending?'pending':''}" ${calendarDetailAttrs(r)}>${pending?'<span aria-hidden="true">◷ </span>':''}${esc(r.imported?full(person):person.first)} · ${esc(type.short)}${pending?'<span class="sr-only">, en attente</span>':''}</button>`;
    }).join('');
    return `<div class="month-day ${calendarDayClass(date,i%7>4,holiday)}"><button class="date-number" data-action="cell-absence" data-id="${employee(currentId()).accountOnly?activeEmployees()[0]?.id:currentId()}" data-date="${date}" aria-label="Nouvelle absence le ${dateFr(date)}${holiday?' · jour férié, '+esc(holiday):''}">${day}</button>${holiday?`<div class="month-holiday"><span class="holiday-marker">Férié</span><span class="holiday-name">${esc(holiday)}</span></div>`:''}${events}</div>`;
  }).join('')}</div>`;
}
function empty(title,text){return `<div class="empty">${icon('calendar')}<h3>${title}</h3><p>${text}</p></div>`;}
function sharedLeaveDetail(person,start,end){
  const displayDate=date=>dateFr(date,{day:'numeric',month:'long',year:'numeric'});
  const period=start===end?displayDate(start):`${displayDate(start)} → ${displayDate(end)}`;
  openDrawer('Absence confirmée',`<div class="drawer-person">${avatar(person,'big')}<h2>${esc(full(person))}</h2></div><div class="summary-line"><span>${start===end?'Date':'Période'}</span><strong>${period}</strong></div>`,btn('Fermer','close-drawer'));
}
function importedLeaveDetail(id){
  const entry=db.leaveHistory?.[Number(id)];
  if(!entry)return;
  if(entry.employeeId!=null&&!Object.hasOwn(entry,'label')){
    const person=employee(entry.employeeId);
    if(person)sharedLeaveDetail(person,entry.date,entry.date);
    return;
  }
  const date=dateFr(entry.date,{day:'numeric',month:'long',year:'numeric'});
  const fields=[['Date',date],['Type ou annotation',entry.label],['Durée',importedDuration(entry)],['Onglet source',entry.sources?.join(', ')]];
  openDrawer('Absence importée',`<div class="drawer-person"><h2>${esc(entry.person)}</h2></div>${fields.filter(([,value])=>value).map(([label,value])=>
    `<div class="summary-line"><span>${label}</span><strong>${esc(value)}</strong></div>`).join('')}`,btn('Fermer','close-drawer'));
}
function personalLeaveHistory(){
  const person=employee(currentId()),name=leaveHistoryName(full(person));
  const history=(db.leaveHistory||[]).filter(entry=>entry.employeeId!=null?entry.employeeId===person.id:isAdmin()&&leaveHistoryName(entry.person)===name)
    .sort((a,b)=>b.date.localeCompare(a.date));
  if(!history.length)return '';
  const rows=history.map(entry=>`<tr><td>${dateFr(entry.date,{day:'numeric',month:'long',year:'numeric'})}</td><td>${esc(entry.label)}</td><td>${esc(importedDuration(entry))||'—'}</td></tr>`).join('');
  return `<div class="section-heading"><h2>Historique importé</h2></div><div class="table-wrap data-panel"><table class="data-table" aria-label="Historique importé"><thead><tr><th>Date</th><th>Type ou annotation</th><th>Durée</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function employeeLeaveBalance(employee){
  const availability=leaveAvailability(employee,db.requests,TODAY);
  if(!availability)return '<span class="muted small">Gérés par l’employeur</span>';
  return `<div class="leave-availability"><div class="leave-availability-total">${availability.totals.map(total=>`<span><strong>${fmt(total.available)}</strong> <span class="leave-unit">${leaveUnitLabel(total.unit)}</span></span>`).join('<span class="leave-total-separator">+</span>')}</div><div class="leave-availability-parts">${availability.parts.map(part=>`<span>${part.label} <b>${fmt(part.available)}</b>${availability.mixed?' '+leaveUnitLabel(part.unit):''}</span>`).join('')}</div></div>`;
}
function employeesPage(){const people=db.employees.filter(e=>`${full(e)} ${e.job} ${contract(e).label}`.toLowerCase().includes(state.employeeSearch.toLowerCase())).sort((a,b)=>Number(b.active)-Number(a.active));return `${header('Les collaborateurs','Les bonnes informations, pour chacun de vos salariés.',btn(`${icon('download')}Exporter`,'export-employees')+btn(`${icon('plus')}Ajouter un collaborateur`,'start-employee','primary'))}<div class="stat-line"><strong>${activeEmployees().length}</strong> collaborateurs <span class="divider"></span><span>Établissement de Comines</span></div><div class="toolbar"><div class="filters"><label class="search-wrap">${icon('search')}<span class="sr-only">Rechercher un collaborateur</span><input id="employee-search" placeholder="Nom, poste, contrat…" value="${esc(state.employeeSearch)}" style="width:210px"></label></div><span class="total-inline">${people.length} résultat${people.length>1?'s':''}</span></div><div class="data-panel"><div class="table-wrap"><table class="data-table"><thead><tr><th>Collaborateur</th><th>Contrat & organisation</th><th>Congés disponibles</th><th>Rôle</th><th><span class="sr-only">Consulter</span></th></tr></thead><tbody>${people.map(e=>`<tr data-action="employee-detail" data-id="${e.id}"><td><button type="button" class="table-person" aria-haspopup="dialog" data-action="employee-detail" data-id="${e.id}">${avatar(e)}<span><strong>${esc(full(e))}</strong><small>${e.active?esc(e.job):e.end?'Contrat terminé':'Fiche inactive'}</small></span></button></td><td>${badge(contract(e).label)}<div class="muted" style="font-size:9px;margin-top:6px">${e.regime==='forfait'?`Forfait ${e.forfait} j.`:e.ratio<100?`Temps partiel · ${e.ratio} %`:'Temps plein'} · ${e.schedule==='fixe'?'Planning fixe':e.schedule==='cyclique'?'Cycle de travail':'Planning variable'}</div></td><td>${e.active?employeeLeaveBalance(e):'Voir la fiche'}</td><td>${role(e)}</td><td><button class="icon-btn" data-action="employee-detail" data-id="${e.id}" aria-label="Voir la fiche de ${esc(full(e))}">${icon('right')}</button></td></tr>`).join('')}</tbody></table>${!people.length?empty('Aucun résultat','Modifiez votre recherche ou ajoutez un collaborateur.'):''}</div><footer class="table-footer"><span>${people.length} collaborateurs affichés</span><span>Données de démonstration</span></footer></div>`;}
function startEmployee(existing=null){state.step=1;state.draft=existing?{...existing}:{first:'',last:'',email:'',job:'',role:'employee',managerId:activeEmployees().find(person=>person.role==='admin')?.id,start:TODAY,contract:'cdi',duration:'CDI',regime:'heures',ratio:100,hours:35,forfait:218,schedule:'fixe',workdays:['1','2','3','4','5'],unit:cpUnit(),cp:'',rtt:0,seniority:0,period:'juin',color:'green'};}
function field(label,name,type='text',value='',hint='',wide=false,attrs=''){return `<div class="field ${wide?'wide':''}"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" type="${type}" value="${esc(value)}" ${attrs}>${hint?`<small>${hint}</small>`:''}</div>`;}
function selectField(label,name,opts,value,hint='',wide=false){return `<div class="field ${wide?'wide':''}"><label for="f-${name}">${label}</label><select id="f-${name}" name="${name}">${options(opts,value)}</select>${hint?`<small>${hint}</small>`:''}</div>`;}
function contractOptions(value){return [...new Set(CONTRACTS.map(c=>c.group))].map(group=>`<optgroup label="${group}">${CONTRACTS.filter(c=>c.group===group).map(c=>`<option value="${c.id}" ${c.id===value?'selected':''}>${c.label}</option>`).join('')}</optgroup>`).join('');}
function employeeForm(){if(!state.draft)startEmployee();const d=state.draft,c=CONTRACTS.find(c=>c.id===d.contract),step=state.step;let body='';
  if(step===1)body=`<h2 class="field-title">Faisons connaissance.</h2><div class="field-grid">${field('Prénom *','first','text',d.first,'',false,'required autocomplete="given-name" placeholder="Ex. Jeanne"')}${field('Nom *','last','text',d.last,'',false,'required autocomplete="family-name" placeholder="Ex. Lefort"')}${field('Adresse e-mail de connexion *','email','email',d.email,'Adresse personnelle ou professionnelle à laquelle le collaborateur peut accéder.',true,'required autocomplete="email" placeholder="prenom.nom@exemple.fr"')}${field('Intitulé du poste','job','text',d.job,'',false,'placeholder="Ex. Chargé de production"')}${field('Date d’entrée *','start','date',d.start,'',false,'required')}${selectField('Rôle dans Romy','role',[['employee','Collaborateur'],['manager','Manager'],['admin','Administrateur']],d.role)}${d.role==='admin'?'<p class="footnote">Les congés de ce compte sont enregistrés directement.</p>':selectField('Valideur des congés *','managerId',activeEmployees().filter(e=>e.id!==d.id&&['manager','admin'].includes(e.role)).map(e=>[e.id,`${full(e)} · ${role(e)}`]),d.role==='manager'?managerApproverId():d.managerId,'Les demandes d’un manager sont adressées à l’administrateur.',true)}</div>`;
  if(step===2)body=`<h2 class="field-title">Un contrat, un rythme adapté.</h2><div class="field-grid"><div class="field wide"><label for="f-contract">Type de contrat *</label><select id="f-contract" name="contract">${contractOptions(d.contract)}</select><small>Catalogue des contrats de droit privé et de leurs variantes.</small></div>${d.contract==='specifique'?field('Nom du dispositif *','customContract','text',d.customContract,'',true,'required'):''}${(c.fixed||c.alternate||d.end)?`${c.alternate?selectField('Durée du contrat','duration',['CDI','CDD'],d.duration):''}${field('Date de fin ou terme prévisionnel','end','date',d.end||'','Selon la nature du contrat. Le terme peut être précisé ultérieurement.',false,`min="${esc(d.start)}"`)}`:''}${c.external?field('Employeur de rattachement *','employer','text',d.employer||'','Les droits sont gérés avec cet employeur.',true,'required'):''}${selectField('Régime de travail','regime',[['heures','Décompte en heures'],['forfait','Forfait annuel en jours']],d.regime)}${field('Quotité de travail en %','ratio','number',d.ratio,'100 % pour un temps plein ; toute quotité est possible.',false,'required min="1" max="100" step="0.1"')}${d.regime==='forfait'?field('Forfait contractuel en jours *','forfait','number',d.forfait,'Volume prévu au contrat ; les repos sont à paramétrer séparément.',false,'required min="1" max="365"'):field('Durée hebdomadaire contractuelle *','hours','number',d.hours,'Heures prévues au contrat, indépendamment des horaires d’arrivée.',false,'required min="1" max="60" step="0.5"')}${selectField('Rythme du planning','schedule',[['fixe','Jours fixes chaque semaine'],['cyclique','Cycle de plusieurs semaines'],['variable','Jours ou horaires variables']],d.schedule)}<div class="field wide"><label>Jours de référence</label><div class="weekdays">${['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map((l,i)=>`<label class="weekday"><input type="checkbox" name="workdays" value="${(i+1)%7}" ${(d.workdays||['1','2','3','4','5']).includes(String((i+1)%7))?'checked':''}>${l}</label>`).join('')}</div><small>Base de planning ; ce choix ne réduit pas automatiquement les droits aux CP des temps partiels.</small></div>${d.schedule!=='fixe'?field('Organisation du cycle ou des variations','planningNote','text',d.planningNote||'','Décrivez le cycle ou la personne chargée du planning. Les dates variables seront complétées avant un décompte réel.',true,'placeholder="Ex. Rotation sur 2 semaines, planning défini par le manager"'):''}</div><div class="notice">${icon('info')}<p>${esc(c.note)}</p></div>`;
  if(step===3){prepareDraftRights();}
  if(step===3)body=`<h2 class="field-title">Partons sur les bons compteurs.</h2>${c.external?`<div class="notice sand">${icon('building')}<p>Les congés de ce collaborateur relèvent de <strong>${esc(d.employer||'son employeur')}</strong>. Romy conserve ses indisponibilités ; aucun compteur de CP Atelier Démo n’est ouvert.</p></div>`:`<div class="field-grid"><div class="field wide"><strong>Règle commune de congés payés</strong><small>${cpUnitLabel()} · du 1er juin au 31 mai.${d.id&&d.unit&&d.unit!==cpUnit()?' Le compteur repris sur cette fiche conserve son unité d’origine.':''}</small></div>${field('Solde de CP repris de la paie','cp','number',d.cp,'Laissez vide pour utiliser le crédit automatique à la création.',false,'min="0" step="0.01"')}${d.regime==='forfait'?field('Volume annuel de repos au forfait en jours','rtt','number',d.rtt,'Avec un profil attribué, Romy applique le volume du profil.',false,'min="0" step="0.5" '+(d.rttRuleId?'readonly':'')):`<div class="field"><strong>RTT en heures</strong><small>${Number(d.hours)===39?'Crédit automatique de 3,3 h par mois civil complet.':'Ce contrat ne génère pas de RTT.'}</small></div>`}${field('Date de reprise des soldes','balanceDate','date',d.balanceDate||TODAY,'Cette date rattache un solde repris de la paie à sa période.')}${field('Référence des règles ou de la reprise','source','text',d.source||'','Convention, accord ou référence de paie.',true,'placeholder="Ex. Reprise du fichier de paie au 16 octobre"')}</div><div class="notice">${icon('shield')}<p>Les CP des salariés à temps partiel ne sont pas réduits au prorata de leur quotité. Le volume de CP suit les dates du contrat.</p></div>`}<div class="review-preview"><h3>La fiche que vous allez créer</h3><p><strong>${esc(full(d))}</strong><br>${esc(c.label)} · ${d.regime==='forfait'?`Forfait ${d.forfait} jours`:d.ratio<100?`${d.ratio} % · ${d.hours} h par semaine`:'Temps plein'}<br>${d.role==='admin'?'Congés enregistrés directement':'Demandes transmises à '+esc(approverLabel(d))}</p></div>${!d.id||(d.id!==currentId()&&employeeEmailChanged(d))?`<div class="notice">${icon('mail')}<p>Aucune invitation ne sera envoyée. Utilisez une adresse fictive.</p></div>`:''}`;
  if(step===3&&!c.external)body=employeeRightsFields(d)+body;
  return `${header(d.id?'Modifier le collaborateur':'Nouveau collaborateur','Configurez sa fiche, son contrat et ses droits en trois étapes.',btn(`${icon('left')}Collaborateurs`,'navigate','','data-page="collaborateurs"'),'COLLABORATEURS')}<div class="form-layout"><form class="form-main" id="employee-form"><div class="stepper">${['Identité','Contrat & rythme','Congés & accès'].map((l,i)=>`<div class="step ${step===i+1?'active':step>i+1?'done':''}"><span>${step>i+1?'✓':i+1}</span>${l}</div>`).join('')}</div><div id="employee-error" role="alert"></div>${body}<div class="form-actions"><span class="muted small">* Champs obligatoires</span><div class="right">${step>1?btn('Retour','employee-prev','ghost'):btn('Annuler','navigate','ghost','data-page="collaborateurs"')}<button class="btn primary" type="submit">${step===3?(d.id?'Enregistrer les modifications':'Créer la fiche'):'Continuer '+icon('arrow')}</button></div></div></form><aside class="help-rail"><div class="help-block"><div class="icon-circle">${icon(step===1?'user':step===2?'file':'shield')}</div><h3>${['Une fiche qui suit le salarié','Le contrat ne dit pas tout','Des droits compréhensibles'][step-1]}</h3><p>${['Les informations servent au planning, aux demandes et aux notifications. Les paramètres pourront évoluer avec la situation du salarié.','Le type de contrat, la quotité et l’organisation des jours sont indépendants. Un temps partiel peut avoir un planning variable.','Le socle légal est commun à la plupart des salariés. La convention et les accords peuvent compléter les droits.'][step-1]}</p></div><div class="help-block"><h3>Déjà prévu dans Romy</h3><ul><li>CDI, CDD et variantes</li><li>Apprentissage et professionnalisation</li><li>Intérim et employeurs tiers</li><li>Temps partiel et forfait jours</li><li>Plannings fixes, cycliques ou variables</li></ul><button class="inline-link" data-action="view-contracts">Voir les règles de référence ${icon('arrow')}</button></div></aside></div>`;
}
function captureEmployee(){const f=$('#employee-form');if(!f)return;const fd=new FormData(f);for(const [k,v]of fd.entries()){if(k==='workdays')continue;if(k==='cp'&&v===''){state.draft[k]='';continue;}state.draft[k]=['managerId','ratio','hours','forfait','cp','rtt','seniority'].includes(k)?Number(v):v;}if(state.step===2)state.draft.workdays=fd.getAll('workdays');}
function employeeEmailChanged(d){
  const previous=employee(d.id);
  return !!previous&&normalizeAccountEmail(previous.email)!==normalizeAccountEmail(d.email);
}
function saveEmployee(){captureEmployee();if(!isAdmin())return;if(state.step===3){const errors=prepareDraftRights();if(errors.length){$('#employee-error').innerHTML='<div class="error-box">'+errors.map(esc).join('<br>')+'</div>';return;}}const d=state.draft,c=CONTRACTS.find(c=>c.id===d.contract);const error=db.employees.some(e=>e.id!==d.id&&(normalizeAccountEmail(e.email)===normalizeAccountEmail(d.email)))?'Cette adresse est déjà rattachée à un collaborateur.':state.step>1&&d.end&&d.end<d.start?'La date de fin doit être égale ou postérieure à la date d’entrée.':d.role==='manager'&&!managerApproverId()?'Un administrateur doit être désigné pour valider les congés des managers.':'';
  if(error){$('#employee-error').innerHTML=`<div class="error-box">${error}</div>`;return;}
  if(state.step<3){state.step++;render();$('#main').focus({preventScroll:true});return;}
  const isEdit=!!d.id;const saved={...d,id:d.id||Math.max(0,...db.employees.map(e=>e.id))+1,active:true,external:!!c.external,managerId:d.role==='admin'?undefined:d.role==='manager'?managerApproverId():Number(d.managerId),cp:c.external?0:d.cp===''?undefined:Number(d.cp),rtt:c.external?0:Number(d.rtt),seniority:c.external?0:Number(d.seniority||0),seniorityUsed:d.seniorityUsed||0,cpUsed:d.cpUsed||0,rttUsed:d.rttUsed||0,exam:d.contract==='apprentissage'?5:0,email:d.email.trim(),first:d.first.trim(),last:d.last.trim()};
  removeLegacyLeaveCounters(saved);
  updatePaidLeavePeriod(saved,isEdit?employee(saved.id):null,TODAY);
  updateRttAccrual(saved,isEdit?employee(saved.id):null,db.rttAccrualStart,TODAY);
  renewManagedRights(db,TODAY,[saved]);
  if(employeeEmailChanged(d)){
    delete saved.accountPassword;
    db.accountMails=(db.accountMails||[]).filter(mail=>mail.employeeId!==saved.id);
  }
  if(isEdit)db.employees=db.employees.map(e=>e.id===saved.id?saved:e);else db.employees.push(saved);
  if(saved.role==='admin')reconcileAdminLeaves(db,TODAY);
  persist(`${isEdit?'Fiche modifiée':'Collaborateur créé'} : ${full(saved)}`);
  state.draft=null;navigate('collaborateurs');
  if(!isEdit)showEmployee(saved.id);
  toast(isEdit?'Fiche enregistrée.':'Fiche créée.');
}
function leaveForecast(person,balance,amount,draft=false){
  const projected=projectedLeaveBalance(balance,draft?amount:0);
  const unit=durationUnit(balance.unit);
  const otherPending=balance.pending-(draft?0:amount);
  const note=otherPending>1e-9
    ?`Avec cette seule demande, le solde serait de ${fmt(balance.available-amount)} ${unit} (hors autres demandes en attente de ${fmt(otherPending)} ${unit}).`
    :'';
  const direct=person.role==='admin';
  if(projected<0){
    const message=direct?'Le solde ne permet pas un enregistrement direct.':
      draft?'Vous pouvez envoyer la demande pour validation.':'';
    return `<div class="notice sand" role="status">${icon('info')}<p><strong>Solde prévisionnel négatif : ${fmt(projected)} ${unit}</strong>${note||message?'<br>'+[note,message].filter(Boolean).join(' '):''}</p></div>`;
  }
  return `<div class="summary-line"><span>${direct?'Disponible après enregistrement':'Solde prévisionnel'}</span><strong>${fmt(projected)} ${unit}</strong></div>${note?`<p class="footnote">${note}</p>`:''}`;
}
function requestListStatus(r,e){
  if(cancellationPending(r))return ['Annulation en attente','sand'];
  return r.imported?['Importé']:{pending:[e.role==='admin'?'À corriger':'En attente','sand'],approved:[r.recordedAt?'Enregistrée':'Validée','green'],rejected:['Refusée','rose'],cancelled:['Annulée','']}[r.status];
}
function requestTable(rows){
  if(!rows.length)return empty('Tout est à jour.','Aucune demande ne correspond à cette sélection.');
  const counters=new Map();
  const body=rows.map(r=>{
    const e=calendarPerson(r);
    const comment=!r.imported&&!r.shared&&canSeeDetails(r)?r.comment?.trim():'';
    let warning='';
    if(r.status==='pending'&&!r.imported&&!r.shared&&canSeeDetails(r)&&!e.external&&leaveCounter(r)){
      if(!counters.has(e.id))counters.set(e.id,balances(e,db.requests,TODAY));
      const balance=counters.get(e.id)[leaveCounter(r)];
      const projected=projectedLeaveBalance(balance);
      if(projected<0)warning=`<strong class="request-balance-warning">Solde prévisionnel<br>${fmt(projected)} ${durationUnit(balance.unit)}</strong>`;
    }
    const actions=!r.imported&&!r.shared&&mayDecide(r)
      ?btn(icon('check'),'approve','small-btn','data-id="'+r.id+'" aria-label="Valider la demande de '+esc(full(e))+'"')
        +btn(icon('x'),'refuse','small-btn danger','data-id="'+r.id+'" aria-label="Refuser la demande de '+esc(full(e))+'"')
      :btn('Détail',calendarDetailAction(r),'small-btn','data-id="'+r.id+'"');
    return `<tr data-action="${calendarDetailAction(r)}" data-id="${r.id}">
      <td><button type="button" class="table-person" ${calendarDetailAttrs(r)} aria-label="Voir le détail ${r.imported?'de l’absence':'de la demande'} de ${esc(full(e))}">${avatar(e)}<span><strong>${esc(full(e))}</strong>${e.role==='manager'?'<small>Manager</small>':''}</span></button></td>
      <td>${esc(viewType(r).name)}</td>
      <td><div class="request-comment-preview request-comment-text">${comment?esc(comment):'<span class="muted">—</span>'}</div></td>
       <td>${calendarPeriod(r)}${r.last==='am'&&!r.shared?'<div class="muted small">Fin le matin</div>':''}</td>
      <td>${esc(calendarDuration(r))||'—'}</td>
      <td>${badge(...requestListStatus(r,e))}${warning}</td>
      <td><div class="table-actions">${actions}</div></td>
    </tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="data-table request-table"><thead><tr><th>Collaborateur</th><th>Absence</th><th>Commentaire</th><th>Période</th><th>Durée</th><th>Statut</th><th>Décision</th></tr></thead><tbody>${body}</tbody></table></div>`;
}
function requestsPage(){
  const own=isManager()&&state.requestScope==='own';
  const visible=db.requests.filter(r=>isManager()?(own?r.employeeId===currentId():canReviewEmployee(db,currentId(),r.employeeId)):canSeeDetails(r));
  const rows=visible.filter(r=>requestStatusMatches(r,state.requestStatus)).sort((a,b)=>b.created.localeCompare(a.created));
  const title=isAdmin()?'Les demandes de congés':isManager()&&!own?'Les demandes à valider':'Mes demandes de congés';
  const subtitle=isAdmin()?'Vous pouvez valider les demandes de tous les collaborateurs et managers.':isManager()&&!own?'Examinez les demandes des collaborateurs dont vous êtes le valideur.':isManager()?'Vos demandes sont transmises à l’administrateur.':'Retrouvez vos demandes et les décisions de votre manager.';
  return header(title,subtitle,btn(icon('plus')+(isAdmin()?'Nouvelle absence':'Demander un congé'),'new-absence','primary'))+
    (isManager()?'<div class="tabs" aria-label="Périmètre des demandes">'+[['assigned','À valider'],['own','Mes demandes']].map(([value,label])=>'<button class="tab '+((own?'own':'assigned')===value?'active':'')+'" data-action="manager-scope" data-scope="'+value+'">'+label+'</button>').join('')+'</div>':'')+
    '<div class="status-tabs">'+[['pending','En attente'],['approved','Validées'],['rejected','Refusées'],['all','Toutes les demandes']].map(([value,label])=>'<button class="status-chip '+(state.requestStatus===value?'active':'')+'" data-action="request-status" data-status="'+value+'">'+label+' <span style="margin-left:7px;opacity:.7">'+(value==='all'?visible.length:visible.filter(r=>requestStatusMatches(r,value)).length)+'</span></button>').join('')+'</div><div class="data-panel">'+requestTable(rows)+'<footer class="table-footer"><span>'+rows.length+' demande(s)</span><span>Les demandes des managers sont validées par l’administrateur.</span></footer></div><div class="notice" style="max-width:750px">'+icon('info')+'<p>'+ (isManager()?'Le périmètre suit le valideur individuel de chaque fiche. Vos propres demandes restent réservées à l’administrateur.':'Une validation réserve les jours. Une annulation les restitue une seule fois.')+'</p></div>';
}
let drawerReturnFocus=null,drawerCleanup=null;
function openDrawer(title,body,footer=''){if(!$('#overlay').children.length)drawerReturnFocus=document.activeElement;if(drawerCleanup)drawerCleanup();$('#overlay').innerHTML=`<div class="drawer-shade" data-action="close-drawer"></div><section class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title"><header class="drawer-head"><h2 id="drawer-title">${title}</h2><button class="icon-btn" data-action="close-drawer" aria-label="Fermer le panneau">${icon('x')}</button></header><div class="drawer-body">${body}</div>${footer?`<footer class="drawer-footer">${footer}</footer>`:''}</section>`;document.body.style.overflow='hidden';const trap=e=>{if(e.key==='Escape'){closeDrawer();return;}if(e.key==='Tab'){const f=$$('.drawer button:not(:disabled),.drawer input,.drawer select,.drawer textarea,.drawer a[href]');const first=f[0],last=f.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};document.addEventListener('keydown',trap);drawerCleanup=()=>document.removeEventListener('keydown',trap);requestAnimationFrame(()=>$('.drawer .icon-btn')?.focus());}
function closeDrawer(){if(drawerCleanup)drawerCleanup();drawerCleanup=null;$('#overlay').innerHTML='';document.body.style.overflow='';drawerReturnFocus?.isConnected&&drawerReturnFocus.focus();drawerReturnFocus=null;}
function showEmployee(id){const e=employee(id);if(!e)return;if(!isAdmin()&&e.id!==currentId()){openDrawer('Collaborateur',`<div class="drawer-person">${avatar(e,'big')}<div><h2>${esc(full(e))}</h2></div></div><p class="screen-intro">Les périodes d’absence confirmées sont visibles dans le calendrier partagé. Les compteurs et les motifs restent privés.</p>`,btn('Fermer','close-drawer'));return;}const b=e.departureBalances||balances(e,db.requests,TODAY),rtt=b[rttBalanceKey(e)]||b.rtt,rows=db.requests.filter(r=>r.employeeId===e.id&&r.status!=='cancelled').sort((a,b)=>b.start.localeCompare(a.start));
  const attrs='data-id="'+e.id+'"';
  const lifecycleActions=isAdmin()&&e.id!==currentId()&&(e.active||employeeDeletionEnabled)
    ?`<div class="table-actions" style="flex-wrap:wrap;margin-top:24px">${e.active?btn('Enregistrer la fin du contrat','employee-departure','',attrs):''}${employeeDeletionEnabled?btn('Supprimer définitivement','employee-delete','danger',attrs):''}</div>`:'';
  const actions=e.active?btn(`${icon('edit')}Modifier la fiche`,'edit-employee','',attrs)+btn(`${icon('plus')}Ajouter une absence`,'employee-absence','primary',attrs):btn('Fermer','close-drawer');
  openDrawer('Fiche collaborateur',`<div class="drawer-person">${avatar(e,'big')}<div><h2>${esc(full(e))}</h2><p>${esc(e.job)}</p></div></div>${badge(role(e),'green')}${!e.active?badge(e.end?'Contrat terminé':'Fiche inactive','sand'):''}<div style="margin-top:18px">${[['Contrat',contract(e).label],['Entrée',dateFr(e.start,{day:'numeric',month:'long',year:'numeric'})],...(e.end?[['Fin de contrat',dateFr(e.end,{day:'numeric',month:'long',year:'numeric'})]]:[]),['Organisation',e.regime==='forfait'?`Forfait ${e.forfait} jours`:e.ratio<100?`${e.ratio} % · ${e.hours} h`:`Temps plein · ${e.hours} h`],['Planning',({fixe:'Jours fixes',cyclique:'Cycle de travail',variable:'Planning variable'})[e.schedule]],...(e.role==='admin'?[]:[['Valideur',approverLabel(e)]]),['Contact',e.email],].map(([l,v])=>`<div class="summary-line"><span>${l}</span><strong>${esc(v)}</strong></div>`).join('')}</div>${e.external?`<div class="notice sand">${icon('building')}<p>Congés gérés par ${esc(e.employer||'l’employeur de rattachement')}. Les indisponibilités restent visibles dans le planning.</p></div>`:`${e.departureBalances?'<h3 style="margin-top:25px">Soldes de congés à la clôture</h3>':''}<div class="balance-highlight"><span>${e.departureBalances?'Congés payés à transmettre à la paie':'Congés payés disponibles'}</span><strong>${fmt(e.departureBalances?Math.max(0,b.cp.available):b.cp.available)} <span>${e.departureBalances?leaveUnitLabel(b.cp.unit):'j.'}</span></strong></div><div class="summary-line"><span>Solde de référence</span><strong>${fmt(b.cp.credited)} jours</strong></div><div class="summary-line"><span>Déjà consommés</span><strong>${fmt(b.cp.used)} jours</strong></div><div class="summary-line"><span>Validés à venir ou en cours</span><strong>${fmt(b.cp.future)} jours</strong></div><div class="summary-line"><span>En attente de décision</span><strong>${fmt(b.cp.pending)} jours</strong></div>`}${!e.external?`<h3 style="margin-top:25px">RTT & ancienneté</h3><div class="summary-line"><span>${rtt.unit==='heures'?'RTT disponibles':'Repos disponibles'}</span><strong>${fmt(rtt.available)} ${leaveUnitLabel(rtt.unit)}</strong></div><div class="summary-line"><span>Congés d’ancienneté disponibles</span><strong>${fmt(b.seniority.available)} ${e.departureBalances?leaveUnitLabel(b.seniority.unit):'jours'}</strong></div>${['rtt','seniority'].map(key=>e.rightsMetadata?.[key]?`<p class="footnote">${esc(e.rightsMetadata[key].name)} · ${e.rightsMetadata[key].unit==='ouvrables'?'jours ouvrables':'jours ouvrés'} · prise jusqu’au ${dateFr(e.rightsMetadata[key].carryoverUntil||e.rightsMetadata[key].periodEnd)}</p>`:'').join('')}`:''}<h3 style="margin-top:28px">Dernières absences</h3>${rows.length?rows.slice(0,5).map(r=>`<button class="employee-absence" data-action="request-detail" data-id="${r.id}"><span class="details"><strong>${viewType(r).name}</strong> <small>${dateFr(r.start)} → ${dateFr(r.end)}</small></span> ${badge(r.status==='pending'?'En attente':r.status==='approved'?'Validée':r.status==='rejected'?'Refusée':'Annulée',r.status==='pending'?'sand':'')}</button>`).join(''):'<p class="muted small">Aucune absence enregistrée.</p>'}${lifecycleActions}`,actions);
}
function requestDetail(id){const r=visibleAbsence(db.requests.find(r=>r.id===Number(id)));if(!r)return;if(!canSeeDetails(r)){const person=employee(r.employeeId);openDrawer('Absence confirmée',`<div class="drawer-person">${avatar(person,'big')}<div><h2>${esc(full(person))}</h2></div></div><div class="summary-line"><span>Du</span><strong>${dateFr(r.start)}</strong></div><div class="summary-line"><span>Au</span><strong>${dateFr(r.end)}</strong></div><p class="footnote">Le motif de l’absence et les compteurs sont privés.</p>`,btn('Fermer','close-drawer'));return;}const e=employee(r.employeeId),b=balances(e,db.requests,TODAY),t=TYPES[r.type],counter=leaveCounter(r);openDrawer('Détail de l’absence',`<div class="drawer-person">${avatar(e,'big')}<div><h2>${esc(full(e))}</h2><p>${esc(contract(e).label)}</p></div></div>${badge({pending:e.role==='admin'?'À corriger':'En attente de validation',approved:r.recordedAt?'Absence enregistrée':'Absence validée',rejected:'Demande refusée',cancelled:'Demande annulée'}[r.status],r.status==='pending'?'sand':r.status==='approved'?'green':'')}<div style="margin-top:23px">${[['Type',t.name],['Du',dateFr(r.start,{weekday:'long',day:'numeric',month:'long'})+(r.first==='pm'?' · après-midi':'')],['Au',dateFr(r.end,{weekday:'long',day:'numeric',month:'long'})+(r.last==='am'?' · matin':'')],['Durée',leaveDuration(r)],['Décompte',r.unit==='heures'?'Heures selon le planning':(r.unit||leaveUnit(e,r.type))==='ouvrables'?'Jours ouvrables':'Jours ouvrés'],...(e.role==='admin'?[]:[['Valideur',approverLabel(e)]])].map(([l,v])=>`<div class="summary-line"><span>${l}</span><strong>${esc(v)}</strong></div>`).join('')}</div>${counter&&!e.external&&r.status==='pending'?leaveForecast(e,b[counter],leaveAmount(r)):''}${e.role==='admin'&&r.status==='pending'?'<p class="footnote">Vérifiez les dates et le solde, puis annulez cette ancienne demande et enregistrez-la de nouveau.</p>':''}${r.comment?`<h3 style="margin-top:25px">Commentaire</h3><p class="screen-intro request-comment-text">${esc(r.comment)}</p>`:''}${cancellationDetail(r)}${r.reason?`<div class="notice sand">${icon('info')}<p>Motif : ${esc(r.reason)}</p></div>`:''}${e.role==='manager'?`<div class="notice">${icon('shield')}<p>Cette demande d’un manager est adressée à l’administrateur.</p></div>`:''}${e.external?`<p class="footnote">Disponibilité suivie pour Atelier Démo. Les droits sont gérés par l’employeur de rattachement.</p>`:counter&&r.status!=='pending'?`<div class="balance-highlight"><span>Disponible actuellement</span><strong>${fmt(b[counter].available)} <span>${durationUnit(r.unit)}</span></strong></div>`:''}<p class="footnote">Créée le ${dateFr(r.created)}. Les actions de cette démo restent locales.</p>`,leaveDetailActions(r));}
function decideRequest(id,status,reason='',onSuccess){

const r=db.requests.find(r=>r.id===Number(id));if(!r||r.status!=='pending'){toast('Cette demande a déjà été traitée.');return;}if(!mayDecide(r)){toast('Cette demande doit être traitée par le valideur habilité ou l’administrateur.');return;}if(!['approved','rejected'].includes(status))return;if(status==='rejected'&&!canRejectLeave(db,sessionEmployeeId,r)){toast('Un congé pour événement familial ne peut être refusé que par l’administrateur RH.');return;}if(status==='rejected'&&r.type==='EXC'&&reason.trim().length<3){toast('Précisez le motif du refus.');return;}const e=employee(r.employeeId);if(status==='approved'){const managedError=validateManagedAbsence(e,r,TODAY);if(managedError){toast(managedError);return;}if(db.requests.some(other=>other.id!==r.id&&other.status==='approved'&&overlaps(r,other))){toast('Une absence validée occupe déjà cette période.');return;}}
  r.status=status;r.reason=reason;r.decidedBy=currentId();r.decidedAt=new Date().toISOString();persist(`${status==='approved'?'Demande validée':'Demande refusée'} par ${full(employee(currentId()))} : ${full(e)}, ${r.start} → ${r.end}`);
  if(onSuccess) return onSuccess(r);
  closeDrawer();render();toast(status==='approved'?'Demande validée. Les jours ont été réservés.':'Demande refusée.');
}
function refuseRequest(id){const r=db.requests.find(r=>r.id===Number(id));const reasonRequired=r?.type==='EXC';if(!canRejectLeave(db,sessionEmployeeId,r)){toast('Cette décision est réservée au valideur habilité ou à l’administrateur.');return;}openDrawer('Refuser la demande',`<p class="screen-intro">Vous allez refuser la demande de ${esc(full(employee(r.employeeId)))} pour la période du ${dateFr(r.start)} au ${dateFr(r.end)}.</p><form id="refusal-form" data-id="${id}"><div class="field"><label for="refusal-reason">Motif du refus ${reasonRequired?'*':'<span class="muted">(facultatif)</span>'}</label><textarea id="refusal-reason" name="reason" ${reasonRequired?'required minlength="3" placeholder="Justificatif manquant, conditions non remplies…"':'placeholder="Ajoutez une précision si vous le souhaitez."'}></textarea></div><button class="btn danger" type="submit" style="margin-top:20px">Confirmer le refus</button></form><p class="footnote">Un congé légal répond à ses propres conditions. Un conflit de planning ne suffit pas à supprimer un droit.</p>`,btn('Retour au détail','request-detail','','data-id="'+id+'"'));}
function employeeLifecycleForm(id,action){
  const person=employee(id),deleting=action==='employee-delete';
  if(!isAdmin()||!person||person.id===currentId()||(deleting?!employeeDeletionEnabled:!person.active))return;
  const end=person.end&&person.end<=TODAY?person.end:TODAY;
  const title=deleting?'Supprimer définitivement':'Enregistrer la fin du contrat';
  const detail=deleting?'La fiche, le compte et les demandes de ce collaborateur seront supprimés. Cette action est irréversible.'
    :person.external?'Le compte sera désactivé et la fiche restera accessible à l’administration.'
    :'Le compte sera désactivé. Le relevé de clôture indiquera les congés payés restants à la date de fin du contrat pour le solde de tout compte.';
  const date=deleting?'':field('Date de fin du contrat *','end','date',end,'',false,`required min="${esc(person.start)}" max="${esc(TODAY)}"`);
  openDrawer(title,`<p class="screen-intro"><strong>${esc(full(person))}</strong></p><p class="screen-intro">${detail}</p><form id="employee-lifecycle-form" data-id="${person.id}" data-operation="${action}">${date}<button class="btn ${deleting?'danger':'primary'}" type="submit" style="margin-top:20px">${deleting?'Confirmer la suppression':'Clôturer le contrat'}</button></form>`,btn('Retour à la fiche','employee-detail','',`data-id="${person.id}"`));
}
function saveEmployeeLifecycle(form){
  const person=employee(form.dataset.id),action=form.dataset.operation;
  const deleting=action==='employee-delete';
  if(!isAdmin()||!person||person.id===currentId())return;
  if(deleting?!employeeDeletionEnabled:action!=='employee-departure'||!person.active)return;
  const end=new FormData(form).get('end');
  const done=()=>{
    navigate('collaborateurs');
    if(!deleting)showEmployee(person.id);
    toast(deleting?'Collaborateur supprimé.':'Fin de contrat enregistrée.');
  };

  if(!end||end<person.start||end>TODAY)return;
  person.end=end;
  renewManagedRights(db,end,[person]);
  closeEmployment(db,person,end,currentId());
  delete person.accountPassword;
  if(db.accountMails)db.accountMails=db.accountMails.filter(mail=>mail.employeeId!==person.id);
  persist('Fin de contrat enregistrée pour '+full(person));
  done();
}
function cancellationDetail(r){
  if(!r.cancellation||!canSeeCancellation(r))return '';
  const labels={pending:'Annulation en attente de décision RH',approved:'Annulation acceptée',rejected:'Annulation refusée',closed:'Demande d’annulation clôturée'};
  return `<div class="notice sand">${icon('info')}<div><strong>${labels[r.cancellation.status]}</strong><p class="request-comment-text">${esc(r.cancellation.reason)}</p></div></div>`;
}
function requestCancellation(id){
  const r=db.requests.find(r=>r.id===Number(id));
  if(!canRequestLeaveCancellation(db,sessionEmployeeId,r,TODAY))return;
  openDrawer('Demander l’annulation',`<p class="screen-intro">Expliquez aux RH pourquoi vous souhaitez annuler le congé du ${dateFr(r.start)} au ${dateFr(r.end)}. Le congé reste validé jusqu’à leur décision.</p><form id="cancellation-form" data-id="${r.id}"><div class="field"><label for="cancellation-reason">Motif de la demande *</label><textarea id="cancellation-reason" name="reason" required minlength="3" maxlength="2000"></textarea></div><button class="btn primary" type="submit" style="margin-top:20px">Envoyer la demande</button></form>`,btn('Retour au détail','request-detail','',`data-id="${r.id}"`));
}
function submitLeaveCancellation(action,id,reason){
  const message={
    'request-cancellation':'Demande d’annulation transmise aux RH.',
    'approve-cancellation':'Annulation acceptée.',
    'reject-cancellation':'Annulation refusée.'
  }[action];
  const done=()=>{closeDrawer();render();toast(message);};

  const r=db.requests.find(r=>r.id===Number(id));
  const result=changeLeaveCancellation(db,sessionEmployeeId,r,TODAY,action,reason);
  if(result){toast(result.error,{error:true});return;}
  persist(message+` ${full(employee(r.employeeId))} · ${r.start} → ${r.end}`);
  done();
}
function cancelRequest(id){
  const r=db.requests.find(r=>r.id===Number(id));
  if(!canCancelLeave(db,sessionEmployeeId,r,TODAY))return;
  const needsReason=isAdmin()&&r.employeeId!==sessionEmployeeId&&r.status==='approved';
  const reasonField=needsReason?'<div class="field"><label for="cancel-reason">Motif de la correction RH *</label><textarea id="cancel-reason" name="reason" required minlength="3" maxlength="2000"></textarea></div>':'';
  openDrawer('Annuler cette absence',`<p class="screen-intro">L’absence de <strong>${esc(full(employee(r.employeeId)))}</strong> du ${dateFr(r.start)} au ${dateFr(r.end)} sera retirée du planning.</p><form id="cancel-form" data-id="${r.id}">${reasonField}<button class="btn danger" type="submit" style="margin-top:20px">Confirmer l’annulation</button></form>`,btn('Conserver l’absence','close-drawer'));
}
function cancelLeave(id,reason=''){
  const r=db.requests.find(r=>r.id===Number(id));
  if(!canCancelLeave(db,sessionEmployeeId,r,TODAY)){toast('Annulation indisponible.');return;}
  reason=reason.trim().slice(0,2000);
  if(isAdmin()&&r.employeeId!==sessionEmployeeId&&r.status==='approved'&&reason.length<3){toast('Précisez le motif de la correction RH.');return;}

  r.status='cancelled';
  r.reason=reason;
  persist(`Annulation par ${full(employee(currentId()))} pour ${full(employee(r.employeeId))} · ${r.start} → ${r.end}`);
  closeDrawer();
  render();
  toast('Demande annulée.');
}
function newAbsence(id=currentId(),date='2026-10-23'){if(!isAdmin())id=currentId();const e=employee(id)?.accountOnly?activeEmployees()[0]:employee(id)||employee(currentId());if(!e)return;const types=absenceTypes(e);openDrawer('Nouvelle absence',`<form id="absence-form"><div id="absence-error" role="alert"></div><div class="field-grid">${selectField('Collaborateur','employeeId',activeEmployees().filter(e=>isAdmin()||e.id===currentId()).map(e=>[e.id,full(e)]),e.id,'',true)}${selectField('Type d’absence','type',types,'CP','',true)}${field('Date de début *','start','date',date,'',false,'required')}${field('Date de fin *','end','date',date,'',false,`required min="${esc(date)}"`)}${selectField('Début de l’absence','first',[['full','Dès le matin'],['pm','Après-midi']], 'full')}${selectField('Fin de l’absence','last',[['full','Fin de journée'],['am','Matin uniquement']],'full')}<div class="field wide" id="family-event-field" hidden><label for="f-familyEvent">Événement familial *</label><select id="f-familyEvent" name="familyEvent"><option value="">Choisissez l’événement</option>${FAMILY_EVENTS.map(item=>`<option value="${esc(item.id)}">${esc(item.label)} · ${item.days} j.</option>`).join('')}</select><small>Durées minimales légales (art. L3142-4). La convention collective peut prévoir davantage ; un justificatif peut être demandé.</small></div><div class="field wide"><label for="absence-comment">Commentaire <span class="muted">(facultatif)</span></label><textarea id="absence-comment" name="comment" placeholder="Une précision utile à votre valideur…"></textarea><small>Évitez les informations personnelles ou médicales inutiles.</small></div></div><div id="absence-preview"></div><button type="submit" id="absence-submit" class="btn primary" style="width:100%;margin-top:22px">Envoyer la demande ${icon('arrow')}</button></form>`);updateAbsencePreview();}
function absenceTypes(person){
  const hourlyRttAvailable=!usesHourlyRtt(person)||earnsHourlyRtt(person)||balances(person,db.requests,TODAY).rttHours.credited>0;
  return Object.entries(TYPES).filter(([type])=>{
    if(type==='EXAM')return person.contract==='apprentissage';
    if(type==='RTT')return hourlyRttAvailable;
    return true;
  }).map(([type,entry])=>[type,type==='RTT'&&usesHourlyRtt(person)?'RTT':entry.name]);
}
function absenceData(){const f=$('#absence-form');if(!f)return null;const d=Object.fromEntries(new FormData(f));d.employeeId=Number(d.employeeId);return d;}
function updateAbsencePreview(){
  const d=absenceData();if(!d)return;
  const e=employee(d.employeeId);
  const familyField=$('#family-event-field');if(familyField){familyField.hidden=d.type!=='EXC';$('#f-familyEvent').required=d.type==='EXC';}const submit=$('#absence-submit');if(submit)submit.innerHTML=(d.type==='MAL'?'Déclarer l’arrêt de travail ':e.role==='admin'?'Enregistrer le congé ':'Envoyer la demande ')+icon('arrow');$('#f-start').min=e.start;
  const result=measureLeave(e,d),{unit}=result;
  const counter=leaveCounter({type:d.type,unit}),b=balances(e,db.requests,TODAY);
  const quantityUnit=durationUnit(unit);
  const holidayNotes=result.days.filter(day=>day.holiday).map(day=>
    `<p class="footnote">${dateFr(day.date,{day:'numeric',month:'long'})} (${esc(day.reason)}) · jour férié chômé, 0 j. décompté.</p>`
  ).join('');
  $('#absence-preview').innerHTML=`<div class="balance-highlight"><span>Décompte estimé · ${unit==='heures'?'heures selon le planning':unit==='ouvrables'?'jours ouvrables':'jours ouvrés'}</span><strong>${fmt(result.total)} <span>${quantityUnit}</span></strong></div>${holidayNotes}${counter&&!e.external&&result.total>0&&!result.invalid?leaveForecast(e,b[counter],result.total,true):''}${e.role==='admin'?'<p class="footnote">Cette absence sera inscrite directement au planning.</p>':`<div class="summary-line"><span>${d.type==='MAL'?'Arrêt enregistré et transmis à':'Demande transmise à'}</span><strong>${d.type==='MAL'?esc([...new Set([approverLabel(e),full(leaveApprover(db,{role:'manager'}))])].join(' et ')):esc(approverLabel(e))}</strong></div>`}${d.type==='EXC'&&familyEvent(d.familyEvent)?`<p class="footnote">Durée légale minimale : ${familyEvent(d.familyEvent).days} jours.${familyEvent(d.familyEvent).note?' '+esc(familyEvent(d.familyEvent).note):''}</p>`:''}${d.type==='MAL'?'<p class="footnote">Un arrêt de travail est enregistré sans validation. Transmettez l’avis d’arrêt sous 48 heures. L’administration reçoit l’arrêt avec votre commentaire. N’indiquez aucun diagnostic ni détail médical.</p>':''}${result.days.length?`<details style="margin-top:16px"><summary class="small muted">Comprendre le décompte</summary><div class="calc-list" style="margin-top:10px">${result.days.map(x=>`<div class="calc-line"><span>${dateFr(x.date,{weekday:'short',day:'numeric',month:'short'})}</span><span>${fmt(x.amount)} ${quantityUnit}${x.reason?' · '+esc(x.reason):''}</span></div>`).join('')}</div></details>`:''}${e.external?`<div class="notice">${icon('building')}<p>Indisponibilité suivie sans débit de CP Atelier Démo. Les droits relèvent de l’employeur de rattachement.</p></div>`:''}<p class="footnote">Estimation selon la semaine de référence et les jours fériés chômés. Le lundi de Pentecôte est décompté comme un jour travaillé. Les profils variables nécessitent un planning confirmé.</p>`;
}
function showAbsenceError(errorBox,message){
  if(!errorBox?.isConnected)return;
  errorBox.innerHTML=`<div class="error-box absence-error-box">${icon('info')}<div><strong>Demande non envoyée</strong><p>${esc(message)}</p></div></div>`;
  errorBox.closest('.drawer-body').scrollTo(0,0);
  toast(message,{error:true});
}
function absenceSavedMessage(person,type){
  if(type==='MAL')return 'Arrêt de travail enregistré.';
  return person.role==='admin'?'Congé enregistré.':`Demande transmise à ${approverLabel(person)}.`;
}
function saveAbsence(d=absenceData(),onSuccess){
  if(!isAdmin()&&d.employeeId!==currentId())return;
  const e=employee(d.employeeId),result=measureLeave(e,d);
  const draft={...d,id:Math.max(db.nextRequestId||101,...db.requests.map(r=>r.id+1)),unit:result.unit,pentecostWorked:true,status:'pending',created:TODAY};
  if(result.unit==='heures')draft.rttCharges=result.rttCharges;
  else draft.days=result.total;
  if(d.type!=='EXC')delete draft.familyEvent;
  const error=result.invalid||!result.total?'Choisissez une période comportant au moins une demi-journée décomptée.':
    validateManagedAbsence(e,draft,TODAY)||leaveRequestError(e,draft,db.requests,TODAY,{admin:isAdmin()});
  if(error){showAbsenceError($('#absence-error'),error);return;}
  if(d.type==='MAL'||e.role==='admin')recordLeaveWithoutApproval(draft,currentId());
  db.requests.push(draft);
  persist(`${draft.status==='approved'?absenceSavedMessage(e,d.type):'Nouvelle demande'} : ${full(e)}, ${d.start} → ${d.end}`);
  if(onSuccess) return onSuccess(draft);
  closeDrawer();render();toast(absenceSavedMessage(e,d.type));
}
const legalLinks={cp:'https://www.service-public.gouv.fr/particuliers/vosdroits/F2258',part:'https://www.service-public.gouv.fr/particuliers/vosdroits/F33927',apprentice:'https://www.service-public.gouv.fr/particuliers/vosdroits/F2918',sick:'https://www.service-public.gouv.fr/particuliers/vosdroits/F37482',fraction:'https://code.travail.gouv.fr/code-du-travail/l3141-23',rtt:'https://www.service-public.gouv.fr/particuliers/vosdroits/F34151',family:'https://code.travail.gouv.fr/code-du-travail/l3142-2',cve:'https://travail-emploi.gouv.fr/le-contrat-de-valorisation-de-lexperience-cve'};
const ruleItem=(title,text,source)=>`<div class="rule-item"><h3>${title}</h3><p>${text}</p>${source?`<a href="${source}" target="_blank" rel="noopener noreferrer">Consulter la source officielle ↗</a>`:''}</div>`;
function rulesPage(){let content='';if(state.rulesTab==='seniority'){const draft=currentRightsDraft();content=renderRightsEditor(db,draft,TODAY,isRightsDirty(draft))+renderRightsHistory(db,draft.id);}if(state.rulesTab==='cp')content=`<div class="rule-heading">${badge('Règle commune','green')}<h2 style="margin-top:16px">Congés payés</h2><p>Le même cadre s’applique à tous les salariés Atelier Démo, quel que soit leur contrat, leur régime de travail ou leur quotité.</p></div><div class="rule-value"><div><strong>${annualPaidLeaveDays(cpUnit())} <small>j.</small></strong><span>${cpUnitLabel()} pour une année complète</span></div><div><strong>1er juin → 31 mai</strong><span>Période commune</span></div></div><p>Les jours non pris expirent après le 31 mai. À la fin du contrat, les jours encore disponibles à la date de départ figurent dans le relevé pour le solde de tout compte.</p><p class="footnote">Romy crédite la nouvelle période le 1er juin. Le volume annuel suit l’unité du compteur et les dates du contrat.</p>`;
  if(state.rulesTab==='other')content=`<div class="rule-heading"><h2>Chaque absence a sa règle.</h2><p>Les droits spécifiques sont séparés du compteur de congés payés.</p></div>${ruleItem('RTT en heures','Les contrats à 39 h acquièrent 3,3 h à la fin de chaque mois civil complet à partir de la mise en service. Les contrats à 35 h n’acquièrent pas de RTT. Les demandes sont saisies en journées ou demi-journées, puis décomptées en heures selon le planning.',legalLinks.rtt)}${ruleItem('Repos au forfait jours','Le compteur repart selon le profil attribué ou le volume annuel de la fiche au 1er janvier.')}${ruleItem('Événements familiaux','Durée et justificatifs selon l’événement et les dispositions applicables. Ces congés ne sont pas débités des CP annuels ; ils suivent un contrôle de droit adapté.',legalLinks.family)}${ruleItem('Apprentissage et examens','Un congé supplémentaire de 5 jours ouvrables est prévu pour la préparation directe des épreuves dans les conditions légales. Le temps de formation n’est pas du congé payé.',legalLinks.apprentice)}${ruleItem('Sans solde et absences longues','Le sans solde est séparé des CP. Maternité, paternité, adoption, parentalité et autres congés protégés exigent leurs paramètres et leur circuit RH propres. La démo n’en automatise pas les durées individuelles.')}`;
  if(state.rulesTab==='contracts')content=`<div class="rule-heading"><h2>Un catalogue de contrats extensible.</h2><p>Contrats du secteur privé, variantes et dispositifs. Leur disponibilité dans le formulaire ne vaut pas éligibilité de Atelier Démo au dispositif. Les employeurs tiers conservent la gestion de leurs droits.</p></div><div class="contract-list">${CONTRACTS.map(c=>`<div class="contract-entry"><strong>${esc(c.label)} ${c.external?badge('Employeur tiers'):''}</strong><p>${esc(c.note)}</p>${c.id==='cve'?`<a class="small" href="${legalLinks.cve}" target="_blank" rel="noopener noreferrer">Source du dispositif ↗</a>`:''}</div>`).join('')}</div><p class="footnote">Ce catalogue distingue la nature du contrat, sa durée et le régime de travail. Le périmètre est celui de Atelier Démo, employeur privé ; les statuts publics et les prestations indépendantes relèvent d’autres cadres.</p>`;
  if(state.rulesTab==='settings')content=`<div class="rule-heading"><h2>Les paramètres de votre espace.</h2><p>Hypothèses de la démo, à rapprocher des règles réellement appliquées chez Atelier Démo.</p></div><form id="settings-form" style="max-width:600px"><div class="field-grid">${field('Convention collective à confirmer','convention','text',db.settings?.convention||'Industries de l’habillement · IDCC 0247','Indication du brief, à confirmer sur les documents RH.',true)}</div><div class="form-divider"></div><h3>Hypothèses du calendrier de démonstration</h3><p class="screen-intro">Semaine standard et jours fériés chômés en France métropolitaine. Le lundi de Pentecôte est travaillé chez Atelier Démo. Les calendriers locaux, cycles et accords devront alimenter le moteur réel.</p><button type="submit" class="btn primary">Enregistrer les paramètres</button></form><div class="form-divider"></div><h3>Historique de cette démonstration</h3>${db.audit.length?db.audit.slice(0,10).map(a=>`<div class="audit-line">${esc(a.text)}<br>${new Date(a.date).toLocaleString('fr-FR')}</div>`).join(''):'<p class="screen-intro">Les créations, décisions et modifications apparaîtront ici.</p>'}<button class="btn danger" data-action="reset-confirm" style="margin-top:25px">Réinitialiser les données de démonstration</button>`;
  return `${header('Règles & contrats','Des règles lisibles, des situations bien prises en compte.',badge('Hypothèses de conception'))}<div class="rule-layout"><nav class="rule-nav" aria-label="Catégories des règles">${[['cp','Congés payés','calendar'],['seniority','Congés d’ancienneté','sun'],['other','Autres absences','list'],['contracts','Catalogue des contrats','file'],['settings','Paramètres','sliders']].map(([v,l,i])=>`<button class="${state.rulesTab===v?'active':''}" data-action="rules-tab" data-tab="${v}">${icon(i)}${l}</button>`).join('')}</nav><section>${content}</section></div>`;
}
function overviewPage(){const absent=activeEmployees().filter(e=>db.requests.some(r=>r.employeeId===e.id&&r.status==='approved'&&r.start<=TODAY&&r.end>=TODAY));return `${header('Bonjour '+esc(employee(currentId()).first)+'.',dateFr(TODAY,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · Consultez les présences et les demandes en attente.',btn(`${icon('plus')}Nouvelle absence`,'new-absence','primary'))}<div class="dashboard-today"><div class="eyebrow">LES PRÉSENCES AUJOURD’HUI</div><h2 style="margin-top:14px;margin-bottom:20px">${activeEmployees().length-absent.length} collaborateurs présents.<br><span class="muted">Une vue claire pour organiser la journée.</span></h2><div class="people-status"><div class="avatar-stack">${absent.map(e=>avatar(e)).join('')}</div><span>${absent.length} personnes absentes aujourd’hui</span><button class="inline-link" data-action="navigate" data-page="calendrier" style="margin-left:auto">Ouvrir le planning ${icon('arrow')}</button></div></div><div class="dashboard-layout"><section><div class="section-heading"><h2>À examiner</h2><button class="inline-link" data-action="navigate" data-page="demandes">Toutes les demandes ${icon('arrow')}</button></div>${pending().length?pending().map(r=>`<button class="list-person" style="width:100%;text-align:left" data-action="request-detail" data-id="${r.id}">${avatar(employee(r.employeeId))}<span class="details"><strong>${esc(full(employee(r.employeeId)))}</strong><p>${viewType(r).name} · ${dateFr(r.start)} → ${dateFr(r.end)}</p></span>${badge(cancellationPending(r)?'Annulation à traiter':leaveDuration(r),'sand')}${icon('right')}</button>`).join(''):empty('Tout est à jour.','Toutes les demandes ont reçu une décision.')}</section><section><div class="section-heading"><h2>Votre espace RH</h2></div>${[[activeEmployees().length+' collaborateurs','Des fiches et des profils à jour','collaborateurs','users'],['Règles de congés','Socle général et profils de travail','regles','sliders']].map(([l,d,p,i])=>`<button class="list-person" style="width:100%;text-align:left" data-action="navigate" data-page="${p}"><span class="integration-icon">${icon(i)}</span><span class="details"><strong>${l}</strong><p>${d}</p></span>${icon('right')}</button>`).join('')}</section></div>`;}
function personalPage(){const e=employee(currentId()),b=balances(e,db.requests,TODAY),rows=db.requests.filter(r=>r.employeeId===e.id);return `${header('Du temps pour vous.','Vos droits, vos demandes et vos prochaines pauses.',btn(`${icon('plus')}Demander un congé`,'new-absence','primary'))}<div class="drawer-person" style="margin:10px 0 0">${avatar(e,'big')}<div><h2>${esc(full(e))}</h2><p>${contract(e).label} · ${e.regime==='forfait'?'Forfait jours':e.ratio<100?'Temps partiel · '+e.ratio+' %':'Temps plein'}</p></div></div><div class="counter-row">${[['cp','Congés payés'],[rttBalanceKey(e),usesHourlyRtt(e)?'RTT':'Repos'],['seniority','Ancienneté']].map(([k,l])=>`<div class="counter"><label>${l}</label><div class="number">${fmt(b[k].available)} <small>${b[k].unit==='heures'?'h':b[k].unit==='ouvrables'?'jours ouvrables':'jours ouvrés'} disponibles</small></div><p>${fmt(b[k].used)} ${durationUnit(b[k].unit)} pris · ${fmt(b[k].future)} ${durationUnit(b[k].unit)} validés à venir${b[k].expired?' · '+fmt(b[k].expired)+' échus':''}</p></div>`).join('')}</div><div class="counter-breakdown"><span>CP : ${fmt(b.cp.credited)} jours crédités</span><span>En attente : ${fmt(b.cp.pending)} jours</span><span>Référence : année de démonstration</span></div><div class="section-heading"><h2>Mes demandes</h2></div><div class="data-panel">${requestTable(rows)}</div><p class="footnote">${e.role==='admin'?'Vos congés sont enregistrés dès leur saisie. Vous pouvez les annuler depuis le détail de l’absence.':`Vos demandes sont adressées à ${esc(approverLabel(e))}. Pour un congé déjà commencé, demandez son annulation aux RH depuis le détail de l’absence.`}</p>`;}
function downloadFile(filename,blob){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;
  a.download=filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function csvDownload(filename,rows){const csv='\uFEFF'+rows.map(row=>row.map(value=>{let s=String(value??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(';')).join('\r\n');
  downloadFile(filename,new Blob([csv],{type:'text/csv;charset=utf-8;'}));
  toast('Export CSV préparé.');
}
function exportCalendarAbsences(){
  if(!canExport())return;
  const {requests}=calendarData();
  const exportable=requests.filter(r=>!r.shared);
  if(!exportable.length){toast('Aucune absence à exporter pour cette sélection.');return;}
  const excel=state.calendarView==='list';
  const rows=exportable.map(r=>{
    const person=calendarPerson(r), name=full(person);
    if(r.imported){
      const {label,amount,unit}=r.imported;
      return [name,label,r.start,r.end,amount,unit,'Importé'];
    }
    const unit=r.unit||leaveUnit(person,r.type);
    return [name,viewType(r).name,r.start,r.end,leaveAmount(r),excel?leaveUnitLabel(unit)||unit:unit,
      excel?requestListStatus(r,person)[0]:r.status];
  });
  const month=String(state.month+1).padStart(2,'0');
  const filename=`romy-absences-${state.year}-${month}`;
  if(excel){
    downloadFile(filename+'.xlsx',leaveWorkbook(rows));
    toast(rows.length===1?'1 absence exportée dans Excel.':rows.length+' absences exportées dans Excel.');
    return;
  }
  csvDownload(filename+'.csv',[['Collaborateur','Type','Début','Fin','Durée','Unité','Statut'],...rows]);
}

document.addEventListener('click',event=>{
  const b=event.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action,id=b.dataset.id;
  if(b.matches('.data-table tr'))b.querySelector('.table-person')?.focus({preventScroll:true});
  if(a==='set-theme'){
    theme=b.dataset.themeValue;

    applyTheme();
    return;
  }
  if(a==='cancel-pending'){cancelLeave(id);return;}
  if(a.startsWith('rights-')){if(!isAdmin()){toast('Le paramétrage est réservé à l’administration.');return;}handleRightsAction(a,b);return;}
  if(!isAdmin()&&['start-employee','edit-employee','employee-prev','reset','reset-confirm','rules-tab','export-employees'].includes(a)){toast('Cette action est réservée à l’administration.');return;}
  if(a==='navigate'){navigate(b.dataset.page);return;}
  if(a==='menu'){state.mobileOpen=!state.mobileOpen;render();return;}
  if(a==='global-search'){navigate('collaborateurs');$('#employee-search')?.focus();return;}
  if(a==='calendar-view'){state.calendarView=b.dataset.view;render();return;}
  if(a==='month'){const dt=new Date(state.year,state.month+Number(b.dataset.delta),1);state.year=dt.getFullYear();state.month=dt.getMonth();render();return;}
  if(a==='today'){state.year=parseDate(TODAY).getFullYear();state.month=parseDate(TODAY).getMonth();render();return;}
  if(a==='employee-detail'){showEmployee(id);return;}
  if(a==='employee-departure'||a==='employee-delete'){employeeLifecycleForm(id,a);return;}
  if(a==='start-employee'){startEmployee();navigate('nouveau');return;}
  if(a==='edit-employee'){const person=employee(id);if(person?.active){startEmployee(person);navigate('nouveau');}return;}
  if(a==='employee-prev'){captureEmployee();state.step--;render();return;}
  if(a==='view-contracts'){captureEmployee();state.rulesTab='contracts';navigate('regles');return;}
  if(a==='new-absence'){newAbsence();return;}
  if(a==='employee-absence'){newAbsence(Number(id));return;}
  if(a==='cell-absence'){if(!employee(id)?.active||(!isAdmin()&&Number(id)!==currentId())){showEmployee(id);return;}newAbsence(Number(id),b.dataset.date);return;}
  if(a==='close-drawer'){closeDrawer();return;}
  if(a==='request-detail'){requestDetail(id);return;}
  if(a==='shared-leave-detail'){
    const r=sharedLeave(db.requests.find(request=>request.id===Number(id)),TODAY);
    const person=r&&employee(r.employeeId);
    if(person?.active)sharedLeaveDetail(person,r.start,r.end);
    return;
  }
  if(a==='imported-leave-detail'){importedLeaveDetail(id);return;}
  if(a==='approve'){decideRequest(id,'approved');return;}
  if(a==='refuse'){refuseRequest(id);return;}
  if(a==='cancel-request'){cancelRequest(id);return;}
  if(a==='request-cancellation'){requestCancellation(id);return;}
  if(a==='approve-cancellation'||a==='reject-cancellation'){submitLeaveCancellation(a,id);return;}
  if(a==='manager-scope'&&isManager()){state.requestScope=b.dataset.scope;render();return;}
  if(a==='request-status'){state.requestStatus=b.dataset.status;render();return;}
  if(a==='export'){exportCalendarAbsences();return;}
  if(a==='export-employees'){
    const rows=activeEmployees().map(e=>{
      const b=balances(e,db.requests,TODAY),rtt=b[rttBalanceKey(e)];
      const amounts=e.external?['Employeur tiers','Employeur tiers','','Employeur tiers']:[b.cp.available,rtt.available,rtt.unit,b.seniority.available];
      return [e.first,e.last,e.email,contract(e).label,e.regime,e.ratio,...amounts];
    });
    csvDownload('romy-collaborateurs.csv',[['Prénom','Nom','Adresse','Contrat','Régime','Quotité','CP disponibles','RTT disponibles','Unité RTT','Ancienneté disponible'],...rows]);
    return;
  }
  if(a==='rules-tab'){state.rulesTab=b.dataset.tab;render();return;}
  if(a==='reset-confirm'){resetDemo();return;}
  if(a==='help'){openDrawer('Explorer Romy',`<h3>Une première visite ?</h3><p class="screen-intro">Cette démo permet de parcourir les écrans et de tester les actions avec des données fictives.</p>${[['Ajouter un collaborateur','Configurez son identité, son contrat et son rythme.','start-employee'],['Poser une absence','Le décompte est estimé avant l’envoi.','new-absence'],['Examiner les demandes','Acceptez ou refusez une demande et retrouvez le résultat dans le planning.','help-requests']].filter(([, ,action])=>action!=='start-employee'||isAdmin()).map(([l,t,a])=>`<button class="list-person" style="width:100%;text-align:left" data-action="${a}"><span class="details"><strong>${l}</strong><p>${t}</p></span>${icon('arrow')}</button>`).join('')}<p class="footnote">Les règles présentées constituent un cadre de conception. Aucun courriel n’est envoyé.</p>`,btn('Fermer','close-drawer'));return;}
  if(a==='help-requests')navigate('demandes');
});
document.addEventListener('submit',event=>{
  const f=event.target;
  if(f.id==='rights-form'){event.preventDefault();if(isAdmin())saveRightsProfile();return;}
  if(f.id==='employee-form'){event.preventDefault();saveEmployee();}
  if(f.id==='employee-lifecycle-form'){event.preventDefault();saveEmployeeLifecycle(f);}
  if(f.id==='absence-form'){event.preventDefault();saveAbsence();}
  if(f.id==='refusal-form'){event.preventDefault();decideRequest(f.dataset.id,'rejected',new FormData(f).get('reason').trim());}
  if(f.id==='cancel-form'){event.preventDefault();cancelLeave(f.dataset.id,new FormData(f).get('reason')??'');}
  if(f.id==='cancellation-form'){event.preventDefault();submitLeaveCancellation('request-cancellation',f.dataset.id,new FormData(f).get('reason'));}
  if(f.id==='settings-form'){event.preventDefault();db.settings={...db.settings,...Object.fromEntries(new FormData(f))};persist('Paramètres modifiés');toast('Paramètres enregistrés.');}
});
document.addEventListener('change',event=>{
  const t=event.target;
  if(t.id==='calendar-month'||t.id==='calendar-year'){
    state[t.id.slice(9)]=Number(t.value);
    render();
    document.getElementById(t.id)?.focus();
    return;
  }
  const rightsForm=t.closest('#rights-form');
  if(rightsForm){
    if(t.name==='periodStart'){
      const end=rightsForm.elements.namedItem('periodEnd');
      if(end)end.min=t.value;
    }
    captureRightsDraft();
    if(['kind','acquisition','reference','carryover','openEnded','active'].includes(t.name))render();
    else refreshRightsPreview();
    return;
  }
  if(t.id==='f-seniorityDate'){
    state.draft.seniorityDate=t.value;
    const errors=prepareDraftRights();
    $('#employee-seniority-credit').textContent=errors.length?'—':fmt(state.draft.seniority||0)+' j.';
    return;
  }
  if(t.closest('#employee-form')&&['contract','regime','ratio','schedule','role'].includes(t.name)){captureEmployee();if(t.name==='ratio'&&state.draft.regime!=='forfait')state.draft.hours=Math.round(35*Number(t.value)/100*10)/10;if(t.name==='role')state.draft.managerId=t.value==='admin'?undefined:t.value==='manager'?managerApproverId():state.draft.managerId??managerApproverId();render();}
  const absenceForm=t.closest('#absence-form');
  if(absenceForm){
    if(t.name!=='comment')$('#absence-error').replaceChildren();
    if(t.name==='start'){
      const end=absenceForm.elements.namedItem('end');
      end.value=t.value;
      end.min=t.value;
    }
    if(t.name==='employeeId'){
      const e=employee(t.value),sel=absenceForm.elements.namedItem('type');
      sel.innerHTML=options(absenceTypes(e),'CP');
    }
    updateAbsencePreview();
  }
});
document.addEventListener('input',event=>{
  const t=event.target;
  if(t.closest('#rights-form')){captureRightsDraft();refreshRightsPreview();return;}
  if(t.id==='calendar-search'){state.search=t.value;$('#calendar-body').innerHTML=calendarBody();}
  if(t.id==='employee-search'){const pos=t.selectionStart;state.employeeSearch=t.value;$('#main').innerHTML=employeesPage();const next=$('#employee-search');next.focus();next.setSelectionRange(pos,pos);}
});
function currentRightsDraft(){
  return state.seniorityDraft ||= structuredClone(db.rightsRules.find(rule=>rule.common&&rule.kind==='seniority'));
}
function isRightsDirty(draft){
  return JSON.stringify(db.rightsRules.find(rule=>rule.id===draft.id))!==JSON.stringify(draft);
}
function captureRightsDraft(){
  const draft=currentRightsDraft(),form=$('#rights-form');
  if(!form)return draft;
  const fd=new FormData(form);
  for(const key of ['periodStart','periodEnd','unit','rounding','reference','referenceDate','carryoverUntil']){
    if(fd.has(key))draft[key]=String(fd.get(key));
  }
  for(const key of ['active','proratePresence','allowHalfDays','carryover'])draft[key]=fd.has(key);
  draft.openEnded=fd.has('openEnded');
  if(draft.openEnded)draft.periodEnd=null;
  else if(!draft.periodEnd)draft.periodEnd=rightsPeriod({...draft,openEnded:true},draft.periodStart).end;
  const years=fd.getAll('tierYears'),days=fd.getAll('tierDays');
  draft.tiers=years.map((year,index)=>({years:Number(year),days:Number(days[index])}));
  return draft;
}
function refreshRightsPreview(){
  const draft=currentRightsDraft(),dirty=isRightsDirty(draft);
  $('#rights-preview').innerHTML=renderRightsPreview(db,draft,TODAY);
  const reason=rightsCanApply(db,draft,TODAY,dirty);
  $('#rights-save-state').textContent=dirty?'Modifications non enregistrées':'Barème enregistré · version '+draft.revision;
  $('#rights-apply-reason').textContent=reason||'La prévisualisation présente les crédits avant confirmation.';
}
function saveRightsProfile(){
  const draft=captureRightsDraft(),errors=validateRightsRule(draft);
  if(errors.length){$('#rights-form-errors').innerHTML='<div class="error-box">'+errors.map(esc).join('<br>')+'</div>';return;}
  if(!isRightsDirty(draft)){toast('Ce barème est déjà enregistré.');return;}

  draft.carryover=false;
  draft.revision++;
  db.rightsRules=db.rightsRules.map(rule=>rule.id===draft.id?structuredClone(draft):rule);
  renewManagedRights(db,TODAY);
  persist('Barème commun d’ancienneté enregistré · version '+draft.revision);
  render();toast('Barème enregistré. Prévisualisez son application pour mettre à jour les compteurs.');
}
function handleRightsAction(action,button){
  if(state.rulesTab!=='seniority')return;
  const draft=captureRightsDraft();
  if(action==='rights-add-tier'){const last=draft.tiers.at(-1);draft.tiers.push({years:(last?.years||0)+5,days:(last?.days||0)+1});render();return;}
  if(action==='rights-remove-tier'){if(draft.tiers.length>1)draft.tiers.splice(Number(button.dataset.index),1);render();return;}
  if(action==='rights-apply'){
    const reason=rightsCanApply(db,draft,TODAY,isRightsDirty(draft));
    openDrawer('Prévisualiser l’application',renderRightsApplication(db,draft,TODAY,isRightsDirty(draft)),btn('Revenir au profil','close-drawer')+btn('Appliquer les droits','rights-confirm','primary','data-id="'+draft.id+'" '+(reason?'disabled':'')));return;
  }
  if(action==='rights-confirm'){
    if(button.dataset.id!==draft.id||rightsCanApply(db,draft,TODAY,isRightsDirty(draft)))return;

    const result=applyRightsRule(db,button.dataset.id,TODAY,full(employee(currentId())));
    if(!result.ok){toast(result.errors[0]);return;}
    if(result.changes.length)persist('Droits appliqués : '+db.rightsRules.find(rule=>rule.id===button.dataset.id).name+' · '+result.changes.length+' compteur(s) mis à jour');
    closeDrawer();render();toast(result.changes.length?'Droits appliqués à '+result.changes.length+' compteur(s).':'Les compteurs correspondent déjà à ce profil. Aucun doublon créé.');
  }
}
function employeeRightsFields(draft){
  const rule=db.rightsRules.find(item=>item.common&&item.kind==='seniority');
  return `<div class="employee-rights-profile"><h3>Congés d’ancienneté</h3><p class="footnote">Le barème commun se configure dans Règles & contrats → Congés d’ancienneté. ${rule.active?'Il crédite automatiquement les salariés éligibles à chaque période.':'Il est actuellement désactivé.'}</p><div class="field-grid">${field('Date de référence d’ancienneté','seniorityDate','date',draft.seniorityDate??draft.start,'Date d’entrée utilisée par défaut. Modifiable en cas de reprise d’ancienneté.',false,'max="'+esc(draft.start)+'"')}<div class="field"><strong>Droits d’ancienneté crédités</strong><span id="employee-seniority-credit">${fmt(draft.seniority||0)} j.</span></div></div></div>`;
}
function prepareDraftRights(){
  const draft=state.draft;
  if(draft.seniorityDate&&(!/^\d{4}-\d{2}-\d{2}$/.test(draft.seniorityDate)||isoDate(parseDate(draft.seniorityDate))!==draft.seniorityDate))return ['Saisissez une date de référence d’ancienneté valide.'];
  if(draft.seniorityDate&&draft.seniorityDate>draft.start)return ['La date de référence d’ancienneté doit précéder ou coïncider avec la date d’entrée.'];
  if(draft.id||contract(draft).external)return [];
  const rule=db.rightsRules.find(item=>item.common&&item.kind==='seniority');
  const result=calculateRights(rule,{...draft,active:true},TODAY);
  draft.seniority=result.eligible?result.target:0;
  draft.seniorityRuleId=result.eligible?rule.id:null;
  draft.rightsMetadata=result.eligible?{seniority:rightsMetadataForRule(rule,result,TODAY)}:{};
  return [];
}

function leaveDetailActions(r){
  const attrs='data-id="'+r.id+'"';
  if(canDecideLeaveCancellation(db,sessionEmployeeId,r)){
    return btn('Refuser l’annulation','reject-cancellation','danger',attrs)+btn('Valider l’annulation','approve-cancellation','primary',attrs);
  }
  if(canRequestLeaveCancellation(db,sessionEmployeeId,r,TODAY))return btn('Demander l’annulation','request-cancellation','',attrs);
  if(mayDecide(r))return (canRejectLeave(db,sessionEmployeeId,r)?btn('Refuser','refuse','danger',attrs):'')+btn(icon('check')+'Valider la demande','approve','primary',attrs);
  if(r.employeeId===currentId()&&r.status==='pending')return btn('Annuler ma demande','cancel-pending','',attrs);
  if(r.status==='approved'&&canCancelLeave(db,sessionEmployeeId,r,TODAY)){
    return btn(r.employeeId===currentId()?'Annuler ma demande':'Annuler cette absence','cancel-request','',attrs);
  }
  return btn('Fermer','close-drawer');
}

function trialTip(){
  const mine = db.requests.find(r => r.employeeId === 2 && r.status === 'pending');
  const decision = db.requests.findLast(r => r.employeeId === 2 && r.created === TODAY && ['approved','rejected'].includes(r.status));
  const result = decision?.status === 'approved' ? 'La demande a été validée. Retrouvez le nouveau solde dans Mon espace.' : 'La demande a été refusée. Ouvrez son détail pour consulter la réponse.';
  const message = isAdmin()
    ? 'Ouvrez la fiche d’Hugo Bernard dans Collaborateurs pour consulter son solde et ses dernières absences.'
    : isManager()
      ? (mine ? 'Examinez la demande d’Hugo, puis revenez au profil Salarié pour voir la décision.' : decision ? 'La décision est enregistrée. Revenez au profil Salarié pour voir le résultat.' : 'Passez au profil Salarié pour déposer une demande, puis revenez ici pour la traiter.')
      : mine ? 'Votre demande est en attente. Passez au profil Manager pour y répondre.'
      : decision ? result : 'Essayez de poser le vendredi 23 octobre, puis passez au profil Manager pour valider la demande.';
  return `<aside class="trial-tip">${icon('info')}<div>${message}<small>Utilisez des données fictives. Aucun e-mail envoyé. Tout est effacé au rechargement.</small></div></aside>`;
}
function resetDemo(){
  location.reload();
}
document.querySelector('.trial-reset').addEventListener('click',resetDemo);
document.querySelector('.trial-guide').addEventListener('click',replayGuide);
for (const button of document.querySelectorAll('[data-profile]')) {
  button.addEventListener('click',()=>{
    const id = Number(button.dataset.profile);
    if (!employee(id)?.active) {
      toast('Ce profil a été désactivé. Réinitialisez la démo pour le retrouver.');
      return;
    }
    sessionEmployeeId=id;
    for(const option of document.querySelectorAll('[data-profile]')) option.setAttribute('aria-pressed',String(option===button));
    Object.assign(state,{draft:null,seniorityDraft:null,requestScope:'assigned',requestStatus:isManager()||isAdmin()?'pending':'all',search:'',employeeSearch:''});
    $('#toast').classList.remove('visible');
    navigate(isAdmin()?'calendrier':isManager()?'demandes':'personnel');
    $('#main').focus({preventScroll:true});
  });
}
function explore(id) {
  $('.trial').hidden=false;
  document.querySelector(`[data-profile="${id}"]`).click();
}

if (guideDismissed()) {
  $('.trial').hidden=false;
  render();
} else {
  startGuide({
    root: $('#app'), employee, explore, avatar, icon,
    balance: () => balances(employee(2), db.requests, TODAY).cp.available,
    present: (id, day) => !db.requests.some(r => r.employeeId===id && r.status==='approved' && r.start<=day && day<=r.end),
    request(day, done) {
      sessionEmployeeId=2;
      saveAbsence({ employeeId:2, start:day, end:day, type:'CP', first:'full', last:'full', comment:'' }, done);
    },
    approve(id, done) {
      sessionEmployeeId=1;
      decideRequest(id,'approved','',done);
    }
  });
}
