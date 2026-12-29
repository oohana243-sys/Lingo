// Overlay-only UI translation. Never rewrite a control, its attributes, or its accessible name.
function createLingoInterface(root,host,mount,ask){
 const dictionary=new Map(Object.entries({
  'home':'首页','feed':'动态','dashboard':'仪表板','overview':'概览','activity':'活动','all':'全部',
  'all issues':'所有议题','issues':'议题','all pull requests':'所有拉取请求','pull requests':'拉取请求',
  'pull request':'拉取请求','new pull request':'新建拉取请求','create pull request':'创建拉取请求',
  'all repositories':'所有仓库','repositories':'仓库','top repositories':'常用仓库','repository':'仓库',
  'projects':'项目','discussions':'讨论','codespaces':'云端开发空间','copilot':'编程助手','explore':'探索',
  'marketplace':'应用市场','mcp registry':'MCP 注册表','organizations':'组织','stars':'已加星标',
  'sponsors':'赞助','actions':'工作流','packages':'软件包','code':'代码','wiki':'维基','security':'安全',
  'insights':'洞察','settings':'设置','notifications':'通知','profile':'个人资料','your profile':'个人资料',
  'your repositories':'你的仓库','new repository':'新建仓库','create repository':'创建仓库',
  'create a new repository':'创建新仓库','repository name':'仓库名称','add file':'添加文件',
  'upload files':'上传文件','create new file':'新建文件','commit changes':'提交更改','go to file':'转到文件',
  'download zip':'下载压缩包','releases':'发布版本','branches':'分支','tags':'标签','contributors':'贡献者',
  'fork':'创建分支副本','star':'加星标','unstar':'取消星标','watch':'关注','new issue':'新建议题',
  'public':'公开','private':'私有','description':'描述','owner':'所有者','select':'选择','quick setup':'快速设置',
  'getting started':'入门指南','start playlist':'播放列表','start chat':'开始聊天','new chat':'新建聊天',
  'create your first code project':'创建第一个代码项目','start a copilot chat':'开始与 Copilot 聊天',
  'ask anything':'随便问问','type / to search':'输入 / 搜索','search or jump to':'搜索或跳转',
  'search':'搜索','search github':'搜索 GitHub','search repositories':'搜索仓库','search or go to':'搜索或转到',
  'menu':'菜单','open menu':'打开菜单','close menu':'关闭菜单','open navigation menu':'打开导航菜单',
  'close':'关闭','dismiss':'忽略','cancel':'取消','confirm':'确认','next':'下一步','previous':'上一步',
  'back':'返回','continue':'继续','submit':'提交','send':'发送','save':'保存','save changes':'保存更改',
  'edit':'编辑','delete':'删除','remove':'移除','add':'添加','create':'创建','new':'新建','copy':'复制',
  'copy link':'复制链接','copy to clipboard':'复制到剪贴板','paste':'粘贴','share':'分享','done':'完成',
  'download':'下载','upload':'上传','open':'打开','view':'查看','preview':'预览','details':'详情','more':'更多',
  'show more':'显示更多','load more':'加载更多','learn more':'了解更多','read more':'阅读更多','show less':'收起',
  'see all':'查看全部','view all':'查看全部','help':'帮助','about':'关于','support':'支持','contact':'联系',
  'privacy':'隐私','terms':'条款','documentation':'文档','docs':'文档','language':'语言','account':'账户',
  'sign in':'登录','log in':'登录','sign out':'退出登录','log out':'退出登录','sign up':'注册','register':'注册',
  'follow':'关注','following':'关注中','followers':'关注者','join':'加入','reply':'回复','comment':'评论',
  'comments':'评论','post':'发帖','like':'赞','report':'举报','messages':'消息','message':'消息','inbox':'收件箱',
  'popular':'热门','trending':'趋势','latest':'最新','topics':'主题','community':'社区','filter':'筛选',
  'filters':'筛选条件','sort':'排序','refresh':'刷新','reset':'重置','clear':'清除','apply':'应用','retry':'重试',
  'play':'播放','pause':'暂停','subscribe':'订阅','subscriptions':'订阅内容','history':'历史记录',
  'products':'商品','orders':'订单','all orders':'全部订单','customers':'客户','inventory':'库存',
  'shipping':'配送','price':'价格','sales':'销售','reports':'报告','analytics':'数据分析','billing':'账单',
  'add to cart':'加入购物车','buy now':'立即购买','checkout':'结账','cart':'购物车','confirm order':'确认订单'
 }))
 const blocked='[translate=no],.notranslate,[data-lingo-ignore],[data-lingo-cn],lingo-assist,pre,code,kbd,samp,script,style,template,noscript,[contenteditable]:not([contenteditable=false]),[hidden],[inert],[aria-hidden=true]'
 const controls='button,[role=button],a[href],[role=link],summary,label,[role=tab],[role=menuitem],[role=option],[role=switch],[role=checkbox],[role=radio],[role=combobox],[role=treeitem],input,textarea,select,[aria-haspopup],[onclick],[tabindex="0"]'
 const region='nav,aside,footer,menu,[role=navigation],[role=menu],[role=menubar],[role=toolbar],[role=tablist],[role=tree],[role=listbox],[role=complementary]'
 // A focusable container can hold ordinary prose. Only exclude actual controls
 // and navigation, not every descendant of tabindex="0", flex or grid.
 const noFlow=controls.replace(',[tabindex="0"]','')+','+region+',form,.btn,[role=textbox],[role=searchbox]'
 const navItems='a[href],[role=link],[role=menuitem],[role=treeitem],li'
 const button='button,[role=button],input,textarea,select,summary,[aria-haspopup],.btn,[class*="Button-"]'
 const uiText='[title],[aria-label],legend,th,dt,small,span,strong,b,div,li,h1,h2,h3,h4,h5,h6,p,td'
 const clean=t=>(t||'').replace(/\s+/g,' ').trim()
 const lookup=t=>dictionary.get(t.toLowerCase().replace(/(?:[.…:]+|\s+\(?\d+\)?)$/,'').trim())
 const valid=t=>t.length<=160&&/[a-z]{2}/i.test(t)&&!/[一-鿿]|@|:\/\/|[\r\n]|[a-z0-9_-]+\/[a-z0-9_-]+|\d{6}|[a-z0-9_-]{28,}/i.test(t)
 const styles=document.createElement('style')
 styles.textContent=' .ui-hint,.ui-side{position:fixed;inset:auto;box-sizing:border-box;margin:0;pointer-events:none!important;user-select:none;direction:ltr;z-index:2147483647;letter-spacing:normal;font:500 13px/1.45 system-ui,"Microsoft YaHei",sans-serif;text-align:left}'+
 '.ui-side{white-space:nowrap;padding:0 5px;border-radius:4px;background:#edf3ff;color:#2750a3;font-size:12px;line-height:19px}'+
 '.ui-hint{white-space:normal;overflow-wrap:anywhere;width:max-content;max-width:min(320px,calc(100vw - 12px));max-height:40vh;overflow:hidden;box-shadow:0 3px 12px #101c462b;border:1px solid #ffffff20;border-radius:8px;padding:6px 10px;background:#142851;color:white}'+
 '.ui-hint::backdrop{background:none;pointer-events:none}'+
 '@media(prefers-color-scheme:dark){.ui-side{color:#d9e6ff;background:#273a5d}.ui-hint{background:#e2ecff;color:#152344}}'
 root.append(styles)

 // Only use attributes for form controls. Never read a draft or a password for automatic UI translation.
 function label(el){
  if(!el||!el.isConnected||el.closest(blocked))return ''
  const meta=clean(el.getAttribute('aria-label')||el.getAttribute('title'))
  if(el.matches('input,textarea,select,[role=combobox]')){
   if(el.matches('input[type=password],input[type=hidden],[autocomplete*="password"],[autocomplete=one-time-code]'))return ''
   return clean(el.getAttribute('placeholder'))||meta
  }
  if(el.matches('[role=textbox]'))return meta
  if(el.querySelector('input,select,textarea,[contenteditable],[role=textbox],pre,code,[data-lingo-cn]'))return meta
  const txt=clean(el.innerText)
  return valid(txt)?txt:meta
 }
 // Do not add a sibling to a layout that would treat it as a new row/column.
 function placement(el){
  if(!el.parentElement||el.closest(noFlow+','+blocked))return null
  if(el.querySelector('button,input,textarea,select,[role=button],[role=tab],[aria-haspopup],summary,form,nav,pre,code,[role=textbox],[contenteditable],.btn'))return null
  const links=el.querySelectorAll('a[href],[role=link]')
  if(links.length){
   // Allow prose with inline links but never translate a group of links as prose.
   let rest=clean(el.textContent)
   for(const a of links)rest=rest.replace(clean(a.textContent),'')
   if(!/[a-z]{2}/i.test(rest))return null
  }
  const s=getComputedStyle(el)
  if(s.display==='none'||s.visibility!=='visible'||s.cursor==='pointer')return null
  const parent=getComputedStyle(el.parentElement)
  const structured=/flex|grid|table/.test(parent.display)||el.matches('li,td,dd,dt')
  const prose=el.matches('p,h1,h2,h3,h4,h5,h6,li,td,blockquote,figcaption,dt,dd,[role=heading],.comment-body,.post-body,.commtext,.cooked')
  if(!prose&&(el.matches('[tabindex="0"]')||['fixed','absolute','sticky'].includes(s.position)))return null
  if(structured){
   if(/^(block|list-item|table-cell|flow-root|inline-block)$/.test(s.display))return 'inside'
   if(/flex/.test(s.display)&&s.flexDirection==='column')return 'inside'
   // A column of flex cards can safely take another line below a flex heading.
   if(!(/flex/.test(parent.display)&&parent.flexDirection==='column'))return null
  }
  if(!prose&&!['block','list-item','flow-root'].includes(s.display))return null
  return 'after'
 }
 function hit(target){
  if(!target?.closest||target===host)return null
  const control=target.closest(controls)
  if(control)return control
  const node=target.closest(uiText)
  if(!node||node===document.body||node.matches('html,body')||target.closest('[data-lingo-cn]')||node.querySelector('div,p,li,button,a,input,textarea,[data-lingo-cn]'))return null
  if(node.nextElementSibling?.hasAttribute('data-lingo-cn')||node.closest('p,h1,h2,h3')?.nextElementSibling?.hasAttribute('data-lingo-cn'))return null
  return node
 }

 let active=false,epoch=0,events,mutations,sizes,frame,scanTimer,tip,pointed,delay,flushTimer
 const rows=new Map(),cache=new Map(),pending=new Set(),inFlight=new Set()
 let failed=false
 function get(t){
  const text=lookup(t)||cache.get(t)
  if(text||failed)return text
  if(!pending.has(t)&&!inFlight.has(t)){
   pending.add(t)
   if(!flushTimer&&!inFlight.size)flushTimer=setTimeout(flush,90)
  }
 }
 async function flush(){
  flushTimer=null
  if(!active||!pending.size||failed)return
  const start=epoch,keys=Array.from(pending).slice(0,10)
  for(const k of keys){pending.delete(k);inFlight.add(k)}
  try{
   const values=await ask('labels',keys)
   if(!active||start!==epoch)return
   keys.forEach((k,i)=>cache.set(k,clean(values[i])))
   if(cache.size>600)for(const k of [...cache.keys()].slice(0,100))cache.delete(k)
  }catch{
   if(start===epoch)failed=true
  }finally{
   if(start===epoch){
    inFlight.clear()
    if(pending.size&&!failed)flushTimer=setTimeout(flush,120)
    schedule()
   }
  }
 }
 function removeTip(){
  clearTimeout(delay);pointed=null
  tip?.remove();tip=null
 }
 function positionTip(){
  const rect=pointed.getBoundingClientRect()
  if(!pointed.isConnected||rect.bottom<=0||rect.top>=innerHeight||rect.right<=0||rect.left>=innerWidth||!rect.width||!rect.height){removeTip();return}
  const t=label(pointed)
  if(!valid(t)){removeTip();return}
  const v=get(t)
  const content=v||(failed?'界面翻译暂不可用，请重选全网页重试':'翻译中…')
  if(tip.textContent!==content)tip.textContent=content
  const w=tip.offsetWidth,h=tip.offsetHeight
  let x=rect.left+(rect.width-w)/2,y=rect.top-h-7
  if(y<5)y=rect.bottom+7
  if(y+h>innerHeight-5){
   y=rect.top
   x=rect.right+w+10<innerWidth?rect.right+6:rect.left-w-6
  }
  tip.style.left=Math.max(5,Math.min(innerWidth-w-5,x))+'px'
  tip.style.top=Math.max(5,Math.min(innerHeight-h-5,y))+'px'
 }
 function enter(ev){
  if(!active||!ev.isTrusted||ev.altKey||ev.buttons)return
  const el=hit(ev.composedPath()[0])
  if(el===pointed)return
  removeTip()
  if(!el||!valid(label(el))||rows.get(el)?.badge?.isConnected)return
  pointed=el
  delay=setTimeout(()=>{
   if(!active||!chrome.runtime.id||!el.isConnected||pointed!==el||!valid(label(el)))return
   mount()
   tip=document.createElement('div')
   tip.className='ui-hint';tip.lang='zh-CN';tip.setAttribute('role','tooltip')
   root.append(tip)
   if(tip.showPopover)try{tip.popover='manual';tip.showPopover()}catch{tip.removeAttribute('popover')}
   positionTip()
  },ev.type==='focusin'?90:280)
 }
 function leave(ev){
  if(pointed&&(!ev.relatedTarget?.nodeType||!pointed.contains(ev.relatedTarget)))removeTip()
 }

 // A row may only borrow blank pixels inside its own hit box.
 // Use text ranges and icon rectangles, then check that the row is actually on top.
 function space(el,rect){
  if(rect.width<90||rect.height<22||rect.height>64||rect.top<0||rect.bottom>innerHeight||
    rect.left<0||rect.right>innerWidth||getComputedStyle(el).direction!=='ltr')return 0
  const ranges=document.createRange(),walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  let end=rect.left,node
  while(node=walk.nextNode()){
   if(!node.data.trim())continue
   ranges.selectNodeContents(node)
   for(const r of ranges.getClientRects()){
    if(r.width&&r.height&&r.bottom>rect.top&&r.top<rect.bottom)end=Math.max(end,r.right)
   }
  }
  for(const icon of el.querySelectorAll('svg,img,picture,i,[role=img],[aria-hidden=true],kbd,canvas')){
   const r=icon.getBoundingClientRect()
   if(r.width>1&&r.height>1)end=Math.max(end,r.right)
  }
  if(end===rect.left)return 0
  const after=getComputedStyle(el,'::after').content
  if(after&&after!=='none'&&after!=='normal')return 0
  return rect.right-end-20
 }
 function discard(row){row.badge?.remove();row.badge=null}
 function renderRows(){
  const ready=[]
  for(const [el,row] of rows){
   const r=el.getBoundingClientRect()
   const free=space(el,r)
   if(free<32){discard(row);continue}
   const t=label(el)
   if(!valid(t)){discard(row);continue}
   const v=get(t)
  if(!v||v===t||v.length>32){discard(row);continue}
   ready.push({el,row,r,free,v})
  }
  for(const {row,v} of ready){
   if(!row.badge){
    const badge=row.badge=document.createElement('span')
    badge.className='ui-side';badge.lang='zh-CN';badge.setAttribute('aria-hidden','true')
    badge.style.visibility='hidden';root.append(badge)
   }
   if(row.badge.textContent!==v)row.badge.textContent=v
  }
  for(const {el,row,r,free} of ready){
   const b=row.badge,w=b.offsetWidth,left=Math.floor(r.right-10-w),y=Math.round((r.top+r.bottom)/2)
   if(!w||w>free||![left,left+w/2,left+w].every(x=>el.contains(document.elementFromPoint(x,y)))){
    discard(row);continue
   }
   b.style.left=left+'px';b.style.top=(y-10)+'px';b.style.visibility='visible'
   if(pointed===el)removeTip()
  }
 }
 function schedule(){
  if(!active||frame)return
  frame=requestAnimationFrame(()=>{
   frame=null
   if(!chrome.runtime.id){stop();return}
   if(rows.size&&!host.isConnected)mount()
   if(rows.size)renderRows()
   if(tip&&pointed)positionTip()
  })
 }
 function scan(){
  scanTimer=null
  if(!active)return
  const nodes=new Set()
  for(const el of document.querySelectorAll(':is('+region+') :is('+navItems+'),[role=menuitem],[role=treeitem]')){
   if(el.closest(blocked)||el.matches(button)||el.querySelector(controls+',ul,ol,button,[contenteditable]'))continue
   nodes.add(el)
   if(!rows.has(el)){rows.set(el,{});sizes.observe(el)}
  }
  for(const [el,row] of rows)if(!nodes.has(el)){
   discard(row);sizes.unobserve(el);rows.delete(el)
  }
  schedule()
 }
 function stop(){
  active=false;epoch++
  events?.abort();mutations?.disconnect();sizes?.disconnect()
  cancelAnimationFrame(frame);clearTimeout(scanTimer);clearTimeout(flushTimer)
  frame=scanTimer=flushTimer=null
  removeTip()
  for(const row of rows.values())discard(row)
  rows.clear();pending.clear();inFlight.clear();cache.clear();failed=false
 }
 function start(){
  if(active){failed=false;scan();return}
  active=true
  events=new AbortController()
  function listen(type,fn){window.addEventListener(type,fn,{capture:true,passive:true,signal:events.signal})}
  for(const type of ['pointerover','focusin'])listen(type,enter)
  for(const type of ['pointerout','focusout'])listen(type,leave)
  for(const type of ['pointerdown','pagehide','blur'])listen(type,removeTip)
  listen('keydown',e=>{if(e.key==='Escape'||e.key==='Alt')removeTip()})
 listen('scroll',()=>{
  if(pointed&&!pointed.matches(':hover,:focus,:focus-within'))removeTip()
  schedule()
 })
  for(const type of ['resize','pageshow','transitionend','animationend','load'])listen(type,schedule)
  sizes=new ResizeObserver(schedule)
  sizes.observe(document.documentElement)
  mutations=new MutationObserver(changes=>{
   schedule()
   if(!scanTimer&&changes.some(c=>c.type==='childList'||['role','hidden','inert','aria-hidden'].includes(c.attributeName)))
    scanTimer=setTimeout(scan,100)
  })
  mutations.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,
   attributeFilter:['role','hidden','inert','aria-hidden','aria-label','title','placeholder','class','style','open','aria-expanded']})
  scan()
 }
 return {start,stop,placement,count:()=>root.querySelectorAll('.ui-side').length}
}

