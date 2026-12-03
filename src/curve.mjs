/** GHOST curve-only local planning model. Not a transaction planner, proof, or authorization.
 * Integer economics follow the retained V4 host economics.rs. No network or SDK keys. */
export const SUPPLY=1000000000000000n, THRESHOLD=88576623264n, VQUOTE=32307692307n, VBASE=76923076900000n, K=34792899406792899408300000n;
const MAX=(1n<<64n)-1n, BPS=10000n;
export const need=(v,m)=>{if(!v)throw new Error('GHOST curve model: '+m);};
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys.slice().sort().join(',');
export function canonical(x){if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';if(x!==null&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';const s=JSON.stringify(x);need(typeof s==='string','invalid canonical value');return s;}
const num=s=>{need(typeof s==='string'&&/^(0|[1-9][0-9]{0,19})$/.test(s),'canonical decimal required');const n=BigInt(s);need(n<=MAX,'u64 overflow');return n;};
const bounded=n=>{need(n>=0n&&n<=MAX,'u64 overflow');return n;};
const ceil=(n,d)=>(n+d-1n)/d;
export function canonicalBase(q){need(typeof q==='bigint'&&q>=0n&&q<=THRESHOLD,'curve reserve out of range');return ceil(K,VQUOTE+q)-VBASE;}
function tier(t){need([200,300,400].includes(t),'unsupported fee tier');return BigInt(t);}
const stateKeys=['phase','version','base','quote','creatorDue','platformDue','carry','creatorPaid','platformPaid'];
export function initialState(){return Object.freeze({phase:'curve',version:'0',base:String(SUPPLY),quote:'0',creatorDue:'0',platformDue:'0',carry:0,creatorPaid:'0',platformPaid:'0'});}
export function checkedState(x){
 need(exact(x,stateKeys),'unexpected state fields');need(['curve','ready'].includes(x.phase),'curve or ready only');
 const v=num(x.version),b=num(x.base),q=num(x.quote),c=num(x.creatorDue),p=num(x.platformDue),t=c+p;
 need(x.creatorPaid==='0'&&x.platformPaid==='0','fee claims outside this planning suite');
 need(Number.isInteger(x.carry)&&x.carry>=0&&x.carry<=9&&c===t*3n/10n&&BigInt(x.carry)===t*3n%10n,'fee split differs');
 need(b===canonicalBase(q)&&(x.phase==='ready'?q===THRESHOLD:q<THRESHOLD),'curve state invariant');bounded(q+t);
 if(v===0n)need(canonical(x)===canonical(initialState()),'invalid initial state');
 return Object.freeze({...x});
}
export function previewTrade({state,feeBps,action}){
 const s=checkedState(state),t=tier(feeBps);need(s.phase==='curve','ready requires separate reviewed graduation; no trade');
 need(exact(action,['operation','amount','minimumOutput'])&&['buy','sell'].includes(action.operation),'invalid trade action');
 const cap=num(action.amount),min=num(action.minimumOutput);need(cap>0n,'dust');
 const ob=num(s.base),oq=num(s.quote),oc=num(s.creatorDue),op=num(s.platformDue);let b=ob,q=oq;
 let bi=0n,bo=0n,qi=0n,qo=0n,ub=0n,uq=0n,f=0n;
 if(action.operation==='buy'){
  const maxGross=ceil((THRESHOLD-q)*BPS,BPS-t);qi=cap<maxGross?cap:maxGross;f=ceil(qi*t,BPS);need(qi>f,'dust');q+=qi-f;b=canonicalBase(q);bo=ob-b;uq=cap-qi;need(bo>0n&&bo>=min,'dust or minimum output');
 }else{
  need(cap<=SUPPLY-ob,'insufficient outstanding base');let lo=0n,hi=q;
  while(lo<hi){const mid=(lo+hi+1n)/2n;if(canonicalBase(q-mid)-ob<=cap)lo=mid;else hi=mid-1n;}
  q-=lo;b=canonicalBase(q);bi=b-ob;f=ceil(lo*t,BPS);need(lo>f&&bi>0n,'dust');qo=lo-f;ub=cap-bi;need(qo>=min,'minimum output');
 }
 const scaled=f*3n+BigInt(s.carry),cd=scaled/10n,pd=f-cd,c=bounded(oc+cd),p=bounded(op+pd);
 const next=checkedState({phase:q===THRESHOLD?'ready':'curve',version:String(bounded(num(s.version)+1n)),base:String(b),quote:String(q),creatorDue:String(c),platformDue:String(p),carry:Number(scaled%10n),creatorPaid:'0',platformPaid:'0'});
 need(ob+bi===b+bo&&oq+oc+op+qi===q+c+p+qo,'asset conservation differs');
 need(action.operation==='buy'?qi+uq===cap:bi+ub===cap,'input or change differs');
 const receipt=[bi,bo,qi,qo,ub,uq,f,cd,pd,0n,0n].map(String);
 return Object.freeze({state:next,receipt:Object.freeze(receipt),output:String(bo+qo),unusedInput:String(ub+uq),partialFill:ub+uq>0n});
}
export function partialSellCap(state,feeBps){
 const s=checkedState(state),available=SUPPLY-num(s.base);need(available>100n,'no nontrivial partial-sell scenario');
 const mid=available/2n;
 for(let i=0n;i<64n;i++){
  const cap=mid+i;if(cap>=available)break;const action={operation:'sell',amount:String(cap),minimumOutput:'1'};
  try{const p=previewTrade({state:s,feeBps,action});if(p.partialFill&&BigInt(p.receipt[0])>0n)return action;}catch{}
 }
 throw Error('GHOST curve model: no partial rounding vector found');
}
