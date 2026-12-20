import { chromium } from 'playwright-core';
const nav=await chromium.launch({channel:'chrome'});const p=await (await nav.newContext({locale:'fr-CH',timezoneId:'Europe/Zurich',viewport:{width:1100,height:900}})).newPage();
p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().slice(0,140))});
p.on('requestfailed',r=>console.log('ECHEC',r.url().slice(0,140),r.failure()?.errorText));
const r=await p.goto('https://www.sbb.ch/fr/offres/carte-journaliere-degriffee',{waitUntil:'domcontentloaded'});console.log('statut',r.status(),await p.title());
const etat=async t=>{const m=await p.locator('main').innerText().catch(()=>'(pas de main)');const i=m.indexOf('Validité');console.log('==',t,m.length,JSON.stringify(m.slice(Math.max(0,i),i+260)))};
await p.waitForTimeout(8000);await etat('8 s');
console.log('boutons',await p.locator('button').allInnerTexts().then(x=>x.filter(Boolean).slice(0,12)));
const b=p.getByRole('button',{name:'Tout refuser'});if(await b.count()){await b.first().click();console.log('cookies refusés')}
await p.waitForTimeout(6000);await etat('après refus');await p.waitForTimeout(20000);await etat('+20 s');await nav.close();
