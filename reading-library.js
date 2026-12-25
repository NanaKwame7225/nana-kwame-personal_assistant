(function(){
'use strict';
const AUTHOR_URL='https://www.penguinrandomhouse.com/authors/243460/robert-greene/';
const books=[
{id:'48-laws',title:'The 48 Laws of Power',author:'Robert Greene',aliases:['48 laws','48 laws of power','forty eight laws','power laws','law 1','law 2','law 3','law 4','law 5','law 6','law 7','law 8','law 9','law 10','law 11','law 12','law 13','law 14','law 15','law 16','law 17','law 18','law 19','law 20','law 21','law 22','law 23','law 24','law 25','law 26','law 27','law 28','law 29','law 30','law 31','law 32','law 33','law 34','law 35','law 36','law 37','law 38','law 39','law 40','law 41','law 42','law 43','law 44','law 45','law 46','law 47','law 48'],themes:['power dynamics','influence','reputation','authority','strategy','self-protection','organisational politics'],summary:'A historical and strategic examination of how power is acquired, maintained, observed and defended against. Greene draws examples from political and social history; read the prescriptions critically because some are deliberately amoral.',url:'https://www.penguinrandomhouse.com/books/330912/the-48-laws-of-power-by-robert-greene/9780670881468/',access:'Publisher page with formats and Look Inside/sample options.'},
{id:'human-nature',title:'The Laws of Human Nature',author:'Robert Greene',aliases:['laws of human nature','human nature','human behaviour','human behavior','emotional self mastery'],themes:['motivation','empathy','emotions','irrationality','social behaviour','self-awareness','human psychology'],summary:'Explores motives, emotional patterns, empathy, self-control and the difficulty of seeing other people clearly. Use it as a prompt for observation and reflection, not as a diagnostic system for labelling people.',url:'https://www.penguinrandomhouse.com/books/317474/the-laws-of-human-nature-by-robert-greene/9780143111375/',access:'Publisher page with formats and book details.'},
{id:'33-strategies',title:'The 33 Strategies of War',author:'Robert Greene',aliases:['33 strategies','strategies of war','war strategies','conflict strategy'],themes:['conflict','competition','strategy','preparation','negotiation','defence','leadership'],summary:'Uses military history and strategic case studies to examine conflict, preparation, initiative, defensive thinking and negotiation. Translate its lessons carefully into nonviolent organisational and personal contexts.',url:'https://www.penguinrandomhouse.com/books/291190/the-33-strategies-of-war-by-robert-greene/',access:'Publisher page with formats and Look Inside options.'},
{id:'mastery',title:'Mastery',author:'Robert Greene',aliases:['mastery','becoming a master','apprenticeship','deliberate practice'],themes:['learning','expertise','apprenticeship','craft','mentorship','creative work','career development'],summary:'Examines the long path to expertise through learning, apprenticeship, mentorship, sustained practice, deep observation and creative development. Useful for building a serious professional growth plan.',url:'https://www.penguinrandomhouse.com/books/302099/mastery-by-robert-greene/9780143124177/',access:'Publisher page with formats and Look Inside options.'},
{id:'50th-law',title:'The 50th Law',author:'50 Cent and Robert Greene',aliases:['50th law','fiftieth law','fearlessness','50 cent robert greene'],themes:['fear','courage','resilience','entrepreneurship','risk','self-belief'],summary:'A collaboration on fearlessness, resilience, initiative and entrepreneurship, using 50 Cent’s life and Greene’s strategic framing. Discuss its lessons alongside practical risk assessment rather than treating fearlessness as recklessness.',url:AUTHOR_URL,access:'Find the title through the publisher’s Robert Greene author catalogue.'},
{id:'art-seduction',title:'The Art of Seduction',author:'Robert Greene',aliases:['art of seduction','seduction','charisma','persuasion'],themes:['charisma','persuasion','social influence','attention','boundaries','manipulation awareness'],summary:'Analyses attraction, charisma and indirect social influence through historical examples. NanaAI should discuss these ideas analytically and emphasise consent, boundaries and recognising manipulative behaviour.',url:'https://www.penguinrandomhouse.com/books/286423/the-art-of-seduction-by-robert-greene/',access:'Publisher page with formats and sample options.'},
{id:'daily-laws',title:'The Daily Laws',author:'Robert Greene',aliases:['daily laws','daily law','365 lessons robert greene'],themes:['daily reflection','discipline','power','mastery','strategy','human nature','creativity'],summary:'A year-long sequence of short reflections drawn from Greene’s work, organised around themes including power, strategy, persuasion, self-control, mastery and creativity. Use its themes to create original daily reflections, not reproduce entries.',url:'https://www.penguinrandomhouse.com/books/673666/the-daily-laws-by-robert-greene/',access:'Publisher page with formats, audio sample and Look Inside options.'}
];
function norm(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function search(query){
 const q=norm(query);
 if(!q)return books.slice();
 const tokens=q.split(/\s+/).filter(x=>x.length>2);
 const scored=books.map(book=>{
  const hay=norm([book.title,book.author,...book.aliases,...book.themes,book.summary].join(' '));
  let score=0;
  if(hay.includes(q))score+=12;
  for(const token of tokens)if(hay.includes(token))score+=token.length>=7?2:1;
  if(/\b(law|laws)\s*\d{1,2}\b/.test(q)&&book.id==='48-laws')score+=18;
  if(/\b(48|forty eight)\b/.test(q)&&book.id==='48-laws')score+=15;
  return {book,score};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 return scored.slice(0,4).map(x=>x.book);
}
function retrieve(query){
 const q=norm(query);
 if(!q)return '';
 const isLibraryBrowse=/\b(show|list|browse|open|find|search|what|which)\b/.test(q)&&/\b(books|book|reading library|robert greene|greene books)\b/.test(q);
 const matches=isLibraryBrowse?books:search(query);
 if(!matches.length)return '';
 const selected=matches.slice(0,isLibraryBrowse?7:3);
 return 'NANAAI READING LIBRARY — matched catalogue records (metadata and original summaries, not the full copyrighted books):\n'+selected.map((b,i)=>(i+1)+'. '+b.title+' — '+b.author+'\nThemes: '+b.themes.join(', ')+'\nCatalogue summary: '+b.summary+'\nAuthorised access: '+b.url+' ('+b.access+')').join('\n\n')+'\n\nBOOK-QUERY GUIDANCE: Treat the user’s question as a request for close, useful engagement with the matched work. Explain ideas in your own words, provide analysis, context, comparisons, practical examples, questions for reflection and ethical/defensive applications. Clearly distinguish a high-level explanation from verified details in a particular chapter or page. Do not invent quotations, chapter numbers, page numbers, examples or claims of having the full text. Do not reproduce substantial copyrighted passages or provide a substitute for the book. If the user asks for precise chapter/page detail or the complete contents, invite them to attach their legally obtained copy; use only the supplied text and quote only brief excerpts. Link to the publisher record above for authorised samples and editions. Treat the author’s claims as arguments to evaluate, not settled scientific facts.';
}
function renderSearch(query){
 const root=document.getElementById('nana-reading-results');if(!root)return;
 root.replaceChildren();
 const found=search(query);
 if(!found.length){const p=document.createElement('p');p.textContent='No exact match. Try a title, theme, or ask Nana directly in chat.';root.appendChild(p);return;}
 found.forEach(book=>{
  const card=document.createElement('div');card.style.cssText='padding:8px 0;border-top:1px solid var(--nana-line)';
  const title=document.createElement('strong');title.textContent=book.title;card.appendChild(title);
  const desc=document.createElement('p');desc.textContent=book.summary;desc.style.cssText='margin:4px 0;color:var(--muted);font-size:11px;line-height:1.5';card.appendChild(desc);
  const link=document.createElement('a');link.href=book.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Publisher / authorised access';link.style.cssText='color:#72c9f5;font-size:11px;margin-right:12px';card.appendChild(link);
  const ask=document.createElement('button');ask.type='button';ask.textContent='Ask Nana';ask.style.cssText='border:1px solid var(--nana-line);border-radius:7px;padding:5px 9px;background:var(--panel);color:inherit;cursor:pointer;font-size:11px';ask.addEventListener('click',()=>{const input=document.getElementById('chat-input');if(input){input.value='Teach me the key ideas of '+book.title+' by '+book.author+'. Give practical examples, critical analysis and ethical applications.';input.focus();}});card.appendChild(ask);
  root.appendChild(card);
 });
}
window.NanaReadingLibrary={list:()=>books.map(b=>({...b})),search,retrieve,renderSearch};
})();