'use strict';
// Buildless, offline concept prototype. All service-facing behavior is simulated.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = cents => (cents / 100).toLocaleString('zh-CN', {minimumFractionDigits:2,maximumFractionDigits:2});
const icons = {
 inspiration:'<path d="M5 3h14v18l-7-4-7 4z"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 5h2m4 0h2"/>',booking:'<path d="m3 11 18-8-8 18-2-8zM11 13l10-10"/>',group:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m2-16a3 3 0 0 1 0 6m2 4a5 5 0 0 1 2 4v2"/>',ledger:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8m-8 5h3m-3 4h3m4-4h1m-1 4h1"/>',memory:'<rect x="3" y="4" width="18" height="17" rx="2"/><circle cx="8" cy="9" r="1"/><path d="m3 18 5-5 4 3 4-5 5 6"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.inspiration}</svg>`;
const scene = `<svg viewBox="0 0 210 155" fill="none" aria-hidden="true"><circle cx="153" cy="40" r="29" fill="#f3b5ad"/><path d="M0 137 64 53l61 84z" fill="#e5e2d8"/><path d="m34 94 30-41 30 41-30-18z" fill="#f7f4ec"/><path d="M70 155c45-48 82-55 140-52v52" fill="#e8c3b8"/><path d="M105 155c25-31 57-45 105-43v43" fill="#dba698"/><path d="M140 52h7v101h-7zm49 0h7v101h-7z" fill="#ae5348"/><path d="M126 46c18 6 55 6 81 0l-2 9c-25 5-51 5-76 0zM134 72h68v7h-68z" fill="#a3453f"/><path d="M12 131h62v24H12z" fill="#ac8a7a"/><path d="m7 131 36-17 36 17z" fill="#6b716b"/><path d="M24 111h39v15H24z" fill="#b79480"/><path d="m18 111 25-15 26 15z" fill="#6b716b"/><path d="M34 93h18v11H34z" fill="#b79480"/><path d="m28 94 15-12 16 12z" fill="#6b716b"/><path d="M43 75v10" stroke="#6b716b" stroke-width="2"/><circle cx="94" cy="134" r="18" fill="#d1d9c9"/><circle cx="86" cy="146" r="16" fill="#b6c6af"/></svg>`;
const places = [
 {id:'kiyo',name:'清水寺与二年坂',area:'东山 · 寺社 / 街巷',day:1,kind:'temple',color:'',reason:'收藏夹 · 想慢慢逛的京都'},
 {id:'gion',name:'祇园与鸭川散步',area:'东山 · 夜景 / 摄影',day:1,kind:'walk',color:'lilac',reason:'收藏夹 · 傍晚更有氛围'},
 {id:'arashi',name:'岚山竹林',area:'京都西部 · 自然 / 散步',day:2,kind:'nature',color:'green',reason:'收藏夹 · 安排独立半天'},
 {id:'fushimi',name:'伏见稻荷大社',area:'京都南部 · 寺社 / 摄影',day:3,kind:'temple',color:'',reason:'收藏夹 · 顺路前往大阪'},
 {id:'cafe',name:'东山抹茶小店',area:'东山 · 咖啡 / 休息',day:1,kind:'cafe',color:'yellow',reason:'个性化 · 匹配抹茶与慢旅行'},
 {id:'osaka',name:'大阪城公园',area:'大阪 · 城市 / 公园',day:3,kind:'nature',color:'green',reason:'热门补充 · 关西经典地点'}
];
const glyph = kind => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${kind==='temple'?'<path d="M6 15c12 4 24 4 36 0M9 22h30M14 17v25m20-25v25M20 25v17m8-17v17M8 42h32"/>':kind==='cafe'?'<path d="M10 20h23v13a9 9 0 0 1-9 9h-5a9 9 0 0 1-9-9zM33 23h5a6 6 0 0 1 0 12h-5M18 7v7m8-7v7"/>':kind==='nature'?'<path d="M12 43V8m13 35V5m12 38V12M7 17h10m3-5h10m2 10h10M8 30h9m3-4h10m2 9h10"/>':'<path d="M3 34c11-14 29 14 42 0M3 42c11-14 29 14 42 0M13 27V13h11v14m5 0V7h10v20"/>'}</svg>`;
const defaultState = () => ({version:1,imported:false,tags:['寺社文化','慢旅行'],extraTags:[],ratings:{},recommended:[],generated:false,days:[],day:1,adjusted:{},booking:{flight:'direct',hotel:'kyoto',imported:false},groupMessages:[],shared:false,voted:false,botProposal:false,bills:[{id:1,title:'京都晚餐',currency:'JPY',amount:'6800',source:'actual',rate:0.0489470588,cents:33284,payer:'me',mePercent:50},{id:2,title:'双人咖啡',currency:'JPY',amount:'2400',source:'reference',rate:0.048,cents:11520,payer:'friend',mePercent:50}],draft:'',journal:false});
const STORAGE='kyoto-travel-prototype-v1';
let state;
try { const saved=JSON.parse(localStorage.getItem(STORAGE)); state=saved?.version===1?saved:defaultState(); } catch {state=defaultState();}
let current='inspiration';
const modules = [['inspiration','灵感'],['plan','行程'],['booking','预订'],['group','同行'],['ledger','账本'],['memory','回忆']];
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{toast('浏览器未允许保存；当前页面仍可继续体验');}}
let toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3200);}
function heading(kicker,title,sub,badge=''){return `<div class="page-heading"><div><p class="eyebrow">${kicker}</p><h2>${title}</h2><p class="subtle">${sub}</p></div>${badge?`<span class="badge">${badge}</span>`:''}</div>`;}
function title(text,right=''){return `<div class="section-title"><h3>${text}</h3>${right}</div>`;}
function update(){save();render(false);}
function navigate(){const id=location.hash.slice(1);current=modules.some(m=>m[0]===id)?id:'inspiration';render(true);}
function render(top=false){
 $('#nav').innerHTML=modules.map(([id,label])=>`<a href="#${id}" class="${id===current?'active':''}" ${id===current?'aria-current="page"':''}>${icon(id)}<span>${label}</span></a>`).join('');
 $('#app').innerHTML=({inspiration,plan,booking,group,ledger,memory})[current]();
 if(top)window.scrollTo(0,0);
 if(current==='ledger'){$('#bill-form')?.addEventListener('input',previewBill);previewBill();}
}
function inspiration(){
 const selected=places.filter(p=>state.ratings[p.id]);
 const must=selected.filter(p=>state.ratings[p.id]==='must').length;
 return heading('COLLECT & DISCOVER','先把想去的，放在一起','灵感不用重找，旅行从你的收藏开始。')+
 `<div class="hero"><h3>和阿宁，去京都<br>过几天慢生活。</h3><p>2027.04.12 — 04.16 · 5 天 4 晚</p>${scene}</div>
 <div class="trip-summary"><div><span>目的地</span><strong>京都 / 关西</strong></div><div><span>同行人</span><strong>2 位朋友</strong></div><div><span>总预算 · 模拟</span><strong>¥12,000</strong></div></div>
 <section>${title('收藏夹批量导入','<span class="badge gray">模拟导入</span>')}
 <div class="card soft"><p class="subtle">粘贴收藏夹链接，试试一次整理多个地点。</p><label class="field" style="margin-top:12px">收藏夹链接<input id="collection-url" type="text" placeholder="粘贴链接，或直接使用示例" value="https://example.com/collection/kyoto"></label>
 <button class="button wide secondary" data-action="import">${state.imported?'重新整理示例收藏夹':'导入示例收藏夹 · 4 个地点'}</button>
 ${state.imported?'<div class="import-result">✓ 已整理 4 个地点 · 重复内容已合并</div>':''}
 <p class="history-note">仅载入内置示例，不读取链接或真实账号。</p></div></section>
 <section class="section">${title('你这次想怎么旅行？','<span class="subtle">可多选</span>')}<p class="subtle" style="margin-bottom:12px">历史兴趣候选，先由你确认。</p><div class="chips">${['寺社文化','抹茶咖啡','自然散步','慢旅行','购物',...state.extraTags].map(t=>`<button class="chip ${state.tags.includes(t)?'active':''}" data-action="tag" data-tag="${esc(t)}" aria-pressed="${state.tags.includes(t)}">${esc(t)}${state.tags.includes(t)?' ✓':''}</button>`).join('')}</div>
 <form id="tag-form" class="inline-form"><input aria-label="自定义兴趣标签" name="tag" placeholder="也可以自定义，比如胶片摄影" maxlength="20" required><button class="button small secondary" type="submit">添加</button></form><p class="history-note">候选标签为虚构历史兴趣，未读取你的浏览记录。</p></section>
 <section class="section">${title('想去的地方',`<span class="subtle">${selected.length} 个地点 · ${must} 个必去</span>`)}
 ${selected.length?selected.map(placeCard).join(''):'<div class="empty">先导入示例收藏夹，再确认想去的地点。</div>'}</section>
 <section class="section">${title('再给旅程一点灵感','<span class="badge gray">模拟推荐</span>')}<p class="subtle" style="margin-bottom:12px">热门补充和兴趣匹配，由你决定是否加入。</p>
 ${places.filter(p=>['cafe','osaka'].includes(p.id)&&!state.ratings[p.id]).map(p=>`<div class="card"><div class="place"><div class="tile ${p.color}">${glyph(p.kind)}</div><div><span class="badge ${p.id==='osaka'?'gray':''}">${p.id==='osaka'?'热门地点':'个性化推荐'}</span><h3 style="margin-top:5px">${p.name}</h3><p class="subtle">${p.id==='cafe'?(state.tags.includes('抹茶咖啡')?'匹配「抹茶咖啡」':'靠近已收藏东山区域，适合作为休息点'):p.reason.split(' · ')[1]}</p></div></div><button class="text-button" data-action="recommend" data-id="${p.id}">＋ 加入想去清单</button></div>`).join('')||'<p class="subtle">两个补充地点都已在清单中。</p>'}</section>
 <div class="sticky-action"><p class="subtle" style="margin-bottom:12px">必去优先安排；有空再去按区域补充；不考虑将排除。</p><button class="button wide" data-action="generate" ${!selected.some(p=>state.ratings[p.id]!=='no')?'disabled':''}>${state.generated?'按当前偏好重新生成':'根据收藏与偏好，生成行程'}</button></div>`;
}
function placeCard(p){return `<article class="card"><div class="place"><div class="tile ${p.color}">${glyph(p.kind)}</div><div><h3>${p.name}</h3><p class="subtle">${p.area}</p><p class="subtle">${p.reason}</p></div></div><div class="place-status" role="group" aria-label="${p.name}优先级">${[['must','♡ 必去'],['maybe','有空再去'],['no','不考虑']].map(([v,l])=>`<button data-action="rating" data-id="${p.id}" data-value="${v}" class="${state.ratings[p.id]===v?'selected':''}" aria-pressed="${state.ratings[p.id]===v}">${l}</button>`).join('')}</div></article>`;}
function item(id,name,minutes=60,locked=false){return {id,name,minutes,locked};}
function generate(){
 const chosen=places.filter(p=>state.ratings[p.id]&&state.ratings[p.id]!=='no');
 if(!chosen.length){toast('请先选择至少一个想去的地点');return;}
 state.days=[
  [item('arrive','抵达关西机场',90,true),item('haruka','HARUKA 前往京都',90,true),item('checkin','京都酒店入住',60)],
  [],[],[],[item('checkout','退房与行李整理',60),item('airport','前往关西机场',120,true),item('flight','搭乘返程航班',120,true)]
 ];
 // Region-first sample scheduling; every must-go is included, excluded entries never enter.
 chosen.sort((a,b)=>(state.ratings[a.id]==='must'?0:1)-(state.ratings[b.id]==='must'?0:1)).forEach(p=>state.days[p.day].push(item(p.id,p.name,p.id==='cafe'?60:90)));
 [1,2,3].forEach(d=>{if(!state.days[d].length)state.days[d].push(item(`free-${d}`,d===3?'大阪自由探索':'留白：自由散步',90));});
 state.days[1].push(item('lunch','东山午餐与休息',60));state.days[3].push(item('osaka-hotel','前往大阪与酒店入住',90,true));
 state.generated=true;state.day=1;state.adjusted={};save();location.hash='plan';if(current==='plan')render(true);toast('已按区域生成模拟行程；请核对交通与开放信息');
}
const dayNames=['抵达京都','东山慢游','岚山留白','京都到大阪','准备返程'];
function routeMap(entries){
 const route=entries.slice(0,5);const xs=[65,205,270,150,75],ys=[130,135,74,58,66];
 return `<div class="route-map"><div class="map-title">${dayNames[state.day]} · 区域示意</div><svg viewBox="0 0 380 195" role="img" aria-label="${esc(route.map(e=>e.name).join('、'))}路线示意图，非真实地理导航"><path d="M0 45h380M0 90h380M0 145h380M40 0v195M118 0v195M215 0v195M316 0v195" stroke="#fff" stroke-width="13"/><path d="M340-20c-80 80 25 124-30 235" stroke="#cde3e8" stroke-width="25" fill="none"/><rect x="15" y="63" width="70" height="42" rx="12" fill="#dfe9dc"/><rect x="235" y="144" width="52" height="42" rx="8" fill="#dfe9dc"/><path d="${route.map((_,i)=>`${i?'L':'M'}${xs[i]} ${ys[i]}`).join(' ')}" stroke="#e9354f" stroke-width="3" fill="none" stroke-dasharray="6 4"/>${route.map((_,i)=>`<circle cx="${xs[i]}" cy="${ys[i]}" r="12" fill="#e9354f" stroke="white" stroke-width="3"/><text x="${xs[i]}" y="${ys[i]+4}" text-anchor="middle" font-size="11" font-family="sans-serif" fill="white">${i+1}</text>`).join('')}</svg><span class="map-note">示意地图 · 非导航</span></div>`;
}
function plan(){
 if(!state.generated)return heading('PLAN TOGETHER','把灵感排成旅程','先确认收藏和偏好，AI 才知道你的期待。')+`<div class="hero"><h3>不赶路，也不错过<br>你们最想去的。</h3><p>京都 / 关西 · 5 天 4 晚</p>${scene}</div><div class="empty">还没有行程。到灵感页导入收藏，并选择至少一个地点。</div><div class="button-row"><a class="button wide" href="#inspiration">去整理旅行灵感</a></div>`;
 const entries=state.days[state.day],locked=entries.filter(x=>x.locked).length;
 let clock=state.day===0?11*60:9*60;
 const timeline=entries.map((e,i)=>{const at=`${String(Math.floor(clock/60)).padStart(2,'0')}:${String(clock%60).padStart(2,'0')}`;clock+=e.minutes+30;return `<article class="timeline-item"><div class="time-label">${at} · 节点 ${i+1}</div><h3>${esc(e.name)}</h3><p>预计停留 ${e.minutes} 分钟${i<entries.length-1?' · 下一段预留 30 分钟':''}</p>${e.id==='haruka'?'<button class="text-button" data-action="haruka">查看 HARUKA 出行指引</button>':''}<div class="item-controls"><button data-action="lock" data-index="${i}" class="${e.locked?'locked':''}">${e.locked?'已锁定':'锁定'}</button><button data-action="move" data-index="${i}" data-direction="-1" aria-label="上移${esc(e.name)}" ${i===0||e.locked||entries[i-1]?.locked?'disabled':''}>上移</button><button data-action="move" data-index="${i}" data-direction="1" aria-label="下移${esc(e.name)}" ${i===entries.length-1||e.locked||entries[i+1]?.locked?'disabled':''}>下移</button><button data-action="remove-stop" data-index="${i}" ${e.locked?'disabled':''}>移除</button></div></article>`;}).join('');
 return heading('YOUR TRIP, YOUR PACE','京都，按我们的节奏','5 天 4 晚 · 小林与阿宁 · 模拟行程','可编辑')+
 `<div class="card accent"><div class="callout-title"><span class="spark">✧</span>已把你的收藏排进旅程</div><p class="subtle">优先安排必去，按区域补充有空地点。<br>已参考：${state.tags.map(esc).join('、')||'区域就近'}。</p></div>
 <div class="tabs" role="group" aria-label="选择旅行日期">${dayNames.map((n,i)=>`<button data-action="day" data-day="${i}" class="${state.day===i?'active':''}" aria-pressed="${state.day===i}">D${i+1} · 4/${12+i}</button>`).join('')}</div>
 <div class="row-between"><h3>${dayNames[state.day]}</h3><span class="badge gray">${entries.length} 个节点 · ${locked} 个锁定</span></div>
 ${routeMap(entries)}<div class="timeline">${timeline||'<div class="empty">当天已留白，可以添加地点。</div>'}</div>
 <div class="card soft section">${title('留一点自由，也能随时改')}<label class="field">新增一个地点或安排<input id="stop-name" maxlength="40" placeholder="例如：鸭川边休息一小时"></label><button class="button secondary wide" data-action="add-stop">＋ 加入当天</button></div>
 <div class="card"><div class="callout-title"><span class="spark">✧</span>只调整当天，保留已锁定安排</div><p class="subtle">想走得轻松一点？把未锁定节点重新排列，并缩短停留时间。</p><button class="button ghost wide" style="margin-top:12px" data-action="adjust">局部调整 · 更轻松一点</button>${state.adjusted[state.day]?`<p class="feedback">✓ ${esc(state.adjusted[state.day])}</p>`:''}<p class="lock-note">锁定节点保持原位置与停留时长；其他日期不变。</p></div>
 <button class="button wide secondary" data-action="haruka">HARUKA · 机场到京都怎么走</button>
 <p class="notice">时间和路段耗时为示例，节点间统一预留 30 分钟，不依据真实地图计算。出行前请核对实际路线、预约、营业时间及航班。</p>`;
}
function haruka(){showDialog(`<h2>从关西机场，到京都</h2><span class="badge gray">出行指引概念示例</span><div class="train"><span class="train-symbol">▤</span><div><strong>关西机场站 — 京都站</strong><p class="subtle">JR 关空特急 HARUKA</p></div></div><div class="step"><b>1</b><div><h3>跟随铁路 / JR 指示到车站</h3><p>抵达后先确认所在航站楼及前往铁路车站的路线。</p></div></div><div class="step"><b>2</b><div><h3>核对票券与座位</h3><p>电子票、纸票的使用方式可能不同。按所购票券说明完成取票、启用或划位。</p></div></div><div class="step"><b>3</b><div><h3>确认目的地、车次与站台</h3><p>以现场显示及官方信息为准，再前往对应车厢。原型不提供实时站台或班次。</p></div></div><div class="step"><b>4</b><div><h3>抵达京都，再前往酒店</h3><p>保留换乘和携带行李的缓冲时间。</p></div></div><a class="source-link" href="https://www.westjr.co.jp/travel-information/sc/train-usage-guide/howto/guide/" target="_blank" rel="noopener noreferrer">查看 JR 西日本官方机场乘车指南</a><p>本页为概念指引，无实时票价、余票或时刻数据。具体规则以官方及所购票券为准。</p>`);}
function booking(){return heading('DECIDE WITH CONTEXT','机票和酒店，一起权衡','把行程、位置和预算，放在同一张桌上。')+
 `<div class="notice" style="margin:0 0 20px">全部方案与价格为虚构示例，不可购买；没有查询实时库存。</div>
 <section>${title('机票 · 上海往返关西','<span class="badge gray">两人合计</span>')}<div class="comparison">${[['direct','直飞 · 少一点折腾','往返示例 · 每程约 2.5 小时',4200],['transfer','转机 · 省下部分预算','往返示例 · 每程约 6 小时',3600]].map(([id,n,d,p])=>`<label><div class="row-between"><strong><input type="radio" name="flight" value="${id}" ${state.booking.flight===id?'checked':''}>${n}</strong><span class="price" style="font-size:18px">¥${p.toLocaleString()}</span></div><p class="subtle" style="margin-top:6px">${d}</p></label>`).join('')}</div></section>
 <section class="section">${title('住宿 · 4 晚双人房','<span class="badge gray">虚构酒店</span>')}<div class="comparison">${[['kyoto','京都站周边 + 大阪一晚','京都 3 晚 / 大阪 1 晚 · 便于机场衔接',3200],['gion','东山街区 + 大阪一晚','东山 3 晚 / 大阪 1 晚 · 步行氛围更好',4000]].map(([id,n,d,p])=>`<label><strong><input type="radio" name="hotel" value="${id}" ${state.booking.hotel===id?'checked':''}>${n}</strong><p class="subtle" style="margin:6px 0">${d}</p><span class="price" style="font-size:19px">¥${p.toLocaleString()} <small>4 晚合计</small></span></label>`).join('')}</div></section>
 <div class="card accent section"><div class="callout-title"><span class="spark">✧</span>这组方案的预算影响</div><div class="summary-line"><span>机票 + 酒店</span><strong>¥${bookingTotal().toLocaleString()}</strong></div><div class="summary-line"><span>剩余餐饮、交通与体验预算</span><strong>¥${(12000-bookingTotal()).toLocaleString()}</strong></div><p class="subtle">${state.booking.hotel==='kyoto'?'京都站周边方案便于行李与机场衔接。':'东山街区方案更靠近第二天的步行区域。'}不代表真实酒店推荐。</p></div>
 <section class="section">${title('已经订好了？导入订单','<span class="badge gray">模拟识别</span>')}<div class="card"><p class="subtle">用内置订单模拟提取日期、机场与住宿区域，归档到旅行资料。</p><button class="button secondary wide" style="margin-top:12px" data-action="order-import">导入示例机酒订单</button>${state.booking.imported?`<div class="import-result">✓ 已归档 2 份示例订单</div><div class="summary-line"><span>往返航班</span><strong>4/12 去 · 4/16 回</strong></div><div class="summary-line"><span>住宿</span><strong>京都 3 晚 · 大阪 1 晚</strong></div><p class="subtle">订单号 DEMO-AIR-0412 / DEMO-STAY-0412<br>仅为示例资料归档，不代表预订或支付成功。</p>`:''}</div></section><a class="button wide ghost" href="#plan">回到行程查看安排</a>`;}
