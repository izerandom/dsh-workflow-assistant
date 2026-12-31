// Native DSH right-sidebar page. The root overlay only owns the reminder.
window.__ModuleLoader__.load({
  id: 'dsh-workflow-assistant',
  factory(require) {
    'use strict';
    const React = require('react');
    const el = React.createElement;
    const inject = ['sessions', 'slots', 'std:timer', 'sidebarRightTabs', 'sidebarRight','configForms'];
    const id = 'dsh-workflow-assistant';
    const kind = 'workflow-assistant';
    const title = () => '工作单';
    const phase = {'review-pending':'待评审', 'accept-pending':'待验收', 'deliver-pending':'待交付'};
    const badgeStyle = `.wo-capsule{position:fixed;bottom:16px;right:16px;pointer-events:auto;cursor:pointer;background:var(--dsw-alias-bg-overlay,Canvas);color:inherit;border:1px solid var(--dsw-alias-border-l1,#8886);border-radius:24px;padding:8px 14px;box-shadow:0 3px 14px #0002;font:inherit;font-size:13px}`;
    const css = `
      .wo-page{--line:var(--dsw-alias-border-l1,#8884);--soft:color-mix(in srgb,currentColor 6%,transparent);--accent:light-dark(#165ac7,#93bcff);display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;font:inherit;font-size:13px;line-height:1.55;color:inherit;overflow-wrap:anywhere}
      .wo-page *{box-sizing:border-box}.wo-page [hidden]{display:none!important}
      .wo-page button{font:inherit;color:inherit;cursor:pointer;background:transparent;border:1px solid transparent;border-radius:8px;padding:5px 9px}
      .wo-page button:hover,.wo-page button[aria-pressed=true]{background:var(--soft)}
      .wo-page button[aria-pressed=true]{font-weight:600;color:var(--accent)}
      .wo-page button:focus-visible,.wo-capsule:focus-visible{outline:2px solid var(--accent,Highlight);outline-offset:-2px}
      .wo-page button:disabled{opacity:.5;cursor:wait}
      .wo-bar,.wo-actions,.wo-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
      .wo-bar,.wo-actions{padding:10px 12px;border-bottom:1px solid var(--line)}
      .wo-bar button:last-child{margin-inline-start:auto}
      .wo-list{flex:1;overflow:auto;min-height:0;padding:4px 14px 56px}
      .wo-card{padding:14px 2px;border-bottom:1px solid var(--line)}
      .wo-card strong{font-size:14px;line-height:1.5}.wo-card small{display:block;opacity:.7;font-size:12px;margin:4px 0 10px}
      .wo-row{margin:8px 0}.wo-row progress{min-width:48px;flex:1;height:6px;accent-color:var(--accent);border:0;border-radius:6px;overflow:hidden}
      .wo-row progress::-webkit-progress-bar{background:var(--soft)}.wo-row progress::-webkit-progress-value{background:var(--accent)}
      .wo-row span{font-size:12px;font-variant-numeric:tabular-nums}.wo-status{color:var(--accent);font-weight:550}
      .wo-actions{padding:8px 0 0;border:none;justify-content:flex-end}
      .wo-actions button{border-color:var(--line)}.wo-actions .wo-primary{background:#2164d1;color:white}.wo-actions .wo-primary:hover{background:#174da6}
      .wo-message{padding:14px;line-height:1.7}.wo-message[role=alert]{background:var(--soft)}
      .wo-index,.wo-detail{display:flex;flex-direction:column;min-height:0;flex:1}
      .wo-detail iframe{width:100%;border:0;min-height:0;flex:1;background:transparent}
      .wo-detail>.wo-actions{padding:10px 12px;border-top:1px solid var(--line)}
      .wo-page.wo-window{position:fixed;pointer-events:auto;right:16px;top:50%;transform:translateY(-50%);background:var(--dsw-alias-bg-overlay,Canvas);border:1px solid var(--line);border-radius:16px;box-shadow:0 16px 48px #0002;overflow:hidden}
      .wo-heading{display:flex;align-items:center;gap:4px;padding:12px 14px 6px}.wo-heading strong{margin-right:auto;font-size:15px}
      .wo-page.wo-panel{
        --muted:var(--dsw-alias-label-secondary,light-dark(#626975,#b3b9c4));
        --surface:var(--dsw-alias-bg-layer-2,light-dark(#f7f8fa,#1f2126));
        --brand:var(--dsw-alias-brand-primary,light-dark(#245fce,#4c8dff));
        position:fixed;pointer-events:auto;z-index:2150;box-sizing:border-box;
        right:min(16px,calc((100vw - min(480px,100vw - 24px))/2));top:50%;transform:translateY(-50%);
        width:min(480px,calc(100vw - 24px));height:min(680px,calc(100dvh - 24px));overflow:hidden;
        background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--dsw-alias-label-primary,CanvasText);
        border:1px solid var(--line);border-radius:12px;box-shadow:0 6px 20px #00000038;line-height:1.5
      }
      .wo-panel .wo-heading{gap:8px;padding:12px 14px;border-bottom:1px solid var(--line)}
      .wo-panel .wo-heading strong{display:flex;align-items:center;gap:7px;font-size:14px;font-weight:600}
      .wo-panel .wo-heading button,.wo-panel .wo-bar button:last-child{border:1px solid var(--line);color:var(--muted);font-size:12px;padding:3px 10px}
      .wo-page .wo-heading .wo-gear{display:grid;place-items:center;padding:5px;border-color:transparent}
      .wo-panel .wo-bar{flex:none;gap:4px;padding:8px 14px 0}
      .wo-panel .wo-bar button[aria-pressed]{color:var(--muted);font-size:13px;font-weight:400;padding:6px 12px;border:0;border-radius:8px 8px 0 0;border-bottom:2px solid transparent}
      .wo-panel .wo-bar button[aria-pressed=true]{color:inherit;background:transparent;border-bottom-color:var(--brand)}
      .wo-panel .wo-bar button:last-child{margin-bottom:6px}
      .wo-panel .wo-list{padding:12px 14px}
      .wo-panel .wo-card{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;margin-bottom:8px;background:var(--surface)}
      .wo-panel .wo-card strong{font-size:13px;font-weight:600}
      .wo-panel .wo-card small{font-size:12px;color:var(--muted);opacity:1;margin:0}
      .wo-panel .wo-actions{gap:8px;margin-top:4px;padding:0}
      .wo-panel .wo-actions button{font-size:12px;padding:4px 12px;background:var(--surface);border-color:var(--dsw-alias-border-l2,#8886)}
      .wo-panel .wo-actions .wo-danger{color:var(--dsw-alias-state-error-primary,light-dark(#bd2933,#ff888d));border-color:currentColor}
      .wo-panel .wo-actions .wo-primary{background:var(--brand);border-color:transparent;color:white}
      .wo-panel .wo-actions button:hover{border-color:var(--brand);box-shadow:inset 0 0 0 100px #8881}
      .wo-panel button.wo-file{display:flex;align-items:center;gap:8px;text-align:left;width:100%;padding:8px 10px;margin-bottom:4px;font-size:12px;color:var(--muted)}
      .wo-panel button.wo-file:hover{border-color:var(--line)}
      .wo-file span:first-child{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
      .wo-file .wo-status{flex:none;color:inherit;font-weight:400;padding:1px 8px;border-radius:999px;border:1px solid var(--line)}
      .wo-file .wo-ok{color:var(--dsw-alias-state-success-primary,light-dark(#147649,#64da9f));border-color:currentColor}
      .wo-file .wo-warn{color:var(--dsw-alias-state-warn-primary,light-dark(#925907,#f2bf5c));border-color:currentColor}
      .wo-prefs{--edge:var(--dsw-alias-border-l1,#8885);--ink:var(--dsw-alias-label-primary,CanvasText);--highlight:var(--dsw-alias-brand-primary,light-dark(#245fce,#8ab4ff));padding:16px;max-width:640px;min-height:0;overflow:auto;line-height:1.6;font-size:14px;color:var(--ink);container-type:inline-size}
      .wo-prefs h2{font-size:18px;font-weight:600;margin:0 0 6px}
      .wo-prefs p{font-size:13px;line-height:1.65;margin:0 0 8px;color:var(--dsw-alias-label-secondary,light-dark(#626975,#b3b9c4))}
      .wo-prefs label{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:14px 0;border-bottom:1px solid var(--edge);font-size:13px}
      .wo-prefs select,.wo-prefs button{box-sizing:border-box;font:inherit;cursor:pointer;border:1px solid var(--edge);border-radius:8px;background:var(--dsw-alias-bg-layer-1,Canvas);color:var(--ink)}
      .wo-prefs button{margin-top:16px;font-size:13px;padding:6px 12px}
      .wo-prefs select{width:176px;max-width:100%;min-height:36px;padding:7px 11px}
      .wo-prefs :is(select,button):not(:disabled):hover{border-color:color-mix(in srgb,var(--ink) 35%,transparent)}
      .wo-prefs :is(select,button):focus-visible,.wo-prefs select:open{outline:2px solid var(--highlight);outline-offset:2px}
      .wo-prefs :disabled{opacity:.55;cursor:not-allowed}
      @container (max-width:290px){.wo-prefs select{width:100%}}
      @supports (appearance:base-select){
        .wo-prefs select,.wo-prefs select::picker(select){appearance:base-select}
        .wo-prefs select{display:flex;align-items:center;justify-content:space-between;gap:8px}
        .wo-prefs select::picker-icon{content:'';width:14px;height:14px;background:currentColor;opacity:.72;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3 6l5 5 5-5' stroke='black' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' fill='none'/%3E%3C/svg%3E") center/contain no-repeat}
        .wo-prefs select:open::picker-icon{transform:rotate(180deg)}
        .wo-prefs select::picker(select){box-sizing:border-box;min-width:anchor-size(width);max-height:min(240px,calc(100dvh - 24px));padding:5px;margin-block:5px;border-radius:12px;border:1px solid var(--edge);box-shadow:0 5px 24px #0002,0 1px 4px #0001;background:var(--dsw-alias-bg-overlay,Canvas);color:var(--ink);font:inherit;overflow:auto}
        .wo-prefs option{display:flex;align-items:center;padding:8px 9px;gap:8px;border-radius:7px;cursor:pointer;line-height:1.5}
        .wo-prefs option::checkmark{order:1;margin-left:auto;color:var(--highlight)}
        .wo-prefs option:checked{background:color-mix(in srgb,var(--highlight) 11%,transparent);font-weight:600}
        .wo-prefs option:is(:hover,:focus-visible){background:color-mix(in srgb,var(--highlight) 17%,transparent)}
        .wo-prefs option:focus-visible{outline:2px solid var(--highlight);outline-offset:-2px}
      }
      @media(pointer:coarse){.wo-prefs :is(select,option,button),.wo-panel button{min-height:44px}}
      .wo-page.wo-window{width:min(50vw,1000px);height:calc(100dvh - 100px);z-index:2110}
      .wo-page.wo-window.wo-wide{width:calc(100vw - 32px)}
      @media(max-width:800px){.wo-page.wo-window{width:calc(100vw - 32px)}}
    `;

    function gear() {
      return el('svg',{viewBox:'0 0 24 24',width:16,height:16,fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinejoin:'round','aria-hidden':true},
        el('path',{d:'M10 2h4l.6 2.6 2 .9 2.4-1.3 2.7 3.6-1.9 2v3.7l1.9 2-2.7 3.7-2.4-1.2-2 .9L14 22h-4l-.6-3.1-2-.9L5 19.2l-2.7-3.7 1.9-2V9.8l-1.9-2L5 4.2l2.4 1.3 2-.9Z'}),el('circle',{cx:12,cy:12,r:3.5}));
    }
    function icon({size=32}={}) {
      return el('svg',{viewBox:'0 0 32 32',width:size,height:size,fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round','aria-hidden':true},
        el('rect',{x:6,y:5,width:20,height:23,rx:4}),el('path',{d:'M12 4h8v4h-8z M11 14l2 2 4-5 M11 21h10'}));
    }
    const button = (label, onClick, props) => el('button',{type:'button',onClick,...props},label);
    const message = (text,role='status') => el('div',{className:'wo-message',role},text);

    const choices={
      assistantMode:['助手展示方式',{floating:'悬浮面板',sidebar:'原生侧边栏'}],
      capsuleMode:['胶囊显示方式',{always:'始终显示',pending:'仅有待办时显示',hidden:'不显示'}],
      detailMode:['详情展示方式',{sidebar:'原生侧边栏',floating:'悬浮窗口'}]
    };
    const defaults={assistantMode:'floating',capsuleMode:'always',detailMode:'sidebar'};
    function createPreferences(ctx) {
      const form=ctx.configForms.get('workflow-assistant');
      const subscribe=fn=>form.subscribe(fn);
      const snapshot=()=>form.getSnapshot();
      return function usePreferences(){
        const sync=React.useSyncExternalStore(subscribe,snapshot);
        const values={...defaults};
        for(const key of Object.keys(choices)) {
          const v=sync.value?.[key];
          if(typeof v==='string' && Object.hasOwn(choices[key][1],v)) values[key]=v;
        }
        return {values,sync,form};
      };
    }
    function Preferences({usePreferences,compact}) {
      const {values,sync,form}=usePreferences();
      const [saving,setSaving]=React.useState(false);
      const [error,setError]=React.useState('');
      React.useEffect(()=>setError(''),[sync.value]);
      const disabled=saving || sync.status!=='ready' || !sync.writable;
      async function save(changes) {
        setSaving(true);setError('');
        try {
          const ops=Object.entries(changes).map(([field,value])=>({op:'set',path:[field],value}));
          if(!await form.mutate(ops,sync.revision)) throw Error('偏好未保存');
        } catch {setError('未能保存设置，请检查权限或稍后重试。')}
        finally {setSaving(false)}
      }
      return el('div',{className:'wo-prefs'},el('style',null,css),
        !compact && el('h2',null,'工作单助手'),
        el('p',null,'适用于所有项目和会话。隐藏胶囊后，仍可从右侧栏的新标签页打开工作单。'),
        Object.entries(choices).map(([name,[label,options]])=>el('label',{key:name},label,
          el('select',{name,disabled,value:values[name],onChange:e=>save({[name]:e.target.value})},
            Object.entries(options).map(([value,text])=>el('option',{key:value,value},text))))),
        button('恢复默认设置',()=>save(defaults),{disabled}),
        error && message(error,'alert'),
        sync.status==='loading' ? message('正在读取设置…') : sync.status!=='ready' ? message('未加载工作单设置，请重启 DSH 后重试。','alert') :
          !sync.writable ? message('当前设置为只读。','alert') : saving && message('正在保存…'));
    }

    // Only mounted consumers keep state alive. Every request belongs to one immutable session id.
    function createModel(sid, ctx) {
      const listeners = new Set();
      let version=0, request, retry;
      const model = {
        sid, ctx, state:null, error:'', notice:'', busy:false, reveal:0, refs:0, selection:0,
        subscribe(fn) { listeners.add(fn); return ()=>listeners.delete(fn) },
        snapshot:()=>version,
        emit() { version++; for(const fn of listeners) fn() },
        stop() { request?.abort(); request=undefined; clearTimeout(retry) },
        async refresh() {
          if(model.busy) return;
          model.stop();
          const current = request = new AbortController();
          try {
            const res = await fetch('/workorders-api?sessionId='+encodeURIComponent(sid),{signal:current.signal});
            const data = await res.json();
            if(request!==current) return;
            if(!res.ok || !data.ok || !data.state) throw Error(data.error || data.state?.error || '工作单加载失败');
            model.state=data.state;
            model.error='';
          } catch(err) {
            if(request!==current) return;
            model.error=err.message;
            if(!model.state) retry=setTimeout(model.refresh,3000);
          }
          model.emit();
        }
      };
      return model;
    }

    function createSessions(ctx) {
      const models=new Map();
      const unread=new Map();
      function useModel(sid) {
        let model=models.get(sid);
        if(!model) {
          model=createModel(sid,ctx);
          model.notice=unread.get(sid) || '';
          model.warn=text=>{unread.set(sid,text);model.notice=text};
          model.dismiss=()=>{unread.delete(sid);model.notice='';model.emit()};
          models.set(sid,model);
        }
        React.useSyncExternalStore(model.subscribe,model.snapshot);
        React.useEffect(()=>{
          models.set(sid,model);
          model.refs++;
          model.release=()=>{if(!model.refs && !model.busy && models.get(sid)===model) models.delete(sid)};
          if(model.refs===1) model.refresh();
          return ()=>{
            if(--model.refs===0) {
              model.stop();
              model.release();
            }
          };
        },[model]);
        return model;
      }
      function poll() {
        const model=models.get(ctx.sidebarRight.mounted.getSnapshot());
        if(model?.refs) model.refresh();
      }
      ctx.std.timer.interval(poll,30000);
      ctx.effect(()=>{
        const visible=()=>{if(document.visibilityState==='visible') poll()};
        document.addEventListener('visibilitychange',visible);
        return ()=>{
          document.removeEventListener('visibilitychange',visible);
          for(const model of models.values()) model.stop();
          models.clear();
          unread.clear();
        };
      });
      return useModel;
    }

    function openSidebar(model,file=null,html=null) {
      const {sid,ctx:{sidebarRight:sidebar}}=model;
      try {
        if(sidebar.mounted.getSnapshot()!==sid) return;
        const existing=sidebar.openTabs.getSnapshot().find(t=>t.kind===kind && t.sessionId===sid);
        if(existing) sidebar.dockIn(sid,existing.tabId,true);
        else if(!sidebar.openTabIn(sid,kind)) throw Error('侧栏尚未就绪');
        model.selection++;
        model.sidebarFile=file; model.sidebarHtml=html; model.windowFile=null;model.windowHtml=null;
        model.reveal++; model.openFailed=false; model.emit();return true;
      } catch {
        model.openFailed=true; model.emit();return false;
      }
    }
    function InputBridge({sid,input,inputs}) {
      React.useLayoutEffect(()=>{
        if(!sid || !input) return;
        inputs.set(sid,input);
        return ()=>{if(inputs.get(sid)===input) inputs.delete(sid)};
      },[sid,input,inputs]);
      return null;
    }
    function Capsule({sid,useModel,usePreferences,inputs}) {
      const model=useModel(sid);
      const {values}=usePreferences();
      const [open,setOpen]=React.useState(false);
      const floating=values.assistantMode==='floating';
      React.useEffect(()=>{if(!floating) setOpen(false)},[floating]);
      const count=model.state?.todos?.length;
      const show=model.state?.hasWorkflow && (values.capsuleMode==='always' || (values.capsuleMode==='pending' && count>0));
      const toggle=()=>{
        if(!floating) return openSidebar(model);
        if(!open) model.refresh();
        setOpen(!open);
      };
      return el(React.Fragment,null,el('style',null,badgeStyle),
        show && button(model.openFailed?'无法打开工作单，请点击重试':count?`📋 有 ${count} 项待办`:'📋 暂无待办',toggle,{className:'wo-capsule'}),
        open && floating && el(Page,{sid,useModel,usePreferences,inputs,close:()=>setOpen(false)}),
        model.windowFile && el(FloatingDetail,{key:model.windowFile,model,file:model.windowFile}));
    }
    function Overlay({ctx,...props}) {
      const source=ctx.sidebarRight.mounted;
      const sid=React.useSyncExternalStore(React.useCallback(fn=>source.subscribe(fn),[source]),()=>source.getSnapshot());
      return sid ? el(Capsule,{key:sid,sid,...props}) : null;
    }

    const viewerExtras = `<style>
      html{color-scheme:light dark}body{background:Canvas;color:CanvasText;overflow-wrap:anywhere}
      body>header,#app .back{display:none}main.wrap{padding:16px;max-width:none}
      #app .detail{background:none;color:inherit;padding:0;margin:0;border:0;box-shadow:none}
      #app .detail h1{font-size:20px;line-height:1.4;color:inherit}
      #app .detail summary{cursor:pointer;font-size:16px;font-weight:600;padding:12px 0}
      details{border-top:1px solid #8884;margin-top:12px}
      .table-scroll{overflow-x:auto;max-width:100%;overscroll-behavior-x:contain}
      #app .detail table{display:table;width:100%;margin:0}#app .detail :is(td,th){min-width:7rem;padding:9px}
      #app .detail img{max-width:100%}#app .detail pre{max-width:100%}
      @media(prefers-color-scheme:dark){#app :is(th,td,blockquote,code){background:#222831;color:#e3e8ef;border-color:#424b59}#app :is(.sub,a){color:#9ec4ff}#app .detail :is(p,li){color:inherit}}
    </style><script>
      const detail=document.querySelector('#app .detail');
      if(detail){
        for(const table of detail.querySelectorAll('table')){
          const box=document.createElement('div');box.className='table-scroll';table.replaceWith(box);box.append(table);
        }
        let section;
        for(const node of Array.from(detail.children)){
          if(node.tagName==='H2'){
            section=document.createElement('details');section.open=true;
            const summary=document.createElement('summary');summary.textContent=node.textContent;
            node.replaceWith(section);section.append(summary);
          }else if(section) section.append(node);
        }
      }
    <\/script>`;

    function FloatingDetail({model,file}) {
      const [wide,setWide]=React.useState(false);
      const close=()=>{model.windowFile=null;model.windowHtml=null;model.emit()};
      return el('section',{className:'wo-page wo-window'+(wide?' wo-wide':''),'aria-label':'工作单查看器'},
        el('style',null,css),el(Detail,{model,file,initial:model.windowHtml,controls:el(React.Fragment,null,
          button(wide?'还原':'全宽',()=>setWide(!wide)),button('关闭',close))}));
    }
    async function readDetail(model,file,signal) {
      const sid=encodeURIComponent(model.sid);
      const res=await fetch(`/workorders-viewer?sessionId=${sid}&file=${encodeURIComponent(file)}`,{signal});
      if(!res.ok) throw Error('工作单读取失败：'+res.status);
      if(res.headers.get('X-Workflow-Session')!==sid) throw Error('服务端尚未加载新版插件，请重启 DSH 后重试');
      const html=await res.text();
      if(!html.trim()) throw Error('工作单内容为空');
      return html+viewerExtras;
    }
    function Detail({model,file,back,actions,controls,initial}) {
      const [revision,reload]=React.useReducer(n=>n+1,0);
      const [result,setResult]=React.useState({html:initial});
      React.useEffect(()=>{
        if(!revision && initial) {setResult({html:initial});return}
        const controller=new AbortController();
        const {signal}=controller;
        setResult({});
        async function load() {
          const html=await readDetail(model,file,signal);
          if(!signal.aborted) setResult({html});
        }
        load().catch(err=>{if(!signal.aborted) setResult({error:err.message})});
        return ()=>controller.abort();
      },[model,file,revision,initial]);
      return el('div',{className:'wo-detail'},
        el('header',{className:'wo-bar'},controls || button('← 返回列表',back),button('重新加载',()=>{reload();model.refresh()})),
        result.error ? message(result.error,'alert') : !result.html ? message('正在加载详情…') :
          el('iframe',{title:'工作单详情',sandbox:'allow-scripts',srcDoc:result.html}),
        result.html && !model.error && actions);
    }

    function actionText(sheet,review,approve) {
      const name=(sheet.title || sheet.file)+(sheet.taskId?'（'+sheet.taskId+'）':'');
      if(approve) return `✅ 工作单「${name}」`+(review?'评审通过，请按计划继续。':'验收通过，请收尾并交付。');
      return `✗ 工作单「${name}」`+(review?'评审未通过，请根据我的意见修改工作单后重新提交评审：':'验收未通过，请根据验收意见修复后重新提交验收：');
    }
    async function act(model,sheet,todo,input,approve,done) {
      if(model.busy || model.error || !model.state.todos.includes(todo)) return;
      const {sid,ctx}=model;
      const review=todo.kind==='review-pending';
      const deliver=todo.kind==='deliver-pending';
      const text=actionText(sheet,review,approve);
      if(!approve) {
        try {
          if(!input?.setDraft) throw Error('输入框不可用');
          await input.setDraft(text);model.notice='已预填到对话输入框，请补充原因后发送。';done();
        } catch {model.warn('输入框不可用，请稍后重试')}
        model.emit();return;
      }
      model.stop();model.busy=true;model.notice='';model.emit();
      let written=false;
      try {
        const res=await fetch('/workorders-api',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({sessionId:sid,worksheet:sheet.file,kind:review?'review':deliver?'deliver':'accept'})});
        const data=await res.json();
        if(!res.ok || !data.ok) throw Error(data.error || '勾选失败');
        written=true;
        model.state=data.state;
        if(!deliver) {
          const conversation=ctx.sessions.scope(sid)?.get('conversation');
          if(!conversation?.send) throw Error('原会话不可用');
          await conversation.send(text);
        }
        done();
      } catch(err) {
        model.warn((written?'工作单已勾选，确认消息发送失败，请手动确认：':'操作失败：')+err.message);
      } finally {
        model.busy=false;model.emit();
        if(model.refs) model.refresh(); else model.release();
      }
    }
    function actions(model,sheet,todo,input,done,view) {
      const deliver=todo?.kind==='deliver-pending';
      const review=todo?.kind==='review-pending';
      const run=approve=>act(model,sheet,todo,input,approve,done);
      const disabled=model.busy;
      return el('div',{className:'wo-actions'},
        view && button('查看详情',view),
        todo && !deliver && button(review?'打回':'验收未通过',()=>run(false),{disabled,className:'wo-danger'}),
        todo && button(deliver?'确认交付':review?'评审通过':'验收通过',()=>run(true),{disabled,className:'wo-primary'}));
    }
    function Card({model,sheet,todo,mode,navigate,inputActions,close}) {
      const {done,total}=sheet.progress;
      const status=phase[todo?.kind] || (total && done===total?'已完成':sheet.stage || '进行中');
      if(close && mode==='all') {
        const complete=total>0 && done===total;
        const label=complete?'已完成':phase[todo?.kind] || (!done?'未开始':done<=4?'确认中':done===5?'实现中':done===6?'验收中':'待交付');
        const tone=complete?'wo-ok':todo || done>=6?'wo-warn':'';
        return button(el(React.Fragment,null,el('span',null,sheet.file),el('span',{className:'wo-status '+tone},label)),
          ()=>navigate(mode,sheet.file),{className:'wo-file',title:`${sheet.file} · ${sheet.title || ''} · ${done}/${total}`});
      }
      if(close) return el('article',{className:'wo-card'},
        el('strong',null,todo.title || status),todo.note && el('small',null,todo.note),
        el('small',null,'工作单：'+(sheet.title || sheet.file)+(sheet.taskId?`（${sheet.taskId}）`:'')),
        actions(model,sheet,todo,inputActions,close,()=>navigate(mode,sheet.file)));
      return el('article',{className:'wo-card'},
        el('strong',null,sheet.title || sheet.file),
        el('small',null,sheet.taskId || sheet.file),
        el('div',{className:'wo-row'},el('span',{className:'wo-status'},status),
          el('progress',{max:total||1,value:done,'aria-label':'工作单进度'}),el('span',null,`${done}/${total}`)),
        mode==='todos' && todo?.note && el('small',null,todo.note),
        actions(model,sheet,todo,inputActions,close || (()=>navigate(mode)),()=>navigate(mode,sheet.file)));
    }
    function Page({sid,useModel,inputActions,inputs,close,usePreferences}) {
      const model=useModel(sid);
      const [settings,setSettings]=React.useState(false);
      const {values}=usePreferences();
      React.useEffect(()=>setSettings(false),[model.reveal]);
      const pendingRead=React.useRef(null);
      const [reading,setReading]=React.useState(false);
      React.useEffect(()=>{setReading(false);return ()=>pendingRead.current?.abort()},[model,values.detailMode]);
      const [readError,setReadError]=React.useState('');
      const {state,error,notice}=model;
      const {todos=[],worksheets=[]}=state || {};
      const [view,setView]=React.useState({});
      async function navigate(mode,file) {
        pendingRead.current?.abort();setReading(false);setReadError('');
        // The overlay and the dock may issue competing reads for one session.
        const selection=++model.selection;
        if(file && (close || values.detailMode==='floating')) {
          const current=pendingRead.current=new AbortController();
          setReading(true);
          try {
            const html=await readDetail(model,file,current.signal);
            if(current.signal.aborted || selection!==model.selection || model.ctx.sidebarRight.mounted.getSnapshot()!==sid) return;
            if(values.detailMode==='floating') {
              model.windowFile=file;model.windowHtml=html;model.sidebarFile=null;model.sidebarHtml=null;
              model.reveal++;model.emit();
            } else if(!openSidebar(model,file,html)) throw Error('侧栏暂不可用，请重试。');
            close?.();
          } catch(err) {
            if(!current.signal.aborted && selection===model.selection) setReadError(err.message);
          } finally {if(!current.signal.aborted) setReading(false)}
          return;
        }
        if(!close) {model.sidebarFile=null;model.sidebarHtml=null;model.windowFile=null;model.windowHtml=null;model.emit()}
        setView({mode,file,reveal:model.reveal});
      }
      const mode=view.reveal===model.reveal ? view.mode : (todos.length?'todos':'all');
      const file=!close && (model.sidebarFile || (view.reveal===model.reveal && view.file));
      const sheet=worksheets.find(w=>w.file===file);
      const back=()=>navigate(mode);
      const pending=new Map(todos.map(t=>[t.worksheet,t]));
      const rows=mode==='todos'?worksheets.filter(w=>pending.has(w.file)):worksheets;
      return el('section',{className:close?'wo-page wo-panel':'wo-page','aria-label':'工作单助手'},el('style',null,css),
        el('div',{className:'wo-heading'},el('strong',null,close && icon({size:18}),settings?'展示设置':'工作单助手'),
          button(settings?'返回':gear(),()=>setSettings(!settings),{className:settings?'':'wo-gear','aria-label':settings?'返回助手':'展示设置'}),
          close && button('关闭',close)),
        settings && el(Preferences,{usePreferences,compact:true}),
        notice && message(el(React.Fragment,null,el('span',null,notice),button('知道了',model.dismiss)),'alert'),
        error && message(error+'，请刷新重试','alert'),
        reading && message('正在加载详情…'),
        readError && message(readError,'alert'),
        !settings && file && sheet && el(Detail,{key:file,model,file,initial:model.sidebarHtml,back,actions:pending.has(file) && actions(model,sheet,pending.get(file),inputActions,back)}),
        el('div',{className:'wo-index',hidden:settings || !!sheet},
        el('header',{className:'wo-bar'},
          button(`待办 ${todos.length}`,()=>navigate('todos'),{'aria-pressed':mode==='todos'}),
          button(close?'工作单':`全部 ${worksheets.length}`,()=>navigate('all'),{'aria-pressed':mode==='all'}),
          button('刷新',model.refresh,{disabled:model.busy})),
        error ? null : !state ? message('正在加载工作单…') :
          !state.hasWorkflow ? message('当前项目未找到 workorders 目录。') :
          !worksheets.length ? message('暂无工作单') : !rows.length ? message('暂无待办') :
          el('div',{className:'wo-list'},rows.map(sheet=>el(Card,{key:sheet.file,model,sheet,todo:pending.get(sheet.file),mode,navigate,close,inputActions:inputActions || {setDraft:text=>inputs.get(sid).setDraft(text)}})))));
    }
    function apply(ctx) {
      const useModel=createSessions(ctx);
      const usePreferences=createPreferences(ctx);
      const inputs=new Map();
      ctx.effect(()=>ctx.sidebarRightTabs.register({id,kind,title,guide:[{
        id:'workorders',order:45,title,description:()=> '查看项目工作单，处理评审与验收',icon
      }]}));
      const register=(seat,render)=>ctx.effect(()=>ctx.slots.inject(seat.name,()=>ctx.slots.register(seat,render)));
      register({name:'settings.section',id,order:65,label:'工作单助手'},()=>el(Preferences,{usePreferences}));
      register({name:'conversation.input.dock',id:'wrkflw-inputbridge',order:300},props=>el(InputBridge,{sid:props.sessionId,input:props.inputActions,inputs}));
      register({name:'shell.overlay',id:'wrkflw-widget',order:95,label:'工作单提醒'},()=>el(Overlay,{ctx,useModel,usePreferences,inputs}));
      register({name:'sidebar.right.pane.tab',key:id},props=>el(Page,{key:props.sessionId,sid:props.sessionId,useModel,usePreferences,inputs,inputActions:props.inputActions}));
    }
    return {apply,inject};
  }
});
