import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=fs.readdirSync(root).filter(p=>p.endsWith('.html'));
const dataJs=read('assets/public-data.js'), siteJs=read('assets/site.js');
class Element {
  constructor(tag='div'){
    this.tag=tag;this.children=[];this.dataset={};this.style={};this.attrs={};this.events={};this.textContent='';this.focused=false;
    const classes=new Set();
    this.classList={toggle: c=>classes.has(c)?(classes.delete(c),false):(classes.add(c),true),remove:c=>classes.delete(c),contains:c=>classes.has(c)};
  }
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  setAttribute(k,v){this.attrs[k]=String(v);}
  getAttribute(k){return this.attrs[k];}
  addEventListener(event,fn){this.events[event]=fn;}
  querySelectorAll(s){return s==='a'?this.children:[];}
  focus(){this.focused=true;}
}
const descendants=e=>[e,...e.children.flatMap(descendants)];
function run({category,id,extraMembers=[],extraNews=[],legacy=false}={}){
  const holder=new Element(),profile=new Element(),news=new Element(),hero=new Element('h1'),lead=new Element('p');
  const toggle=new Element('button'),nav=new Element(),navLink=new Element('a'),status=new Element(),docEvents={};
  toggle.setAttribute('aria-label','開啟選單');toggle.setAttribute('aria-expanded','false');
  nav.append(navLink);holder.dataset.directory=category;status.dataset.directoryStatus=category;
  const document={title:'',createElement:t=>new Element(t),querySelector:s=>({'#profile-content':profile,'#news-content':news,'.page-hero h1':hero,'.page-hero .section-lead':lead,'.nav-links':nav,'.menu-toggle':toggle}[s]||null),querySelectorAll:s=>s==='[data-directory]'&&category?[holder]:s==='[data-directory-status]'&&category?[status]:[],addEventListener:(s,fn)=>docEvents[s]=fn};
  const window={};const ctx=vm.createContext({window,document,location:{search:id?'?id='+encodeURIComponent(id):''},URL,URLSearchParams});
  vm.runInContext(dataJs,ctx);
  window.YUXU_PUBLIC={members:[...window.YUXU_PUBLIC.members,...extraMembers],announcements:[...window.YUXU_PUBLIC.announcements,...extraNews]};
  if(legacy)vm.runInContext('Object.hasOwn=undefined;',ctx);
  vm.runInContext(siteJs,ctx);
  return {holder,profile,news,hero,lead,document,toggle,nav,navLink,docEvents,status};
}
const cards=holder=>holder.children[0]?.children.map(c=>c.href)||[];
const urls=e=>descendants(e).filter(x=>x.href).map(x=>x.href);
const imgs=e=>descendants(e).filter(x=>x.src).map(x=>x.src);
const names={mars:'馬爾斯Mars',akiw:'Akiw',yaya:'芽芽',adi:'阿迪',yetu:'葉荼'};
test('all HTML local links and fragments exist, and every page has mobile viewport',()=>{
  let checked=0;
  for(const name of pages){
    const html=read(name);
    assert.match(html,/<meta name="viewport"[^>]+>/,name);
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,name);
    for(const [,raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
      if(/^https?:/.test(raw))continue;
      const url=new URL(raw,'https://example.test/'+name);const target=decodeURIComponent(url.pathname.slice(1))||name;
      assert.ok(fs.existsSync(path.join(root,target)),name+' → '+raw);
      if(url.hash)assert.ok(read(target).includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),name+' → '+raw);
      checked++;
    }
  }
  assert.ok(checked>=280);
});
test('sitemap points at existing pages; text-only world main',()=>{
  for(const [,raw] of read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)){
    const p=new URL(raw).pathname.slice(1)||'index.html';assert.ok(pages.includes(p),p);
  }
  const main=read('world.html').match(/<main\b[^>]*>[\s\S]*?<\/main>/)[0];
  assert.doesNotMatch(main,/<(?:img|svg|video|picture|iframe)\b/i);
});
test('all 5 approved member profiles, return links, approved images',()=>{
  for(const [id,name] of Object.entries(names)){const r=run({id});assert.equal(r.hero.textContent,name);assert.ok(r.profile.children.length);for(const url of imgs(r.profile))assert.ok(fs.existsSync(path.join(root,url)),url);assert.ok(urls(r.profile).some(u=>u.endsWith('.html')));}
  assert.deepEqual(imgs(run({id:'mars'}).profile),['assets/mars-avatar.webp','assets/mars-character.webp']);assert.deepEqual(imgs(run({id:'akiw'}).profile),['assets/akiw-avatar.webp']);
});
test('partner overview: 4 partners, no founder, individual categories',()=>{
  assert.deepEqual(cards(run({category:'collaborators'}).holder),['profile.html?id=akiw','profile.html?id=yaya','profile.html?id=adi','profile.html?id=yetu']);
  for(const [category,id] of Object.entries({creators:'akiw',designers:'yaya',editors:'adi',illustrators:'yetu',founder:'mars'})){const r=run({category});assert.deepEqual(cards(r.holder),['profile.html?id='+id]);assert.equal(r.status.textContent,'1 位公開成員');}
  for(const category of ['artists','partners'])assert.deepEqual(cards(run({category}).holder),[]);
});
test('external profile links are exact and secure, unsafe protocol rejected',()=>{
  const external={yaya:'https://clibo.tw/commissions/ezg7um',adi:'https://x.com/Dee0717X',yetu:'https://x.com/yesitubai_1104'};
  for(const [id,url] of Object.entries(external)){const a=descendants(run({id}).profile).find(x=>x.href===url);assert.ok(a,url);assert.equal(a.target,'_blank');assert.equal(a.rel,'noopener noreferrer');}
  const r=run({id:'fixture',extraMembers:[{id:'fixture',name:'fixture',category:'creators',approved:true,links:[{label:'bad',url:'javascript:alert(1)'}]}]});assert.ok(!urls(r.profile).some(u=>u.startsWith('javascript:')));
});
test('invalid ID and unapproved member are not rendered',()=>{
  const entry={id:'hidden',category:'creators',name:'TEST ONLY',approved:false};
  const r=run({category:'collaborators',id:'hidden',extraMembers:[entry]});assert.equal(cards(r.holder).length,4);assert.equal(r.profile.children.length,0);assert.equal(run({id:'not-found'}).profile.children.length,0);
});
test('empty announcement state and synthetic approved announcements',()=>{
  assert.equal(run().news.children.length,0);
  const extraNews=[{id:'older',date:'2026-01-01',title:'test 1',approved:true},{id:'newer',date:'2026-12-01',title:'test 2',body:'test body',approved:true},{id:'private',date:'2026-12-20',title:'not published',approved:false}];
  const r=run({extraNews});assert.deepEqual(urls(r.news),['news.html?id=newer','news.html?id=older']);const detail=run({id:'newer',extraNews});assert.ok(descendants(detail.news).some(n=>n.textContent==='test body'));assert.ok(urls(detail.news).includes('news.html'));
});
test('mobile menu announces correct expanded and closed states, Escape restores focus',()=>{
  const r=run();r.toggle.events.click();assert.equal(r.toggle.getAttribute('aria-expanded'),'true');assert.equal(r.toggle.getAttribute('aria-label'),'關閉選單');assert.ok(r.nav.classList.contains('open'));
  r.docEvents.keydown({key:'Escape'});assert.equal(r.toggle.getAttribute('aria-expanded'),'false');assert.equal(r.toggle.getAttribute('aria-label'),'開啟選單');assert.ok(r.toggle.focused);assert.ok(!r.nav.classList.contains('open'));
  r.toggle.events.click();r.navLink.events.click();assert.equal(r.toggle.getAttribute('aria-expanded'),'false');
});
test('profile rendering works without Object.hasOwn (legacy browser compatibility)',()=>{assert.equal(run({id:'akiw',legacy:true}).hero.textContent,'Akiw');});

test('keyboard skip link and current breadcrumbs are present',()=>{
  for(const name of pages){
    const html=read(name);
    assert.match(html,/<a class="skip-link" href="#main-content">/,name);
    assert.match(html,/<main id="main-content" tabindex="-1">/,name);
    if(name!=='index.html')assert.match(html,/<span aria-current="page">[^<]+<\/span>/,name);
  }
  for(const name of ['partners','creators','illustrators','editors','designers']){
    assert.match(read(name+'.html'),/<nav class="breadcrumb"[^>]*>[^]*?<a href="collaborators.html">合作夥伴<\/a>/);
  }
});

test('every page uses the current official Discord invitation',()=>{
  let count=0;
  for(const name of pages){
    const html=read(name);
    const invites=[...html.matchAll(/href="(https:\/\/discord\.gg\/[^"]+)"/g)].map(m=>m[1]);
    assert.ok(invites.length,name);
    for(const invite of invites){assert.equal(invite,'https://discord.gg/kAsdC5jS5S',name);count++;}
  }
  assert.ok(count>=18);
});