function bookingTotal(){return(state.booking.flight==='direct'?4200:3600)+(state.booking.hotel==='kyoto'?3200:4000);}
function group(){const shared=places.filter(p=>state.ratings[p.id]&&state.ratings[p.id]!=='no');return heading('BETTER TOGETHER','两个人，一起做决定','共同收藏，群里聊完，就能回到行程。')+
 `<div class="card"><div class="row-between"><h3>京都慢旅行小分队</h3><span class="badge gray">本地协作模拟</span></div><div class="memberline"><div class="avatars"><span class="avatar">林</span><span class="avatar">宁</span></div><p>小林（我） · 阿宁 · Agent Bot</p></div><button class="button small secondary" style="margin-top:12px" data-action="share">${state.shared?'共享示例已开启':'开启共享收藏夹示例'}</button><p class="history-note">单浏览器模拟，不会邀请真人或发送消息。</p></div>
 <section class="section">${title('共享想去清单',`<span class="subtle">${state.shared?shared.length:0} 个地点</span>`)}<div class="card">${state.shared?shared.map(p=>`<div class="shared-row"><span>${p.name}</span><span class="vote">${p.id==='kiyo'?`<button class="text-button" data-action="vote">♡ ${state.voted?2:1} 人想去</button>`:state.ratings[p.id]==='must'?'必去':'有空再去'}</span></div>`).join('')||'<p class="subtle">先在灵感页添加想去的地点。</p>':'<p class="subtle">开启示例后，这里显示当前的想去清单。</p>'}</div></section>
 <section class="section">${title('行程群聊','<span class="badge">Agent Bot</span>')}<div class="chat"><span class="avatar">宁</span><div class="bubble"><span class="who">阿宁 · 示例消息</span>清水寺想多待一会儿，下午能不能别排太满？</div></div><div class="chat bot"><span class="avatar">AI</span><div class="bubble"><span class="who">Agent Bot · 规则模拟</span>可以先锁定清水寺，再把当天未锁定的安排调轻松。确认后只改第二天。<button class="text-button" data-action="bot-propose">@Bot 给出调整建议</button></div></div>
 ${state.groupMessages.map(m=>`<div class="chat ${m.who==='me'?'me':'bot'}"><span class="avatar">${m.who==='me'?'林':'AI'}</span><div class="bubble"><span class="who">${m.who==='me'?'小林（我）':'Agent Bot · 规则模拟'}</span>${esc(m.text)}</div></div>`).join('')}
 ${state.botProposal?`<div class="card accent"><h3>待你确认的建议</h3><p class="subtle" style="margin-top:7px">D2 锁定清水寺；其他未锁定安排缩短停留，保留顺序与当天地点。</p><button class="button wide" style="margin-top:12px" data-action="apply-bot">应用到 D2 行程</button></div>`:''}
 <form id="chat-form" class="chat-entry"><input name="message" aria-label="群聊消息" placeholder="试试：@Bot 第二天轻松一点" maxlength="200" required><button class="button small" type="submit">发送</button></form><p class="history-note">输入不会离开本机；Bot 只按关键词返回内置示例。</p></section>`;}
