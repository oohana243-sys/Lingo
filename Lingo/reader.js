(()=>{
const ask=async(op,data,card)=>{
 const r=await chrome.runtime.sendMessage({op,data,card})
 if(r.error)throw Error(r.error)
 return r.value
}
const make=(p,t,v='')=>{let e=document.createElement(t);e.textContent=v;p.append(e);return e}
const host=make(document.documentElement,'lingo-assist')
const root=host.attachShadow({mode:'closed'})
make(root,'style',`
:host{all:initial!important;position:fixed!important;display:block!important;bottom:24px!important;right:20px!important;z-index:2147483647!important;pointer-events:none!important;overflow:visible!important}
section,.tools{pointer-events:auto;user-select:text}
.tools[popover]{inset:auto;margin:0;width:max-content;height:auto}
.tools[popover]::backdrop{background:none;pointer-events:none}
section{width:min(350px,85vw);max-height:72vh;overflow:auto;background:#fff;color:#182444;font:15px/1.6 system-ui,sans-serif;box-shadow:0 12px 48px #101c4650;border:1px solid #becce0;border-radius:17px;padding:16px;overflow-wrap:anywhere}
header{font-weight:bold;color:#3662cf;margin-bottom:10px}button{font:inherit;font-size:13px;padding:6px 11px;border:0;border-radius:9px;cursor:pointer;background:#e6eeff;color:#234aab;margin:3px}
button:hover{background:#d0defc}header button{float:right;margin:0;padding:0 8px;font-size:17px}
p{white-space:pre-wrap;margin:10px 0;font-size:16px}aside{background:#f0f5ff;color:#344664;padding:10px;border-radius:10px;white-space:pre-wrap;margin:9px 0;font-size:14px}
.tools{position:fixed;display:flex;align-items:center;gap:2px;box-sizing:border-box;padding:4px;border:1px solid #d3def0;border-radius:12px;background:#fff;color:#234aab;font:600 13px/1.4 system-ui,sans-serif;box-shadow:0 5px 22px #0f204e30;white-space:nowrap;max-width:calc(100vw - 12px);overflow:auto;user-select:none}
.tools button{margin:0;background:transparent;color:inherit;padding:6px 9px}
.tools button:hover,.tools button:focus-visible{background:#e8efff}
.tools button.primary{color:white;background:#2757cc}
.tools button.primary:hover{background:#1744ae}
.tools .dismiss{font-size:16px;line-height:18px;color:#73819e;padding:5px}
@media(prefers-color-scheme:dark){.tools{background:#182441;color:#e3ebff;border-color:#354a70}.tools button:hover,.tools button:focus-visible{background:#32476a}}
@media(prefers-color-scheme:dark){section{background:#152137;color:#edf4ff}aside,button{background:#243857;color:#dae9ff}header{color:#8fbaff}button:hover{background:#395783}}
`)
let panel,serial=0
function close(){serial++;panel?.remove();panel=null}
function btn(p,v,f){const b=make(p,'button',v);b.onclick=f;return b}
function mount(){
 const modal=document.activeElement?.closest('dialog:modal')||getSelection()?.anchorNode?.parentElement?.closest('dialog:modal')||document.querySelector('dialog:modal')
 const parent=modal||document.fullscreenElement||document.documentElement
 if(parent&&host.parentNode!==parent){
  parent.append(host)
  if(modal)modal.addEventListener('close',()=>{
   if(host.parentNode===modal){hideTools();mount()}
  },{once:true})
 }
}
function open(title){
 mount()
 close();panel=make(root,'section')
 let h=make(panel,'header','Lingo   /   '+title);btn(h,'×',close)
 return make(panel,'div')
}
function notice(t){let p=open('提示');p.textContent=t;setTimeout(()=>{if(p.isConnected)close()},4800)}
let mode='off',words=[],ready=false,err='',timer,busy=false,total=0,rev=0
const records=new Map(),queue=new Set();let seen=new WeakMap()
const ui=createLingoInterface(root,host,mount,ask)
const ignore='input,textarea,select,button,pre,code,script,style,nav,footer,form,[contenteditable]:not([contenteditable=false]),[role=textbox],[aria-hidden=true],[data-lingo-cn]'
const sel='p,h1,h2,h3,h4,h5,h6,li,blockquote,figcaption,td,dd,[lang=en],.commtext,.comment-body,.post-body,.cooked,[data-testid=tweetText],article div,main div,[role=main] div,.post-text,.comment-text,.reply-content,.topic_content,.reply_content,[role=article] div'
const candidates=()=>mode==='full'?sel+',div,section,article,dt,legend,address,[role=heading]':sel
function src(e){
 const text=e.innerText?.trim()||''
 const t=records.get(e)?.t
 // Translations inserted inside a card must not become part of the next request.
 if(t?.parentElement!==e)return text
 const tail=t.innerText?.trim()
 return tail&&text.endsWith(tail)?text.slice(0,-tail.length).trimEnd():text
}
const eligible=e=>e.isConnected&&!e.closest(ignore)&&!e.querySelector('[lang=en],[data-testid=tweetText],.commtext,.cooked,.comment-body,.post-body,p,h1,h2,h3,h4,h5,h6,li,blockquote,div,pre,textarea,[contenteditable=true],[data-lingo-cn]')&&
 !e.closest('a,summary,[role=button],[role=menuitem],[role=tab],[role=navigation],[role=toolbar],[role=menu],[data-lingo-ignore],[translate=no],.notranslate')&&
 !e.querySelector('button,[role=button],input,select,summary,[role=textbox]')&&
 (mode!=='full'||!e.querySelector('article,section,dt,dd,td,figcaption,legend,address,[role=heading]'))
const io=new IntersectionObserver(es=>{
 for(const {target:e,isIntersecting:on} of es)on?queue.add(e):queue.delete(e)
 schedule()
},{rootMargin:'150px'})
function schedule(){
 if(!timer)timer=setTimeout(()=>{timer=null;run()},160)
}
function style(t){t.style.filter=mode==='blur'?'blur(5px)':'none'}
function draw(e,s,v,placement){
 const t=document.createElement('span');t.dataset.lingoCn='';t.lang='zh-CN';t.textContent=v
 t.style.cssText='display:block;box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere;text-align:left;white-space:normal;font:normal 0.96em/1.65 system-ui,sans-serif;color:inherit;opacity:.83;border-left:2px solid #7094e6;padding-left:10px;margin:6px 0 10px;transition:filter .15s'
 if(mode==='full'||placement==='inside')t.style.contain='inline-size'
 style(t);t.onmouseenter=()=>t.style.filter='none';t.onmouseleave=()=>style(t)
 if(placement==='inside')e.append(t)
 else e.after(t)
 records.set(e,{s,t})
}
async function run(){
 if(busy||err||mode==='off'||!ready)return
 let batch=[],size=0
 for(const e of queue){
 queue.delete(e)
 if(!eligible(e)||records.has(e)||!e.getClientRects().length||!ui.placement(e))continue
 let s=src(e)
 const minWords=mode==='full'&&e.matches('p,h1,h2,h3,h4,h5,h6,blockquote,dt,dd,[role=heading]')?1:2
 if(s.length>6000||(s.match(/[a-z]{2,}/ig)||[]).length<minWords||/[\u4e00-\u9fff]/.test(s))continue
 batch.push([e,s]);size+=s.length;if(batch.length>=8||size>3200)break
 }
 if(!batch.length)return
 busy=true;let start=rev
 try{
 const out=await ask('read',batch.map(x=>x[1]))
 if(start===rev)batch.forEach(([e,s],i)=>{
  if(!eligible(e)||records.has(e)||src(e)!==s)return
  const dest=ui.placement(e)
  if(dest){draw(e,s,out[i],dest);total++}
 })
 }catch(x){if(start===rev){err=x.message;notice(err+'，重新选择阅读模式可重试')}}
 finally{busy=false;if(queue.size)schedule()}
}
function watch(e){
 if(!eligible(e)||records.has(e))return
 const s=e.textContent
 if(seen.get(e)===s)return
 seen.set(e,s);io.unobserve(e);io.observe(e)
}
const marks=globalThis.Highlight?new Highlight():null
if(marks){CSS.highlights.set('lingo-review',marks);make(document.documentElement,'style','::highlight(lingo-review){background:#ffe190;color:#212637}')}
let pattern
function mark(el){
 if(!pattern||!marks||marks.size>1500||el.closest(ignore))return
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 let n
 while(n=w.nextNode()){
 if(n.parentElement.closest(ignore))continue
 for(const m of n.data.matchAll(pattern)){let r=new Range();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);marks.add(r)}
 }
}
function scan(el){
 if(!el?.isConnected||el.closest(ignore))return
 if(mode!=='off'&&ready){
 if(el.matches(candidates()))watch(el)
 el.querySelectorAll(candidates()).forEach(watch)
 }
 mark(el)
}
const observer=new MutationObserver(changes=>{
 for(const [e,{s,t}] of records)if(!e.isConnected||!t.isConnected||changes.some(c=>e.contains(c.target))&&src(e)!==s){t.remove();records.delete(e);seen.delete(e);if(e.isConnected)watch(e)}
 for(const c of changes){
 let e=c.target.nodeType===1?c.target:c.target.parentElement
 if(!e||e.closest(ignore))continue
 for(const n of c.addedNodes)if(n.nodeType===1)scan(n)
 if(c.type==='characterData'||[...c.addedNodes].some(n=>n.nodeType===3||n.nodeType===1&&!n.hasAttribute('data-lingo-cn'))){
 let a=e.closest(candidates());if(a&&mode!=='off')watch(a);mark(e)
 }
 }
})
let updating=0
async function update(){
 const token=++updating
 const c=await ask('config')
 if(token!==updating)return
 configure(c)
 mode=c.mode;ready=c.ready;words=c.words;err='';rev++
 io.disconnect();queue.clear();observer.disconnect();marks?.clear()
 for(const [e,{s,t}] of records){
  if(!ready||mode==='off'||!t.isConnected||!e.isConnected||!e.matches(candidates())||src(e)!==s){
   t.remove();records.delete(e)
  }else style(t)
 }
 if(mode==='full'&&ready)ui.start()
 else ui.stop()
 pattern=null
 const list=words.filter(w=>w.length<=65&&/^[a-z '’-]+$/i.test(w))
 if(list.length)pattern=new RegExp('\\b(?:'+list.join('|')+')\\b','gi')
 seenReset()
}
function seenReset(){
 seen=new WeakMap()
 if(mode!=='off'||pattern){scan(document.body);observer.observe(document.body,{childList:true,subtree:true,characterData:true})}
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m.op==='page'){reply({site:location.origin});return}
 if(s.id!==chrome.runtime.id)return
 if(m.op==='probe'&&s.url===chrome.runtime.getURL('popup.html')){
  if(m.preview){
   configure(m.prefs)
   hideTools()
   if(showSelection){
    const sel=pick()
    if(sel)showPicked(sel)
    else notice('划词浮窗已连接。请用鼠标拖选网页里的英文，松开后看选区旁边。')
   }
  }
  reply({version:chrome.runtime.getManifest().version,enabled:showSelection,visible:!!bar?.isConnected})
  return
 }
 if(m.op==='settings'){configure(m.prefs);reply(true);return}
 if((m.op==='action'&&s.url===chrome.runtime.getURL('popup.html')||m.op==='menu'&&!s.tab)&&m.site===location.origin){
 if(!['a','s','e','w','r','t'].includes(m.key)){reply({error:'未知操作'});return}
 reply({ok:true})
 if(m.subframe)return notice('嵌入式页面暂不支持，请在独立标签页打开原文')
 const f=m.op==='menu'&&'ewr'.includes(m.key)?contextField:activeField()
 dispatch(m.key,f,m.selected)
 return
 }
 if(m.op==='update'){
 if(!m.reload){
  const side=mode==='full'?ui.count():0
  reply(err||(busy?'正在翻译正文…':'正文 '+records.size+' 段'+(mode==='full'?' · 同行菜单 '+side+' 项':'')))
  return
 }
 update().then(()=>reply('已更新阅读设置'),x=>reply(x.message));return true
 }
})

function field(e){
 if(!e?.matches||e.closest('[aria-disabled=true],[aria-readonly=true],[data-lingo-ignore]'))return
 if(e.matches('textarea,input:is([type=text],[type=search],:not([type]))')&&!e.disabled&&!e.readOnly&&!/(password|one-time-code|cc-|username)/i.test(e.autocomplete))return e
 if(e.isContentEditable)return e.closest('[contenteditable]')||e
}
const read=e=>e.isContentEditable?e.innerText:e.value
function replace(e,before,v){
 if(!e.isConnected||read(e)!==before)return notice('草稿已变化，请重新转换')
 e.focus()
 if(e.isContentEditable){
 const r=new Range();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r)
 if(!document.execCommand('insertText',false,v))return notice('编辑器不支持替换，请用复制按钮')
 }else{
 Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value').set.call(e,v)
 e.dispatchEvent(new Event('input',{bubbles:true,composed:true}))
 }
 close()
}
async function show(kind,text,context='',e=null,auto=false){
 if(!text.trim())return notice('请先输入草稿或选中英文')
 if(text.length>5000)return notice('请选取 5000 字以内的内容')
 let p=open(({learn:'英文解析',translate:'选中翻译',write:'英文回复',search:'英文搜索',fix:'英文纠错'})[kind]),token=serial
 p.textContent='正在处理…'
 const url=location.origin+location.pathname
 try{
 let a=await ask(kind,{text,context})
 if(token!==serial)return
 p.textContent=''
 if(kind==='learn')make(p,'strong',text)
 for(const v of [a.main,a.alt]){
 if(!v||typeof v!=='string')continue
 make(p,'p',v)
 if(e)btn(p,'替换草稿',()=>replace(e,text,v))
 btn(p,'复制',async ev=>{let b=ev.currentTarget;try{await navigator.clipboard.writeText(v);b.textContent='已复制'}catch{b.textContent='请手动复制'}})
 }
 make(p,'aside',a.note)
 if(kind==='learn'){
 let b=btn(p,'＋ 收藏',async()=>{try{await ask('saveCard',null,{text,context,url,main:a.main,note:a.note,done:false});b.textContent='已收藏'}catch{b.textContent='保存失败'}})
 if(auto)b.click()
 }
 }catch(x){p.textContent=x.message}
}
function around(n,t){
 let s=n?.parentElement?.closest('p,li,blockquote,div,article')?.innerText||n?.textContent||''
 let i=Math.max(0,s.indexOf(t));return s.slice(Math.max(0,i-180),i+t.length+180)
}
let shortcuts={...LingoKeys.defaults},showSelection=false,showField=false
let bar,contextField,hover,delay,drag=false,point=null
function activeField(){
 let el=document.activeElement
 while(el?.shadowRoot?.activeElement)el=el.shadowRoot.activeElement
 return field(el)
}
function configure(pref){
 shortcuts={...LingoKeys.defaults,...pref.shortcuts}
 showSelection=pref.showSelection!==false
 showField=pref.showField!==false
 hideTools()
 if(activeField()||getSelection()?.toString().trim())queueTools()
}
function hideTools(){
 clearTimeout(delay)
 bar?.remove()
 bar=null
}
function place(box,rect,above){
 const w=box.offsetWidth,h=box.offsetHeight
 const x=above?(rect.left+rect.right-w)/2:rect.right-w
 const top=rect.top-h-7,bottom=rect.bottom+7
 const y=above? (top>=5?top:bottom):(bottom+h<innerHeight-5?bottom:top)
 box.style.left=Math.max(6,Math.min(innerWidth-w-6,x))+'px'
 box.style.top=Math.max(6,Math.min(innerHeight-h-6,y))+'px'
}
function tools(items,rect,target,selected){
 if(!rect||rect.bottom<0||rect.top>innerHeight||rect.right<0||rect.left>innerWidth)return
 mount()
 const el=bar=make(root,'div')
 el.className='tools';el.setAttribute('role','toolbar')
 el.setAttribute('aria-label',selected?'Lingo 选文':'Lingo 草稿')
 el.addEventListener('mousedown',ev=>ev.preventDefault())
 for(const [i,[k,label]] of items.entries()){
  const b=btn(el,label,ev=>{if(ev.isTrusted)dispatch(k,target,selected)})
  b.dataset.action=k
  if(!i)b.className='primary'
  b.title=[LingoKeys.names[k],LingoKeys.label(shortcuts[k]),'发送至 DeepSeek 处理'].join(' · ')
 }
 const dismiss=btn(el,'×',hideTools)
 dismiss.className='dismiss';dismiss.setAttribute('aria-label','收起工具栏')
 if(el.showPopover){
  try{el.popover='manual';el.showPopover()}catch{el.removeAttribute('popover')}
 }
 place(el,rect,!!selected)
}
function pick(){
 if(!showSelection||document.activeElement?.matches('input[type=password],select'))return
 const fieldEl=activeField()
 if(!fieldEl&&document.activeElement?.matches('input,textarea'))return
 const s=getSelection()
 const input=fieldEl?.matches('textarea,input')
 let text=input?fieldEl.value.slice(fieldEl.selectionStart,fieldEl.selectionEnd):s?.toString()
 text=text?.trim()
 if(!text||!/[a-z]/i.test(text)||text.length>5000)return
 const range=!input&&s.rangeCount?s.getRangeAt(0):null
 let rect=input?fieldEl.getBoundingClientRect():range?.getBoundingClientRect()
 if(!rect?.height||(!rect.width&&point)){
  if(!point)return
  rect=new DOMRect(point.x,point.y,1,16)
 }else if(range&&rect.height>innerHeight*.6){
  const lines=[...range.getClientRects()].filter(r=>r.width&&r.bottom>0&&r.top<innerHeight)
  if(lines.length)rect=lines[0]
 }
 return {text,rect}
}
function showPicked({text,rect}){
 tools([['t','翻译'],['a','解析'],['s','收藏']],rect,null,text)
}
function refreshTools(){
 hideTools()
 if(drag||!chrome.runtime.id||document.hidden||document.activeElement===host)return
 const selected=pick()
 if(selected)return showPicked(selected)
 const e=activeField()
 if(e){
  if(!showField||!read(e).trim())return
  const search=e.type==='search'||e.closest('[role=search]')||/search|搜索/i.test(e.placeholder||'')
  const choices={w:'英文回复',e:'搜索词',r:'纠错'}
  const order=search?'ewr':'wer'
  tools([...order].map(k=>[k,choices[k]]),e.getBoundingClientRect(),e)
  return
 }
}
function queueTools(){
 clearTimeout(delay)
 delay=setTimeout(refreshTools,75)
}
document.addEventListener('selectionchange',queueTools,true)
window.addEventListener('pointerdown',ev=>{
 if(ev.target===host)return
 drag=ev.button===0;point=null;hideTools()
},true)
for(const name of ['pointerup','pointercancel','mouseup','dragend'])window.addEventListener(name,ev=>{
 drag=false
 if(ev.target!==host&&ev.button===0){
  point={x:ev.clientX,y:ev.clientY}
  queueTools()
 }
},true)
window.addEventListener('blur',()=>{drag=false})
window.addEventListener('focus',queueTools)
window.addEventListener('keyup',ev=>{
 if(ev.key==='Shift'||ev.key.startsWith('Arrow')){drag=false;queueTools()}
},true)
window.addEventListener('mousemove',ev=>{
 if(drag&&!ev.buttons){drag=false;queueTools()}
},true)
for(const name of ['input','focusin','focusout','compositionend'])window.addEventListener(name,ev=>{
 if(ev.target!==host&&!ev.isComposing)queueTools()
},true)
for(const name of ['scroll','resize'])window.addEventListener(name,ev=>{
 if(ev.target===host)return
 if(bar){hideTools();queueTools()}
},{capture:true,passive:true})
window.addEventListener('contextmenu',ev=>{
 if(ev.isTrusted)contextField=field(ev.composedPath()[0])
 hideTools()
},true)
function dispatch(k,target,selected){
 clearTimeout(hover)
 hideTools()
 perform(k,target,selected).catch(x=>notice(x.message))
}
window.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){hideTools();if(panel)close();return}
 if(!ev.isTrusted||ev.repeat||ev.target===host||!chrome.runtime.id)return
 const combo=LingoKeys.combo(ev)
 if(!combo)return
 const k=Object.keys(shortcuts).find(id=>shortcuts[id]===combo)
 if(!k)return
 ev.preventDefault();ev.stopImmediatePropagation()
 dispatch(k,ev.composedPath()[0])
},true)
async function perform(k,target,selected){
 if(!ready)return notice('请先在 Lingo 设置中验证并保存 DeepSeek 密钥')
 if(k==='q'){
 if(mode==='off'&&!confirm('启用此站双语阅读？可见正文将发送至 DeepSeek 并按量计费。'))return
 let v=await ask('toggle');notice(v==='off'?'已切换为仅英文':'已开启双语阅读');return
 }
 if(['t','a','s'].includes(k)){
 const s=getSelection(),t=(selected??s.toString()).trim()
 if(!t||document.activeElement?.matches('input[type=password]'))return notice('请先在网页正文中选中英文')
 const context=k==='t'||s.toString().trim()!==t?'':around(s.anchorNode,t)
 return show(k==='t'?'translate':'learn',t,context,null,k==='s')
 }
 const e=field(target)
 if(!e?.isConnected)return notice('请先点击网页里的搜索框或回复框，输入草稿后再试')
 return show(({e:'search',w:'write',r:'fix'})[k],read(e),'',e)
}
update().catch(x=>notice(x.message))

window.addEventListener('keyup',e=>{if(e.key==='Alt')clearTimeout(hover)})
window.addEventListener('mousemove',ev=>{
 clearTimeout(hover)
 if(!ev.isTrusted||!ev.altKey||ev.buttons||ev.target===host||ev.target.closest(ignore))return
 hover=setTimeout(()=>{
 let r=document.caretRangeFromPoint(ev.clientX,ev.clientY),n=r?.startContainer
 if(n?.nodeType!==3)return
 for(const m of n.data.matchAll(/[A-Za-z][A-Za-z'’-]*/g))if(m.index<=r.startOffset&&r.startOffset<m.index+m[0].length){
 show('learn',m[0],around(n,m[0]));break}
 },600)
})
})()




