export const TYPES = {
  CP:{name:'Congés payés',short:'CP',color:'green',counter:'cp'},
  RTT:{name:'RTT / repos',short:'RTT',color:'blue',counter:'rtt'},
  SEN:{name:'Congés d’ancienneté',short:'Ancienneté',color:'cyan',counter:'seniority'},
  EXC:{name:'Événement familial',short:'Évén. familial',color:'rose',counter:null},
  SS:{name:'Sans solde',short:'Sans solde',color:'neutral',counter:null},
  EXAM:{name:'Préparation aux examens',short:'Examens',color:'sand',counter:'exam'},
  MAL:{name:'Arrêt maladie',short:'Maladie',color:'rose',counter:null}
};
export const CONTRACTS = [
  {id:'cdi',group:'Contrats à durée indéterminée',label:'CDI',note:'Socle commun des congés payés. Repos et droits supplémentaires selon les accords applicables.'},
  {id:'chantier',group:'Contrats à durée indéterminée',label:'CDI de chantier ou d’opération',note:'Socle commun des CP. Recours au contrat soumis aux dispositions applicables.'},
  {id:'intermittent',group:'Contrats à durée indéterminée',label:'CDI intermittent',note:'Calendrier des périodes travaillées à renseigner ; acquisition à rapprocher avec la paie.'},
  {id:'cdii',group:'Contrats à durée indéterminée',label:'CDI intérimaire',external:true,note:'Employeur : entreprise de travail temporaire. Atelier Démo suit la disponibilité, sans gérer les droits de l’agence.'},
  {id:'partage',group:'Contrats à durée indéterminée',label:'CDI à temps partagé',external:true,note:'Préciser l’employeur et la répartition des périodes de mise à disposition.'},
  {id:'cve',group:'Contrats à durée indéterminée',label:'Contrat de valorisation de l’expérience',note:'CDI destiné aux salariés expérimentés sous conditions. Socle commun des CP.'},
  {id:'cdd',group:'Contrats à durée déterminée',label:'CDD',fixed:true,note:'Socle commun des CP. Droits non pris à régulariser à la fin du contrat par la paie.'},
  {id:'remplacement',group:'Contrats à durée déterminée',label:'CDD de remplacement',fixed:true,note:'Préciser le terme ou la durée minimale selon la situation ; CP du droit commun.'},
  {id:'accroissement',group:'Contrats à durée déterminée',label:'CDD pour accroissement temporaire',fixed:true,note:'CP du droit commun. Dates du contrat et règles de fin de contrat à renseigner.'},
  {id:'saisonnier',group:'Contrats à durée déterminée',label:'CDD saisonnier',fixed:true,note:'CP du droit commun ; indemnisation des droits non pris à traiter par la paie.'},
  {id:'usage',group:'Contrats à durée déterminée',label:'CDD d’usage',fixed:true,note:'Éligibilité du secteur à vérifier. CP du droit commun, sous réserve du régime applicable.'},
  {id:'objet',group:'Contrats à durée déterminée',label:'CDD à objet défini',fixed:true,note:'Dispositif soumis à conditions et accord applicable. CP du droit commun.'},
  {id:'senior',group:'Contrats à durée déterminée',label:'CDD senior',fixed:true,note:'Dispositif soumis à conditions. CP du droit commun.'},
  {id:'insertion',group:'Contrats à durée déterminée',label:'CDD d’insertion',fixed:true,note:'Dispositif d’insertion soumis à éligibilité. CP du droit commun.'},
  {id:'apprentissage',group:'Alternance',label:'Contrat d’apprentissage',alternate:true,note:'CP du droit commun et congé supplémentaire de 5 jours ouvrables pour préparer les examens, selon les conditions légales.'},
  {id:'professionnalisation',group:'Alternance',label:'Contrat de professionnalisation',alternate:true,note:'CP du droit commun. Le congé de préparation propre à l’apprentissage ne s’applique pas automatiquement.'},
  {id:'mission',group:'Travail temporaire et portage',label:'Contrat de mission d’intérim',fixed:true,external:true,note:'Droits gérés par l’agence. Atelier Démo suit les périodes d’indisponibilité ; aucune attribution automatique de CP Atelier Démo.'},
  {id:'portage',group:'Travail temporaire et portage',label:'Contrat de portage salarial',external:true,alternate:true,note:'Employeur : société de portage. Le contrat et les congés sont gérés avec cet employeur.'},
  {id:'cui',group:'Contrats aidés et autres dispositifs',label:'Contrat unique d’insertion',alternate:true,note:'Préciser le dispositif et l’éligibilité de l’employeur. CP du droit commun.'},
  {id:'specifique',group:'Contrats aidés et autres dispositifs',label:'Autre contrat ou dispositif spécifique',note:'Renseigner le dispositif, sa source et ses règles avant activation. Aucun droit spécifique n’est inventé.'}
];
export const parseDate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
export const isoDate=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const dateFr=(s,opts={day:'numeric',month:'short'})=>parseDate(s).toLocaleDateString('fr-FR',opts);
export function holidays(year,{pentecostWorked=true}={}){
  const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;
  const easter=new Date(year,month-1,day,12);const result={};
  [[1,1,'Jour de l’an'],[5,1,'Fête du Travail'],[5,8,'Victoire 1945'],[7,14,'Fête nationale'],[8,15,'Assomption'],[11,1,'Toussaint'],[11,11,'Armistice'],[12,25,'Noël']].forEach(([mo,da,label])=>result[isoDate(new Date(year,mo-1,da,12))]=label);
  const movable=[[1,'Lundi de Pâques'],[39,'Ascension']];
  if(!pentecostWorked)movable.push([50,'Lundi de Pentecôte']);
  movable.forEach(([offset,label])=>{const dt=new Date(easter);dt.setDate(dt.getDate()+offset);result[isoDate(dt)]=label});return result;
}
export function countLeave(start,end,{unit='ouvres',first='full',last='full',holidayDates=null,pentecostWorked=true,workdays=null}={}){
  if(!start||!end||start>end)return {total:0,days:[],invalid:true};
  if(start===end&&first==='pm'&&last==='am')return {total:0,days:[],invalid:true};
  const days=[];let dt=parseDate(start);const finish=parseDate(end);let guard=0,worked=false;
  const holidayOf=date=>(holidayDates??holidays(date.getFullYear(),{pentecostWorked}))[isoDate(date)];
  const workday=date=>date.getDay()!==0&&date.getDay()!==6&&!holidayOf(date);
  while(dt<=finish&&guard++<1100){const key=isoDate(dt),dow=dt.getDay(),holiday=holidayOf(dt);let amount=0;
    if(!holiday&&(workdays?workdays.includes(dow):dow!==0&&(unit!=='ouvres'||dow!==6)))amount=1;
    // En jours ouvrables, le décompte commence au premier jour qui aurait été travaillé : un samedi en tête de congé n’est pas décompté.
    if(unit==='ouvrables'&&dow===6&&!worked)amount=0;
    if(amount){if(start===end){if(first!=='full'||last!=='full')amount=.5;}else{if(key===start&&first==='pm')amount-=.5;if(key===end&&last==='am')amount-=.5;}}
    if(workday(dt)&&amount>0)worked=true;
    days.push({date:key,amount,holiday:Boolean(holiday),reason:holiday||(!amount?'Repos':'')});dt.setDate(dt.getDate()+1);
  }
  // En jours ouvrables, le décompte court jusqu’à la veille de la reprise : le samedi qui suit un congé terminé en fin de semaine est décompté.
  if(unit==='ouvrables'&&last==='full'&&worked&&guard<1100){
    const next=parseDate(end);next.setDate(next.getDate()+1);
    for(let step=0;step<7&&!workday(next);step++,next.setDate(next.getDate()+1)){
      if(next.getDay()===6&&!holidayOf(next))days.push({date:isoDate(next),amount:1,reason:'Samedi décompté jusqu’à la reprise',afterEnd:true});
    }
  }
  return {total:days.reduce((n,x)=>n+x.amount,0),days,invalid:guard>=1100};
}
export function portions(r,date){if(date<r.start||date>r.end)return[];if(r.start===r.end){if(r.first==='pm')return['pm'];if(r.last==='am'||r.first==='am')return['am'];return['am','pm'];}if(date===r.start&&r.first==='pm')return['pm'];if(date===r.end&&r.last==='am')return['am'];return['am','pm'];}
export function overlaps(a,b){if(a.employeeId!==b.employeeId||a.start>b.end||a.end<b.start)return false;let d=parseDate(a.start>b.start?a.start:b.start);const end=a.end<b.end?a.end:b.end;while(isoDate(d)<=end){const s=isoDate(d);if(portions(a,s).some(p=>portions(b,s).includes(p)))return true;d.setDate(d.getDate()+1);}return false;}
export function leaveUnit(employee,type){const key=TYPES[type]?.counter;return employee.rightsMetadata?.[key]?.unit||(type==='CP'||type==='SEN'?employee.unit||'ouvres':'ouvres');}