const referenceRates={JPY:0.048,CNY:1,USD:7.2,HKD:0.92};
const sourceNames={actual:'实际扣款',custom:'自定义汇率',reference:'参考汇率（模拟）'};
function calculateBill(values){
 const amount=Number(values.amount),currency=values.currency,source=values.source,percent=Number(values.mePercent);
 if(!referenceRates[currency])throw Error('请选择支持的币种');
 if(!Number.isFinite(amount)||amount<=0||amount>10000000)throw Error('原币金额须在 0 到 10,000,000 之间');
 if(!Number.isFinite(percent)||percent<0||percent>100)throw Error('小林分担比例须为 0–100%');
 let cents,rate;
 if(source==='actual'){const actual=Number(values.actual);if(!Number.isFinite(actual)||actual<=0||actual>10000000)throw Error('请填写有效的人民币实际扣款金额');cents=Math.round(actual*100);rate=(cents/100)/amount;}
 else {rate=source==='custom'?Number(values.rate):referenceRates[currency];if(!Number.isFinite(rate)||rate<=0||rate>10000)throw Error('请填写有效汇率（1 原币折合多少人民币）');cents=Math.round(amount*rate*100);}
 if(cents<1||cents>1000000000)throw Error('折合金额须在人民币 0.01 到 10,000,000 元之间');
 const meCents=Math.round(cents*percent/100),friendCents=cents-meCents;
 return {cents,rate,meCents,friendCents};
}
function totals(){let total=0,mePaid=0,friendPaid=0,meShare=0,friendShare=0;state.bills.forEach(b=>{const my=Math.round(b.cents*b.mePercent/100);total+=b.cents;meShare+=my;friendShare+=b.cents-my;if(b.payer==='me')mePaid+=b.cents;else friendPaid+=b.cents;});return{total,mePaid,friendPaid,meShare,friendShare,net:mePaid-meShare};}
function settlement(t){return t.net===0?'两人已结清，无需转账':`${t.net>0?'阿宁应付小林':'小林应付阿宁'} ¥${money(Math.abs(t.net))}`;}
function ledger(){const t=totals();return heading('SPLIT FAIRLY','花了多少，各自清楚','认得日元账单，也算得清人民币分账。')+
 `<div class="money-total"><p>共同支出 · 折合人民币</p><div class="price">¥${money(t.total)}</div><div class="summary-line"><span>小林已垫付</span><strong>¥${money(t.mePaid)}</strong></div><div class="summary-line"><span>阿宁已垫付</span><strong>¥${money(t.friendPaid)}</strong></div><div class="settlement" id="settlement">${settlement(t)}</div></div>
 <section>${title('凭证识别与确认','<span class="badge gray">模拟 OCR</span>')}<div class="card"><p class="subtle">选择一张不同币种的示例凭证，模拟识别后再确认。</p><label class="field" style="margin-top:12px">示例凭证币种<select id="receipt-currency"><option value="JPY">JPY · 抹茶甜品小票</option><option value="USD">USD · 线上体验预付凭证</option><option value="HKD">HKD · 交通预付凭证</option><option value="CNY">CNY · 餐饮扣款凭证</option></select></label><button class="button secondary wide" data-action="receipt">识别所选示例凭证</button><p class="history-note">不上传图片、不调用识别服务。表单结果可编辑。</p></div></section>
 <section class="section">${title('记一笔共同支出')}<form id="bill-form" class="card">
 <label class="field">支出名称<input name="title" placeholder="例如：京都晚餐" maxlength="40" required></label><div class="two-col"><label class="field">原币金额<input name="amount" type="number" min="0.01" max="10000000" step="0.01" value="6800" required></label><label class="field">币种<select name="currency"><option value="JPY">JPY · 日元</option><option value="CNY">CNY · 人民币</option><option value="USD">USD · 美元</option><option value="HKD">HKD · 港币</option></select></label></div>
 <label class="field">人民币金额依据<select name="source"><option value="actual">按实际扣款</option><option value="custom">按自定义汇率</option><option value="reference">按参考汇率（模拟）</option></select></label>
 <label class="field" id="actual-field">实际扣款 · 人民币<input name="actual" type="number" min="0.01" max="10000000" step="0.01" value="332.84"></label>
 <label class="field" id="rate-field">自定义汇率 · 1 原币 = 多少人民币<input name="rate" type="number" min="0.000001" max="10000" step="0.000001" value="0.048"></label><p id="reference-help" class="form-help"></p>
 <div class="two-col"><label class="field">谁先垫付<select name="payer"><option value="me">小林（我）</option><option value="friend">阿宁</option></select></label><label class="field">小林分担比例 %<input name="mePercent" type="number" min="0" max="100" step="1" value="50" required></label></div><p class="form-help">阿宁承担剩余比例；50% 为两人均分。</p><div class="preview-calc" id="bill-preview" aria-live="polite"></div><div class="error" id="bill-error" role="alert"></div><button class="button wide" type="submit">确认金额，加入账本</button></form></section>
 <section class="section">${title('支出明细',`<span class="subtle">${state.bills.length} 笔</span>`)}<div class="card">${state.bills.map(b=>`<article class="bill"><div><h3>${esc(b.title)}</h3><p class="subtle">${esc(b.currency)} ${esc(b.amount)} · ${b.payer==='me'?'小林':'阿宁'}垫付</p><p class="subtle">${sourceNames[b.source]} · 小林 ${b.mePercent}%</p><button class="text-button" data-action="delete-bill" data-id="${b.id}" style="font-size:12px">删除此笔</button></div><span class="money">¥${money(b.cents)}</span></article>`).join('')||'<p class="subtle">还没有支出。</p>'}</div></section>
 <div class="card soft"><h3>各自应承担</h3><div class="summary-line"><span>小林</span><strong>¥${money(t.meShare)}</strong></div><div class="summary-line"><span>阿宁</span><strong>¥${money(t.friendShare)}</strong></div><p class="subtle">金额按人民币分计算。小林份额四舍五入到分，尾差归阿宁，确保合计等于实际总额。</p></div><p class="notice">参考汇率为固定模拟值：JPY 0.048、USD 7.2、HKD 0.92、CNY 1，单位均为“1 原币 = 人民币”。没有实时汇率、支付或转账功能。</p>`;}
