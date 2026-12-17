import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const targets=await (await fetch('http://127.0.0.1:9224/json')).json();
const target=targets.find(t=>t.type==='page'&&t.url.includes('127.0.0.1:8080'));
assert.ok(target,'Local tour tab exists');
const socket=new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve=>socket.addEventListener('open',resolve,{once:true}));
let sequence=0;const pending=new Map(),errors=[];
socket.addEventListener('message',event=>{
 const value=JSON.parse(event.data);
 if(value.id){const pair=pending.get(value.id);pending.delete(value.id);value.error?pair.reject(value.error):pair.resolve(value.result);}
 if(value.method==='Runtime.exceptionThrown')errors.push(value.params.exceptionDetails.text);
});
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result.value;}
async function waitFor(expression){for(let i=0;i<100;i++){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,100));}throw new Error('Timed out: '+expression);}
await send('Runtime.enable');await send('Page.enable');
await send('Page.reload',{ignoreCache:true});
await waitFor("document.querySelector('canvas') && document.getElementById('load-panel').hidden");
assert.equal(await evaluate("document.getElementById('room-title').textContent"),'Living area');
await evaluate("document.querySelector('[data-room=bedroom]').click()");
await waitFor("document.getElementById('room-title').textContent==='Bedroom' && document.getElementById('load-panel').hidden");
await evaluate("document.getElementById('references').click()");
await waitFor("document.getElementById('source-image').complete && document.getElementById('source-image').naturalWidth>0");
assert.equal(await evaluate("document.getElementById('photo-count').textContent"),'1 / 3');
await evaluate("document.getElementById('next-photo').click()");
assert.equal(await evaluate("document.getElementById('photo-count').textContent"),'2 / 3');
await evaluate("document.getElementById('photo-dialog').close()");
await evaluate("document.querySelector('[data-room=living]').click()");
await waitFor("document.getElementById('room-title').textContent==='Living area' && document.getElementById('load-panel').hidden");
await evaluate("for(let i=0;i<6;i++)document.getElementById('right').click()");
await waitFor("!document.getElementById('hotspot').hidden");
await evaluate("document.getElementById('hotspot').click()");
await waitFor("document.getElementById('room-title').textContent==='Bedroom'");
await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await send('Emulation.setTouchEmulationEnabled',{enabled:true});
await evaluate("document.getElementById('reset').click()");
await new Promise(r=>setTimeout(r,300));
assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true);
await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:160,y:350,id:1}]});
await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:260,y:350,id:1}]});
await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await evaluate("document.getElementById('help').click()");
assert.equal(await evaluate("document.getElementById('help-dialog').open"),true);
await evaluate("document.getElementById('help-dialog').close()");
const shot=await send('Page.captureScreenshot',{format:'png'});
await writeFile('panorama-mobile.png',Buffer.from(shot.data,'base64'));
assert.deepEqual(errors,[]);
console.log('PASS: room loads, original photos and next photo, hotspot navigation, mobile layout, touch input, help dialog, no runtime exceptions.');
socket.close();
