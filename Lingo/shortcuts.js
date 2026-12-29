// The popup and isolated content script share a single mapping.
const LingoKeys=(()=>{
 const names={t:'选中翻译',a:'英文解析',e:'英文搜索词',w:'英文回复',r:'语法纠错',s:'收藏选文',q:'切换双语'}
 const defaults={t:'Alt+1',a:'Alt+2',e:'Alt+3',w:'Alt+4',r:'Alt+5',s:'Alt+S',q:'Alt+Q'}
 const label=key=>key?key.replaceAll('+',' + '):'未绑定'
 function combo(ev){
   if(ev.isComposing||ev.metaKey||ev.getModifierState?.('AltGraph'))return ''
   if(!/^(Key[A-Z]|Digit[0-9])$/.test(ev.code))return ''
   if(!ev.altKey&&!(ev.ctrlKey&&ev.shiftKey))return ''
   if(ev.altKey&&ev.ctrlKey)return ''
   return [ev.ctrlKey?'Ctrl':'Alt',...(ev.shiftKey?['Shift']:[]),ev.code.slice(-1)].join('+')
 }
 function conflict(key,id,map){
   const other=Object.keys(names).find(k=>k!==id&&map[k]===key)
   if(other)return '已用于「'+names[other]+'」，请换一个组合。'
   if(['Alt+A','Alt+Shift+A','Alt+Shift+W','Alt+Shift+R'].includes(key))return '这台电脑上曾检测到此组合被其他软件占用，请换一个。'
   if(/^(Alt\+(E|F|D|Home)|Alt\+Shift\+(B|I|T)|Ctrl\+Shift\+[ABCDGHIJMNOPQRTUVW])$/.test(key))return '常见浏览器快捷键，建议换一个组合。'
   return ''
 }
 return {names,defaults,label,combo,conflict}
})()
