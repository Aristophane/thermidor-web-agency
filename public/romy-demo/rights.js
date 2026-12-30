import {parseDate,isoDate,balances,leaveUnit,leavePeriodError,usesHourlyRtt} from './domain.js';

export function defaultRightsRules(){return [newRightsRule('rtt','rtt-default'),newRightsRule('seniority','seniority-default')];}
export function commonSeniorityRule(rules){
  const saved=rules.find(rule=>rule.kind==='seniority'&&rule.common)
    ||rules.find(rule=>rule.kind==='seniority'&&rule.active)
    ||rules.find(rule=>rule.kind==='seniority')
    ||{...newRightsRule('seniority','seniority-default'),openEnded:true,periodEnd:null};
  return {...saved,common:true,name:'Barème commun d’ancienneté',regime:'all',prorateRatio:false,carryover:false,selectionMode:'all',employeeIds:[]};
}
export function newRightsRule(kind,id=`${kind}-${Date.now()}`){return {id,kind,name:kind==='rtt'?'RTT / repos à définir':'Ancienneté à définir',active:false,openEnded:false,selectionMode:'manual',periodStart:'2026-01-01',periodEnd:'2026-12-31',unit:'ouvres',regime:'all',includeReduced:false,employeeIds:[],annualDays:12,acquisition:'annual',proratePresence:false,prorateRatio:false,rounding:'halfUp',allowHalfDays:true,carryover:false,carryoverUntil:'2027-03-31',reference:'application',referenceDate:'2026-01-01',tiers:[{years:5,days:1},{years:10,days:2},{years:15,days:3}],revision:0};}
function validRightsDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(parseDate(s).getTime())&&isoDate(parseDate(s))===s;}
function rightsDayNumber(s){const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/86400000;}
function rightsSpan(start,end){return end<start?0:rightsDayNumber(end)-rightsDayNumber(start)+1;}
const rightsMax=(...dates)=>dates.filter(Boolean).sort().at(-1);
const rightsMin=(...dates)=>dates.filter(Boolean).sort()[0];
export function seniorityYears(start,asOf){if(!validRightsDate(start)||!validRightsDate(asOf)||start>asOf)return 0;const a=parseDate(start),b=parseDate(asOf);let result=b.getFullYear()-a.getFullYear();if(b.getMonth()<a.getMonth()||(b.getMonth()===a.getMonth()&&b.getDate()<a.getDate()))result--;return Math.max(0,result);}
export function validateRightsRule(rule){
  const errors=[],firstPeriod=rightsPeriod(rule,rule.periodStart);
  if(!['rtt','seniority'].includes(rule.kind))errors.push('Type de droit inconnu.');
  if(!String(rule.name||'').trim())errors.push('Donnez un nom au profil.');
  if(!validRightsDate(rule.periodStart)||(!rule.openEnded&&(!validRightsDate(rule.periodEnd)||rule.periodStart>rule.periodEnd)))errors.push('Renseignez une période de droits cohérente.');
  if(rule.carryover&&(!validRightsDate(rule.carryoverUntil)||rule.carryoverUntil<firstPeriod.end))errors.push('La date limite de report doit être postérieure à la fin de période.');
  if(!['ouvres','ouvrables'].includes(rule.unit))errors.push('Choisissez une unité de décompte.');
  if(!['all','heures','forfait'].includes(rule.regime))errors.push('Choisissez une population.');
  if(!['exact','halfUp','halfDown','dayUp'].includes(rule.rounding))errors.push('Choisissez une règle d’arrondi.');
  if(rule.kind==='rtt'){
    if(!Number.isFinite(rule.annualDays)||rule.annualDays<0||rule.annualDays>366)errors.push('Le volume annuel doit être compris entre 0 et 366 jours.');
    if(!['annual','monthly'].includes(rule.acquisition))errors.push('Choisissez un rythme d’acquisition.');
  }else{
    if(!Array.isArray(rule.tiers)||!rule.tiers.length)errors.push('Ajoutez au moins un palier d’ancienneté.');
    const years=new Set();let previous=-1;
    for(const tier of rule.tiers||[]){
      if(!Number.isInteger(tier.years)||tier.years<0||!Number.isFinite(tier.days)||tier.days<0||tier.days>366)errors.push('Chaque palier demande un nombre entier d’années positif ou nul et un nombre de jours valide.');
      if(years.has(tier.years))errors.push('Deux paliers ne peuvent pas avoir le même seuil d’années.');
      years.add(tier.years);
      if(tier.years<=previous)errors.push('Classez les paliers par ancienneté croissante.');
      previous=tier.years;
    }
    if(!['application','fixed'].includes(rule.reference))errors.push('Choisissez la date d’évaluation de l’ancienneté.');
    if(rule.reference==='fixed'&&(!validRightsDate(rule.referenceDate)||rule.referenceDate<firstPeriod.start||rule.referenceDate>firstPeriod.end))errors.push(rule.openEnded?'La date d’évaluation doit appartenir à la première période annuelle.':'La date d’évaluation doit appartenir à la période de droits.');
  }
  return [...new Set(errors)];
}
function rightsRounded(value,method){const n=Math.max(0,value);if(method==='halfUp')return Math.ceil((n-1e-9)*2)/2;if(method==='halfDown')return Math.floor((n+1e-9)*2)/2;if(method==='dayUp')return Math.ceil(n-1e-9);return Math.round(n*100)/100;}
export function calculateRights(rule,employee,asOf='2026-10-16'){
  const period=rightsPeriod(rule,asOf),errors=validateRightsRule(rule);if(errors.length)return {eligible:false,target:0,reason:errors[0],errors};
  if(rightsSpan(period.start,period.end)>366)return {eligible:false,target:0,reason:'La période d’un profil annuel ne peut pas dépasser 366 jours'};
  if(!rule.active)return {eligible:false,target:0,reason:'Profil désactivé'};
  if(employee.external)return {eligible:false,target:0,reason:'Droits gérés par l’employeur tiers'};
  if(!employee.active)return {eligible:false,target:0,reason:'Salarié inactif'};
  if(rule.regime!=='all'&&(employee.regime||'heures')!==rule.regime)return {eligible:false,target:0,reason:'Régime de travail hors périmètre'};
  if(rule.kind==='rtt'&&Number(employee.ratio??100)<100&&!rule.includeReduced)return {eligible:false,target:0,reason:'Quotité réduite non incluse dans ce profil'};
  if(!validRightsDate(employee.start)||!validRightsDate(asOf))return {eligible:false,target:0,reason:'Date d’entrée ou date de calcul manquante'};
  if(employee.end&&!validRightsDate(employee.end))return {eligible:false,target:0,reason:'Date de fin de contrat invalide'};
  if(rule.prorateRatio&&(!Number.isFinite(Number(employee.ratio))||Number(employee.ratio)<=0||Number(employee.ratio)>100))return {eligible:false,target:0,reason:'Quotité de travail invalide'};
  if(rule.kind==='seniority'&&employee.seniorityDate&&(!validRightsDate(employee.seniorityDate)||employee.seniorityDate>employee.start))return {eligible:false,target:0,reason:'La date de référence d’ancienneté doit être valide et antérieure ou égale à la date d’entrée'};
  if(employee.start>asOf||employee.start>period.end||(employee.end&&employee.end<period.start))return {eligible:false,target:0,reason:'Hors période de présence'};
  if(asOf<period.start||asOf>period.end)return {eligible:false,target:0,reason:'La période de droits ne contient pas la date de calcul'};
  const presenceStart=rightsMax(period.start,employee.start),presenceEnd=rightsMin(period.end,employee.end||period.end);
  let nominal=rule.annualDays,years=null,tier=null,referenceDate=null;
  if(rule.kind==='seniority'){referenceDate=rule.reference==='fixed'?(rule.openEnded?rightsShiftYear(rule.referenceDate,parseDate(period.start).getFullYear()-parseDate(rule.periodStart).getFullYear()):rule.referenceDate):asOf;if(referenceDate>asOf)return {eligible:false,target:0,reason:'Date d’évaluation pas encore atteinte'};if(employee.start>referenceDate||(employee.end&&employee.end<referenceDate))return {eligible:false,target:0,reason:'Absence de contrat à la date d’évaluation'};years=seniorityYears(employee.seniorityDate||employee.start,referenceDate);tier=[...rule.tiers].reverse().find(t=>years>=t.years);nominal=tier?.days||0;}
  let fraction=1,formula='Attribution annuelle';
  if(rule.kind==='rtt'&&rule.acquisition==='monthly'){
    fraction=0;let cursor=parseDate(period.start);cursor.setDate(1);const end=parseDate(period.end);while(cursor<=end){const monthStart=isoDate(cursor),monthEnd=isoDate(new Date(cursor.getFullYear(),cursor.getMonth()+1,0,12));const sliceStart=rightsMax(monthStart,period.start),sliceEnd=rightsMin(monthEnd,period.end);if(sliceEnd<asOf){const divisor=rightsSpan(monthStart,monthEnd);const a=rule.proratePresence?rightsMax(sliceStart,presenceStart):sliceStart,b=rule.proratePresence?rightsMin(sliceEnd,presenceEnd):sliceEnd;if(b>=a&&!(employee.start>b||employee.end&&employee.end<a))fraction+=rightsSpan(a,b)/divisor/12;}cursor.setMonth(cursor.getMonth()+1);}formula='Acquisition au terme de chaque mois civil écoulé';
  }else if(rule.proratePresence){fraction=rightsSpan(presenceStart,presenceEnd)/rightsSpan(period.start,period.end);formula='Attribution annuelle proratisée aux dates de présence';}
  const ratio=rule.prorateRatio?Number(employee.ratio??100)/100:1;
  const target=rightsRounded(nominal*fraction*ratio,rule.rounding);
  return {eligible:true,target,nominal,years,tier,referenceDate,fraction,ratio,formula,reason:rule.kind==='seniority'?`${years} an${years>1?'s':''} · ${tier?'palier de '+tier.years+' ans':'aucun palier atteint'}`:formula};
}
export function rightsPreview(rule,employees,requests,asOf='2026-10-16'){
  const period=rightsPeriod(rule,asOf),ids=new Set(rule.employeeIds||[]);return employees.filter(e=>e.active).map(e=>{const calc=calculateRights(rule,e,asOf),selected=rule.common?calc.eligible:ids.has(e.id),counter=rule.kind==='rtt'?'rtt':'seniority',balance=balances(e,requests,asOf)[counter],current=Number(e[counter]||0),delta=calc.target-current;let conflict='';
    if(selected&&calc.eligible){const oldMeta=e.rightsMetadata?.[counter],invalidRequest=requests.find(r=>r.employeeId===e.id&&r.unit!=='heures'&&['pending','approved'].includes(r.status)&&(r.status==='pending'||r.end>=asOf)&&((rule.kind==='rtt'&&r.type==='RTT')||(rule.kind==='seniority'&&r.type==='SEN'))&&(r.start<period.start||r.end>(period.carryoverUntil||period.end)));if(invalidRequest)conflict='Une demande existante dépasse les dates de prise de ce profil.';else if(oldMeta&&(oldMeta.periodStart!==period.start||oldMeta.periodEnd!==period.end))conflict='Autre période déjà créditée : une clôture ou une reprise est nécessaire.';else if(balance.unit!==rule.unit&&(current||balance.used||balance.future||balance.pending))conflict='Unité différente du compteur existant : conversion RH nécessaire.';else if(calc.target<balance.used+balance.future+balance.pending-1e-9)conflict='Le droit calculé ne couvre pas les jours pris, réservés et en attente.';else if(!rule.allowHalfDays&&requests.some(r=>r.employeeId===e.id&&r.unit!=='heures'&&['pending','approved'].includes(r.status)&&((rule.kind==='rtt'&&r.type==='RTT')||(rule.kind==='seniority'&&r.type==='SEN'))&&(r.days%1!==0||r.first==='pm'||r.last==='am')))conflict='Des demi-journées existent déjà sur ce compteur.';}
    const applied=e.rightsMetadata?.[counter],assignedId=e[rule.kind==='rtt'?'rttRuleId':'seniorityRuleId'];
    return {employeeId:e.id,name:`${e.first} ${e.last}`,selected,...calc,current,currentUnit:balance.unit,appliedProfile:applied?.name||(assignedId?'Profil affecté, sans crédit appliqué':'Reprise manuelle'),appliedRuleId:applied?.ruleId||assignedId||null,transfer:!!(applied?.ruleId||assignedId)&&(applied?.ruleId||assignedId)!==rule.id,delta:selected&&calc.eligible?Math.round(delta*100)/100:0,availableAfter:calc.target-balance.used-balance.future,conflict,used:balance.used,reserved:balance.future,pending:balance.pending};});
}
export function rightsMetadataForRule(rule,result,asOf){const period=rightsPeriod(rule,asOf);return {ruleId:rule.id,ruleRevision:rule.revision,name:rule.name,unit:rule.unit,profileNoEnd:!!rule.openEnded,periodStart:period.start,periodEnd:period.end,carryoverUntil:period.carryoverUntil,allowHalfDays:rule.allowHalfDays,asOf,referenceDate:result.referenceDate};}

