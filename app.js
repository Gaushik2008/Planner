const $=s=>document.querySelector(s),KEY='orbit2027';
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const D=s=>new Date(s+'T12:00'),shift=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NOW=new Date().getFullYear()<2027?'2027-01-04':iso(new Date());
const fmt=(s,o)=>D(s).toLocaleDateString('en-GB',o),hm=h=>h==null?'Any time':String(Math.floor(h)).padStart(2,'0')+':'+(h%1?'30':'00');
let uid=Date.now();
const mk=(title,date,time,dur,cat,done=false)=>({id:++uid,title,date,time,dur,cat,done});
let S={items:[mk('DSA lecture','2027-01-04',9,1,'Study',true),mk('Project block','2027-01-04',14,2,'Work'),mk('Gym','2027-01-04',18.5,1,'Health'),mk('Update resume','2027-01-04',null,1,'Work'),mk('OS lab','2027-01-05',10,2,'Study'),mk('Bootcamp session','2027-01-06',17,2,'Study'),mk('Mock interview','2027-01-08',17,1,'Work'),mk('Hackathon prep','2027-01-09',10,4,'Work'),mk('Call home','2027-01-10',19,1,'Life'),mk('Pongal','2027-01-14',null,1,'Life'),mk('Republic Day','2027-01-26',null,1,'Life')],
habits:[{n:'Code daily',d:{'2027-01-04':1}},{n:'Exercise',d:{}},{n:'Read 20 minutes',d:{}}],
goals:[{n:'Internship applications',c:12,t:40},{n:'DSA problems solved',c:45,t:300},{n:'Projects shipped',c:0,t:2}],theme:''};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.items)S=s}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const VIEWS=['Today','Week','Month','Year','Goals'];
let view='Today',cur=NOW,left=1500,timer=null,end=0;
const hidden=new Set(),scrolls={};
const on=d=>S.items.filter(i=>i.date===d&&!hidden.has(i.cat)).sort((a,b)=>(a.time??99)-(b.time??99));
const chip=(i,extra='',style='')=>`<div class="item ${i.cat} ${i.done?'done':''}" draggable="true" tabindex="0" data-id="${i.id}" style="${style}"><b>${esc(i.title)}</b>${extra}</div>`;
const monday=s=>shift(s,-((D(s).getDay()+6)%7));
function toast(m,undo){const t=$('#toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{S.items=JSON.parse(undo);save();render();t.className=''};t.append(b)}t.className='on';clearTimeout(t.h);t.h=setTimeout(()=>t.className='',undo?6000:2200)}
const snap=()=>JSON.stringify(S.items);
const clock=()=>String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
const hours=()=>Array.from({length:16},(_,k)=>`<div>${k+7}:00</div>`).join('');
function column(d){const l=on(d).filter(i=>i.time!=null),ends=[];const lane=l.map(i=>{let k=ends.findIndex(e=>e<=i.time);if(k<0)k=ends.length;ends[k]=i.time+i.dur;return k});return `<div class="col col-drop" data-date="${d}">${l.map((i,x)=>chip(i,`<small>${hm(i.time)} to ${hm(i.time+i.dur)}</small><i class="grip" title="Drag to change length"></i>`,`top:${(i.time-7)*44+1}px;height:${Math.max(i.dur*44-2,38)}px;left:${lane[x]/ends.length*100}%;width:${100/ends.length}%`)).join('')}${nowline(d)}</div>`}
function nowline(d){const n=new Date(),h=n.getHours()+n.getMinutes()/60;return d===iso(n)&&h>=7&&h<=23?`<i class="nowline" style="top:${(h-7)*44}px"></i>`:''}
const R={
Today(){const l=on(cur),n=l.filter(i=>i.done).length,nx=l.find(i=>!i.done),loose=l.filter(i=>i.time==null);
return `<div class="two"><div class="plan"><h2>Timeline</h2><div class="tray col-drop" data-date="tray">Any time: ${loose.map(i=>chip(i)).join('')||'nothing'}</div><div class="scroll"><div class="day1"><div class="hrs">${hours()}</div>${column(cur)}</div></div></div><div><section><h2>${nx?'Next: '+esc(nx.title):l.length?'Day closed':'Open day'}</h2><div class="big" id="clock">${clock()}</div><button class="btn p" data-act="timer">${timer?'Pause focus':'Start focus'}</button> <button class="btn" data-act="reset">Reset</button></section><section><h2>${n} of ${l.length} done</h2>${l.map(i=>`<div class="row"><button class="tick ${i.done?'y':''}" data-tick="${i.id}" aria-label="Toggle done: ${esc(i.title)}">${i.done?'✓':''}</button><span class="${i.done?'done':''}">${esc(i.title)}</span></div>`).join('')||'<p>Click the timeline to plan something.</p>'}</section><section><h2>Habits</h2>${habits()}</section></div></div>`},
Week(){const m=monday(cur),days=[0,1,2,3,4,5,6].map(n=>shift(m,n)),loose=S.items.filter(i=>days.includes(i.date)&&i.time==null&&!hidden.has(i.cat));
return `<div class="weekwrap"><div class="tray col-drop" data-date="tray">Unscheduled: ${loose.map(i=>chip(i,' <small>'+fmt(i.date,{weekday:'short'})+'</small>')).join('')||'none'} <small style="color:var(--mute)">Drag blocks onto the grid. Click an empty slot to add one.</small></div><div class="week"><span></span>${days.map(d=>`<button class="dh ${d===NOW?'t':''}" data-go="${d}">${fmt(d,{weekday:'short',day:'numeric'})}</button>`).join('')}<div class="hrs">${hours()}</div>${days.map(column).join('')}</div></div>`},
Month(){const f=cur.slice(0,8)+'01',start=monday(f),len=new Date(D(f).getFullYear(),D(f).getMonth()+1,0).getDate(),cells=Math.ceil(((D(f).getDay()+6)%7+len)/7)*7;
return `<div class="month">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<b>${d}</b>`).join('')}${Array.from({length:cells},(_,k)=>{const d=shift(start,k),l=on(d);return `<div class="day col-drop ${d===NOW?'t':''}" data-date="${d}" style="${d.slice(0,7)!==f.slice(0,7)?'opacity:.45':''}"><button data-go="${d}" style="align-self:flex-start;font-weight:700">${D(d).getDate()}</button>${l.slice(0,3).map(i=>chip(i)).join('')}${l.length>3?`<small>+${l.length-3} more</small>`:''}</div>`}).join('')}</div>`},
Year(){const y=D(cur).getFullYear();return `<p style="margin-top:0">Darker days are busier. Click any day to open it.</p><div class="year">${Array.from({length:12},(_,m)=>{const f=new Date(y,m,1,12),len=new Date(y,m+1,0).getDate();return `<section><h3>${f.toLocaleDateString('en-GB',{month:'long'})}</h3><div class="mini">${'<span></span>'.repeat((f.getDay()+6)%7)}${Array.from({length:len},(_,k)=>{const d=iso(new Date(y,m,k+1,12)),n=on(d).length;return `<button data-go="${d}" aria-label="${d}, ${n} planned" style="${n?`background:color-mix(in srgb,var(--acc) ${Math.min(25+n*20,100)}%,var(--card));color:${n>2?'var(--on)':'inherit'}`:''}">${k+1}</button>`}).join('')}</div></section>`}).join('')}</div>`},
Goals(){return `<div class="two"><section><h2>Goals</h2>${S.goals.map((g,i)=>`<div style="margin-top:16px"><b>${esc(g.n)}</b><div class="bar"><i style="width:${Math.min(g.c/g.t*100,100)}%"></i></div>${g.c} of ${g.t} <button class="btn" data-goal="${i},-1" aria-label="Subtract one">−</button> <button class="btn" data-goal="${i},1" aria-label="Add one">+</button></div>`).join('')}<p><button class="btn" data-act="goal">+ New goal</button></p></section><section><h2>Habits</h2>${habits()}<p><button class="btn" data-act="habit">+ New habit</button></p></section></div>`}
};
function habits(){const m=monday(cur);return S.habits.map((h,i)=>{let s=0,d=cur;if(!h.d[d])d=shift(d,-1);while(h.d[d]){s++;d=shift(d,-1)}return `<div class="habit"><span>${esc(h.n)}<br><small style="color:var(--mute)">${s} day streak</small></span>${[0,1,2,3,4,5,6].map(n=>{const x=shift(m,n);return `<button class="${h.d[x]?'y':''}" data-habit="${i},${x}" aria-label="${esc(h.n)} on ${x}" aria-pressed="${!!h.d[x]}">${'MTWTFSS'[n]}</button>`}).join('')}</div>`}).join('')}
function render(){document.documentElement.dataset.theme=S.theme;
$('#nav').innerHTML=VIEWS.map((v,i)=>`<button class="nav ${v===view?'on':''}" data-view="${v}">${v}<kbd>${i+1}</kbd></button>`).join('');
$('#title').textContent=view==='Today'?fmt(cur,{weekday:'long',day:'numeric',month:'long'}):view==='Week'?'Week of '+fmt(monday(cur),{day:'numeric',month:'long'}):view==='Month'?fmt(cur,{month:'long',year:'numeric'}):view==='Year'?String(D(cur).getFullYear()):'Goals';
const key=view+cur,v=$('#view');
v.innerHTML=R[view]();ribbon();
$('#legend').hidden=view==='Goals';$('#legend').innerHTML=['Study','Work','Health','Life'].map(c=>`<button class="${c}" data-cat="${c}" aria-pressed="${!hidden.has(c)}">${c}</button>`).join('');
const sc=v.querySelector('.scroll,.week');if(sc){const first=Math.min(...(view==='Week'?[0,1,2,3,4,5,6].flatMap(n=>on(shift(monday(cur),n))):on(cur)).map(i=>i.time).filter(t=>t!=null),9);sc.scrollTop=scrolls[key]??Math.max(0,(first-7)*44-8);sc.onscroll=()=>scrolls[key]=sc.scrollTop}}
function ribbon(){const y=D(cur).getFullYear(),len=(y%4?365:366),c={};S.items.forEach(i=>c[i.date]=1);let h='',at=0;for(let k=0;k<len;k++){const x=iso(new Date(y,0,k+1,12));if(x===cur)at=k+1;h+=`<button tabindex="-1" data-go="${x}" title="${fmt(x,{day:'numeric',month:'short'})}" class="${x===cur?'c':c[x]?'b':''} ${x.endsWith('-01')?'m':''}"></button>`}$('#ribbon').innerHTML=h;$('#months').innerHTML=Array.from({length:12},(_,m)=>`<span>${new Date(y,m,1).toLocaleDateString('en-GB',{month:'short'})}</span>`).join('');$('#months').style.gridTemplateColumns=Array.from({length:12},(_,m)=>new Date(y,m+1,0).getDate()+'fr').join(' ');$('#doy').textContent=`Day ${at} of ${len}, ${len-at} left in ${y}`}
function go(v){view=v;const el=$('#view');el.style.animation='none';render();el.offsetWidth;el.style.animation=''}
function step(n){if(view==='Month'||view==='Year'){const d=D(cur);d.setDate(1);view==='Month'?d.setMonth(d.getMonth()+n):d.setFullYear(d.getFullYear()+n);cur=iso(d)}else cur=shift(cur,view==='Today'?n:n*7);render()}
function form(html,done){const g=$('#dlg');g.innerHTML=`<form>${html}<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn" data-close>Cancel</button><button class="btn p">Save</button></div></form>`;g.querySelector('form').onsubmit=e=>{e.preventDefault();done(Object.fromEntries(new FormData(e.target)));g.close();save();render()};g.querySelector('[data-close]').onclick=()=>g.close();g.showModal()}
function edit(it,date=cur,time=null){const i=it||{title:'',date,time,dur:1,cat:'Study'};
form(`<h2>${it?'Edit block':'New block'}</h2><label>Title<input name="title" required value="${esc(i.title)}"></label><label>Date<input type="date" name="date" required value="${i.date}"></label><label>Start time<select name="time"><option value="">Any time</option>${Array.from({length:32},(_,k)=>7+k/2).map(h=>`<option value="${h}" ${h===i.time?'selected':''}>${hm(h)}</option>`).join('')}</select></label><label>Hours<input type="number" name="dur" min="0.5" max="12" step="0.5" value="${i.dur}"></label><fieldset class="seg"><legend>Category</legend>${['Study','Work','Health','Life'].map(c=>`<label><input type="radio" name="cat" value="${c}" ${c===i.cat?'checked':''}><span>${c}</span></label>`).join('')}</fieldset>${it?'<button type="button" class="btn" id="del">Delete block</button>':''}`,v=>{const o={title:v.title,date:v.date,time:v.time===''?null:+v.time,dur:+v.dur,cat:v.cat};it?Object.assign(it,o):S.items.push({id:++uid,done:false,...o})});
if(it)$('#del').onclick=()=>{const u=snap();S.items=S.items.filter(x=>x!==it);$('#dlg').close();save();render();toast('Block deleted',u)}}
function parse(text){let t=text,date=cur,time=null,cat='Study';
t=t.replace(/#(study|work|health|life)\b/i,(_,c)=>{cat=c[0].toUpperCase()+c.slice(1).toLowerCase();return''});
t=t.replace(/\btomorrow\b/i,()=>{date=shift(cur,1);return''}).replace(/\btoday\b/i,'');
t=t.replace(/\b(1[0-2]|[1-9])(?::(30|00))?\s*(am|pm)\b/i,(_,h,m,a)=>{time=(+h%12)+(a.toLowerCase()==='pm'?12:0)+(m==='30'?.5:0);return''}).replace(/\s+/g,' ').trim();
return{title:t,date,time,cat,bad:time!=null&&(time<7||time>22.5)}}
const describe=p=>p.bad?'Pick a time between 7am and 10:30pm':`${p.title||'Untitled'} · ${fmt(p.date,{weekday:'short',day:'numeric',month:'short'})} · ${hm(p.time)} · ${p.cat}`;
function quick(text){const{bad,...p}=parse(text);if(!p.title)return;if(bad){toast('Pick a time between 7am and 10:30pm');return false}
const u=snap();S.items.push({id:++uid,dur:1,done:false,...p});hidden.delete(p.cat);save();render();toast('Added to '+fmt(p.date,{day:'numeric',month:'short'}),u);return true}
function palette(){const g=$('#dlg'),cmds=[['New block',()=>edit()],...VIEWS.map(v=>['Open '+v,()=>go(v)]),['Start or pause focus timer',()=>{go('Today');toggle()}],['Switch light or dark',theme]];
g.innerHTML='<input id="find" placeholder="Search commands or blocks" aria-label="Search" style="width:100%;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--bg)"><div id="hits" style="display:grid;gap:4px;margin-top:10px"></div>';
const find=$('#find');let list=[];const show=()=>{const q=find.value.toLowerCase();list=[...cmds,...(q?S.items.map(i=>[i.title+' · '+fmt(i.date,{day:'numeric',month:'short'}),()=>{cur=i.date;go('Today')}]):[])].filter(c=>c[0].toLowerCase().includes(q)).slice(0,8);$('#hits').innerHTML=list.map((c,k)=>`<button class="btn" data-k="${k}" style="text-align:left">${esc(c[0])}</button>`).join('')};
const run=k=>{if(!list[k])return;g.close();list[k][1]()};find.oninput=show;find.onkeydown=e=>{if(e.key==='Enter')run(0)};$('#hits').onclick=e=>{const b=e.target.closest('[data-k]');if(b)run(+b.dataset.k)};show();g.showModal();find.focus()}
function theme(){const dark=S.theme?S.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;S.theme=dark?'light':'dark';save();render()}
function toggle(){if(timer){clearInterval(timer);timer=null}else{end=Date.now()+left*1000;timer=setInterval(()=>{left=Math.max(0,Math.round((end-Date.now())/1000));const c=$('#clock');if(c)c.textContent=clock();if(!left){clearInterval(timer);timer=null;left=1500;toast('Focus session done. Take 5.');render()}},500)}render()}
const byId=id=>S.items.find(i=>i.id==id);
document.addEventListener('click',e=>{if(sizing)return;const t=e.target,b=t.closest('button'),d=b?b.dataset:{};
if(d.cat){hidden.has(d.cat)?hidden.delete(d.cat):hidden.add(d.cat);return render()}
if(d.view)return go(d.view);if(d.go){cur=d.go;return go('Today')}
if(d.tick){const i=byId(d.tick);i.done=!i.done;save();render();if(i.done&&on(cur).every(x=>x.done)){toast('Day complete!')}return}
if(d.habit){const[i,x]=d.habit.split(','),h=S.habits[i];h.d[x]?delete h.d[x]:h.d[x]=1;save();return render()}
if(d.goal){const[i,n]=d.goal.split(','),g=S.goals[i];g.c=Math.max(0,g.c+ +n);save();return render()}
if(d.act==='timer')return toggle();if(d.act==='reset'){clearInterval(timer);timer=null;left=1500;return render()}
if(d.act==='goal')return form('<h2>New goal</h2><label>Goal<input name="n" required></label><label>Target number<input name="t" type="number" min="1" required></label>',v=>S.goals.push({n:v.n,c:0,t:+v.t}));
if(d.act==='habit')return form('<h2>New habit</h2><label>Habit<input name="n" required></label>',v=>S.habits.push({n:v.n,d:{}}));
if(b&&b.closest('dialog'))return;
const it=t.closest('.item');if(it)return edit(byId(it.dataset.id));
if(b)return;const c=t.closest('.col,.day');if(c)edit(null,c.dataset.date,c.classList.contains('col')?7+Math.floor((e.clientY-c.getBoundingClientRect().top)/22)/2:null)});
let grab=0,sizing=false;
document.addEventListener('mousedown',e=>{if(!e.target.classList.contains('grip'))return;e.preventDefault();sizing=true;const el=e.target.closest('.item'),i=byId(el.dataset.id),u=snap(),y=e.clientY,d0=i.dur;let d=d0;
const move=ev=>{d=Math.max(.5,Math.min(23-i.time,d0+Math.round((ev.clientY-y)/22)/2));el.style.height=Math.max(d*44-2,38)+'px'};
const up=()=>{removeEventListener('mousemove',move);removeEventListener('mouseup',up);setTimeout(()=>sizing=false);if(d!==d0){i.dur=d;save();render();toast('Now '+d+' h',u)}};addEventListener('mousemove',move);addEventListener('mouseup',up)});
document.addEventListener('dragstart',e=>{const i=e.target.closest?.('.item');if(!i)return;grab=e.clientY-i.getBoundingClientRect().top;e.dataTransfer.setData('text',i.dataset.id)});
document.addEventListener('dragover',e=>{const c=e.target.closest('.col-drop');if(c){e.preventDefault();c.classList.add('over')}});
document.addEventListener('dragleave',e=>e.target.closest?.('.col-drop')?.classList.remove('over'));
document.addEventListener('drop',e=>{const c=e.target.closest('.col-drop');if(!c)return;e.preventDefault();const i=byId(e.dataTransfer.getData('text'));if(!i)return;const u=snap();
if(c.dataset.date==='tray')i.time=null;else{i.date=c.dataset.date;if(c.classList.contains('col'))i.time=Math.min(22.5,Math.max(7,7+Math.round((e.clientY-grab-c.getBoundingClientRect().top)/22)/2))}save();render();toast('Block moved',u)});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$('#dlg').open)palette();return}
if($('#dlg').open)return;
const el=e.target.closest?.('.item');if(el&&e.altKey&&e.key.startsWith('Arrow')){e.preventDefault();const i=byId(el.dataset.id),u=snap();if(e.key==='ArrowUp'&&i.time!=null)i.time=Math.max(7,i.time-.5);else if(e.key==='ArrowDown'&&i.time!=null)i.time=Math.min(22.5,i.time+.5);else if(e.key==='ArrowLeft')i.date=shift(i.date,-1);else if(e.key==='ArrowRight')i.date=shift(i.date,1);else return;save();render();toast('Block moved',u);document.querySelector(`.item[data-id="${i.id}"]`)?.focus();return}
if(e.key==='/'&&!e.target.matches('input,select')){e.preventDefault();return $('#quick').focus()}
if(e.key==='?'&&!e.target.matches('input,select'))return help();if(e.key==='Enter'&&e.target.classList.contains('item'))return edit(byId(e.target.dataset.id));
if(e.target.matches('input,select')||e.ctrlKey||e.metaKey||e.altKey)return;
if(VIEWS[e.key-1])go(VIEWS[e.key-1]);else if(e.key==='n'){e.preventDefault();edit()}else if(e.key==='ArrowLeft')step(-1);else if(e.key==='ArrowRight')step(1)});
$('#quick').addEventListener('keydown',e=>{if(e.key==='Enter'&&quick(e.target.value)){e.target.value='';$('#hint').textContent='Press / to jump here'}});
$('#add').onclick=()=>edit();$('#help').onclick=help;
function help(){const g=$('#dlg');g.innerHTML='<h2>Shortcuts</h2><div class="keys">'+[['N','New block'],['/','Quick add'],['Ctrl K','Search'],['1 to 5','Switch view'],['← →','Previous or next'],['Enter','Edit the focused block'],['Alt + arrows','Move the focused block'],['?','This list']].map(([k,v])=>`<b>${k}</b><span>${v}</span>`).join('')+'</div><button class="btn p">Close</button>';g.querySelector('button').onclick=()=>g.close();g.showModal()}
$('#quick').addEventListener('input',e=>{$('#hint').textContent=e.target.value.trim()?'Enter to add: '+describe(parse(e.target.value)):'Press / to jump here'});
document.addEventListener('mousemove',e=>{let g=$('.ghost');const c=e.target.classList?.contains('col')?e.target:null;if(!c||sizing)return g?.remove();if(!g){g=document.createElement('div');g.className='ghost'}if(g.parentNode!==c)c.append(g);const h=7+Math.floor((e.clientY-c.getBoundingClientRect().top)/22)/2;g.style.top=(h-7)*44+'px';g.textContent='+ '+hm(h)});$('#cmd').onclick=palette;$('#theme').onclick=theme;
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#now').onclick=()=>{cur=NOW;render()};
render();
setInterval(()=>{if(!$('#dlg').open&&!sizing&&!timer&&(view==='Today'||view==='Week'))render()},60000);