function billValues(){return Object.fromEntries(new FormData($('#bill-form')));}
function previewBill(){const f=$('#bill-form');if(!f)return;const v=billValues();$('#actual-field').hidden=v.source!=='actual';$('#rate-field').hidden=v.source!=='custom';$('#reference-help').textContent=v.source==='reference'?`固定模拟参考值：1 ${v.currency} = ${referenceRates[v.currency]} CNY。`:v.source==='actual'?'以人民币实际扣款为准，包含你填入的手续费。':'汇率方向：1 单位原币折合多少人民币。';try{const c=calculateBill(v);$('#bill-preview').textContent=`折合 ¥${money(c.cents)} · 小林 ¥${money(c.meCents)} / 阿宁 ¥${money(c.friendCents)}`;$('#bill-error').textContent='';}catch(e){$('#bill-preview').textContent='填写金额后预览分账';$('#bill-error').textContent=e.message;}}
function memory(){return heading('KEEP THE LITTLE THINGS','把旅程，留成回忆','从走过的路，整理成手帐与笔记草稿。')+
 `<div class="memory-cover"><p class="eyebrow">KYOTO, WITH YOU</p><h3>京都慢游<br>和你，走走停停。</h3><p>2027.04.12 — 04.16 · 双人自由行</p>${scene}</div>
 <div class="notice" style="margin-bottom:18px">以下是基于模拟行程的创作草稿，不表示已经到访、拍摄或真实消费；不会发布到任何平台。</div>
 <section>${title('旅行手帐','<span class="badge gray">模拟生成</span>')}<div class="card"><div class="journal-date">DAY 02 / 京都 · 东山</div><h3>把脚步慢下来</h3><p class="subtle" style="margin-top:8px">给清水寺留一段时间，再在街巷里散步。不把一天填满，才有机会记住路上的小事。</p><button class="text-button" data-action="journal">${state.journal?'重新生成手帐示例':'根据当前行程生成手帐示例'}</button>${state.journal?`<div class="divider"></div><p class="draft">${esc(journalText())}</p>`:''}</div></section>
 <section class="section">${title('小红书笔记草稿','<span class="badge">可编辑</span>')}<div class="card"><p class="subtle">整理当前安排与账本，生成可修改的草稿。</p><button class="button secondary wide" style="margin:12px 0 16px" data-action="draft">生成笔记草稿</button><label class="field">草稿内容<textarea id="note-draft" rows="12" placeholder="点击生成，之后可以自己改。">${esc(state.draft)}</textarea></label><div class="button-row"><button class="button secondary" data-action="save-draft">保存草稿</button><button class="button" data-action="download-draft">下载文本</button></div><p class="history-note">仅保存在当前浏览器；未接入小红书，也不会自动发布。</p></div></section>`;}
