(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms)),out={};
const tous=(r,o=[])=>{for(const e of r.querySelectorAll('*')){o.push(e);if(e.shadowRoot)tous(e.shadowRoot,o)}return o};
const lis=()=>{const m=document.querySelector('main');if(!m)return[];return m.innerText.split(/\n(?=(?:Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche), \d\d\.\d\d\.\d{4}\s*\n)/).slice(1).map(p=>{const d=p.match(/(\d\d)\.(\d\d)\.(\d{4})/),v=[...p.matchAll(/Demi-tarif\s+(?:CHF\s*([\d.]+)|Épuisé)/g)].slice(0,2).map(x=>x[1]?+x[1]:null);return{d:d[3]+'-'+d[2]+'-'+d[1],v}}).filter(x=>x.v.length===2)};
try{let l=[];for(let i=0;i<60&&!l.length;i++){await sl(250);l=lis()}if(!l.length)throw new Error('cff');
for(let k=0;k<7&&l.length<36;k++){const b=tous(document).find(e=>/BUTTON/.test(e.tagName)&&e.textContent.trim().startsWith('Afficher plus'));if(!b)break;const n=l.length;b.click();for(let i=0;i<40&&l.length<=n;i++){await sl(250);l=lis()}if(l.length<=n)break}
for(const x of l)out[x.d]=x.v;completion(JSON.stringify({ok:1,out}))}catch(e){completion(JSON.stringify({ok:0,out,e:String(e)}))}})()
