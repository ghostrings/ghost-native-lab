/** Independent bounded local acceptance arithmetic. No signer, RPC, or wallet. */
import {PREVIEW,TRADE,PROFILE} from './threshold.mjs';
import {SUPPLY,canonical,THRESHOLD} from './curve.mjs';
const need=(v,m)=>{if(!v)throw Error('GHOST V59 model: '+m);};
const max=(1n<<64n)-1n,ceil=(n,d)=>(n+d-1n)/d,fee=n=>ceil(n*200n,10000n);
const decimal=x=>{need(typeof x==='string'&&/^(0|[1-9][0-9]{0,19})$/.test(x),'canonical decimal required');const n=BigInt(x);need(n<=max,'u64 overflow');return n;};
const keys=Object.keys(PREVIEW.state).sort().join(',');
export function accounted(s){return String(decimal(s.quote)+decimal(s.creatorDue)+decimal(s.platformDue));}
function state(s){need(s&&Object.keys(s).sort().join(',')===keys&&['ready','pool'].includes(s.phase),'invalid phase/state');const b=decimal(s.base),q=decimal(s.quote),c=decimal(s.creatorDue),p=decimal(s.platformDue),cp=decimal(s.creatorPaid),pp=decimal(s.platformPaid),all=c+p+cp+pp;decimal(s.version);need(b>0n&&b<=SUPPLY&&q>0n&&q+c+p<=max&&Number.isInteger(s.carry)&&s.carry>=0&&s.carry<=9&&c+cp===all*3n/10n&&BigInt(s.carry)===all*3n%10n,'invalid reserves or fee carry');if(s.phase==='ready')need(canonical(s)===canonical(PREVIEW.state),'wrong ready fixture');return s;}
export function previewPool(old,action){state(old);need(action&&Object.keys(action).sort().join(',')==='amount,minimumOutput,operation','invalid action');const cap=decimal(action.amount),min=decimal(action.minimumOutput),b=decimal(old.base),q=decimal(old.quote);let nb=b,nq=q,c=decimal(old.creatorDue),p=decimal(old.platformDue),cp=decimal(old.creatorPaid),pp=decimal(old.platformPaid),carry=BigInt(old.carry),phase=old.phase;let bi=0n,bo=0n,qi=0n,qo=0n,f=0n,cd=0n,pd=0n,cc=0n,pc=0n;
 switch(action.operation){case 'graduate':need(phase==='ready'&&cap===0n&&min===0n,'graduation requires ready');phase='pool';break;case 'buy':need(phase==='pool'&&cap>0n,'pool buy only');qi=cap;f=fee(qi);need(qi>f,'dust');nq=q+qi-f;nb=ceil(b*q,nq);bo=b-nb;need(bo>0n&&bo>=min,'dust or slippage');break;case 'sell':need(phase==='pool'&&cap>0n&&cap<=SUPPLY-b,'pool sell only');bi=cap;nb=b+bi;nq=ceil(b*q,nb);f=fee(q-nq);qo=q-nq-f;need(qo>0n&&qo>=min,'dust or slippage');break;case 'creator_claim':case 'platform_claim':need(phase==='pool'&&cap>0n&&min===0n,'pool fee claim only');if(action.operation==='creator_claim'){need(cap<=c,'creator liability exceeded');c-=cap;cp+=cap;cc=cap;}else{need(cap<=p,'platform liability exceeded');p-=cap;pp+=cap;pc=cap;}qo=cap;break;default:throw Error('GHOST V59 model: unsupported operation');}
 const scaled=3n*f+carry;cd=scaled/10n;pd=f-cd;carry=scaled%10n;c+=cd;p+=pd;
 const next=state({phase,version:String(decimal(old.version)+1n),base:String(nb),quote:String(nq),creatorDue:String(c),platformDue:String(p),carry:Number(carry),creatorPaid:String(cp),platformPaid:String(pp)});
 need(nb*nq>=b*q&&b+bi===nb+bo&&decimal(accounted(old))+qi===decimal(accounted(next))+qo,'conservation or invariant differs');
 return Object.freeze({state:Object.freeze(next),receipt:Object.freeze([bi,bo,qi,qo,0n,0n,f,cd,pd,cc,pc].map(String)),output:String(bo+qo)});
}
const action=(operation,amount,minimumOutput='0')=>Object.freeze({operation,amount,minimumOutput});
const g=action('graduate','0'),gp=previewPool(PREVIEW.state,g);
const buy=action('buy',TRADE.unusedInput,'1'),bp=previewPool(gp.state,buy);
const sell=action('sell',bp.output,'1'),sp=previewPool(bp.state,sell);
const creator=action('creator_claim',sp.state.creatorDue),cp=previewPool(sp.state,creator);
const platform=action('platform_claim',cp.state.platformDue),pp=previewPool(cp.state,platform);
export const ACTIONS=Object.freeze([action('buy',PROFILE.amountLamports,'1'),g,buy,sell,creator,platform]);
export const PREVIEWS=Object.freeze([PREVIEW,gp,bp,sp,cp,pp]);
export const TRANSITIONS=Object.freeze(ACTIONS.map((a,i)=>Object.freeze({action:a,state:PREVIEWS[i].state,receipt:PREVIEWS[i].receipt})));
