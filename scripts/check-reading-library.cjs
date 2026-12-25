'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const source=fs.readFileSync(path.join(__dirname,'..','reading-library.js'),'utf8');
const stored=new Map();\nconst context={window:{nanaDBPut:async(_store,value)=>{stored.set(value.id,value);},nanaDBAll:async()=>Array.from(stored.values())}};
vm.runInNewContext(source,context,{timeout:1000});
const lib=context.window.NanaReadingLibrary;
assert(lib,'reading library API must be available');
assert.strictEqual(lib.list().length,7,'all seven Robert Greene titles must be catalogued');
assert(lib.search('The 48 Laws of Power').some(x=>x.id==='48-laws'),'exact title search');
assert(lib.search('Law 3').some(x=>x.id==='48-laws'),'individual law reference resolves to The 48 Laws of Power');
assert(lib.search('human nature').some(x=>x.id==='human-nature'),'theme/title search');
assert(lib.search('fearlessness').some(x=>x.id==='50th-law'),'alias search');
assert(lib.retrieve('compare The 33 Strategies of War with The Art of War').includes('The 33 Strategies of War'),'chat retrieval supplies matched title context');
assert(lib.retrieve('show me the books in my reading library').includes('The Daily Laws'),'library browse returns catalogue');
assert(lib.retrieve('explain Law 3 with an ethical workplace example').includes('Authorised access:'),'book prompt contains authorised source route');
for(const book of lib.list()){
 assert(book.title&&book.author&&book.summary&&book.url.startsWith('https://'),'complete metadata and secure publisher link');
 assert(!/full text|entire chapter|complete copy/i.test(book.summary),'catalogue summaries must not imply full text');
}
(async()=>{\n const longText=('Power and reputation require patience, observation and careful judgement. Human behaviour and strategic thinking must be assessed ethically. ').repeat(20);\n const imported=await lib.importText('My locally owned book',longText);\n assert(imported.chunks>0,'uploaded book should be chunked and indexed');\n const excerpts=await lib.retrieveUserBooks('reputation strategic thinking');\n assert(excerpts.includes('My locally owned book'),'uploaded book title should appear in retrieval');\n assert(excerpts.includes('section 1'),'retrieval should identify its source section');\n console.log('PASS: 7 reading records; title, law-number, alias, theme, browse and chat-context retrieval; publisher links; no full-text claims; local book import and retrieval.');\n})().catch(error=>{console.error(error);process.exitCode=1;});
