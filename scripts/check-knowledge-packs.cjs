'use strict';
const fs=require('fs');
const vm=require('vm');
const assert=require('assert');
const path=require('path');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'knowledge-packs.js'),'utf8');
const context={window:{}};
vm.runInNewContext(source,context,{timeout:1000});
const packs=context.window.NanaKnowledgePacks;
assert(Array.isArray(packs),'knowledge pack registry must be an array');
assert(packs.length>=18,'expected broad coverage across disciplines');
const ids=new Set(),names=new Set();
let total=0;
for(const pack of packs){
 for(const key of ['id','name','trigger','description','content'])assert.strictEqual(typeof pack[key],'string',pack.id+' missing '+key);
 assert(pack.id.startsWith('knowledge-'),'unexpected pack id '+pack.id);
 assert(!ids.has(pack.id),'duplicate id '+pack.id);ids.add(pack.id);
 assert(!names.has(pack.name),'duplicate name '+pack.name);names.add(pack.name);
 assert(pack.content.length>=300,'pack too thin: '+pack.id);
 assert(pack.trigger.length>=20,'trigger too short: '+pack.id);
 assert.strictEqual(pack.enabled,true,'default packs should be enabled');
 total+=pack.content.length;
 const urls=pack.content.match(/https:\/\/[^\s;]+/g)||[];
 assert(urls.length>0,'pack has no source links: '+pack.id);
 for(const url of urls)assert(/^https:\/\/[a-z0-9.-]+(?:\/[^\s]*)?$/i.test(url.replace(/[.,)]+$/,'')),'invalid source URL: '+url);
}
assert(packs.some(p=>p.id==='knowledge-power-strategy' && p.name.includes('Power, Strategy')),'dedicated power and strategy pack must be present');
assert(total<=24000,'knowledge pack instructions exceed 24 KB prompt budget: '+total);
const storage=new Map();
storage.set('nanaai.extensions.registry.v1',JSON.stringify({plugins:[],mcps:[],skills:[{id:'user-skill',name:'User Skill',trigger:'custom',content:'preserve me',enabled:true}]}));
const managerContext={
 window:{NanaKnowledgePacks:packs,NanaExtensionsApiRoot:'https://example.invalid',nanaFetch:async()=>{throw Error('not used')}},
 localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)},
 document:{readyState:'loading',addEventListener:()=>{},getElementById:()=>null},
 console
};
const manager=fs.readFileSync(path.join(root,'extensions','manager.js'),'utf8');
vm.runInNewContext(manager,managerContext,{timeout:1000});
let registry=managerContext.window.NanaExtensions.list();
assert.strictEqual(registry.skills.length,packs.length+1,'seed all packs while preserving pre-existing skills');
assert(registry.skills.some(s=>s.id==='user-skill'),'existing user skill must be preserved');
assert(registry.skills.filter(s=>s.id.startsWith('knowledge-')).every(s=>s.enabled),'seeded knowledge packs must be enabled');
const saved=JSON.parse(storage.get('nanaai.extensions.registry.v1'));
assert.strictEqual(saved.skills.length,packs.length+1,'seed must persist to local registry');
assert.strictEqual(registry.mcps.length,2,'seed two reviewed remote MCP candidates');
assert(registry.mcps.every(m=>m.enabled===false),'MCP candidates must remain disabled until explicitly connected');
assert(registry.mcps.some(m=>m.url==='https://learn.microsoft.com/api/mcp'),'Microsoft Learn MCP endpoint should be present');
assert(registry.mcps.some(m=>m.url==='https://api.githubcopilot.com/mcp'),'GitHub MCP endpoint should be present');
console.log('PASS: '+packs.length+' knowledge packs; '+total+' instruction characters; unique metadata/source links; prompt budget; local registry seeding, persistence and custom-skill preservation validated.');
