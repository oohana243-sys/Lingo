const $=s=>document.querySelector(s),db=chrome.storage.local
const msg=t=>$('#status').textContent=t
let tab,site
const help='请在普通网页按 Ctrl + R 刷新，再打开 Lingo。浏览器内部页和扩展商店无法使用。'
const send=m=>chrome.tabs.sendMessage(tab.id,m,{frameId:0})
async function checkPage(preview=false){
 const label=$('#connection'),button=$('#probe')
 label.classList.remove('warn')
 if(!site){label.textContent='请到普通网页中使用';button.disabled=true;return}
 try{
  const prefs=await db.get(['shortcuts','showSelection','showField'])
  const state=await send({op:'probe',preview,prefs})
  if(state?.version!==chrome.runtime.getManifest().version)throw Error()
  if(prefs.showSelection===false){
   label.textContent='划词浮窗已关闭'
   button.textContent='开启浮窗'
   return
  }
  label.textContent='网页已连接 · 划词浮窗已开启'
  button.textContent='测试浮窗'
  if(preview)window.close()
 }catch{
  label.classList.add('warn')
  label.textContent='未连接。保存草稿后按 Ctrl + R 刷新网页，并检查扩展的网站访问权限。'
  button.textContent='重新检测'
 }
}
$('#probe').onclick=async()=>{
 if($('#probe').textContent==='开启浮窗'){
  await db.set({showSelection:true})
  $('#showSelection').checked=true
 }
 await checkPage(true)
}
let countTimer
const tell=async(reload=false)=>{
 if(!site)return
 clearTimeout(countTimer)
 try{
 const n=await send({op:'update',reload})
 if(typeof n!=='string')throw Error()
 $('#count').textContent=n
 if($('#modes .on')?.dataset.m!=='off')countTimer=setTimeout(()=>tell(),1800)
 }catch{msg(help)}
}
function needKey(){show(2);msg('请先验证并保存 DeepSeek 密钥，再使用此功能。');$('#key').focus()}
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=async()=>{
 if(!site)return msg(help)
 const k=b.dataset.action
 if(k==='q'){
 const on=$('#modes .on')?.dataset.m
 return $(on==='off'?'[data-m=both]':'[data-m=off]').click()
 }
 if(!(await db.get('key')).key)return needKey()
 try {
 const response=await send({op:'action',site,key:k})
 if(!response?.ok)return msg(response?.error||help)
 window.close()
 }catch{msg(help)}
})
function show(i){
 finishRecord()
 document.querySelectorAll('section').forEach((s,j)=>s.hidden=i!==j)
 document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('on',i===j))
 if(i===1)book()
}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{msg(i===0&&!site?help:'');show(i)})
async function refresh(){
 const {key,sites={}}=await db.get(['key','sites'])
 const mode=sites[site]||'off'
 $('#modeHint').textContent=({
  off:'自动翻译已关闭。选「全网页」可同时翻译正文和界面。',
  both:'原文下方显示中文，保留网页原有的菜单和按钮。',
  full:'正文下方显示中文。侧栏有空位时同行显示，按钮和窄菜单悬停或聚焦看译文。',
  blur:'译文默认模糊，鼠标移到译文上即可查看。'
 })[mode]
 $('#state').textContent=key?'已配置 · DeepSeek':'未配置密钥'
 for(let b of $('#modes').children){
 b.classList.toggle('on',b.dataset.m===mode)
 b.setAttribute('aria-pressed',String(b.dataset.m===mode))
 b.disabled=!site
 b.onclick=async()=>{
 if(!key&&b.dataset.m!=='off')return needKey()
 const {sites={}}=await db.get('sites');sites[site]=b.dataset.m
 const retry=b.classList.contains('on')
 await db.set({sites});msg('已选择「'+b.textContent+'」');await refresh();await tell(retry)
 }}
}
$('#save').onclick=async()=>{
 let key=$('#key').value.trim()
 if(!key)return msg('请填写密钥')
 $('#save').disabled=true;msg('正在验证…')
 try{
 let a=await chrome.runtime.sendMessage({op:'test',key})
 if(a.error)return msg(a.error)
 await db.set({key});$('#key').value='';show(0);msg('连接成功，选择阅读模式即可。');await refresh();await tell()
 }finally{$('#save').disabled=false}
}
$('#forget').onclick=async()=>{await db.remove(['key','sites']);$('#key').value='';await refresh();await tell();msg('密钥已移除，自动翻译已关闭')}
$('#clear').onclick=async()=>{await db.remove((await db.getKeys()).filter(k=>k.startsWith('tr')));msg('缓存已清空')}
$('#reset').onclick=async()=>{await db.remove('sites');await refresh();await tell();msg('已关闭全部自动翻译')}
function add(p,t,v){const el=document.createElement(t);el.textContent=v;p.append(el);return el}
async function book(){
 const {cards=[]}=await db.get('cards')
 $('#total').textContent=cards.length?'待复习 '+cards.filter(c=>!c.done).length+' / '+cards.length:'选中英文后点「收藏」即可加入生词本'
 $('#cards').replaceChildren()
 for(const c of cards.sort((a,b)=>Number(a.done)-Number(b.done))){
 const box=add($('#cards'),'article',''),d=add(box,'details','')
 add(d,'summary',(c.done?'✓ ':'')+c.text)
 add(d,'p',c.context);add(d,'b',c.main);add(d,'p',c.note)
 const link=add(d,'a','查看原帖 ↗');link.href=c.url;link.target='_blank';link.rel='noopener noreferrer'
 const row=add(d,'div','');row.className='row'
 for(const del of [false,true])add(row,'button',del?'删除':c.done?'重新学习':'已掌握').onclick=async()=>{
 const {cards=[]}=await db.get('cards')
 await db.set({cards:del?cards.filter(x=>x.text!==c.text):cards.map(x=>x.text===c.text?{...x,done:!x.done}:x)})
 book();tell()
 }
 }
}
;(async()=>{
 if(chrome.runtime.getManifest().version!=='1.2.1'){
  document.querySelectorAll('section,nav').forEach(el=>el.hidden=true)
  document.querySelector('nav').style.display='none'
  const upgrade=add(document.body,'article','')
  add(upgrade,'b','新版文件已就绪')
  add(upgrade,'p','点击下方按钮重新加载 Lingo。弹窗会自动关闭。请先保存草稿，然后刷新英文网页。')
  const reload=add(upgrade,'button','重新加载 Lingo 1.2.1')
  reload.className='go'
  reload.onclick=()=>chrome.runtime.reload()
  return
 }
 ;[tab]=await chrome.tabs.query({active:true,currentWindow:true})
 if(/^https?:/.test(tab?.url))site=new URL(tab.url).origin
 if(!tab?.url&&tab?.id!=null){
 try{
 const page=await send({op:'page'})
 if(/^https?:\/\//.test(page?.site))site=new URL(page.site).origin
 }catch{}
 }
 $('#host').textContent=site?new URL(site).host:'当前页面不可用'
 show((await db.get('key')).key?0:2);await refresh()
 await checkPage()
 if(site)await tell()
 else msg(help)
})().catch(()=>msg('无法读取当前标签页，请在普通网页重新打开 Lingo。'))