const RTT_MINUTES_PER_MONTH=198;
const STANDARD_WORKDAYS=[1,2,3,4,5];
export const usesHourlyRtt=person=>!person.external&&person.regime!=='forfait';
const rttMonthlyMinutes=person=>person.rttMonthlyMinutes??(Number(person.hours)===39?RTT_MINUTES_PER_MONTH:0);
export const earnsHourlyRtt=person=>usesHourlyRtt(person)&&rttMonthlyMinutes(person)>0;
export const rttBalanceKey=person=>usesHourlyRtt(person)&&person.rttAccrualPeriods?'rttHours':'rtt';
export const leaveCounter=request=>request.type==='RTT'&&request.unit==='heures'?'rttHours':TYPES[request.type]?.counter;
export const leaveAmount=request=>request.unit==='heures'?request.rttCharges.reduce((total,day)=>total+day.minutes,0)/60:request.days;

export function initializeRttAccrual(database,today){
  if(database.rttAccrualStart)return false;
  database.rttAccrualStart=today;
  for(const person of database.employees)updateRttAccrual(person,null,today,today);
  return true;
}

export function updateRttAccrual(person,previous,ruleStart,today){
  if(person.regime==='forfait')person.rttReferenceYear=previous?.rttReferenceYear??Number(today.slice(0,4));
  const periods=(previous?.rttAccrualPeriods||[]).map(period=>({...period}));
  const current=periods.at(-1),minutes=person.active&&earnsHourlyRtt(person)?rttMonthlyMinutes(person):0;
  const currentMinutes=current?.minutes??RTT_MINUTES_PER_MONTH;
  if(current&&!current.until&&currentMinutes!==minutes){
    if(current.start>=today)periods.pop();
    else current.until=today;
  }
  const last=periods.at(-1);
  if(minutes&&(!last||last.until)){
    const start=[person.start,previous?today:ruleStart].sort().at(-1);
    if(last?.until===start&&(last.minutes??RTT_MINUTES_PER_MONTH)===minutes)delete last.until;
    else periods.push(minutes===RTT_MINUTES_PER_MONTH?{start}:{start,minutes});
  }
  person.rttAccrualPeriods=periods;
}

