/** Fixed synthetic threshold case; no arbitrary funding or public network. */
import {initialState,previewTrade} from './curve.mjs';
export const PROFILE=Object.freeze({name:'Threshold Test',symbol:'TST',amountLamports:'100000000000',feeBps:200});
export const ACTION=Object.freeze({operation:'buy',amount:PROFILE.amountLamports,minimumOutput:'1'});
export const PREVIEW=previewTrade({state:initialState(),feeBps:PROFILE.feeBps,action:ACTION});
export const TRADE=Object.freeze({operation:'buy',version:'1',phase:PREVIEW.state.phase,inputCap:ACTION.amount,acceptedInput:PREVIEW.receipt[2],output:PREVIEW.output,unusedInput:PREVIEW.unusedInput,fee:PREVIEW.receipt[6],base:PREVIEW.state.base,quote:PREVIEW.state.quote,creatorDue:PREVIEW.state.creatorDue,platformDue:PREVIEW.state.platformDue,carry:PREVIEW.state.carry,accountedQuote:PREVIEW.receipt[2]});
