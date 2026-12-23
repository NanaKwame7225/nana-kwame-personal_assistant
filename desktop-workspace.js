(function(){
'use strict';
let directoryHandle=null;
const byId=id=>document.getElementById(id);
function status(message,kind='info'){
 const el=byId('nana-desktop-status');if(!el)return;
 el.textContent=message;el.dataset.kind=kind;
}
function safeName(value){
 const name=String(value||'').trim();
 if(!name||name==='.'||name==='..'||/[<>:"/\\|?*\x00-\x1f]/.test(name)||/[. ]$/.test(name))return null;
 return name.slice(0,120);
}
async function permission(){
 if(!directoryHandle)throw new Error('Choose a folder first.');
 let p=typeof directoryHandle.queryPermission==='function'?await directoryHandle.queryPermission({mode:'readwrite'}):'prompt';
 if(p!=='granted')p=await directoryHandle.requestPermission({mode:'readwrite'});
 if(p!=='granted')throw new Error('Folder access was not granted.');
}
function buttonStyle(){return 'padding:8px 10px;border:1px solid var(--nana-line);border-radius:8px;background:#142b43;color:#dceaff;font-size:10px;font-weight:600;cursor:pointer;text-align:left';}
function mount(){
 if(byId('nana-desktop-workspace'))return;
 const anchor=byId('nana-automation-manager');if(!anchor)return;
 const section=document.createElement('section');section.id='nana-desktop-workspace';
 section.style.cssText='margin:0 18px 14px;padding:12px 13px;border:1px solid var(--nana-line);border-radius:11px;background:rgba(10,27,45,.88);display:grid;gap:8px';
 const heading=document.createElement('strong');heading.textContent='Desktop workspace · Files & folders';heading.style.cssText='color:#9fdcff;font-size:11px';
 const help=document.createElement('p');help.textContent='Choose a folder on your PC. NanaAI can create folders and text files inside that folder only, with your approval. Access is not granted to the rest of your computer.';help.style.cssText='color:#9fb3ca;font-size:10px;line-height:1.5';
 const choose=document.createElement('button');choose.type='button';choose.textContent='Choose Desktop or another folder';choose.style.cssText=buttonStyle();
 choose.onclick=async()=>{try{if(!window.showDirectoryPicker)throw new Error('Folder access is not supported here. Use the latest Chrome or Edge.');directoryHandle=await window.showDirectoryPicker({mode:'readwrite'});await permission();status('Connected to selected folder: '+directoryHandle.name,'ok');}catch(e){if(e.name==='AbortError')status('Folder selection cancelled.');else status(e.message||'Could not open folder.','error');}};
 const folder=document.createElement('input');folder.id='nana-desktop-folder-name';folder.placeholder='New folder name';folder.maxLength=120;folder.setAttribute('aria-label','New folder name');
 const createFolder=document.createElement('button');createFolder.type='button';createFolder.textContent='Create folder';createFolder.style.cssText=buttonStyle();
 createFolder.onclick=async()=>{try{const name=safeName(folder.value);if(!name)throw new Error('Enter a valid folder name without Windows reserved characters.');await permission();let exists=false;try{await directoryHandle.getDirectoryHandle(name);exists=true;}catch(e){if(e.name!=='NotFoundError')throw e;}if(exists){status('That folder already exists. No changes made.','error');return;}await directoryHandle.getDirectoryHandle(name,{create:true});folder.value='';status('Folder created: '+name,'ok');}catch(e){status(e.message||'Folder creation failed.','error');}};
 const filename=document.createElement('input');filename.id='nana-desktop-file-name';filename.placeholder='File name, e.g. Notes.txt';filename.maxLength=120;filename.setAttribute('aria-label','New text file name');
 const content=document.createElement('textarea');content.id='nana-desktop-file-content';content.rows=4;content.placeholder='Text to save in the new file';content.setAttribute('aria-label','Text file content');content.style.cssText='width:100%;padding:9px;border:1px solid var(--nana-line);border-radius:8px;background:#091827;color:#eaf2ff;font:inherit;font-size:11px';
 const createFile=document.createElement('button');createFile.type='button';createFile.textContent='Create text file';createFile.style.cssText=buttonStyle();
 createFile.onclick=async()=>{try{const name=safeName(filename.value);if(!name)throw new Error('Enter a valid file name without Windows reserved characters.');if(!/\.(txt|md|csv|json)$/i.test(name))throw new Error('For safety, use .txt, .md, .csv or .json files.');await permission();let exists=false;try{await directoryHandle.getFileHandle(name);exists=true;}catch(e){if(e.name!=='NotFoundError')throw e;}if(exists&&!window.confirm('A file named '+name+' already exists. Replace its contents?'))return;const handle=await directoryHandle.getFileHandle(name,{create:true});const writable=await handle.createWritable();try{await writable.write(content.value);await writable.close();}catch(e){await writable.abort().catch(()=>{});throw e;}status('File saved: '+name,'ok');filename.value='';content.value='';}catch(e){status(e.message||'File creation failed.','error');}};
 const statusEl=document.createElement('p');statusEl.id='nana-desktop-status';statusEl.setAttribute('role','status');statusEl.setAttribute('aria-live','polite');statusEl.style.cssText='margin:0;color:#9fb3ca;font-size:10px;overflow-wrap:anywhere';
 section.append(heading,help,choose,folder,createFolder,filename,content,createFile,statusEl);anchor.insertAdjacentElement('afterend',section);
}
document.addEventListener('DOMContentLoaded',mount,{once:true});
if(document.readyState!=='loading')mount();
})();