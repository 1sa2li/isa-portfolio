(()=>{
const stage=$('#stage'),controls=$('#controls')
const flows=[
 ['Order received|Check the items and payment method.','Prepare order|Pick both items and preview the slip.','Assign driver|Select an available agent.','Out for delivery|Follow the driver across Manama.','Confirm delivery|Choose the outcome and record any failure.','Financial settlement|Check the delivery date before submitting the transfer.'],
 ['Shipment issues|Search and select a flagged order.','Choose carrier|Route the request to a shipping team.','Issue type|Choose a template for this case.','Draft generated|Review the message created from the order.','Send preview|Simulate sending to the selected carrier.','Request history|Check the communication timeline.','Google Sheets|Record the case in the sample sheet.','Resolution|Close the request after a reply.'],
 ['Product search|Search the sample catalog.','Shopping cart|Add products to the basket.','Edit basket|Adjust prices and quantities.','Customer details|Use fictional details only.','Payment|Select a payment method.','Confirm total|Review the amount and confirm payment.','Invoice|Generate a numbered receipt.','Invoice history|Preview, download or simulate emailing your invoice.'],
 ['Stock register|Compare stock against minimum levels.','Review shortages|Filter and sort the worksheet.','Replenishment|For low items, order the target minus stock on hand.','Receive inventory|Apply the recommended quantities.','Stock report|Inspect each product and export the updated sheet.']
]
const catalog=['Canvas tote','Desk pad','Notebook'], prices=[6000,4500,1750]
const money=n=>'BHD '+(n/1000).toFixed(3)
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(id,t,active=false)=>'<button data-do="'+id+'" class="'+(active?'primary':'')+'">'+t+'</button>'
const field=(key,label,value,type='text',attrs='')=>'<label>'+label+'<input autocomplete="off" data-field="'+key+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>'
const options=(key,label,list,value)=>'<label>'+label+'<select data-field="'+key+'">'+list.map(x=>'<option '+(x===value?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
const choices=(key,list)=>'<div class="row">'+list.map((x,i)=>btn(key+i,x,data[key]===x)).join('')+'</div>'
const agents=['Agent A','Agent B'], outcomes=['Delivered','Failed'],types=['Delayed delivery','Incorrect address','Missing shipment'],carriers=['Blue Kite','Palm Dispatch'],methods=['Cash','Card']
const orders=['S-302 · Riffa','S-303 · Seef','S-304 · Hidd']
const days=['18 Dec','17 Dec']
let kind,step,data,history,playing,timer,done,started,map,frame,serial=14,invoices=[],generation=0
function reset(){
 step=0;history=[];done=started=playing=false
 data={picked:0,agent:agents[0],outcome:outcomes[0],reason:'No answer',date:days[0],phase:0,progress:0,
 query:'',filter:'All',order:orders[0],carrier:carriers[0],issue:types[0],sent:false,logged:false,closed:false,
 search:'',qty:[0,0,0],price:[...prices],customer:'Demo shopper',email:'shopper@example.test',method:'Cash',
 stock:[4,18,3,12],sort:'Item',scope:'All',report:'All'}
}
const total=()=>data.qty.reduce((v,n,i)=>v+n*data.price[i],0)
function eligible(){
 return [['D-1042',data.outcome,days[0],16500],['D-1038','Delivered',days[0],8000],['D-1035','Cancelled',days[0],4000],['D-1030','Delivered',days[1],6000]]
 .filter(([,status,date])=>status==='Delivered'&&date===data.date)
}
function delivery(){
 const d=data
 const slip=['CT-01 · Shelf A2 · Canvas tote × 2','DP-02 · Shelf B1 · Desk pad × 1']
 if(step===0)return badge('New Shopify order')+line('D-1042','Bahrain Bay')+line('Canvas tote × 2','12.000')+line('Desk pad × 1','4.500')+line('Cash on delivery',money(16500))
 if(step===1)return '<b>D-1042 · Picking slip</b>'+slip.map((t,i)=>line(t,i<d.picked?'✓ Picked':i===d.picked?btn('pick','Pick'): 'Pending')).join('')+(d.picked===2?line('Ready to print',btn('print','Print slip')):'')
 if(step===2)return line('Available drivers',badge('Assigned · '+d.agent))+choices('agent',agents)
 if(step===3)return '<div id="geo" aria-label="Illustrative Bahrain route"></div>'+line(d.agent+' · Seef to Bahrain Bay','<span id="eta"></span>')+'<small>Simulated route · Drag or zoom</small>'
 if(step===4)return line('D-1042 · 18 Dec',badge(d.outcome))+choices('outcome',outcomes)+(d.outcome==='Failed'?options('reason','Failure reason',['No answer','Incorrect address','Refused'],d.reason):'')
 const rows=eligible()
 return line('D-1042',d.outcome==='Failed'?'Excluded · '+d.reason:d.date===days[0]?'Delivered':'Different delivery date')+
 options('date','Delivery date',days,d.date)+rows.map(r=>line(r[0]+' · Delivered',money(r[3]))).join('')+
 line('Settlement',money(rows.reduce((v,r)=>v+r[3],0)))+'<p>Cancelled and failed orders are excluded.</p>'+
 (d.phase?badge('transfer-demo.png attached'):'')+' '+(d.phase<3?btn('phase',['Attach sample receipt','Submit to accounts','Approve settlement'][d.phase],true):badge('Accounts approved'))
}
let leaflet
async function route(token){
 if(!leaflet)leaflet=new Promise(resolve=>{
 const css=document.createElement('link');css.rel='stylesheet';css.href='leaflet.css'
 const js=document.createElement('script');js.src='leaflet.min.js';js.onload=resolve
 document.head.append(css,js)
 })
 await leaflet
 if(token!==generation||!modal.open)return
 map=L.map('geo',{crs:L.CRS.Simple,attributionControl:false,zoomSnap:0.1,scrollWheelZoom:false,minZoom:-2,maxZoom:2})
 const bounds=[[0,0],[266,600]]
 L.imageOverlay('route.svg?v=2',bounds).addTo(map)
 map.fitBounds(bounds);map.setMaxBounds(map.getBounds().pad(.25))
 const van=L.marker([0,0],{icon:L.divIcon({className:'vehicle',iconSize:[0,0],html:'<span class="van">'+icon('truck')+'</span>'})}).addTo(map)
 const path=[[103,194],[235,153],[245,129],[293,143],[374,143],[397,105],[467,78]]
 let last=performance.now()
 function tick(now){
 if(token!==generation)return
 if(playing)data.progress=Math.min(1,data.progress+(now-last)/5500)
 last=now
 const t=data.progress*6,i=Math.min(5,Math.floor(t)),[x,y]=path[i].map((a,j)=>a+(path[i+1][j]-a)*(t-i))
 van.setLatLng([266-y,x])
 $('#eta').textContent=Math.round(data.progress*100)+'% · '+Math.ceil(12*(1-data.progress))+' min'
 if(data.progress<1&&playing)frame=requestAnimationFrame(tick)
 }
 if(matchMedia('(prefers-reduced-motion:reduce)').matches&&playing)data.progress=1
 tick(last)
}
function mail(){
 const d=data
 if(step===0)return field('query','Search by order or area',d.query)+options('filter','Issue',['All',...types],d.filter)+'<div id="results">'+matches()+'</div>'
 if(step===1)return line(d.order,'Carrier')+choices('carrier',carriers)
 if(step===2)return line(d.order,d.carrier)+choices('issue',types)
 const msg=['confirm the revised delivery date','confirm the address correction process','trace the parcel and share its last scan'][types.indexOf(d.issue)]
 if(step<5)return '<small>To · '+d.carrier+' &lt;dispatch@example.test&gt;</small><h4>'+d.issue+' / '+d.order+'</h4><p>Hello '+d.carrier+' team,</p><p>Could you please '+msg+' for shipment '+d.order+'?</p><p>Thank you,<br>Shipping desk</p>'+(step===4?d.sent?badge('Sent in demo'):btn('send','Simulate send',true):'')
 return line(d.order,badge(d.closed?'Resolved':'Awaiting reply'))+line('10:22 · Case opened',d.issue)+line('10:24 · Email sent',d.carrier)+
 (d.logged?line('10:25 · Google Sheets','✓ Row added')+line(d.order,d.closed?'Closed':'Open'):step===6?btn('log','Add to sample sheet',true):'')+
 (step===7?line('11:00 · Carrier replied','Issue resolved')+(d.closed?badge('Request closed'):btn('resolve','Close request',true)):'')
}
function matches(){
 if(kind===1)return orders.map((x,i)=>x.toLowerCase().includes(data.query.toLowerCase())&&['All',types[i]].includes(data.filter)?line(types[i],btn('order'+i,x,x===data.order)):'').join('')||'No matches. Clear the search or filter.'
 return catalog.map((x,i)=>x.toLowerCase().includes(data.search.toLowerCase())?line(x+' · '+money(data.price[i]),btn('add'+i,'Add · '+data.qty[i])):'').join('')||'No matches. Try “tote”.'
}
function basket(edit=false){
 return catalog.map((x,i)=>data.qty[i]?line(x,edit?'<div class="row">'+field('q'+i,'Quantity',data.qty[i],'number','min="1" max="999"')+field('p'+i,'Unit BHD',(data.price[i]/1000).toFixed(3),'number','min="0.001" step="0.001" max="9999"')+'</div>':data.qty[i]+' × '+money(data.price[i])):'').join('')+line('Total','<span id="amount">'+money(total())+'</span>')
}
function receipt(){
 return '<h4>Invoice INV-'+data.id+'</h4>'+line(esc(data.customer),esc(data.email))+basket()+badge('Paid · '+data.method)
}
function pos(){
 const d=data
 if(step<2)return field('search','Search products',d.search)+'<div id="results">'+matches()+'</div>'+line('Basket',money(total()))
 if(step===2)return basket(true)
 if(step===3)return field('customer','Sample customer',d.customer,'text','maxlength="60"')+field('email','Demo email',d.email,'email','maxlength="90"')
 if(step===4)return choices('method',methods)+basket()
 if(step===5)return basket()+(d.paid?badge('Payment confirmed'):btn('pay','Confirm '+d.method+' payment',true))
 if(step===6&&!d.id)return basket()+btn('generate','Generate invoice',true)
 return receipt()+'<div class="row">'+btn('save','Download invoice')+btn('print','Print / PDF')+btn('email',d.emailed?'Sent in demo':'Simulate email')+'</div><h4>Invoice history</h4>'+invoices.map(x=>line('INV-'+x.id,money(x.value))).join('')
}
const items=[...catalog,'Pen set'],minimum=[10,6,6,10],targets=[20,18,12,20]
const need=i=>data.stock[i]<=minimum[i]?targets[i]-data.stock[i]:0
function inventory(){
 const d=data
 if(step===4)return options('report','Product',['All',...items],d.report)+items.map((x,i)=>d.report==='All'||d.report===x?line(x,d.stock[i]+' units')+'<div class="track"><div style="width:'+d.stock[i]*5+'%"></div></div>':'').join('')+line('All units',d.stock.reduce((a,b)=>a+b,0))+btn('csv','Export CSV',true)
 let rows=items.map((_,i)=>i).filter(i=>d.scope==='All'||need(i))
 rows.sort((a,b)=>d.sort==='Item'?items[a].localeCompare(items[b]):d.stock[a]-d.stock[b])
 return (step===1?options('scope','Filter',['All','Low stock'],d.scope)+options('sort','Sort by',['Item','Stock ascending'],d.sort):'')+
 line('Item','On hand / Min / Target')+rows.map(i=>'<div class="'+(need(i)?'low':'')+'">'+line(items[i]+(step>=2&&need(i)?' · Add '+need(i):''),[d.stock[i],minimum[i],targets[i]].join(' / '))+'</div>').join('')+
 (step>=2?line('Units required',items.reduce((n,_,i)=>n+need(i),0)):'')+(step===3?d.received?badge('Inventory updated'):btn('receive','Receive stock',true):'')
}
function cleanup(){
 clearTimeout(timer);cancelAnimationFrame(frame);generation++
 map?.remove();map=null
}
function controlBar(){
 controls.innerHTML=btn('reset','Restart')+(step||done?btn('back','Previous step'):'')+
 btn('play',done?'Replay':playing?'Pause':started?'Play':'Start simulation',true)+
 (done?'':btn('next',step===flows[kind].length-1?'Finish':'Next step'))
}
function render(){
 cleanup()
 const flow=flows[kind], [title,help]=flow[step].split('|')
 $('#heading').textContent=projects[kind][0]
 stage.innerHTML='<div class="spread"><small>Demo · Fictional data</small><b aria-live="polite">'+(done?'✓ Simulation complete':(step+1)+' / '+flow.length)+'</b></div>'+
 '<div class="track"><div style="width:'+(step+1)/flow.length*100+'%"></div></div><h4>'+title+'</h4>'+help+
 '<div class="paper">'+[delivery,mail,pos,inventory][kind]()+'</div>'
 if(kind===0&&step===3)route(generation)
 controlBar()
 if(playing){
 const target=$('.paper .primary')||$('#controls [data-do=next]')
 if(target)target.classList.add('cue')
 timer=setTimeout(()=>advance(false),kind===0&&step===3?6200:3000)
 }
}
function action(key){
 const d=data
 if(key==='pick')d.picked++
 if(key==='phase')d.phase++
 if(key==='send')d.sent=true
 if(key==='log')d.logged=true
 if(key==='resolve')d.closed=true
 if(key.startsWith('add'))d.qty[+key.slice(3)]++
 if(key==='pay')d.paid=true
 if(key==='generate'){
 d.id=++serial
 invoices.unshift({id:d.id,value:total()})
 }
 if(key==='email')d.emailed=true
 if(key==='receive'){d.stock=d.stock.map((x,i)=>x+need(i));d.received=true}
 for(const [name,list] of Object.entries({order:orders,agent:agents,outcome:outcomes,carrier:carriers,issue:types,method:methods})){
 if(key.startsWith(name)){
 let i=+key.slice(name.length);d[name]=list[i]
 if(name==='order')d.issue=types[i]
 }}
}
function advance(manual){
 const d=data
 if(manual)playing=false
 started=true
 if(kind===0){
 if(step===1&&d.picked<2){action('pick');if(!manual){render();return}d.picked=2}
 if(step===3)d.progress=1
 if(step===5&&d.phase<3){action('phase');render();return}
 }
 if(kind===1){
 if(step===0&&!$('#results .primary')){
 const first=$('#results button')
 if(!first){playing=false;controlBar();return}
 action(first.dataset.do)
 }
 if(step===4&&!d.sent||step===6&&!d.logged||step===7&&!d.closed){
 action(({4:'send',6:'log',7:'resolve'})[step]);if(!manual||step===7){render();return}
 }}
 if(kind===2){
 if(step===0&&!manual&&!d.search){d.search='tote';render();return}
 if(step===1&&!total()){
 const first=$('#results button')
 if(!first){playing=false;controlBar();return}
 action(first.dataset.do);if(!manual){render();return}
 }
 if(step===2&&!manual&&!d.adjusted){d.qty[d.qty.findIndex(Boolean)]++;d.adjusted=true;render();return}
 if(step===3){d.customer=d.customer.trim()||'Demo shopper';d.email=d.email.trim()||'shopper@example.test'}
 if(step===5&&!d.paid||step===6&&!d.id||step===7&&!d.emailed&&!manual){
 action(({5:'pay',6:'generate',7:'email'})[step]);if(!manual){render();return}
 }}
 if(kind===3){
 if(step===1&&!manual&&d.scope==='All'){d.scope='Low stock';d.sort='Stock ascending';render();return}
 if(step===3&&!d.received){action('receive');if(!manual){render();return}}
 }
 if(step===flows[kind].length-1){done=true;playing=false}
 else{
 history.push(structuredClone(d))
 step++;stage.scrollTop=0
 if(kind===3&&step===2)d.scope='All'
 }
 render()
}
function save(name,contents,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([contents],{type}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function pause(){
 playing=false;clearTimeout(timer);cancelAnimationFrame(frame)
 stage.querySelector('.cue')?.classList.remove('cue');controlBar()
}
function click(e){
 const key=e.target.closest('[data-do]')?.dataset.do
 if(!key)return
 if(key==='play'){
 if(done)reset()
 if(playing){pause();return}
 started=playing=true
 }else{
 pause()
 if(key==='next'){advance(true);return}
 if(key==="reset"){reset();stage.scrollTop=0}
 else if(key==='back'){
 if(done)done=false
 else{data=history.pop();step--;if(!kind&&step===3)data.progress=0}
 }else if(key==='print'){window.print();return}
 else if(key==='csv')return save('inventory.csv','Product,Stock,Minimum,Target,Required\n'+items.map((x,i)=>[x,data.stock[i],minimum[i],targets[i],need(i)].join(',')).join('\n'),'text/csv')
 else if(key==='save')return save('INV-'+data.id+'.html','<!doctype html><meta charset="utf-8"><title>Demo invoice</title><style>body{max-width:620px;margin:60px auto;font:18px Arial}.spread{display:flex;justify-content:space-between;padding:16px;border-bottom:1px solid #ddd}h4{font-size:32px}</style>Sample sale · Demo only'+receipt(),'text/html')
 else action(key)
 }
 render()
 controls.querySelector('[data-do="'+key+'"]')?.focus({preventScroll:true})
}
stage.addEventListener('focusin',e=>{if(playing&&e.target.matches('input,select'))pause()})
stage.oninput=e=>{
 const el=e.target,k=el.dataset.field,v=el.value
 if(!k)return
 pause()
 if(/^[qp]\d$/.test(k)){
 const i=+k[1],qty=k[0]==='q'
 data[qty?'qty':'price'][i]=Math.max(1,Math.min(qty?999:9999000,Math.round(+v*(qty?1:1000))))
 $('#amount').textContent=money(total())
 }else{
 data[k]=v
 if(k==='date'){data.phase=0;done=false}
 if(el.tagName==='SELECT'){render();stage.querySelector('[data-field="'+k+'"]').focus({preventScroll:true})}
 else if($('#results'))$('#results').innerHTML=matches()
 }
}
stage.onchange=e=>{
 const k=e.target.dataset.field
 if(k&&/^[qp]\d$/.test(k))e.target.value=k[0]==='q'?data.qty[k[1]]:(data.price[k[1]]/1000).toFixed(3)
}
window.runDemo=i=>{
 kind=i;reset()
 stage.onclick=controls.onclick=click
 modal.onclose=()=>{if(modal.open)return;cleanup();stage.onclick=controls.onclick=null;modal.onclose=null}
 modal.showModal();render();stage.scrollTop=0
}
})()