const calendarYearPeriod=date=>({start:date.slice(0,4)+'-01-01',end:date.slice(0,4)+'-12-31'});

function rttCreditMinutes(person,today,yearStart){
  const monthIndex=date=>date.getFullYear()*12+date.getMonth();
  let contractUntil=today;
  if(person.end&&person.end<today){
    const next=parseDate(person.end);
    next.setDate(next.getDate()+1);
    contractUntil=isoDate(next);
  }
  return (person.rttAccrualPeriods||[]).reduce((minutes,period)=>{
    const start=parseDate(period.start<person.start?person.start:period.start);
    const until=parseDate(period.until&&period.until<contractUntil?period.until:contractUntil);
    // Le crédit du mois de décembre est disponible le 1er janvier.
    const firstMonth=Math.max(monthIndex(start)+(start.getDate()>1?1:0),monthIndex(parseDate(yearStart))-1);
    return minutes+Math.max(0,monthIndex(until)-firstMonth)*(period.minutes??RTT_MINUTES_PER_MONTH);
  },0);
}

export function measureLeave(person,request){
  const {type,start,end,first,last}=request;
  if(type!=='RTT'||!usesHourlyRtt(person)){
    const unit=leaveUnit(person,type);
    return {...countLeave(start,end,{unit,first,last}),unit};
  }
  const referenceDays=Array.isArray(person.workdays)?person.workdays:STANDARD_WORKDAYS;
  const workdays=[...new Set(referenceDays.map(Number))].filter(day=>Number.isInteger(day)&&day>=0&&day<=6);
  const weeklyMinutes=Math.round(Number(person.hours||0)*60);
  const result=countLeave(start,end,{first,last,workdays});
  const dailyMinutes=workdays.length?Math.floor(weeklyMinutes/workdays.length):0;
  const remainder=weeklyMinutes-dailyMinutes*workdays.length;
  const days=result.days.map(day=>{
    if(!day.amount)return day;
    const weekday=workdays.indexOf(parseDate(day.date).getDay());
    const fullDay=dailyMinutes+(weekday<remainder?1:0);
    const morning=Math.floor(fullDay/2);
    const minutes=day.amount===1?fullDay:portions(request,day.date)[0]==='am'?morning:fullDay-morning;
    return {...day,minutes,amount:minutes/60};
  });
  const rttCharges=days.filter(day=>day.minutes>0).map(({date,minutes})=>({date,minutes}));
  return {...result,unit:'heures',days,rttCharges,total:rttCharges.reduce((total,day)=>total+day.minutes,0)/60};
}