function journalText(){const stops=state.generated?state.days[1].map(e=>e.name).join('、'):'先从收藏里选出最想去的地方';return `【行程手帐草稿 · 尚未出行】\n当天安排：${stops}。\n给自己留一句话：今天最期待的，是和阿宁一起慢慢走。\n待补充：实际照片、天气、心情与真实经历。`;}
function noteText(){const stops=state.generated?state.days.map((d,i)=>`D${i+1}：${d.map(e=>e.name).join(' / ')}`).join('\n'):'行程尚未生成，待补充。';return `和朋友的京都 / 关西慢旅行计划🍵\n\n【概念示例草稿 · 尚未出行】\n5 天 4 晚，两个人，计划把节奏放慢。\n\n${stops}\n\n当前示例账本：人民币 ${money(totals().total)} 元。此金额仅是已录入的模拟共同支出，不代表旅行总预算或真实花费。\n\n交通、门票、开放时间和预订信息均待核实；出行后再补充真实体验与照片。\n\n#京都旅行 #关西自由行 #双人旅行 #旅行计划`;}
function showDialog(content){$('#dialog-content').innerHTML=content;$('#dialog').showModal();}
$('#close-dialog').onclick=()=>$('#dialog').close();
$('#about').onclick=()=>showDialog(`<h2>关于这个原型</h2><p>AI Travel Agent 报告第二部分的中文移动端交互示例。以小林和阿宁的京都 / 关西双人自由行为统一场景。</p><p>这是非官方概念原型，与小红书、JR、地图、酒店或航空公司无合作关联。日期、价格、人物、订单与内容均为模拟。</p><p>AI 生成、批量导入、推荐、OCR、多人协作均为浏览器本地规则模拟；分账按你确认的金额实际计算。无 API、无支付、无账号授权或后台服务。</p><p>数据只保存在当前浏览器。重置会清除本原型的数据，便于重新演示。</p><button class="button ghost wide" data-action="reset">重置所有演示数据</button>`);
function adjustDay(day,reverse=true){const entries=state.days[day];let unlocked=entries.filter(e=>!e.locked).map(e=>({...e,minutes:Math.max(30,e.minutes-15)}));if(reverse)unlocked.reverse();let at=0;state.days[day]=entries.map(e=>e.locked?e:unlocked[at++]);state.adjusted[day]=`当天已调整 ${unlocked.length} 个未锁定节点，保留 ${entries.length-unlocked.length} 个锁定节点。`;}
// All DOM actions are delegated so rendering stays dependency-free.
$('#app').addEventListener('click',onAction);$('#dialog').addEventListener('click',onAction);
function onAction(event){const b=event.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,id=b.dataset.id,i=Number(b.dataset.index);
 if(a==='import'){state.imported=true;['kiyo','gion','arashi','fushimi'].forEach(id=>{state.ratings[id]??=id==='kiyo'||id==='fushimi'?'must':'maybe';});toast('已载入 4 个内置收藏示例；未访问所填链接');}
 if(a==='tag'){const t=b.dataset.tag;state.tags=state.tags.includes(t)?state.tags.filter(x=>x!==t):[...state.tags,t];}
 if(a==='rating'){state.ratings[id]=b.dataset.value;toast('优先级已保存，生成时生效');}
 if(a==='recommend'){state.ratings[id]='maybe';toast('已加入想去清单，可继续标记优先级');}
 if(a==='generate'){generate();return;}
 if(a==='day'){state.day=Number(b.dataset.day);}
 if(a==='lock'){state.days[state.day][i].locked=!state.days[state.day][i].locked;}
 if(a==='move'){const j=i+Number(b.dataset.direction),d=state.days[state.day];if(d[i]&&!d[i].locked&&d[j]&&!d[j].locked)[d[i],d[j]]=[d[j],d[i]];}
 if(a==='remove-stop'){if(!state.days[state.day][i]?.locked){state.days[state.day].splice(i,1);toast('已移除；也可以在下方重新添加');}}
 if(a==='add-stop'){const name=$('#stop-name').value.trim();if(!name){$('#stop-name').focus();toast('请先填一个地点或安排');return;}state.days[state.day].push(item('custom-'+Date.now(),name));toast('已加入当天');}
 if(a==='adjust'){adjustDay(state.day);toast('只调整了当天，已锁定节点保持不变');}
 if(a==='haruka'){haruka();return;}
 if(a==='order-import'){state.booking.imported=true;toast('示例订单已归档，没有进行真实预订');}
 if(a==='share'){state.shared=true;toast('已开启当前浏览器内的共享示例');}
 if(a==='vote'){state.voted=!state.voted;}
 if(a==='bot-propose'){state.botProposal=true;}
 if(a==='apply-bot'){
  if(!state.generated){toast('请先从灵感页生成行程，再应用群聊建议');return;}
  const kiyo=state.days[1].find(e=>e.id==='kiyo');if(!kiyo){toast('D2 当前没有清水寺，请先将其加入行程');return;}
  kiyo.locked=true;adjustDay(1,false);state.botProposal=false;state.groupMessages.push({who:'bot',text:'已更新 D2：清水寺已锁定，其余未锁定安排已缩短停留。你可以到行程页继续查看与修改。'});toast('群聊建议已应用到 D2');
 }
 if(a==='receipt'){const currency=$('#receipt-currency').value;const samples={JPY:['抹茶甜品','2400','118.32'],USD:['线上体验预付','20','144.40'],HKD:['交通预付','120','111.60'],CNY:['餐饮扣款','88','88.00']};const sample=samples[currency];const f=$('#bill-form');f.elements.title.value=sample[0];f.elements.amount.value=sample[1];f.elements.currency.value=currency;f.elements.source.value='actual';f.elements.actual.value=sample[2];f.elements.payer.value='friend';f.elements.mePercent.value='50';previewBill();toast('已填入模拟识别结果，请核对后再加入账本');f.scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(a==='delete-bill'){state.bills=state.bills.filter(x=>x.id!==Number(id));toast('已删除这笔示例支出');}
 if(a==='journal'){state.journal=true;}
 if(a==='draft'){state.draft=noteText();toast('草稿已生成，可修改后保存');}
 if(a==='save-draft'){state.draft=$('#note-draft').value;toast('草稿已保存在当前浏览器');}
 if(a==='download-draft'){const value=$('#note-draft').value;if(!value.trim()){toast('请先生成或填写草稿');return;}state.draft=value;const u=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='京都旅行笔记草稿.txt';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000);toast('文本草稿已下载');}
 if(a==='reset'){state=defaultState();$('#dialog').close();current='inspiration';location.hash='inspiration';toast('已重置演示数据');}
 update();
}
$('#app').addEventListener('change',e=>{if(['flight','hotel'].includes(e.target.name)){state.booking[e.target.name]=e.target.value;update();}});
$('#app').addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 if(f.id==='tag-form'){const tag=f.elements.tag.value.trim();if(!tag)return;if(!['寺社文化','抹茶咖啡','自然散步','慢旅行','购物',...state.extraTags].includes(tag))state.extraTags.push(tag);if(!state.tags.includes(tag))state.tags.push(tag);toast('自定义兴趣已加入');}
 if(f.id==='chat-form'){const text=f.elements.message.value.trim();if(!text)return;state.groupMessages.push({who:'me',text});if(/@bot|机器人|轻松|调整/i.test(text)){state.botProposal=true;state.groupMessages.push({who:'bot',text:'收到。这里可以确认 D2 的轻松版调整：锁定清水寺，再缩短其余未锁定安排的停留时间。'});}else{state.groupMessages.push({who:'bot',text:'已记在本地示例群聊中。试试输入“@Bot 第二天轻松一点”，查看行程调整建议。'});}}
 if(f.id==='bill-form'){try{const v=billValues();const c=calculateBill(v);if(!v.title.trim())throw Error('请填写支出名称');state.bills.push({id:Date.now(),title:v.title.trim(),currency:v.currency,amount:v.amount,source:v.source,rate:c.rate,cents:c.cents,payer:v.payer,mePercent:Number(v.mePercent)});toast('已按确认金额记账，分账结果已更新');}catch(err){$('#bill-error').textContent=err.message;return;}}
 update();
});
window.addEventListener('hashchange',navigate);navigate();
