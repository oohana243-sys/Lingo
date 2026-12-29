let currentKeys={...LingoKeys.defaults},recording='',timeoutId
function note(text,bad=false){
 const box=document.querySelector('#bind-msg')
 box.classList.toggle('bad',bad);box.textContent=text
}
function finishRecord(){
 if(!recording)return
 clearTimeout(timeoutId)
 recording=''
 paint()
 note('已取消，原快捷键不变。')
}
function paint(){
 for(const b of document.querySelectorAll('[data-action]')){
  b.querySelector('kbd').textContent=LingoKeys.label(currentKeys[b.dataset.action])
 }
 for(const b of document.querySelectorAll('[data-bind]')){
  const id=b.dataset.bind
  b.textContent=id===recording?'请按新组合…':LingoKeys.label(currentKeys[id])
  b.classList.toggle('recording',id===recording)
 }
}
async function saveMap(map,text){
 finishRecord()
 try{
  await chrome.storage.local.set({shortcuts:map})
  currentKeys=map;paint();note(text)
 }catch{note('无法保存，请重试。',true)}
}
async function setupBindings(){
 const saved=await chrome.storage.local.get(['shortcuts','showField','showSelection'])
 currentKeys={...LingoKeys.defaults,...saved.shortcuts}
 const target=document.querySelector('#bindings')
 for(const [id,title] of Object.entries(LingoKeys.names)){
  const row=document.createElement('div')
  row.className='bind-row'
  const label=document.createElement('span')
  label.textContent=title
  const b=document.createElement('button')
  b.className='binding';b.dataset.bind=id;b.setAttribute('aria-label','修改'+title+'快捷键')
  b.onclick=()=>{
   finishRecord()
   recording=id;paint()
   note('正在设置「'+title+'」，请同时按下新组合键。')
   timeoutId=setTimeout(()=>{
    finishRecord();note('未收到组合键，可能被系统占用。请换一组，或直接点网页工具栏。',true)
   },7000)
  }
  const clear=document.createElement('button')
  clear.className='unbind';clear.textContent='×';clear.title='取消绑定'+title
  clear.setAttribute('aria-label',clear.title)
  clear.onclick=()=>saveMap({...currentKeys,[id]:''},title+'已取消快捷键，仍可使用鼠标。')
  row.append(label,b,clear);target.append(row)
 }
 for(const name of ['showSelection','showField']){
  const el=document.getElementById(name)
  el.checked=saved[name]!==false
  el.onchange=async()=>{
   try{await chrome.storage.local.set({[name]:el.checked});note('工具栏设置已保存。');await checkPage()}
   catch{el.checked=!el.checked;note('无法保存，请重试。',true)}
  }
 }
 document.querySelector('#defaults').onclick=()=>saveMap({...LingoKeys.defaults},'已恢复默认快捷键。')
 paint()
}
document.addEventListener('pointerdown',e=>{
 if(recording&&!e.target.closest('[data-bind]'))finishRecord()
},true)
document.addEventListener('keydown',ev=>{
 if(!recording||!ev.isTrusted)return
 if(ev.key==='Tab'){finishRecord();return}
 ev.preventDefault();ev.stopImmediatePropagation()
 if(ev.key==='Escape')return finishRecord()
 if(ev.repeat||['Alt','Shift','Control','Meta'].includes(ev.key))return
 const id=recording,combo=LingoKeys.combo(ev)
 const warning=combo?LingoKeys.conflict(combo,id,currentKeys):'请用 Alt、Alt + Shift 或 Ctrl + Shift 搭配字母或数字。'
 if(warning){finishRecord();note(warning,true);return}
 saveMap({...currentKeys,[id]:combo},LingoKeys.names[id]+'已设为 '+LingoKeys.label(combo))
},true)
setupBindings().catch(()=>note('读取快捷键失败，请重新打开弹窗。',true))
