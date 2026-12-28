'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const source=fs.readFileSync(path.join(__dirname,'..','reading-library.js'),'utf8');
const stored=new Map();
const localValues=new Map();
const context={window:{localStorage:{getItem:key=>localValues.get(key)||null,setItem:(key,value)=>localValues.set(key,value)},
 nanaDBPut:async(_store,value)=>{stored.set(value.id,value);},
 nanaDBAll:async()=>Array.from(stored.values())
}};
vm.runInNewContext(source,context,{timeout:1000});
const lib=context.window.NanaReadingLibrary;
assert(lib,'reading library API must be available');
assert.strictEqual(lib.list().length,8,'all seven Robert Greene titles must be catalogued');
assert(lib.search('The 48 Laws of Power').some(x=>x.id==='48-laws'),'exact title search');
assert.strictEqual(lib.laws().length,48,'all 48 law titles are indexed');
assert(lib.retrieve('List all 48 laws of power').includes('48. Assume Formlessness'),'all-law quick reference is available in chat context');
assert(lib.retrieve('Explain Law 17').includes('Keep Others in Suspended Terror'),'numbered law lookup returns its title');
assert(lib.search('Law 3').some(x=>x.id==='48-laws'),'individual law reference resolves to The 48 Laws of Power');
assert(lib.search('human nature').some(x=>x.id==='human-nature'),'theme/title search');
assert(lib.search('fearlessness').some(x=>x.id==='50th-law'),'alias search');
assert(lib.search('philosophy').length>0,'philosophy query should surface relevant Greene books');
assert(lib.search('Machiavelli').some(x=>x.id==='48-laws'),'Machiavelli cross-reference');
assert(lib.search('The Law of the Sublime').some(x=>x.id==='sublime'),'new title lookup');
assert(lib.retrieve('compare The 33 Strategies of War with The Art of War').includes('The 33 Strategies of War'),'chat retrieval supplies matched title context');
assert(lib.retrieve('show me the books in my reading library').includes('The Daily Laws'),'library browse returns catalogue');
assert(lib.retrieve('show me the books in my reading library').includes('The Law of the Sublime'),'library browse includes all eight titles');
assert(lib.retrieve('explain Law 3 with an ethical workplace example').includes('Authorised access:'),'book prompt contains authorised source route');
assert(lib.retrieve('Please run the Payroll review smoke now.')==='','unrelated workspace tasks must not be intercepted by reading retrieval');
assert(lib.retrieve('Grounded research smoke test: research a NanaAI test topic.')==='','generic research requests must not be intercepted by book catalogue summaries');
for(const book of lib.list()){
 assert(book.title&&book.author&&book.summary&&book.url.startsWith('https://'),'complete metadata and secure publisher link');
 assert(!/full text|entire chapter|complete copy/i.test(book.summary),'catalogue summaries must not imply full text');
}
(async()=>{
 const longText=('Law 3: Strategic thinking and reputation require patience, observation and careful judgement. Human behaviour must be assessed ethically. Courage can be a form of fearlessness. ').repeat(20);
 const imported=await lib.importText('My locally owned book',longText);
 assert(imported.chunks>0,'uploaded book should be chunked and indexed');
 const savedIndex=JSON.parse(localValues.get('nanaReadingBookIndexV1')||'[]');
 assert(savedIndex.some(book=>book.bookId===imported.bookId),'uploaded book metadata should persist locally');
 const excerpts=await lib.retrieveUserBooks('Law 3');
 assert(excerpts.includes('My locally owned book'),'uploaded book title should appear in retrieval');
 assert(excerpts.includes('section 1'),'retrieval should identify its source section');
 const conceptExcerpts=await lib.retrieveUserBooks('courage');
 assert(conceptExcerpts.includes('fearlessness'),'related concept search should retrieve semantically adjacent terms');
 console.log('PASS: 8 reading records; title, law-number, alias, theme, browse and chat-context retrieval; publisher links; local book import and retrieval.');
})().catch(error=>{console.error(error);process.exitCode=1;});
