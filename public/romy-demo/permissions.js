import {leaveAmount,leaveRequestError} from './domain.js';
import {validateManagedAbsence} from './rights.js';


export function actorRole(database,actorId){const person=database.employees.find(item=>item.id===actorId&&item.active);return person?.role||null;}
export function canExportLeaves(database,actorId){return actorRole(database,actorId)==='admin';}
export function canReviewEmployee(database,actorId,employeeId){
  const actor=database.employees.find(item=>item.id===actorId&&item.active),person=database.employees.find(item=>item.id===employeeId);
  if(!actor||!person)return false;
  if(actor.role==='admin')return true;
  return actor.role==='manager'&&actor.id!==person.id&&person.role==='employee'&&Number(person.managerId)===actor.id;
}
export function canReadLeave(database,actorId,request){return !!request&&!!actorRole(database,actorId)&&(request.employeeId===actorId||canReviewEmployee(database,actorId,request.employeeId));}
export function canDecideLeave(database,actorId,request){
  return request?.status==='pending'&&
    database.employees.some(person=>person.id===request.employeeId&&person.role!=='admin')&&
    canReviewEmployee(database,actorId,request.employeeId);
}

export function recordLeaveWithoutApproval(request, actorId) {
  request.status='approved';
  request.recordedAt=new Date().toISOString();
  if(actorId!=null)request.recordedBy=actorId;
}

export function reconcileAdminLeaves(database, today) {
  let changed=false;
  for(const person of database.employees){
    if(person.role!=='admin')continue;
    if(Object.hasOwn(person,'managerId')){
      delete person.managerId;
      changed=true;
    }
    if(!person.active||person.accountOnly)continue;
    for(const request of database.requests){
      if(request.employeeId!==person.id||request.status!=='pending')continue;
      const approvedRequests=database.requests.filter(other=>other.status==='approved');
      if(!(leaveAmount(request)>0)||validateManagedAbsence(person,request,today)||
         leaveRequestError(person,request,approvedRequests,today,{admin:true}))continue;
      recordLeaveWithoutApproval(request);
      changed=true;
    }
  }
  return changed;
}
// Un congé pour événement familial est un droit (C. trav. L3142-1) : seul l'administrateur RH peut le refuser, avec un motif (justificatif, conditions).
export function canRejectLeave(database,actorId,request){return canDecideLeave(database,actorId,request)&&(request.type!=='EXC'||actorRole(database,actorId)==='admin');}
// Le salarié annule ses demandes en attente et ses absences validées qui n'ont pas commencé.
// Les RH décident d’une demande d’annulation de congé commencé.
export function canCancelLeave(database,actorId,request,today){
  const role=actorRole(database,actorId);
  if(!role||!request||!['pending','approved'].includes(request.status)||request.cancellation?.status==='pending')return false;
  if(role==='admin')return true;
  if(request.employeeId!==actorId)return false;
  if(request.status==='pending')return true;
  return request.type!=='MAL'&&typeof today==='string'&&request.start>today;
}
export function canRequestLeaveCancellation(database,actorId,request,today){
  const role=actorRole(database,actorId);
  return !!role&&role!=='admin'&&request?.employeeId===actorId&&request.status==='approved'&&request.type!=='MAL'&&request.start<=today&&request.cancellation?.status!=='pending';
}
export function canDecideLeaveCancellation(database,actorId,request){
  return actorRole(database,actorId)==='admin'&&request?.status==='approved'&&request.cancellation?.status==='pending';
}
export function changeLeaveCancellation(database,actorId,request,today,action,reason){
  const now=new Date().toISOString();
  if(action==='request-cancellation'){
    if(!canRequestLeaveCancellation(database,actorId,request,today))return {error:'Demande d’annulation indisponible.',status:403};
    const explanation=typeof reason==='string'?reason.trim().slice(0,2000):'';
    if(explanation.length<3)return {error:'Expliquez le motif de votre demande d’annulation.',status:400};
    request.cancellation={status:'pending',reason:explanation,requestedAt:now,attempt:(request.cancellation?.attempt||0)+1};
    return null;
  }
  if(!['approve-cancellation','reject-cancellation'].includes(action)||!canDecideLeaveCancellation(database,actorId,request)){
    return {error:'Décision d’annulation indisponible.',status:403};
  }
  const approved=action==='approve-cancellation';
  Object.assign(request.cancellation,{status:approved?'approved':'rejected',decidedAt:now,decidedBy:actorId});
  if(approved)Object.assign(request,{status:'cancelled',cancelledAt:now,cancelledBy:actorId});
  return null;
}
// Nature et commentaire d'une absence, arrêt de travail compris : visibles du salarié, de son valideur et de l'administrateur
// (PME sans service RH). Les collègues ne voient qu'une absence.
export function canSeeLeaveNature(database,actorId,request){
  return canReadLeave(database,actorId,request);
}
// Planning partagé : les dates des collègues sont visibles sans le motif ni les compteurs.
export function sharedLeave(request,today){
  if(request?.status!=='approved'||(today&&request.end<today))return null;
  const {id,employeeId,start,end,first,last,status}=request;
  const startsBeforeToday=today&&start<today;
  return {id,employeeId,start:startsBeforeToday?today:start,end,first:startsBeforeToday?'full':first,last,status};
}
export function visibleLeave(database,actorId,request,today){
  const role=actorRole(database,actorId);
  if(!role||!request)return null;
  if(canSeeLeaveNature(database,actorId,request)){
    if(role==='admin'||request.employeeId===actorId)return request;
    const {cancellation,...detail}=request;
    return detail;
  }
  if(role==='manager')return sharedLeave(request);
  if(!today||!database.employees.some(person=>person.id===request.employeeId&&person.active))return null;
  return sharedLeave(request,today);
}
export const leaveHistoryName=name=>name.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('fr');
export function managerPeople(database,actorId){return database.employees.filter(person=>person.active&&(person.id===actorId||canReviewEmployee(database,actorId,person.id)));}
export function leaveApprover(database,person){
  if(person.role==='admin')return null;
  const admins=database.employees.filter(item=>item.active&&item.role==='admin');
  if(person.role==='manager')return admins[0]||null;
  const individual=database.employees.find(item=>item.id===Number(person.managerId)&&item.active&&['manager','admin'].includes(item.role));
  return individual||admins[0]||null;
}
