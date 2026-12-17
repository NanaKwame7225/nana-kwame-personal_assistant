/* NanaAI Extension Manager: safe local registry; remote MCP execution requires the NanaCore gateway. */
(function(){
'use strict';
const KEY='nanaai.extensions.registry.v1';
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state=(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{"plugins":[],"mcps":[],"skills":[]}')}catch(e){return {plugins:[],mcps:[],skills:[]}}

})();
['plugins','mcps','skills'].forEach(k=>{if(!Array.isArray(state[k]))state[k]=[]});
state.skills.forEach(skill=>{if(!Array.isArray(skill.requires))skill.requires=[];if(!Array.isArray(skill.conflicts))skill.conflicts=[]});
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
const uid=()=> 'nx_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);
const bumpSkillVersion=value=>{const match=String(value||'1.0.0').match(/^(\d+)\.(\d+)\.(\d+)$/);return match?match[1]+'.'+match[2]+'.'+(Number(match[3])+1):'1.0.1';};
const workflowTemplates=[
{id:'executive-brief',name:'Executive decision brief',description:'Compare options, risks and measurable next steps.',prompt:'Prepare an executive decision brief. Clarify the decision, summarize the situation, compare realistic options, state assumptions and risks, recommend a course of action, and define measurable next steps. Distinguish verified facts from assumptions.'},
{id:'project-charter',name:'Project charter and delivery plan',description:'Define scope, milestones, owners, dependencies and risk controls.',prompt:'Create a project charter and delivery plan. Include purpose, scope and exclusions, outcomes, deliverables, stakeholders, roles, milestones, dependencies, risks and mitigations, governance, budget assumptions, success measures, and a practical first-30-days action plan.'},
{id:'research-brief',name:'Research and evidence brief',description:'Structure research around authoritative sources and evidence gaps.',prompt:'Prepare a research and evidence brief. Define the question and scope, identify evidence required, prioritize authoritative and recent sources, compare findings, note disagreements and limitations, cite sources, and finish with evidence-backed conclusions and open questions.'}
];
const mcpSecrets=new Map();
const pluginSecrets=new Map();
const api=(path,body)=>window.nanaFetch(window.NanaExtensionsApiRoot+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
function card(x,k){const tools=k==='mcps'&&Array.isArray(x.tools)?x.tools:[];const mcp=k==='mcps'?'<div class="nx-mcp-connect"><label>Server bearer token (optional)<input type="password" autocomplete="off" data-mcp-token="'+esc(x.id)+'" placeholder="Only held in this browser session" value="'+esc(mcpSecrets.get(x.id)||'')+'"></label><button data-discover="'+esc(x.id)+'">Discover tools / connect</button><small>Remote HTTPS Streamable HTTP only. Credentials are kept in memory for this tab session, not in the saved registry.</small></div>'+(tools.length?'<div class="nx-tool-list"><b>Available tools ('+tools.length+')</b>'+tools.map(t=>'<div class="nx-tool"><span><strong>'+esc(t.name)+'</strong><small>'+esc(t.description||'No description')+'</small></span><button data-call-tool="'+esc(x.id)+'" data-tool="'+esc(t.name)+'" '+(!x.enabled?'disabled':'')+'>Run</button></div>').join('')+'</div>':''):'';const plugin=k==='plugins'?'<div class="nx-mcp-connect"><label>API credential (optional)<input type="password" autocomplete="off" data-plugin-token="'+esc(x.id)+'" placeholder="Held in memory for this tab" value="'+esc(pluginSecrets.get(x.id)||'')+'"></label><label>Auth header<select data-plugin-auth="'+esc(x.id)+'"><option '+((x.authHeader||'Authorization')==='Authorization'?'selected':'')+'>Authorization</option><option '+(x.authHeader==='X-API-Key'?'selected':'')+'>X-API-Key</option></select></label><label>Request method<select data-plugin-method="'+esc(x.id)+'">'+['GET','POST','PUT','PATCH','DELETE'].map(v=>'<option '+((x.method||'GET')===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>JSON request body<textarea rows="3" data-plugin-body="'+esc(x.id)+'">'+esc(x.requestBody||'{}')+'</textarea></label><button data-plugin-run="'+esc(x.id)+'">Run API request</button><small>Every request requires your confirmation. HTTPS public endpoints only; no private-network access. Credentials are not saved to the registry.</small></div>':'';return '<article class="nx-card"><div class="nx-card-top"><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.type||k)+' · '+esc(x.status||'Registered')+'</small></div><label class="nx-toggle"><input type="checkbox" data-toggle="'+k+'" data-id="'+esc(x.id)+'" '+(x.enabled?'checked':'')+'><span>Enabled</span></label></div><p>'+esc(x.description||x.url||x.trigger||'No description')+'</p>'+(x.url?'<code>'+esc(x.url)+'</code>':'')+mcp+plugin+'<div class="nx-actions"><button data-edit="'+k+'" data-id="'+esc(x.id)+'">Edit description</button><button class="danger" data-remove="'+k+'" data-id="'+esc(x.id)+'">Remove</button></div></article>'}
function section(title,desc,k){const a=state[k];return '<section class="nx-section"><div class="nx-head"><div><h3>'+title+'</h3><p>'+desc+'</p></div><span class="nx-count">'+a.length+'</span></div><div class="nx-list">'+(a.length?a.map(x=>card(x,k)).join(''):'<div class="nx-empty">Nothing added yet. Use the forms above to extend NanaAI.</div>')+'</div></section>'}
function render(){
 const root=document.getElementById('nana-extension-content');if(!root)return;
 root.innerHTML='<section class="nx-health"><div class="nx-health-head"><div><span class="nx-eyebrow">LIVE CONNECTIVITY</span><h3>Integration health centre</h3><p>Check NanaCore, the configured AI provider and linked workspace services. A service is only shown as healthy after a live response.</p></div><button id="nx-health-check" type="button">Run live diagnostics</button></div><div id="nx-health-results" role="status" aria-live="polite">Not checked in this session. Run diagnostics to verify live service availability.</div></section><div class="nx-intro"><div><span class="nx-eyebrow">NANACORE · EXTENSIBILITY</span><h2>Extension Studio</h2><p>Install capabilities, register MCP servers and give Nana reusable specialist skills.</p></div><span class="nx-pill">Local registry · v1</span></div><div class="nx-warning"><b>Security by design</b><span>Extension definitions are stored on this device. MCP servers connect through the authenticated NanaCore gateway; Nana validates public endpoints and asks you before executing tools. Never put API keys in endpoint URLs, descriptions or skill instructions; use the masked credential fields only.</span></div><div class="nx-grid"><section class="nx-form"><h3>＋ Add a plugin</h3><p>Register an API connector, external service or NanaAI capability.</p><form id="nx-plugin-form"><label>Plugin name<input name="name" required maxlength="70" placeholder="e.g. Google Drive"></label><label>Plugin type<select name="type"><option>API connector</option><option>Built-in capability</option><option>External service</option></select></label><label>Endpoint / website<input name="url" type="url" placeholder="https://…"></label><label>Purpose<textarea name="description" required maxlength="500" placeholder="What should Nana use this for?"></textarea></label><button class="nx-primary">Add plugin</button></form></section><section class="nx-form"><h3>⌘ Add an MCP server</h3><p>Register a Model Context Protocol endpoint for secure gateway connection.</p><form id="nx-mcp-form"><label>Server name<input name="name" required maxlength="70" placeholder="e.g. GitHub MCP"></label><label>Transport<select name="type"><option>Streamable HTTP</option><option disabled>SSE (legacy — not supported yet)</option><option disabled>Local stdio (desktop gateway required)</option></select></label><label>Server endpoint<input name="url" type="url" placeholder="https://your-server.example/mcp"></label><label>Expected tools / purpose<textarea name="description" required maxlength="500" placeholder="What tools or resources should it provide?"></textarea></label><button class="nx-primary">Register MCP server</button></form></section><section class="nx-form nx-skill-form"><h3>✦ Install a skill</h3><p>Upload Markdown instructions or paste a reusable workflow for Nana. Do not include passwords or API keys.</p><form id="nx-skill-form"><label>Skill name<input name="name" required maxlength="70" placeholder="e.g. Executive reporting"></label><label>Activation guidance<input name="trigger" maxlength="180" placeholder="When preparing management reports…"></label><label>Skill instructions (Markdown)<textarea name="content" required maxlength="30000" rows="7" placeholder="Paste skill instructions here…"></textarea></label><label>Required skills (comma-separated names)<input name="requires" maxlength="500" placeholder="e.g. Research foundations"></label><label>Conflicting skills (comma-separated names)<input name="conflicts" maxlength="500" placeholder="e.g. Quick summary mode"></label><div class="nx-file-row"><input id="nx-skill-file" type="file" accept=".md,.txt,.markdown"><small>Markdown / text · max 30 KB</small></div><button class="nx-primary">Install skill</button></form></section></div><div class="nx-registries">'+section('Plugins','Connected services and capability modules','plugins')+section('MCP servers','External tool servers registered with NanaCore','mcps')+section('Skills','Reusable instructions and specialist workflows','skills')+'</div><div class="nx-footer"><span>Local registry ready · verify each connection before use</span><button id="nx-export">Export registry</button><button id="nx-import">Import registry</button><input id="nx-import-file" type="file" accept=".json,application/json" hidden></div>';
 root.insertAdjacentHTML('beforeend','<section class="nx-section nx-workflow-templates"><div class="nx-head"><div><h3>Reusable workflow templates</h3><p>Start common executive, project and research workflows with a structured prompt you can review before sending.</p></div><span class="nx-count">'+workflowTemplates.length+'</span></div><div class="nx-list">'+workflowTemplates.map(t=>'<article class="nx-card"><div class="nx-card-top"><strong>'+esc(t.name)+'</strong><button type="button" data-workflow-template="'+esc(t.id)+'">Use template</button></div><p>'+esc(t.description)+'</p></article>').join('')+'</div></section>');
 bind();
}
function bind(){
 document.querySelectorAll('[data-workflow-template]').forEach(el=>el.onclick=()=>{
  const template=workflowTemplates.find(item=>item.id===el.dataset.workflowTemplate);
  const input=document.getElementById('chat-input');
  if(!template||!input)return;
  input.value=template.prompt;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  const chatTab=document.querySelector('.tab[onclick*="chat"]');
  if(chatTab)chatTab.click();
  input.focus();
 });
 const healthButton=document.getElementById('nx-health-check');
 if(healthButton)healthButton.onclick=async()=>{
  const results=document.getElementById('nx-health-results');
  healthButton.disabled=true;healthButton.textContent='Checking…';
  results.textContent='Checking NanaCore, AI provider, linked services and registered MCP servers…';
  const base=window.NanaExtensionsApiRoot;
  const rows=[];
  const check=async(label,path)=>{
   try{
    const response=await window.nanaFetch(base+path,{method:'GET'});
    const data=await response.json().catch(()=>({}));
    rows.push({label,ok:response.ok&&data.ok!==false,status:response.status,detail:data.model?String(data.model):data.service?String(data.service):data.message?String(data.message):''});
    return data;
   }catch(error){rows.push({label,ok:false,status:'Unavailable',detail:'Could not reach the service.'});return null}
  };
  await check('NanaCore API','/health');
  await check('AI model provider','/health/ai');
  const integrationData=await check('Linked workspace services','/v1/integrations/status');
  if(integrationData&&integrationData.integrations){
   for(const name of ['datamind','pharmiq']){
    const item=integrationData.integrations[name];
    if(item)rows.push({label:name==='datamind'?'DataMind':'PharmIQ',ok:!!item.reachable,status:item.status||(item.reachable?'Reachable':'Unavailable'),detail:item.service||item.error||''});
   }
  }
  const configured=state.mcps.filter(x=>x.enabled&&x.url);
  for(const server of configured){
   try{
    const response=await api('/v1/extensions/mcp/discover',{url:server.url,token:mcpSecrets.get(server.id)||''});
    const data=await response.json().catch(()=>({}));
    if(!response.ok||!data.ok)throw Error(data?.error?.message||'MCP handshake failed');
    server.tools=data.tools||[];server.status='Connected';save();
    rows.push({label:'MCP · '+server.name,ok:true,status:'Connected',detail:(server.tools.length||0)+' tools discovered'});
   }catch(error){server.status='Connection failed';save();rows.push({label:'MCP · '+server.name,ok:false,status:'Failed',detail:error.message||'Handshake failed'})}
  }
  results.innerHTML=rows.map(item=>'<div class="nx-health-row"><span class="nx-health-dot '+(item.ok?'ok':'bad')+'"></span><strong>'+esc(item.label)+'</strong><span class="nx-health-state '+(item.ok?'ok':'bad')+'">'+esc(String(item.status))+'</span><small>'+esc(item.detail||'Live response received')+'</small></div>').join('')||'No diagnostics returned.';
  if(configured.length===0)results.insertAdjacentHTML('beforeend','<p class="nx-health-note">No enabled MCP servers are registered. Add one and provide its session credential to test its handshake. Plugin API calls remain confirmation-only because they may change external data.</p>');
  healthButton.disabled=false;healthButton.textContent='Run diagnostics again';
 };
 document.getElementById('nx-plugin-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);state.plugins.push({id:uid(),name:f.get('name'),type:f.get('type'),url:f.get('url'),description:f.get('description'),enabled:true,status:'Registered'});save();render()};
 document.getElementById('nx-mcp-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);state.mcps.push({id:uid(),name:f.get('name'),type:f.get('type'),url:f.get('url'),description:f.get('description'),enabled:false,status:'Needs gateway'});save();render()};
 document.getElementById('nx-skill-form').onsubmit=e=>{
  e.preventDefault();
  const f=new FormData(e.target);
  const name=String(f.get('name')||'').trim().slice(0,70);
  const trigger=String(f.get('trigger')||'').trim().slice(0,180);
  const content=String(f.get('content')||'').trim().slice(0,30000);
  const parseNames=value=>[...new Set(String(value||'').split(',').map(v=>v.trim()).filter(Boolean).map(v=>v.slice(0,70)))];
  const requires=parseNames(f.get('requires'));
  const conflicts=parseNames(f.get('conflicts'));
  if(!name||!content){alert('A skill name and instructions are required.');return;}
  const existing=state.skills.find(skill=>String(skill.name||'').trim().toLowerCase()===name.toLowerCase());
  const now=new Date().toISOString();
  if(existing){
    existing.trigger=trigger;
    existing.content=content;
    existing.description=trigger||'Custom skill instructions';
    existing.requires=requires;
    existing.conflicts=conflicts;
    existing.version=bumpSkillVersion(existing.version);
    existing.updatedAt=now;
    existing.enabled=true;
    existing.status='Updated';
  }else{
    state.skills.push({id:uid(),name,trigger,content,description:trigger||'Custom skill instructions',requires,conflicts,enabled:true,status:'Installed',version:'1.0.0',createdAt:now,updatedAt:now});
  }
  save();render();
};
 document.getElementById('nx-skill-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>30000){alert('Skill file must be 30 KB or smaller.');return}document.querySelector('#nx-skill-form [name=name]').value=f.name.replace(/\.(md|markdown|txt)$/i,'');document.querySelector('#nx-skill-form [name=content]').value=await f.text()};
 document.querySelectorAll('#nana-extension-content [data-toggle]').forEach(el=>el.onchange=()=>{const x=state[el.dataset.toggle].find(v=>v.id===el.dataset.id);if(x){x.enabled=el.checked;save()}});
 document.querySelectorAll('#nana-extension-content [data-remove]').forEach(el=>el.onclick=()=>{if(confirm('Remove this extension?')){const k=el.dataset.remove;state[k]=state[k].filter(x=>x.id!==el.dataset.id);save();render()}});
 document.querySelectorAll('#nana-extension-content [data-edit]').forEach(el=>el.onclick=()=>{const k=el.dataset.edit,x=state[k].find(v=>v.id===el.dataset.id),v=prompt('Update description',x.description||'');if(v!==null){x.description=v;save();render()}});
 document.querySelectorAll('[data-plugin-token]').forEach(el=>el.oninput=()=>pluginSecrets.set(el.dataset.pluginToken,el.value));
 document.querySelectorAll('[data-plugin-auth]').forEach(el=>el.onchange=()=>{const x=state.plugins.find(v=>v.id===el.dataset.pluginAuth);if(x){x.authHeader=el.value;save()}});
 document.querySelectorAll('[data-plugin-method]').forEach(el=>el.onchange=()=>{const x=state.plugins.find(v=>v.id===el.dataset.pluginMethod);if(x){x.method=el.value;save()}});
 document.querySelectorAll('[data-plugin-body]').forEach(el=>el.onchange=()=>{const x=state.plugins.find(v=>v.id===el.dataset.pluginBody);if(x){x.requestBody=el.value;save()}});
 document.querySelectorAll('[data-plugin-run]').forEach(el=>el.onclick=async()=>{const x=state.plugins.find(v=>v.id===el.dataset.pluginRun);if(!x||!x.enabled)return;const method=x.method||'GET';if(!confirm('Send a '+method+' request to '+x.url+'? This may read or change information in the connected service. Continue only if you trust this endpoint.'))return;let body={};try{body=JSON.parse(x.requestBody||'{}');if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Request body must be a JSON object.')}catch(err){alert(err.message);return}el.disabled=true;el.textContent='Sending…';try{const r=await api('/v1/extensions/plugins/request',{url:x.url,method,token:pluginSecrets.get(x.id)||'',authHeader:x.authHeader||'Authorization',body});const d=await r.json();if(!r.ok||!d.ok)throw Error(d?.error?.message||'Plugin API request failed.');x.status='Last request: HTTP '+d.status;save();alert('Plugin API response (HTTP '+d.status+'):\\n'+JSON.stringify(d.result,null,2).slice(0,12000));}catch(err){alert(err.message||'Plugin API request failed.')}finally{el.disabled=false;el.textContent='Run API request'}});
 document.querySelectorAll('[data-mcp-token]').forEach(el=>el.oninput=()=>mcpSecrets.set(el.dataset.mcpToken,el.value));
 document.querySelectorAll('[data-discover]').forEach(el=>el.onclick=async()=>{const x=state.mcps.find(v=>v.id===el.dataset.discover);if(!x)return;if(!x.url||!/^https:\/\//i.test(x.url)){alert('Enter a valid public HTTPS MCP endpoint first.');return}if(!String(x.type).includes('Streamable HTTP')){alert('This hosted gateway currently supports remote Streamable HTTP MCP servers. Local stdio requires the desktop gateway.');return}const token=mcpSecrets.get(x.id)||'';el.disabled=true;el.textContent='Connecting…';try{const r=await api('/v1/extensions/mcp/discover',{url:x.url,token});const d=await r.json();if(!r.ok||!d.ok)throw Error(d?.error?.message||'MCP connection failed.');x.tools=d.tools||[];x.status='Connected';x.enabled=true;save();render()}catch(err){x.status='Connection failed';save();alert(err.message||'Unable to connect to MCP server.');render()}});
 document.querySelectorAll('[data-call-tool]').forEach(el=>el.onclick=async()=>{const x=state.mcps.find(v=>v.id===el.dataset.callTool);if(!x||!x.enabled)return;const name=el.dataset.tool;if(!confirm('Run MCP tool "'+name+'"? This tool may read, change or send information to the connected service. Continue only if you trust this server and its requested action.'))return;const raw=prompt('Enter tool arguments as JSON. Use {} if no arguments are required.','{}');if(raw===null)return;let args;try{args=JSON.parse(raw);if(!args||typeof args!=='object'||Array.isArray(args))throw Error('Arguments must be a JSON object.')}catch(err){alert(err.message||'Invalid JSON arguments.');return}el.disabled=true;el.textContent='Running…';try{const r=await api('/v1/extensions/mcp/call',{url:x.url,token:mcpSecrets.get(x.id)||'',toolName:name,arguments:args});const d=await r.json();if(!r.ok||!d.ok)throw Error(d?.error?.message||'Tool execution failed.');alert('MCP tool result:\\n'+JSON.stringify(d.result,null,2).slice(0,12000))}catch(err){alert(err.message||'Tool execution failed.')}finally{el.disabled=false;el.textContent='Run'}});
 document.getElementById('nx-export').onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.href=u;a.download='nanaai-extension-registry.json';a.click();URL.revokeObjectURL(u)};
 document.getElementById('nx-import').onclick=()=>document.getElementById('nx-import-file').click();
 document.getElementById('nx-import-file').onchange=async e=>{try{const x=JSON.parse(await e.target.files[0].text());['plugins','mcps','skills'].forEach(k=>{if(!Array.isArray(x[k]))throw Error('Invalid registry');state[k]=x[k].map(v=>({...v,id:uid(),enabled:!!v.enabled,...(k==='skills'?{version:/^\d+\.\d+\.\d+$/.test(String(v.version||''))?v.version:'1.0.0',createdAt:v.createdAt||new Date().toISOString(),updatedAt:v.updatedAt||new Date().toISOString()}:{})}))});save();render()}catch(err){alert('Import failed: '+err.message)}};
}
window.NanaExtensions={list:()=>JSON.parse(JSON.stringify(state)),enabled:()=>({plugins:state.plugins.filter(x=>x.enabled).map(x=>({id:x.id,name:x.name,type:x.type,description:x.description,status:x.status,method:x.method||'GET'})),mcps:state.mcps.filter(x=>x.enabled).map(x=>({id:x.id,name:x.name,type:x.type,description:x.description,status:x.status,tools:(x.tools||[]).map(t=>({name:t.name,description:t.description,inputSchema:t.inputSchema||{type:'object',properties:{}}}))})),skills:state.skills.filter(x=>x.enabled).map(({content,...m})=>m)}),getSkillInstructions:(query='')=>{
 const enabled=state.skills.filter(x=>x.enabled);
 const stop=new Set(['the','and','for','when','with','while','during','from','into','that','this','your','you','use','using','about','their','then','than','are','was','were','will','can','how','what','all']);
 const terms=value=>[...new Set((String(value||'').toLowerCase().match(/[a-z0-9]{3,}/g)||[]).map(word=>word.replace(/(ing|ed|es|s)$/,'')).filter(word=>word.length>=3&&!stop.has(word)))];
 const queryTerms=new Set(terms(query));
 const scored=enabled.map((skill,index)=>{
  const triggerTerms=terms(skill.trigger),nameTerms=terms(skill.name);
  const triggerMatches=triggerTerms.filter(word=>queryTerms.has(word)).length;
  const nameMatches=nameTerms.filter(word=>queryTerms.has(word)).length;
  const threshold=Math.min(2,triggerTerms.length);
  const eligible=!String(query||'').trim()||(!triggerTerms.length&&!nameTerms.length)||triggerMatches>=threshold||nameMatches>0;
  return {skill,index,score:triggerMatches+nameMatches*2,eligible};
 });
 const selected=new Map();
 const byName=name=>enabled.find(x=>String(x.name||'').toLowerCase()===String(name||'').toLowerCase());
 const add=(skill,score,trail=[])=>{
  if(!skill||trail.includes(skill.id))return;
  const existing=selected.get(skill.id);
  if(existing&&existing.score>=score)return;
  const conflicts=Array.isArray(skill.conflicts)?skill.conflicts:[];
  const conflict=[...selected.values()].find(item=>conflicts.some(n=>n.toLowerCase()===item.skill.name.toLowerCase())||(Array.isArray(item.skill.conflicts)&&item.skill.conflicts.some(n=>n.toLowerCase()===skill.name.toLowerCase())));
  if(conflict&&conflict.score>=score)return;
  if(conflict)selected.delete(conflict.skill.id);
  selected.set(skill.id,{skill,score});
  for(const requiredName of (Array.isArray(skill.requires)?skill.requires:[])){
   const dependency=byName(requiredName);
   if(dependency)add(dependency,Math.max(1,score-0.25),[...trail,skill.id]);
  }
 };
 scored.filter(item=>item.eligible).sort((a,b)=>b.score-a.score||a.index-b.index).forEach(item=>add(item.skill,item.score));
 return [...selected.values()].slice(0,8).map(({skill})=>({name:skill.name,trigger:skill.trigger,content:skill.content,version:skill.version||'1.0.0',requires:skill.requires||[],conflicts:skill.conflicts||[]}));
},getWorkflowTemplates:()=>workflowTemplates.map(({id,name,description})=>({id,name,description})),useWorkflowTemplate:id=>{const template=workflowTemplates.find(item=>item.id===id);if(!template)throw Error('Unknown workflow template.');return {name:template.name,prompt:template.prompt};},executePlannedAction:async plan=>{if(!plan)throw Error('Missing planned action.');if(plan.action==='plugin'){const x=state.plugins.find(v=>v.id===plan.pluginId&&v.enabled);if(!x)throw Error('The selected plugin is not enabled.');const method=x.method||'GET';const body=plan.body&&typeof plan.body==='object'&&!Array.isArray(plan.body)?plan.body:{};const summary='Nana wants to call plugin '+x.name+' using '+method+'.\n\nPurpose: '+String(x.description||'').slice(0,500)+'\n\nReason: '+String(plan.reason||'').slice(0,500)+'\n\nRequest data:\n'+JSON.stringify(body,null,2).slice(0,5000)+'\n\nThis request will be sent to the configured endpoint and may read or change information. Approve only if you trust this endpoint and action.';if(!confirm(summary))return {approved:false};const r=await api('/v1/extensions/plugins/request',{url:x.url,method,token:pluginSecrets.get(x.id)||'',authHeader:x.authHeader||'Authorization',body});const d=await r.json();if(!r.ok||!d.ok)throw Error(d?.error?.message||'Plugin API request failed.');return {approved:true,server:x.name,tool:method+' API request',result:{status:d.status,result:d.result}};}if(plan.action==='mcp'){const x=state.mcps.find(v=>v.id===plan.serverId&&v.enabled);if(!x)throw Error('The selected MCP server is not enabled.');const tool=(x.tools||[]).find(t=>t.name===plan.toolName);if(!tool)throw Error('The selected MCP tool is no longer available.');const args=plan.arguments&&typeof plan.arguments==='object'&&!Array.isArray(plan.arguments)?plan.arguments:{};const summary='Nana wants to run '+x.name+' → '+tool.name+'.\n\nReason: '+String(plan.reason||'').slice(0,500)+'\n\nArguments:\n'+JSON.stringify(args,null,2).slice(0,5000)+'\n\nThis may access or change information in the connected service. Approve only if you trust this action.';if(!confirm(summary))return {approved:false};const r=await api('/v1/extensions/mcp/call',{url:x.url,token:mcpSecrets.get(x.id)||'',toolName:tool.name,arguments:args});const d=await r.json();if(!r.ok||!d.ok)throw Error(d?.error?.message||'MCP tool execution failed.');return {approved:true,server:x.name,tool:tool.name,result:d.result};}throw Error('Unsupported planned action.');},register:(kind,item)=>{if(!['plugins','mcps','skills'].includes(kind))throw Error('Unsupported extension type');state[kind].push({...item,id:uid(),enabled:false});save();render()}};
document.addEventListener('DOMContentLoaded',render);if(document.readyState!=='loading')render();
})();