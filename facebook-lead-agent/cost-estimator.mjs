// Offline arithmetic only. Usage: node cost-estimator.mjs [custom-assumptions.json] [--no-generative]
import {readFileSync} from 'node:fs';
const args=process.argv.slice(2);
const configPath=args.find(arg=>!arg.startsWith('--'));
const config=JSON.parse(readFileSync(configPath||new URL('./cost-assumptions.json',import.meta.url),'utf8'));
const local=config.runtime==='local',noGenerative=args.includes('--no-generative')||config.generativeAssistance===false;
if(config.runtime!==undefined&&!['local','cloud'].includes(config.runtime))throw new Error('runtime must be local or cloud');
const positive=(v,key)=>{if(!Number.isFinite(v)||v<0)throw new Error(`Invalid nonnegative number: ${key}`);return v;};
for(const key of ['groups','intervalHours','days','browserHeadroom','contingency'])positive(config[key],key);
if(config.intervalHours===0)throw new Error('intervalHours must be greater than zero');
for(const section of ['browser','classifier','fallback'])for(const [key,value] of Object.entries(config[section]))if(key!=='model')positive(value,`${section}.${key}`);
const tokens=(count,input,output,rate)=>count*(input*rate.inputPerMillion+output*rate.outputPerMillion)/1e6;
const usd=value=>Number(value.toFixed(2));
const rows=config.scenarios.map(s=>{
  for(const [key,value] of Object.entries(s))if(!['name','proxyEnabled'].includes(key))positive(value,`${s.name}.${key}`);
  const groups=s.groups??config.groups,checks=groups*24/config.intervalHours*config.days;
  const hours=checks*s.minutesPerGroup/60*(1+config.browserHeadroom);
  const browser=local?0:config.browser.baseUsd+Math.max(0,hours-config.browser.includedHours)*config.browser.overagePerHour;
  const classifier=tokens(s.uniquePosts,s.inputPerPost,s.outputPerPost,config.classifier);
  const fallback=noGenerative?0:tokens(s.fallbackCalls,s.fallbackInput,s.fallbackOutput,config.fallback);
  const whatsapp=s.messages*s.illustrativeMessageRate;
  const proxy=!local&&s.proxyEnabled?Math.max(0,s.proxyGb-config.browser.includedProxyGb)*config.browser.proxyPerGb:0;
  const total=browser+classifier+fallback+whatsapp+proxy+s.vmUsd+s.otherUsd;
  return {scenario:s.name,groups,checks,browserHours:usd(hours),browserUsd:usd(browser),classifierUsd:usd(classifier),fallbackUsd:usd(fallback),whatsappIllustrativeUsd:usd(whatsapp),proxyUsd:usd(proxy),vmUsd:s.vmUsd,otherUsd:s.otherUsd,subtotalUsd:usd(total),withContingencyUsd:usd(total*(1+config.contingency))};
});
console.log(`USD estimates. Runtime: ${local?'local laptop (browser hours are workload, not billable cloud usage)':'cloud'}. Classifier: ${config.classifier.model}. Generative allowance: ${noGenerative?'disabled':'included'}. Rates checked ${config.verifiedOn}. Any WhatsApp rates are illustrative. Excludes hardware, electricity, internet, labor, taxes, credit-purchase fees and domain.`);
console.table(rows);