export function initializeAnnualRightsRules(database){
  if(database.annualRightsRulesInitialized)return false;
  const rules=database.rightsRules||[];
  const common=commonSeniorityRule(rules);
  database.rightsRules=rules.filter(rule=>rule.id!==common.id).concat(common).map(rule=>{
    if(rule.kind==='seniority'&&!rule.common||rule.openEnded||!validRightsDate(rule.periodStart))return rule;
    const annual={...rule,openEnded:true,periodEnd:null};
    return rightsPeriod(annual,rule.periodStart).end===rule.periodEnd?annual:rule;
  });
  database.annualRightsRulesInitialized=true;
  return true;
}

export function renewManagedRights(database,asOf,employees=database.employees){
  const rules=database.rightsRules||[];
  const seniority=commonSeniorityRule(rules);
  const rttRules=rules.filter(rule=>rule.kind==='rtt');
  let changed=false;
  for(const person of employees){
    if(!person.active||person.external||person.accountOnly||person.start>asOf||(person.end&&person.end<asOf))continue;
    const assigned=person.rttRuleId||person.rightsMetadata?.rtt?.ruleId;
    const rtt=usesHourlyRtt(person)?null:assigned?rttRules.find(rule=>rule.id===assigned)
      :rttRules.find(rule=>rule.active&&rule.employeeIds?.includes(person.id));
    for(const rule of [seniority,rtt]){
      if(!rule?.active)continue;
      const counter=rule.kind;
      const previous=person.rightsMetadata?.[counter];
      if(rule.common&&previous?.carryoverUntil){
        previous.carryoverUntil=null;
        changed=true;
      }
      const period=rightsPeriod(rule,asOf);
      if(asOf<period.start||asOf>period.end||previous?.periodStart>period.start)continue;
      const samePeriod=previous?.periodStart===period.start;
      const monthly=counter==='rtt'&&rule.acquisition==='monthly';
      if(samePeriod&&(!monthly||previous.ruleRevision!==rule.revision||previous.unit!==rule.unit))continue;
      const calculationDate=counter==='seniority'&&rule.reference!=='fixed'?rightsMax(period.start,person.start):asOf;
      const result=calculateRights(rule,person,calculationDate);
      if(!result.eligible||samePeriod&&result.target<=Number(person[counter]||0))continue;

      if(previous?.periodStart&&!samePeriod){
        person.rightsHistory ||= {};
        person.rightsHistory[counter] ||= {};
        person.rightsHistory[counter][previous.periodStart]={
          start:previous.periodStart,end:previous.periodEnd,unit:previous.unit,
          credited:person[counter],recorded:person[counter+'Used']
        };
        person[counter+'Used']=0;
      }
      const takingOver=!previous&&(Number(person[counter]||0)>0||Number(person[counter+'Used']||0)>0);
      if(!takingOver)person[counter]=result.target;
      const metadata=rightsMetadataForRule(rule,result,calculationDate);
      const unit=takingOver?leaveUnit(person,counter==='rtt'?'RTT':'SEN'):metadata.unit;
      person.rightsMetadata={...person.rightsMetadata,[counter]:{...metadata,unit,carryoverUntil:null}};
      person[counter+'RuleId']=rule.id;
      changed=true;
    }
  }
  return changed;
}