function hourlyRttBalance(person,requests,today,periodDate=today){
  const {start,end}=calendarYearPeriod(periodDate);
  const openingYear=person.rttOpening?.year??Number(person.rttAccrualPeriods?.[0]?.start.slice(0,4));
  const opening=openingYear===Number(start.slice(0,4))?person.rttOpening:null;
  const credited=rttCreditMinutes(person,today,start)+(opening?.creditedMinutes??0);
  const recorded=opening?.usedMinutes??0;
  let taken=0,future=0,pending=0;
  for(const r of requests){
    if(r.employeeId!==person.id||r.type!=='RTT'||r.unit!=='heures')continue;
    if(!['pending','approved'].includes(r.status))continue;
    if(r.status==='pending'&&(r.start<start||r.end>end))continue;
    for(const {date,minutes} of r.rttCharges){
      if(date<start||date>end||date>r.end)continue;
      if(r.status==='pending')pending+=minutes;
      else if(date<today)taken+=minutes;
      else future+=minutes;
    }
  }
  return {credited:credited/60,used:(recorded+taken)/60,recorded:recorded/60,taken:taken/60,future:future/60,pending:pending/60,
    expired:0,available:(credited-recorded-taken-future)/60,unit:'heures'};
}

function paidLeavePeriod(date){
  const year=Number(date.slice(0,4))-(date.slice(5,7)<'06'?1:0);
  return {start:`${year}-06-01`,end:`${year+1}-05-31`};
}

function validBalanceDate(date){
  return typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&isoDate(parseDate(date))===date;
}

export function initializeLeavePeriods(database,today){
  let changed=false;
  for(const person of database.employees){
    if(!person.active||person.external||person.accountOnly)continue;
    if(!validBalanceDate(person.balanceDate)){
      person.balanceDate=today;
      changed=true;
    }
    if(person.regime==='forfait'&&!person.rttReferenceYear){
      person.rttReferenceYear=Number(today.slice(0,4));
      changed=true;
    }
    if(person.rttOpening&&!person.rttOpening.year){
      const date=database.rttAccrualStart||today;
      person.rttOpening.year=Number(date.slice(0,4));
      changed=true;
    }
  }
  return changed;
}

export function updatePaidLeavePeriod(person,previous,today){
  person.balanceDate=person.balanceDate||previous?.balanceDate||today;
  delete person.cpHistory;
  if(previous?.cpHistory)person.cpHistory=previous.cpHistory;
  const period=paidLeavePeriod(person.balanceDate);
  if(previous&&person.cp==null)person.cp=previous.cp;
  person.cpAutomatic=!person.external&&(!previous?person.cp==null
    :!!previous.cpAutomatic&&person.cp===previous.cp&&period.start===paidLeavePeriod(previous.balanceDate||today).start);
  if(person.cpAutomatic)person.cp=annualPaidLeave(person,period);
  if(!previous?.balanceDate||person.external||previous.external)return;
  const oldStart=paidLeavePeriod(previous.balanceDate).start;
  if(period.start<=oldStart)return;
  person.cpHistory={...person.cpHistory,[oldStart]:{cp:previous.cp,cpUsed:previous.cpUsed,unit:leaveUnit(previous,'CP')}};
  person.cpUsed=0;
}

function paidLeaveCredit(person,today){
  if(!validBalanceDate(person.balanceDate)||person.external||person.accountOnly)return null;
  const period=paidLeavePeriod(person.balanceDate);
  const unit=leaveUnit(person,'CP');
  if(today>period.end){
    const current=paidLeavePeriod(today);
    return {...current,cp:annualPaidLeave(person,current),cpUsed:0,unit};
  }
  if(today>=period.start)return {...period,cp:person.cpAutomatic?annualPaidLeave(person,period):person.cp,cpUsed:person.cpUsed,unit};
  const archivedStart=Object.keys(person.cpHistory||{}).filter(start=>start<=today).sort().at(-1);
  if(archivedStart){
    const archived=paidLeavePeriod(archivedStart);
    if(today<=archived.end)return {...archived,...person.cpHistory[archivedStart]};
    const current=paidLeavePeriod(today);
    const archivedUnit=person.cpHistory[archivedStart].unit;
    return {...current,cp:annualPaidLeave(person,current,archivedUnit),cpUsed:0,unit:archivedUnit};
  }
  return {...period,cp:0,cpUsed:0,unit};
}

