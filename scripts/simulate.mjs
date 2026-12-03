import {runScenario,formatUnits,checkConservation} from '../src/demo.mjs';
const args=process.argv.slice(2), options=args.filter(x=>x.startsWith('--')), names=args.filter(x=>!x.startsWith('--'));
const scenario=names[0]??'all';
if (names.length>1 || options.some(x=>x!=='--json') || !['all','pool','split'].includes(scenario)) {
  console.error('Usage: npm run demo -- [all|pool|split] [--json]');
  process.exitCode=1;
} else {
  const results=Object.fromEntries((scenario==='all'?['pool','split']:[scenario]).map(name=>[name,runScenario(name)]));
  if (options.includes('--json')) console.log(JSON.stringify({scope:'OFFLINE_SYNTHETIC_SIMULATION_ONLY',production:'BLOCKED',results},null,2));
  else for(const [name,m] of Object.entries(results)) {
    console.log(`\n${name.toUpperCase()} | ${m.stage} steps | ${m.state.phase}`);
    console.log(`Principal: ${formatUnits(m.state.quote)} SOL`);
    console.log(`Trader: ${formatUnits(m.traderLamports)} SOL / ${formatUnits(m.traderTokens,6)} tokens`);
    console.log(`Creator paid: ${formatUnits(m.state.creatorPaid)} SOL | Platform paid: ${formatUnits(m.state.platformPaid)} SOL`);
    console.log(`Outstanding: ${formatUnits(BigInt(m.state.creatorDue)+BigInt(m.state.platformDue))} SOL`);
    console.log(`Conservation: ${checkConservation(m)?'matched':'differs'} | Synthetic only`);
  }
}