export function applyRightsRule(database,ruleId,asOf='2026-10-16',actor='Administration RH'){
  const rule=database.rightsRules?.find(r=>r.id===ruleId);if(!rule)return {ok:false,errors:['Profil introuvable.']};const errors=validateRightsRule(rule);if(!rule.active)errors.push('Activez le profil avant de l’appliquer.');const period=rightsPeriod(rule,asOf);if(asOf<period.start||asOf>period.end)errors.push('L’application exige une période contenant la date de calcul.');const rows=rightsPreview(rule,database.employees,database.requests,asOf),selected=rows.filter(r=>r.selected);if(!selected.length)errors.push('Affectez au moins un salarié au profil.');selected.forEach(row=>{if(!row.eligible)errors.push(`${row.name} : ${row.reason}`);if(row.conflict)errors.push(`${row.name} : ${row.conflict}`);});if(errors.length)return {ok:false,errors:[...new Set(errors)],rows};
  const counter=rule.kind==='rtt'?'rtt':'seniority',key=rule.kind==='rtt'?'rttRuleId':'seniorityRuleId',changes=[];for(const row of selected){const employee=database.employees.find(e=>e.id===row.employeeId);const metadata=rightsMetadataForRule(rule,row,asOf);const previous=employee.rightsMetadata?.[counter],otherProfiles=database.rightsRules.filter(other=>other.kind===rule.kind&&other.id!==rule.id&&(other.employeeIds||[]).includes(employee.id));if(row.delta===0&&JSON.stringify(previous)===JSON.stringify(metadata)&&employee[key]===rule.id&&!otherProfiles.length)continue;employee[counter]=row.target;employee.rightsMetadata={...employee.rightsMetadata,[counter]:metadata};employee[key]=rule.id;for(const other of otherProfiles){other.employeeIds=other.employeeIds.filter(id=>id!==employee.id);other.selectionMode='manual';}changes.push({employeeId:employee.id,before:row.current,after:row.target,delta:row.delta,previousProfile:row.appliedProfile});}
  if(changes.length){database.rightsApplications ||= [];database.rightsApplications.unshift({ruleId,ruleName:rule.name,revision:rule.revision,counter,asOf,actor,at:new Date().toISOString(),changes});}
  return {ok:true,changes,rows};
}
export function validateManagedAbsence(employee,request,asOf=request.start){
  const periodError=leavePeriodError(employee,request,asOf);
  if(periodError)return periodError;
  if(request.type==='CP')return '';
  if(request.unit==='heures')return '';
  const counter=request.type==='RTT'?'rtt':request.type==='SEN'?'seniority':null,meta=counter&&employee.rightsMetadata?.[counter];
  if(!meta)return '';
  if(request.start<meta.periodStart||request.end>(meta.carryoverUntil||meta.periodEnd))return 'Cette absence est hors de la période de prise autorisée pour ce compteur.';
  if(!meta.allowHalfDays&&(request.first==='pm'||request.last==='am'))return 'Ce profil autorise uniquement les journées entières.';
  if(request.unit&&request.unit!==leaveUnit(employee,request.type))return 'L’unité du compteur a changé. Recalculez la demande avant décision.';
  return '';
}