export const annualPaidLeaveDays=unit=>unit==='ouvrables'?30:25;

function annualPaidLeave(person,{start,end},unit=leaveUnit(person,'CP')){
  const from=person.start&&person.start>start?person.start:start;
  const until=person.end&&person.end<end?person.end:end;
  const dayNumber=date=>Date.parse(date)/86_400_000;
  const presence=Math.max(0,dayNumber(until)-dayNumber(from)+1);
  const days=annualPaidLeaveDays(unit);
  return Math.round(days*presence/(dayNumber(end)-dayNumber(start)+1)*100)/100;
}

function managedDayCredit(person,counter,today){
  const meta=person.rightsMetadata?.[counter];
  if(meta?.periodStart){
    if(today>=meta.periodStart)return {start:meta.periodStart,end:meta.carryoverUntil||meta.periodEnd,
      credited:person[counter],recorded:person[counter+'Used'],unit:meta.unit};
    const history=person.rightsHistory?.[counter]||{};
    const start=Object.keys(history).filter(date=>date<=today).sort().at(-1);
    return start?history[start]:{start:meta.periodStart,end:meta.periodEnd,credited:0,recorded:0,unit:meta.unit};
  }
  if(counter==='rtt'&&person.regime==='forfait'&&person.rttReferenceYear){
    const period=calendarYearPeriod(today);
    const year=Number(today.slice(0,4));
    return {...period,credited:year<person.rttReferenceYear?0:person.rtt,
      recorded:year===person.rttReferenceYear?person.rttUsed:0,unit:leaveUnit(person,'RTT')};
  }
  return null;
}

export function leavePeriodError(person,request,today){
  if(person.external)return '';
  const counter=leaveCounter(request);
  const credit=counter==='cp'?paidLeaveCredit(person,today)
    :counter==='rttHours'?calendarYearPeriod(today):managedDayCredit(person,counter,today);
  if(credit&&(today<credit.start||today>credit.end||request.start<credit.start||request.end>credit.end)){
    return 'Cette absence est hors de la période de prise autorisée pour ce compteur.';
  }
  return '';
}

function datedLeaveBalance(person,requests,today,counter,credit){
  const {start,end,unit}=credit;
  const credited=Number(credit.credited||0),recorded=Number(credit.recorded||0);
  let taken=0,future=0,pending=0;
  for(const request of requests){
    if(today<start||request.employeeId!==person.id||leaveCounter(request)!==counter||request.end<start||request.start>end)continue;
    if(request.status==='pending'&&today<=end&&request.start>=start&&request.end<=end)pending+=request.days;
    if(request.status!=='approved'||request.includedInUsed)continue;
    const days=countLeave(request.start,request.end,{unit:request.unit||unit,first:request.first,last:request.last,
      pentecostWorked:request.pentecostWorked===true}).days;
    for(const day of days){
      // Le samedi décompté jusqu’à la reprise est rattaché à la période du dernier jour posé.
      const date=day.afterEnd?request.end:day.date;
      if(date<start||date>end)continue;
      if(date<today)taken+=day.amount;
      else future+=day.amount;
    }
  }
  const used=recorded+taken,remaining=credited-used-future;
  const expired=today>end?Math.max(0,remaining):0;
  return {credited,used,recorded,taken,future,pending,expired,available:remaining-expired,unit};
}

