// Runs against the isolated headless review browser on port 9223.
// Uses synthetic object results; makes no provider API calls.
import assert from "node:assert/strict";
const tabs = await (await fetch("http://127.0.0.1:9223/json/list")).json();
const ws = new WebSocket(tabs.find(tab => tab.type === "page").webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener("open", resolve, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener("message", event => { const message = JSON.parse(event.data); if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } });
const send = (method, params = {}) => new Promise(resolve => { const key = ++id; pending.set(key, resolve); ws.send(JSON.stringify({ id: key, method, params })); });
const evaluate = async expression => {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.result?.exceptionDetails) throw new Error("Browser evaluation failed: " + result.result.exceptionDetails.text);
  return result.result?.result?.value;
};
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
try {
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: process.env.CHECK_BASE_URL || "http://localhost:3000" }); await pause(2500);
  await evaluate(`(() => {
    window.__requests = [];
    const originalFetch = window.fetch;
    window.fetch = async (url, options) => {
      if (url === '/api/recognize') {
        const input = JSON.parse(options.body); const photo = new Image(); photo.src = input.image; await photo.decode();
        window.__requests.push({width:photo.width,height:photo.height});
        return new Response(JSON.stringify({objects:[{english:'Remote control',sinhala:'දුරස්ථ පාලකය',tamil:'தொலை இயக்கி',category:'Electronics',certainty:'high',description:'A handheld controller with buttons.',details:{english:'Used to control a device from a distance.',sinhala:'දුර සිට උපකරණයක් පාලනය කිරීමට භාවිත වේ.',tamil:'தொலைவிலிருந்து சாதனத்தைக் கட்டுப்படுத்தப் பயன்படுகிறது.'},box_2d:[100,100,900,900]}],note:''}), {status:200,headers:{'Content-Type':'application/json'}});
      }
      return originalFetch(url,options);
    };
    return true;
  })()`);
  await evaluate(`(async () => {
    const canvas=document.createElement('canvas');canvas.width=800;canvas.height=600;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#c8c8c8';ctx.fillRect(0,0,800,600);
    const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
    const input=document.querySelector('input[type=file]');const transfer=new DataTransfer();transfer.items.add(new File([blob],'test.png',{type:'image/png'}));input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
  })()`); await pause(1800);
  assert.equal((await evaluate("window.__requests")).length, 0);
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Scan this object')).click()"); await pause(1800);
  assert.equal(await evaluate("document.querySelectorAll('.translation .speak-button').length"), 3);
  assert.equal(await evaluate("!!document.querySelector('.object-details')"), true);
  await evaluate("document.querySelector('.object-details').open=true; [...document.querySelectorAll('button')].find(b=>b.textContent.includes('Choose object')).click()");
  await pause(300);
  assert.equal(await evaluate("!!document.querySelector('.focus-selection')"), true);
  await evaluate("[...document.querySelectorAll('.focus-modal button')].find(b=>b.textContent.includes('Use selection')).click()");
  await pause(1800);
  assert.equal((await evaluate("window.__requests")).length, 1);
  await evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Scan this object')).click()"); await pause(1800);
  const requests = await evaluate("window.__requests");
  assert.equal(requests.length, 2);
  assert.ok(requests[1].width < requests[0].width && requests[1].height < requests[0].height);
  await evaluate("document.querySelector('[aria-label=\"Text scan\"]').click()"); await pause(700);
  assert.equal(await evaluate("!!document.querySelector('.text-scanner') && !!document.querySelector('.text-submit')"), true);
  await evaluate(`(() => {
    const oldFetch=window.fetch;
    window.fetch=async(url,options)=>url==='/api/text-scan' ? new Response(JSON.stringify({originalText:'HELLO WORLD',detectedLanguage:'English',english:'HELLO WORLD',sinhala:'ආයුබෝවන්',tamil:'வணக்கம்',note:''}),{status:200,headers:{'Content-Type':'application/json'}}) : oldFetch(url,options);
  })()`);
  await evaluate(`(async()=>{
    const canvas=document.createElement('canvas');canvas.width=400;canvas.height=200;
    const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));
    const input=document.querySelector('.text-scanner input[type=file]');const transfer=new DataTransfer();transfer.items.add(new File([blob],'text.png',{type:'image/png'}));input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
  })()`); await pause(500);
  await evaluate("document.querySelector('.text-submit button').click()"); await pause(700);
  assert.equal(await evaluate("document.querySelectorAll('.result-language-tabs [role=tab]').length"),4);
  assert.match(await evaluate("document.querySelector('.selected-text p').textContent"),/HELLO/);
  await evaluate("document.getElementById('text-tab-2').click()"); await pause(200);
  assert.equal(await evaluate("document.querySelector('.selected-text p').lang"),"si");
  assert.match(await evaluate("document.querySelector('.selected-text p').textContent"),/[\u0D80-\u0DFF]/);
  await evaluate(`(() => {
    window.fetch = (url, options) => new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError'))));
    document.querySelector('.text-submit .primary-button').click();
  })()`); await pause(250);
  await evaluate("[...document.querySelectorAll('.text-scanner button')].find(b=>b.textContent.includes('Cancel scan')).click()"); await pause(250);
  assert.match(await evaluate("document.querySelector('.text-scanner [role=alert]').textContent"), /Scan stopped/);
  await evaluate("[...document.querySelectorAll('.text-scanner button')].find(b=>b.textContent.includes('Clear photo')).click()"); await pause(250);
  assert.equal(await evaluate("document.querySelector('.text-submit .primary-button').disabled"), true);
  await evaluate("document.querySelector('[aria-label=Discover]').click()"); await pause(250);
  await evaluate(`(() => {
    window.__cameraStopped = false;
    navigator.mediaDevices.getUserMedia = () => new Promise(resolve => { window.__resolveCamera = () => resolve({getTracks:()=>[{stop:()=>window.__cameraStopped=true}]}); });
    [...document.querySelectorAll('button')].find(b=>b.textContent.includes('Open camera')).click();
  })()`); await pause(250);
  await evaluate("document.querySelector('[aria-label=\"Text scan\"]').click()"); await pause(250);
  await evaluate("window.__resolveCamera()"); await pause(250);
  assert.equal(await evaluate("window.__cameraStopped"), true);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 1000, deviceScaleFactor: 1, mobile: true }); await pause(300);
  const dimensions = await evaluate("({viewport:innerWidth,content:document.documentElement.scrollWidth})");
  assert.equal(dimensions.viewport, dimensions.content);
  assert.ok(await evaluate("parseFloat(getComputedStyle(document.querySelector('.sidebar .nav-item')).fontSize)>0"));
  console.log(JSON.stringify({ previewBeforeScan: true, speechControls: 3, detailsPanel: true, selectedCropSent: true, separateTextSection: true, translationTabs: 4, cancelTextScan: true, clearTextPhoto: true, cameraStoppedAfterNavigation: true, mobileLabels: true, mobileFits: true }));
} finally { ws.close(); }
