/** Offline simulation only: no signatures, key material, networking, proofs or settlement. */
import {initialState,previewTrade,partialSellCap,SUPPLY} from './curve.mjs';
import {ACTIONS,TRANSITIONS,previewPool} from './pool.mjs';
export const SCENARIOS=Object.freeze({
  pool:{title:'Native pool lifecycle',description:'100 synthetic SOL; threshold clipping, graduation, pool trade round trip and fee claims.',funding:'100000000000'},
  split:{title:'Split and partial sell',description:'0.25 synthetic SOL; curve purchase, two simulated notes and partial sell.',funding:'250000000'}
});
export const RECEIPT_FIELDS=['baseIn','baseOut','quoteIn','quoteOut','unusedBase','unusedQuote','fee','creatorAccrued','platformAccrued','creatorClaim','platformClaim'];
const check=(v,m)=>{if(!v)throw new Error(m);};
const n=BigInt; const text=String;
export const formatUnits=(value,decimals=9)=>{const a=n(value),sign=a<0n?'-':'',d=10n**BigInt(decimals),x=a<0n?-a:a;return sign+(x/d).toLocaleString('en-US')+'.'+text(x%d).padStart(decimals,'0');};
export function newMarket(scenario='pool'){
 check(Object.hasOwn(SCENARIOS,scenario),'Unknown scenario');
 return {scenario,stage:0,state:initialState(),traderLamports:SCENARIOS[scenario].funding,traderTokens:'0',notes:[],history:[]};
}
export function nextAction(m){
 if(m.scenario==='pool')return ACTIONS[m.stage]??null;
 if(m.stage===0)return {operation:'buy',amount:SCENARIOS.split.funding,minimumOutput:'1'};
 if(m.stage===1)return {operation:'split',amount:partialSellCap(m.state,200).amount,minimumOutput:'0'};
 if(m.stage===2)return {operation:'sell',amount:m.notes[0],minimumOutput:'1'};
 return null;
}
export function checkConservation(m){
 const s=m.state;check(n(s.base)+n(m.traderTokens)===SUPPLY,'Token conservation differs');
 check(n(s.quote)+n(s.creatorDue)+n(s.platformDue)+n(s.creatorPaid)+n(s.platformPaid)+n(m.traderLamports)===n(SCENARIOS[m.scenario].funding),'SOL conservation differs');
 check(n(m.traderTokens)>=0n&&n(m.traderLamports)>=0n,'Negative synthetic balance');
 if(m.scenario==='split'&&m.stage>=2)check(m.notes.reduce((a,b)=>a+n(b),0n)===n(m.traderTokens),'Simulated note total differs');
 return true;
}
export function advance(m){
 checkConservation(m);const action=nextAction(m);check(action!==null,'Scenario already completed');const out=structuredClone(m);let receipt=Array(11).fill('0');
 if(action.operation==='split'){
  const a=n(action.amount),b=n(m.traderTokens)-a;check(a>0n&&b>0n,'Invalid split');out.notes=[text(a),text(b)];
 }else{
  const p=m.state.phase==='curve'?previewTrade({state:m.state,feeBps:200,action}):previewPool(m.state,action);receipt=[...p.receipt];out.state=p.state;
  if(action.operation==='buy'||action.operation==='sell'){
   out.traderLamports=text(n(m.traderLamports)-n(receipt[2])+n(receipt[3]));out.traderTokens=text(n(m.traderTokens)-n(receipt[0])+n(receipt[1]));
   if(m.scenario==='split'&&action.operation==='sell')out.notes=[receipt[4],m.notes[1]].filter(x=>n(x)>0n);
  }
 }
 out.stage++;out.history.push({step:out.stage,action,receipt,state:{...out.state},traderLamports:out.traderLamports,traderTokens:out.traderTokens,notes:[...out.notes]});checkConservation(out);return out;
}
export function runScenario(scenario){let m=newMarket(scenario);while(nextAction(m))m=advance(m);return m;}
export function referenceVectors(){return TRANSITIONS.map((t,i)=>({step:i+1,...t}));}
