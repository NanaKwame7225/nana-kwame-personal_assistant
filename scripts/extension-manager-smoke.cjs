'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('extensions/manager.js', 'utf8');
const registry = {
  plugins: [], mcps: [],
  skills: [
    { id:'foundation', name:'Research Foundations', trigger:'', content:'Use primary sources.', enabled:true, version:'1.0.0' },
    { id:'payroll', name:'Payroll Analysis', trigger:'When preparing payroll analysis', content:'Reconcile totals and exceptions.', enabled:true, version:'1.0.0', requires:['Research Foundations'], conflicts:['Quick Payroll Summary'] },
    { id:'quick', name:'Quick Payroll Summary', trigger:'When preparing payroll analysis', content:'Short summary only.', enabled:true, version:'1.0.0', conflicts:['Payroll Analysis'] },
    { id:'disabled', name:'Disabled Skill', trigger:'When preparing payroll analysis', content:'Must not load.', enabled:false, version:'1.0.0' }
  ]
};
const store = new Map([['nanaai.extensions.registry.v1', JSON.stringify(registry)]]);
const sandbox = {
  window: {},
  document: { readyState:'loading', addEventListener(){} },
  localStorage: { getItem:key=>store.get(key)||null, setItem:(key,value)=>store.set(key,value) },
  console, Date, Map, Math, JSON, Set, String, Array, Error, URL, Blob, FormData
};
vm.runInNewContext(source, sandbox, { filename:'extensions/manager.js' });
const api = sandbox.window.NanaExtensions;
assert.ok(api, 'Extension manager API must initialize');
const selected = api.getSkillInstructions('Please prepare payroll analysis');
const names = selected.map(skill=>skill.name);
assert.ok(names.includes('Payroll Analysis'), 'Relevant primary skill must be selected');
assert.ok(names.includes('Research Foundations'), 'Required skill must be recursively included');
assert.ok(!names.includes('Quick Payroll Summary'), 'Conflicting skill must be excluded in favor of the higher-scoring primary skill');
assert.ok(!names.includes('Disabled Skill'), 'Disabled skills must never be selected');
assert.ok(names.length <= 8, 'Skill selection must remain bounded');
const templates = api.getWorkflowTemplates();
assert.equal(templates.length, 3, 'Three reusable workflow templates must be registered');
const project = api.useWorkflowTemplate('project-charter');
assert.match(project.prompt, /milestones/i, 'Project template must include delivery milestones');
assert.throws(()=>api.useWorkflowTemplate('unknown'), /Unknown workflow template/, 'Unknown template IDs must fail closed');
console.log('PASS: skill dependency expansion, conflict resolution, disabled-skill exclusion and bounded selection.');
console.log('PASS: three reusable workflow templates are available and return reviewed structured prompts.');