export function balances(employee,requests,today='2026-10-16'){
  const values={};
  for(const counter of ['cp','rtt','seniority','exam']){
    const cp=counter==='cp'&&paidLeaveCredit(employee,today);
    const credit=cp?{...cp,credited:cp.cp,recorded:cp.cpUsed}:managedDayCredit(employee,counter,today);
    if(credit){
      values[counter]=datedLeaveBalance(employee,requests,today,counter,credit);
      continue;
    }
    const credited=Number(employee[counter]||0),recorded=Number(employee[`${counter}Used`]||0);
    let future=0,taken=0,pending=0;
    for(const r of requests){
      if(r.employeeId!==employee.id||leaveCounter(r)!==counter)continue;
      if(r.status==='pending'){pending+=r.days;continue;}
      // Une absence validée reste débitée après son passage : les jours écoulés deviennent « pris », les suivants restent « réservés ».
      // includedInUsed signale une absence déjà comprise dans le compteur repris manuellement (champ …Used).
      if(r.status!=='approved'||r.includedInUsed)continue;
      // Les demandes enregistrées avant le changement conservent le calendrier de leur décompte.
      const options={unit:r.unit||leaveUnit(employee,r.type),first:r.first,last:r.last,pentecostWorked:r.pentecostWorked===true};
      const whole=countLeave(r.start,r.end,options).total;
      if(r.end<today){taken+=whole;continue;}
      const s=r.start<today?today:r.start,remaining=countLeave(s,r.end,{...options,first:s===r.start?r.first:'full'}).total;
      future+=remaining;taken+=Math.max(0,whole-remaining);
    }
    const used=recorded+taken,meta=employee.rightsMetadata?.[counter],expiry=meta?.carryoverUntil||meta?.periodEnd,expired=expiry&&today>expiry?Math.max(0,credited-used-future):0;
    values[counter]={credited,used,recorded,taken,future,pending,expired,available:credited-used-future-expired,unit:meta?.unit||(counter==='cp'||counter==='seniority'?employee.unit||'ouvres':'ouvres')};
  }
  values.rttHours=hourlyRttBalance(employee,requests,today);
  return values;
}
// Une demande déjà envoyée figure dans pending. Seul un brouillon s’ajoute à ce total.
export function projectedLeaveBalance(balance,draftAmount=0){
  const remaining=balance.available-balance.pending-draftAmount;
  return Math.abs(remaining)<1e-9?0:remaining;
}

// Durées minimales légales des congés pour événements familiaux (C. trav. L3142-4), en jours.
// La convention collective ou un accord peut prévoir des durées plus favorables.
export const FAMILY_EVENTS=[
  {id:'mariage',label:'Mariage ou PACS du salarié',days:4},
  {id:'mariage-enfant',label:'Mariage d’un enfant',days:1},
  {id:'naissance',label:'Naissance ou arrivée d’un enfant en vue de son adoption',days:3},
  {id:'deces-enfant',label:'Décès d’un enfant',days:5,note:'7 jours ouvrés si l’enfant avait moins de 25 ans ou était lui-même parent, en plus du congé de deuil.'},
  {id:'deces-conjoint',label:'Décès du conjoint, du partenaire de PACS ou du concubin',days:3},
  {id:'deces-famille',label:'Décès du père, de la mère, du beau-père, de la belle-mère, d’un frère ou d’une sœur',days:3},
  {id:'handicap-enfant',label:'Annonce d’un handicap, d’une pathologie chronique ou d’un cancer chez un enfant',days:5}
];
export const familyEvent=id=>FAMILY_EVENTS.find(item=>item.id===id)||null;
// Le congé principal pris en une fois ne peut pas dépasser 24 jours ouvrables (C. trav. L3141-17), soit 20 jours ouvrés.
export const CP_MAX_CONTINUOUS={ouvrables:24,ouvres:20};
// Règles métier d'une nouvelle demande, communes au serveur et à la démo locale.
// request : {employeeId,type,start,end,first,last,unit,days,familyEvent}. Retourne un message d'erreur ou ''.
export function leaveRequestError(person,request,requests,today,{admin=false}={}){
  if(!Object.hasOwn(TYPES,request.type))return 'Type d’absence invalide.';
  if(request.start<person.start||(person.end&&request.end>person.end))return 'Cette absence est en dehors des dates du contrat.';
  if(request.type==='EXC'&&!familyEvent(request.familyEvent))return 'Précisez l’événement familial concerné.';
  const limit=CP_MAX_CONTINUOUS[request.unit];
  if(request.type==='CP'&&!admin&&limit&&request.days>limit)return `Le congé principal ne peut pas dépasser ${limit} jours ${request.unit==='ouvrables'?'ouvrables':'ouvrés'} en une fois. Pour une dérogation (contraintes géographiques, situation familiale), contactez les RH.`;
  if(requests.some(other=>other.id!==request.id&&['pending','approved'].includes(other.status)&&overlaps(other,request))){
    return request.type==='MAL'?'Une absence est déjà posée sur cette période. Prévenez les RH : des congés interrompus par un arrêt de travail peuvent être reportés.':'Une demande existe déjà pour cette période.';
  }
  const counter=leaveCounter(request);
  if(counter&&!person.external&&(counter==='rttHours'||person.role==='admin')){
    const balance=balances(person,requests,today)[counter];
    if(counter==='rttHours'&&!earnsHourlyRtt(person)&&!balance.credited)return 'Le contrat ne donne pas droit à des RTT.';
    // Les congés personnels des administrateurs sont enregistrés sans valideur.
    if(person.role==='admin'&&projectedLeaveBalance(balance,leaveAmount(request))<0)return 'Le solde ne permet pas cet enregistrement direct.';
  }
  return '';
}
export function reassignEmployeeReports(database,employeeId,adminId){
  for(const report of database.employees){
    if(report.role!=='admin'&&Number(report.managerId)===employeeId)report.managerId=adminId;
  }
}

