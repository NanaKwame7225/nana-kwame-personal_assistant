(function(){
'use strict';
const KEY='nanaAutomationsV1';
const MAX_ITEMS=100;
const MAX_HISTORY=50;
let state={items:[],history:[]};
let timer=null;
let started=false;

function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'{}');
    state={
      items:Array.isArray(saved.items)?saved.items.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&typeof x.task==='string').slice(0,MAX_ITEMS):[],
      history:Array.isArray(saved.history)?saved.history.filter(x=>x&&typeof x.title==='string').slice(0,MAX_HISTORY):[]
    };
  }catch(_){state={items:[],history:[]};}
}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(state));return true;}
  catch(_){setStatus('Could not save reminders. Device storage may be full.');return false;}
}
function setStatus(message){
  const el=document.getElementById('nana-automation-alert');
  if(el)el.textContent=String(message||'');
}
function nextRun(item,from=new Date()){
  if(item.type==='once'){
    const d=new Date(item.runAt);
    return Number.isFinite(d.getTime())?d.toISOString():null;
  }
  const parts=String(item.time||'').split(':').map(Number);
  if(parts.length!==2||parts.some(n=>!Number.isInteger(n)))return null;
  const candidate=new Date(from);
  candidate.setHours(parts[0],parts[1],0,0);
  if(item.type==='daily'){
    if(candidate<=from)candidate.setDate(candidate.getDate()+1);
  }else if(item.type==='weekly'){
    const day=Number(item.day);
    if(!Number.isInteger(day)||day<0||day>6)return null;
    let delta=(day-candidate.getDay()+7)%7;
    if(delta===0&&candidate<=from)delta=7;
    candidate.setDate(candidate.getDate()+delta);
  }else return null;
  return candidate.toISOString();
}
function scheduleLabel(item){
  if(item.type==='once')return 'Once · '+new Date(item.runAt).toLocaleString();
  if(item.type==='daily')return 'Daily · '+item.time;
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  return 'Every '+(days[Number(item.day)]||'week')+' · '+item.time;
}
function render(){
  const list=document.getElementById('nana-automation-list');
  const history=document.getElementById('nana-automation-history');
  if(!list)return;
  list.replaceChildren();
  if(!state.items.length){
    const empty=document.createElement('p');empty.textContent='No reminders scheduled yet.';empty.style.cssText='margin:4px 0;color:#819bb7;font-size:10px';list.appendChild(empty);
  }
  state.items.forEach(item=>{
    const row=document.createElement('article');
    row.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;padding:8px;border:1px solid var(--nana-line);border-radius:8px;background:rgba(5,17,30,.55)';
    const info=document.createElement('div');info.style.minWidth='0';
    const title=document.createElement('strong');title.textContent=item.title;title.style.cssText='display:block;color:#e7f3ff;font-size:11px';
    const meta=document.createElement('small');meta.textContent=scheduleLabel(item)+(item.enabled?' · Active':' · Paused');meta.style.cssText='display:block;color:#8fa8c3;font-size:9px';
    const task=document.createElement('p');task.textContent=item.task;task.style.cssText='margin:5px 0 0;color:#b5c5dc;font-size:10px;overflow-wrap:anywhere';
    info.append(title,meta,task);
    const actions=document.createElement('div');actions.style.cssText='display:flex;flex-direction:column;gap:4px';
    const run=document.createElement('button');run.type='button';run.textContent='Prepare task';run.title='Put this task in the chat box; it will not be sent automatically';run.onclick=()=>prepareTask(item.id);
    const toggle=document.createElement('button');toggle.type='button';toggle.textContent=item.enabled?'Pause':'Enable';toggle.onclick=()=>toggleItem(item.id);
    const remove=document.createElement('button');remove.type='button';remove.textContent='Delete';remove.onclick=()=>removeItem(item.id);
    [run,toggle,remove].forEach(button=>{button.style.cssText='padding:4px 6px;border:1px solid var(--nana-line);border-radius:6px;background:#142b43;color:#dceaff;font-size:9px;cursor:pointer';actions.appendChild(button);});
    row.append(info,actions);list.appendChild(row);
  });
  if(history){
    history.replaceChildren();
    const heading=document.createElement('strong');heading.textContent='Recent reminder history';heading.style.cssText='display:block;color:#dceaff;margin-bottom:4px';
    history.appendChild(heading);
    if(!state.history.length){const empty=document.createElement('span');empty.textContent='No reminders delivered yet.';history.appendChild(empty);}
    state.history.slice(0,8).forEach(entry=>{
      const line=document.createElement('div');line.textContent=new Date(entry.deliveredAt).toLocaleString()+' · '+entry.title;line.style.cssText='padding:3px 0;border-top:1px solid rgba(120,151,196,.12)';history.appendChild(line);
    });
  }
}
function add(event){
  if(event)event.preventDefault();
  const title=String(document.getElementById('nana-automation-title')?.value||'').trim();
  const task=String(document.getElementById('nana-automation-task')?.value||'').trim();
  const type=document.getElementById('nana-automation-type')?.value||'once';
  const runAt=document.getElementById('nana-automation-at')?.value||'';
  const time=document.getElementById('nana-automation-time')?.value||'';
  const day=document.getElementById('nana-automation-day')?.value||'1';
  if(!title||!task){setStatus('Enter a reminder title and task.');return false;}
  if(state.items.length>=MAX_ITEMS){setStatus('You can save up to 100 reminders. Delete one before adding another.');return false;}
  const item={id:'auto-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),title,task,type,runAt:type==='once'?runAt:'',time,day,enabled:true,createdAt:new Date().toISOString()};
  if(type==='once'&&!runAt){setStatus('Choose a date and time for the one-time reminder.');return false;}
  if(type!=='once'&&!time){setStatus('Choose a reminder time.');return false;}
  item.nextRunAt=nextRun(item,new Date(Date.now()-1000));
  if(!item.nextRunAt){setStatus('The reminder schedule is invalid. Check its date and time.');return false;}
  state.items.push(item);
  if(!save()){state.items.pop();return false;}
  document.getElementById('nana-automation-form')?.reset();
  nanaAutomationScheduleChanged();
  setStatus('Reminder saved. It will be checked while NanaAI is open.');
  render();
  return false;
}
function toggleItem(id){
  const item=state.items.find(x=>x.id===id);if(!item)return;
  if(item.enabled){item.enabled=false;}
  else{
    if(item.type==='once'&&new Date(item.runAt).getTime()<=Date.now()){
      setStatus('That one-time reminder has already passed. Create a new reminder to schedule it again.');
      return;
    }
    item.nextRunAt=nextRun(item,new Date());
    if(!item.nextRunAt){setStatus('This reminder schedule is invalid and cannot be enabled.');return;}
    item.enabled=true;
  }
  save();render();
}
function removeItem(id){state.items=state.items.filter(x=>x.id!==id);save();render();}
function prepareTask(id){
  const item=state.items.find(x=>x.id===id);if(!item)return;
  const input=document.getElementById('chat-input');if(!input)return;
  input.value=item.task;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
  setStatus('Task prepared in the chat box. Review it and press Send when ready.');
}
function tick(){
  if(!started)return;
  const now=Date.now();let changed=false;const due=state.items.filter(x=>x.enabled&&x.nextRunAt&&new Date(x.nextRunAt).getTime()<=now);
  due.forEach(item=>{
    const deliveredAt=new Date().toISOString();
    state.history.unshift({id:item.id,title:item.title,task:item.task,scheduledFor:item.nextRunAt,deliveredAt});
    if(item.type==='once'){item.enabled=false;item.nextRunAt=null;}
    else item.nextRunAt=nextRun(item,new Date(now));
    const message='Reminder: '+item.title+' — '+item.task;
    setStatus(message);
    if(typeof Notification!=='undefined'&&Notification.permission==='granted'){
      try{new Notification('NanaAI reminder',{body:item.title+' · '+item.task.slice(0,180)});}catch(_){}
    }
    changed=true;
  });
  if(state.history.length>MAX_HISTORY)state.history=state.history.slice(0,MAX_HISTORY);
  if(changed){save();render();}
}
function start(){
  if(started)return;
  load();started=true;render();tick();
  timer=setInterval(tick,15000);
  setStatus('Automation centre active. Reminders run only while this workspace is open.');
}
function stop(){started=false;if(timer){clearInterval(timer);timer=null;}}
function scheduleChanged(){
  const type=document.getElementById('nana-automation-type')?.value||'once';
  const once=type==='once';
  const date=document.getElementById('nana-automation-at');
  const time=document.getElementById('nana-automation-time');
  const day=document.getElementById('nana-automation-day');
  if(date){date.style.display=once?'block':'none';date.required=once;}
  if(time){time.style.display=once?'none':'block';time.required=!once;}
  if(day)day.style.display=type==='weekly'?'block':'none';
}
async function enableNotifications(){
  if(typeof Notification==='undefined'){setStatus('Browser notifications are not supported here. In-app reminders will still appear while NanaAI is open.');return;}
  if(Notification.permission==='granted'){setStatus('Browser notifications are already enabled.');return;}
  if(Notification.permission==='denied'){setStatus('Notifications are blocked by the browser. Enable them in site settings to receive reminder alerts.');return;}
  try{const result=await Notification.requestPermission();setStatus(result==='granted'?'Browser notifications enabled.':'Notification permission was not granted. In-app reminders remain available.');}
  catch(_){setStatus('Could not request notification permission. In-app reminders remain available.');}
}
window.nanaAddAutomation=add;
window.nanaAutomationScheduleChanged=scheduleChanged;
window.nanaAutomationTick=tick;
window.nanaEnableAutomationNotifications=enableNotifications;
window.NanaAutomation={start,stop,list:()=>JSON.parse(JSON.stringify(state)),tick};
document.addEventListener('DOMContentLoaded',scheduleChanged);
if(document.readyState!=='loading')scheduleChanged();
})();