function rightsShiftYear(date,offset){const d=parseDate(date),year=d.getFullYear()+offset,day=Math.min(d.getDate(),new Date(year,d.getMonth()+1,0,12).getDate());return isoDate(new Date(year,d.getMonth(),day,12));}
export function rightsPeriod(rule,asOf='2026-10-16'){
  if(!rule.openEnded||!validRightsDate(rule.periodStart))return {start:rule.periodStart,end:rule.periodEnd,carryoverUntil:rule.carryover?rule.carryoverUntil:null};
  let offset=validRightsDate(asOf)?Math.max(0,parseDate(asOf).getFullYear()-parseDate(rule.periodStart).getFullYear()):0;
  if(offset&&rightsShiftYear(rule.periodStart,offset)>asOf)offset--;
  const start=rightsShiftYear(rule.periodStart,offset),endDate=parseDate(rightsShiftYear(rule.periodStart,offset+1));endDate.setDate(endDate.getDate()-1);
  return {start,end:isoDate(endDate),carryoverUntil:rule.carryover&&validRightsDate(rule.carryoverUntil)?rightsShiftYear(rule.carryoverUntil,offset):null};
}
export function allEligibleEmployeeIds(rule,employees,asOf='2026-10-16'){return employees.filter(person=>calculateRights({...rule,active:true},person,asOf).eligible).map(person=>person.id);}
export function rightsSelectionMode(rule,employees,asOf='2026-10-16'){
  if(rule.selectionMode!=='all')return 'manual';const eligible=allEligibleEmployeeIds(rule,employees,asOf),selected=new Set(rule.employeeIds||[]);
  return eligible.length===selected.size&&eligible.every(id=>selected.has(id))?'all':'manual';
}