export function closeEmployment(database,person,end,adminId){
  const throughEnd=database.requests.filter(request=>request.employeeId===person.id&&request.start<=end)
    .map(request=>request.end>end?{...request,end,last:'full'}:request);
  person.end=end;
  person.departureBalances=person.external?null:balances(person,throughEnd,end);
  if(person.departureBalances){
    for(const counter of ['cp','rtt','seniority','exam']){
      const balance=person.departureBalances[counter];
      balance.taken+=balance.future;
      balance.used+=balance.future;
      balance.future=0;
      balance.pending=0;
    }
    const afterEnd=parseDate(end);
    afterEnd.setDate(afterEnd.getDate()+1);
    person.departureBalances.rttHours=hourlyRttBalance(person,throughEnd,isoDate(afterEnd),end);
  }
  person.active=false;
  for(const request of database.requests){
    if(request.employeeId===person.id&&(request.status==='pending'||(request.status==='approved'&&request.start>end))){
      request.status='cancelled';
      request.reason='Fin du contrat';
      if(request.cancellation?.status==='pending')request.cancellation.status='closed';
    }
  }
  reassignEmployeeReports(database,person.id,adminId);
}

export function leaveAvailability(employee,requests,today='2026-10-16'){
  if(employee.external)return null;
  const counters=balances(employee,requests,today);
  const rttKey=rttBalanceKey(employee);
  const parts=[['cp','CP'],[rttKey,'RTT'],['seniority','Ancienneté']].map(([key,label])=>({key,label,available:counters[key].available,unit:counters[key].unit}));
  const grouped=new Map();
  for(const part of parts)grouped.set(part.unit,(grouped.get(part.unit)||0)+part.available);
  const totals=[...grouped].map(([unit,available])=>({unit,available}));
  const nonzero=totals.filter(total=>total.available!==0);
  return {parts,totals:nonzero.length?nonzero:[totals[0]],mixed:grouped.size>1};
}
export function removeLegacyLeaveCounters(person){
  let changed=false;
  for(const [record,keys] of [[person,['rec','recUsed']],[person.departureBalances,['rec']],[person.rightsMetadata,['rec']]]){
    if(!record)continue;
    for(const key of keys)if(Object.hasOwn(record,key)){delete record[key];changed=true;}
  }
  return changed;
}

export function removeLegacyLeave(database){
  const removedIds=new Set(database.requests.filter(request=>request.type==='REC').map(request=>request.id));
  let changed=removedIds.size>0;
  if(changed){
    database.nextRequestId=Math.max(database.nextRequestId||101,...database.requests.map(request=>request.id+1));
    database.requests=database.requests.filter(request=>!removedIds.has(request.id));
  }
  for(const person of database.employees)if(removeLegacyLeaveCounters(person))changed=true;
  return {changed,removedIds};
}

