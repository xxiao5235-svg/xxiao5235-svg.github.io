'use strict';
const data=window.YUXU_PUBLIC || {members:[],announcements:[]};
const categories={artists:'旗下藝人',partners:'合作藝人',illustrators:'合作繪師',editors:'合作剪輯師',founder:'創始人',creators:'合作創作者',designers:'合作設計師'};
const validId=v=>typeof v==='string' && /^[a-z0-9-]{1,64}$/.test(v);
const members=(Array.isArray(data.members)?data.members:[]).filter(m=>m && m.approved===true && validId(m.id) && Object.prototype.hasOwnProperty.call(categories,m.category) && typeof m.name==='string' && m.name.trim());
const announcements=(Array.isArray(data.announcements)?data.announcements:[]).filter(n=>n && n.approved===true && validId(n.id) && typeof n.title==='string' && typeof n.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(n.date)).sort((a,b)=>b.date.localeCompare(a.date));
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e;}
function safeURL(raw,image=false){if(typeof raw!=='string')return null;if(image && /^assets\/[a-zA-Z0-9_./-]+$/.test(raw) && !raw.split('/').includes('..'))return raw;try{const u=new URL(raw);return u.protocol==='https:'?u.href:null;}catch{return null;}}
function link(text,url,cls='button button-quiet',external=false){const a=element('a',cls,text);a.href=url;if(external){a.target='_blank';a.rel='noopener noreferrer';}return a;}
function socialLinks(list){const box=element('div','social-list');for(const entry of Array.isArray(list)?list:[]){const url=safeURL(entry?.url);if(url && entry.label)box.append(link(entry.label,url,'button button-quiet',true));}return box;}
function image(raw,alt,cls){const url=safeURL(raw,true);if(!url)return null;const pic=element('img',cls);pic.src=url;pic.alt=alt;pic.loading='lazy';return pic;}
const nav=document.querySelector('.nav-links'),toggle=document.querySelector('.menu-toggle');
if(nav&&toggle){
  function syncMenu(open){
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'關閉選單':'開啟選單');
    toggle.textContent=open?'×':'☰';
  }
  function close(){nav.classList.remove('open');syncMenu(false);}
  toggle.addEventListener('click',()=>syncMenu(nav.classList.toggle('open')));
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus();}
  });
}
for(const holder of document.querySelectorAll('[data-directory]')){const list=members.filter(m=>holder.dataset.directory==='collaborators'?['partners','creators','illustrators','editors','designers'].includes(m.category):m.category===holder.dataset.directory);if(!list.length)continue;const grid=element('div','directory-grid');for(const m of list){const card=link('', 'profile.html?id='+encodeURIComponent(m.id),'member-card');const pic=image(m.image,m.name+' 形象','');if(pic){card.className+=' member-card-with-photo';card.append(pic);}const body=element('div','member-body');body.append(element('div','section-kicker',categories[m.category]),element('h2','',m.name),element('p','',m.summary||''),element('span','card-action','查看個人介紹 →'));card.append(body);grid.append(card);}holder.replaceChildren(grid);}
const id=new URLSearchParams(location.search).get('id');
const profile=document.querySelector('#profile-content');
if(profile && id){const m=members.find(item=>item.id===id);if(m){document.title=m.name+'｜羽序 YUXU';document.querySelector('.page-hero h1').textContent=m.name;document.querySelector('.page-hero .section-lead').textContent=m.summary||categories[m.category];const breadcrumb=document.querySelector('.page-hero .breadcrumb');
if(breadcrumb){const separator=()=>{const e=element('span','','/');e.setAttribute('aria-hidden','true');return e;};const current=element('span','',m.name);current.setAttribute('aria-current','page');breadcrumb.replaceChildren(link('首頁','index.html',''),separator(),link(categories[m.category],m.category+'.html',''),separator(),current);}
const currentNav=document.querySelector(m.category==='founder'?'.nav-links a[href="founder.html"]':'.nav-links a[href="index.html#people"]');if(currentNav)currentNav.setAttribute('aria-current','location');
const layout=element('div','profile-layout');const pic=image(m.image,m.name+' 形象','profile-photo');if(pic)layout.append(pic);else layout.className+=' profile-text-only';const copy=element('div','');copy.append(element('h2','section-title','關於'+m.name),element('p','profile-copy',m.bio||m.summary||''));const socials=socialLinks(m.links);if(socials.children.length)copy.append(socials);layout.append(copy);profile.replaceChildren(layout);const gallery=element('div',m.category==='founder'?'gallery founder-gallery':'gallery');for(const work of Array.isArray(m.works)?m.works:[]){const img=image(work?.image,work?.alt||m.name+' 作品','');if(img)gallery.append(img);}if(gallery.children.length)profile.append(element('h2','section-title',m.category==='founder'?'個人角色展示':'作品展示'),gallery);profile.append(link('返回'+categories[m.category],m.category+'.html'));}}
const news=document.querySelector('#news-content');
if(news&&announcements.length){const selected=announcements.find(n=>n.id===id);if(selected){document.title=selected.title+'｜羽序 YUXU';news.replaceChildren(element('div','news-date',selected.date),element('h2','section-title',selected.title),element('p','profile-copy',selected.body||selected.summary||''),link('返回公告列表','news.html'));}else{const list=element('div','');for(const n of announcements){const item=link('','news.html?id='+encodeURIComponent(n.id),'news-item');item.append(element('div','news-date',n.date),element('h2','',n.title),element('p','',n.summary||''));list.append(item);}news.replaceChildren(list);}}

for(const status of document.querySelectorAll('[data-directory-status]')){const count=members.filter(m=>m.category===status.dataset.directoryStatus).length;if(count)status.textContent=count+' 位公開成員';}