export function seed(){return {version:1,employees:[
{id:1,first:'Alice',last:'Moreau',email:'alice.moreau@atelier.example',job:'Responsable de production',role:'manager',managerId:9,contract:'cdi',schedule:'fixe',regime:'heures',hours:35,ratio:100,start:'2021-04-12',unit:'ouvres',cp:25,cpUsed:9,rtt:8,rttUsed:2,color:'green',active:true},
{id:2,first:'Hugo',last:'Bernard',email:'hugo.bernard@atelier.example',job:'Technicien de confection',role:'employee',managerId:1,contract:'cdi',schedule:'fixe',regime:'heures',hours:35,ratio:100,start:'2022-09-05',unit:'ouvres',cp:25,cpUsed:12,rtt:8,rttUsed:3,color:'blue',active:true},
{id:3,first:'Léa',last:'Dubois',email:'lea.dubois@atelier.example',job:'Modéliste',role:'employee',managerId:4,contract:'cdi',schedule:'fixe',regime:'heures',hours:28,ratio:80,start:'2020-03-02',unit:'ouvres',cp:25,cpUsed:6,rtt:0,rttUsed:0,color:'rose',active:true},
{id:4,first:'Thomas',last:'Petit',email:'thomas.petit@atelier.example',job:'Responsable commercial',role:'manager',managerId:9,contract:'cdi',schedule:'variable',regime:'forfait',forfait:218,ratio:100,start:'2019-01-07',unit:'ouvres',cp:25,cpUsed:9,rtt:10,rttUsed:4,color:'sand',active:true},
{id:5,first:'Emma',last:'Laurent',email:'emma.laurent@atelier.example',job:'Assistante administrative',role:'employee',managerId:9,contract:'cdd',end:'2027-02-28',schedule:'fixe',regime:'heures',hours:35,ratio:100,start:'2026-03-02',unit:'ouvres',cp:18,cpUsed:4,rtt:0,rttUsed:0,color:'purple',active:true},
{id:6,first:'Louis',last:'Robert',email:'louis.robert@atelier.example',job:'Agent logistique',role:'employee',managerId:1,contract:'mission',external:true,employer:'Agence de travail temporaire',end:'2026-12-31',schedule:'variable',regime:'heures',hours:35,ratio:100,start:'2026-09-01',unit:'ouvres',cp:0,rtt:0,color:'neutral',active:true},
{id:7,first:'Chloé',last:'Durand',email:'chloe.durand@atelier.example',job:'Assistante styliste',role:'employee',managerId:4,contract:'apprentissage',end:'2027-08-31',schedule:'cyclique',regime:'heures',hours:35,ratio:100,start:'2026-01-05',unit:'ouvres',cp:20,cpUsed:7,rtt:0,exam:5,color:'green',active:true},
{id:8,first:'Nathan',last:'Lefebvre',email:'nathan.lefebvre@atelier.example',job:'Chargé de clientèle',role:'employee',managerId:4,contract:'professionnalisation',schedule:'fixe',regime:'heures',hours:35,ratio:100,start:'2026-02-02',unit:'ouvres',cp:18,cpUsed:5,rtt:0,color:'blue',active:true},
{id:9,first:'Sarah',last:'Martin',email:'sarah.martin@atelier.example',job:'Responsable RH',role:'admin',contract:'cdi',schedule:'fixe',regime:'heures',hours:35,ratio:100,start:'2018-06-04',unit:'ouvres',cp:25,cpUsed:7,rtt:8,rttUsed:3,color:'rose',active:true}
],requests:[
{id:101,employeeId:1,type:'CP',start:'2026-10-05',end:'2026-10-09',first:'full',last:'full',days:5,status:'approved',includedInUsed:true,comment:'',created:'2026-09-21'},
{id:102,employeeId:2,type:'RTT',start:'2026-10-16',end:'2026-10-16',first:'full',last:'full',days:1,status:'approved',comment:'',created:'2026-10-01'},
{id:103,employeeId:3,type:'CP',start:'2026-10-12',end:'2026-10-16',first:'full',last:'full',days:5,status:'approved',comment:'',created:'2026-09-15'},
{id:104,employeeId:4,type:'CP',start:'2026-10-19',end:'2026-10-23',first:'full',last:'full',days:5,status:'pending',comment:'Passation prévue avec Nathan.',created:'2026-10-12'},
{id:105,employeeId:5,type:'EXC',start:'2026-10-15',end:'2026-10-16',first:'full',last:'full',days:2,status:'approved',comment:'Conditions vérifiées par les RH.',created:'2026-10-08'},
{id:106,employeeId:6,type:'CP',start:'2026-10-26',end:'2026-10-30',first:'full',last:'full',days:5,status:'approved',comment:'Indisponibilité confirmée par l’agence. Aucun débit de droits Atelier Démo.',created:'2026-10-07'},
{id:107,employeeId:7,type:'EXAM',start:'2026-10-26',end:'2026-10-30',first:'full',last:'full',days:5,status:'pending',comment:'Préparation des épreuves de diplôme.',created:'2026-10-13'},
{id:109,employeeId:9,type:'CP',start:'2026-10-28',end:'2026-10-30',first:'full',last:'full',days:3,status:'approved',comment:'',created:'2026-10-06'},
{id:110,employeeId:5,type:'SS',start:'2026-11-02',end:'2026-11-03',first:'full',last:'full',days:2,status:'pending',comment:'Demande personnelle.',created:'2026-10-14'}
],audit:[]};}
