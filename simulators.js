(()=>{
const stage=$('#stage'),controls=$('#controls')
const flows=[
 ['Order received|Check the items and payment method.','Prepare order|Pick both items and preview the slip.','Assign driver|Select an available agent.','Out for delivery|Follow the driver across Manama.','Confirm delivery|Choose the outcome and record any failure.','Financial settlement|Check the delivery date before submitting the transfer.'],
 ['Shipment issues|Search and select a flagged order.','Choose carrier|Route the request to a shipping team.','Issue type|Choose a template for this case.','Draft generated|Review the message created from the order.','Send preview|Simulate sending to the selected carrier.','Customer update|Notify the shopper and sync the request to Google Sheets.','Resolution|Close the request after a reply.'],
 ['Product search|Search the sample catalog.','Shopping cart|Add products to the basket.','Edit basket|Adjust prices and quantities.','Customer details|Use fictional details only.','Payment|Select a payment method.','Confirm total|Review the amount and confirm payment.','Invoice|Generate a numbered receipt.','Invoice history|Preview, download or simulate emailing your invoice.'],
 ['Unavailable size|Select the variant you want to follow.','Notify me|Choose a channel and language. No real messages are sent.','Request received|The shopper is waiting for this size.','Stock replenished|The new stock matches the selected size.','Alert preview|See the message the shopper would receive.'],
 ['Find a product|Scan the catalog for low stock.','Request details|Calculate the difference between stock and target.','Review your list|Add another item or continue to submit the request.','Review queue|Check the quantities before approving the list.','Prepare stock|Print the reviewed list or save it as a PDF.']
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
let kind,step,data,history,playing,done,started,map,frame,serial=14,invoices=[],generation=0
function reset(){
 step=0;history=[];done=started=playing=false
 data={picked:0,agent:agents[0],outcome:outcomes[0],reason:'No answer',date:days[0],phase:0,progress:0,
 query:'',filter:'All',order:orders[0],carrier:carriers[0],issue:types[0],sent:false,closed:false,
 search:'',qty:[0,0,0],price:[...prices],customer:'Demo shopper',email:'shopper@example.test',method:'Cash',
 size:'M',channel:'WhatsApp',language:'English',term:'',product:'Linen shirt',units:6,list:[]}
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
 if(step===2)return line('Available drivers',badge(d.assigned?'Assigned · '+d.agent:'2 online'))+agents.map((a,i)=>line('<span class="driver">'+icon('truck')+a+'</span>',btn('agent'+i,d.assigned&&d.agent===a?'Assigned':'Assign',d.assigned&&d.agent===a))).join('')
 if(step===3)return '<div id="geo" aria-label="Illustrative Bahrain route"></div>'+line(d.agent+' · Seef to Bahrain Bay','<span id="eta"></span>')+'<small>Simulated route · Drag or zoom</small>'
 if(step===4)return line('D-1042 · 18 Dec',badge(d.confirmed?d.outcome:'Awaiting confirmation'))+choices('outcome',outcomes)+(d.outcome==='Failed'?options('reason','Failure reason',['No answer','Incorrect address','Refused'],d.reason):'')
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
 const tile=()=>document.documentElement.dataset.theme==='light'?'tracking-light.svg':'tracking.svg'
 const terrain=L.imageOverlay(tile(),bounds).addTo(map)
 const skin=new MutationObserver(()=>terrain.setUrl(tile()))
 skin.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 map.once('unload',()=>skin.disconnect())
 map.fitBounds(bounds,{animate:false});map.setMaxBounds(map.getBounds().pad(.25))
 const van=L.marker([0,0],{icon:L.divIcon({className:'vehicle',iconSize:[0,0],html:'<span class="van">'+icon('truck')+'</span>'})}).addTo(map)
 const path=[[103,194],[229,155],[238,144],[243,130],[252,130],[293,143],[367,143],[378,137],[394,110],[404,103],[467,78]]

 const distances=[0]
 path.slice(1).forEach(([x,y],i)=>distances.push(distances[i]+Math.hypot(x-path[i][0],y-path[i][1])))
 const routeLine=L.polyline(path.map(([x,y])=>[266-y,x]),{color:'var(--blue)',weight:5}).addTo(map)
 const observer=new ResizeObserver(()=>{if(token===generation&&map){map.invalidateSize();map.fitBounds(bounds,{animate:false})}})
 observer.observe($('#geo'))
 map.once('unload',()=>observer.disconnect())
 updateMap=ratio=>{
 const meters=ratio*distances.at(-1),i=Math.max(0,distances.findIndex(v=>v>=meters)-1)
 const [x,y]=path[i].map((a,j)=>a+(path[i+1][j]-a)*(meters-distances[i])/(distances[i+1]-distances[i]))
 van.setLatLng([266-y,x])
 routeLine.setLatLngs([...path.slice(0,i+1),[x,y]].map(([x,y])=>[266-y,x]))
 $('#eta').textContent=ratio===1?'Arrived':Math.ceil(12*(1-ratio))+' min remaining'
 }
 updateMap(data.progress)
}
function mail(){
 const d=data
 if(step===0)return field('query','Search by order or area',d.query)+options('filter','Issue',['All',...types],d.filter)+'<div id="results">'+matches()+'</div>'
 if(step===1)return line(d.order,'Carrier')+choices('carrier',carriers)
 if(step===2)return line(d.order,d.carrier)+choices('issue',types)
 const msg=['confirm the revised delivery date','confirm the address correction process','trace the parcel and share its last scan'][types.indexOf(d.issue)]
 if(step===5)return phone('Shipping desk','We’ve contacted '+d.carrier+' about shipment '+d.order+'. We’ll update you when they reply.')+line('Google Sheets',badge(d.synced?'Synced':'Syncing…'))
 if(step<5)return icon('mail')+' <small>To · '+d.carrier+' &lt;dispatch@example.test&gt;</small><h4>'+d.issue+' / '+d.order+'</h4><p class="salute">Hello '+d.carrier+' team,</p><p id="draft">Could you please '+msg+' for shipment '+d.order+'?</p><p>Thank you,<br>Shipping desk</p>'+(step===4?d.sent?badge('Sent in demo'):btn('send','Send email',true):'')
 return line(d.order,badge(d.closed?'Resolved':step===6?'Reply received':'Awaiting reply'))+line('10:22 · Case opened',d.issue)+line('10:24 · Email sent',d.carrier)+
 (step===6?line('11:00 · Carrier replied','Issue resolved')+(d.closed?badge('Request closed'):btn('resolve','Close request',true)):'')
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
 if(step===1)return '<div id="results">'+matches()+'</div>'+line('Basket',money(total()))
 if(step<2)return field('search','Search products',d.search)+'<div id="results">'+matches()+'</div>'+line('Basket',money(total()))
 if(step===2)return basket(true)
 if(step===3)return field('customer','Sample customer',d.customer,'text','maxlength="60"')+field('email','Demo email',d.email,'email','maxlength="90"')
 if(step===4)return choices('method',methods)+basket()
 if(step===5)return basket()+(d.paid?badge('Payment confirmed'):btn('pay','Confirm '+d.method+' payment',true))
 if(step===6&&!d.id)return basket()+btn('generate','Generate invoice',true)
 return receipt()+'<div class="row">'+btn('save','Download invoice')+btn('print','Print / PDF')+btn('email',d.emailed?'Sent in demo':'Simulate email')+'</div><h4>Invoice history</h4>'+invoices.map(x=>line('INV-'+x.id,money(x.value))).join('')
}
const garments=['Linen shirt','Cotton tee','Denim jacket']
const sizes=['S','M','L','XL']
function notify(){
 const d=data,item='Linen shirt · '+d.size
 if(step===0)return line('Linen shirt',badge(d.sold?'Sold out':'Last unit'))+choices('size',sizes)
 if(step===1)return line(item,'Notify me')+options('channel','Send via',['WhatsApp','Email'],d.channel)+options('language','Language',['English','العربية'],d.language)+line('Sample recipient',d.channel==='Email'?'shopper@example.test':'•••• 1042')+btn('subscribe','Notify me',true)
 if(step===2)return line(item,badge('Waiting for stock'))+line(d.channel,d.language)+line('Available','0 units')
 if(step===3)return line(item,badge(d.stock?'In stock':'Sold out'))+'<div class="quantity"><small>Shopify inventory</small><strong>'+ (d.stock||0) +'</strong>units available</div>'+line('Matching request',d.channel+' · '+d.language)
 const ar=d.language==='العربية'
 return phone(d.channel,'<p dir="'+(ar?'rtl':'ltr')+'" lang="'+(ar?'ar':'en')+'">'+(ar?'قميص الكتان بمقاس <bdi>'+d.size+'</bdi> متوفر من جديد.':'The linen shirt in size '+d.size+' is available again.')+'</p>')+line(item,badge('12 available'))
}
function shortageResults(){
 return garments.map((x,i)=>x.toLowerCase().includes(data.term.trim().toLowerCase())?line(x+'<small class="lowqty">'+[4,3,2][i]+' left · Low stock</small>',btn('product'+i,data.product===x?'Selected':'Select',data.product===x)):'').join('')||'No matches. Try “shirt”.'
}
function shortage(){
 const d=data
 if(step===0)return field('term','Search products',d.term)+'<div id="results">'+shortageResults()+'</div>'
 if(step===1)return line(d.product,'Choose a size')+choices('size',sizes)+line('Target − on hand','10 − '+stockLeft()+' = <strong style="display:inline">'+(10-stockLeft())+'</strong>')+field('units','Units requested',d.units,'number','min="1" max="999" step="1"')
 const lines=d.list.map(x=>line(x.product+' · '+x.size,x.units+' units')).join('')+line('Total units',d.list.reduce((n,x)=>n+x.units,0))
 if(step===2)return line('R-018',badge('Draft'))+lines+btn('another','Add another item')+' '+btn('submit','Submit request',true)
 if(step===3)return line('Review queue · R-018',badge(d.approved?'Approved':'Pending review'))+lines+(d.approved?'':btn('approve','Approve list',true))
 return line('Picking list · R-018',badge('Reviewed'))+lines+btn('print','Print / Save PDF',true)
}
function action(key){
 const d=data
 if(key.startsWith('agent'))d.assigned=true
 if(key.startsWith('outcome'))d.confirmed=true
 if(key==='pick')d.picked=Math.min(2,d.picked+1)
 if(key==='phase')d.phase++
 if(key==='send')d.sent=true
 if(key==='resolve')d.closed=true
 if(key.startsWith('add')){const i=+key.slice(3);d.qty[i]=Math.min(999,d.qty[i]+1)}
 if(key==='pay')d.paid=true
 if(key==='generate'&&!d.id){
 d.id=++serial
 invoices.unshift({id:d.id,value:total()})
 }
 if(key==='email')d.emailed=true
 for(const [name,list] of Object.entries({order:orders,agent:agents,outcome:outcomes,carrier:carriers,issue:types,method:methods,product:garments,size:sizes})){
 if(key.startsWith(name)){
 let i=+key.slice(name.length);d[name]=list[i]
 if(name==='order')d.issue=types[i];if(name==='product')d.units=10-stockLeft()
 }}
}
function save(name,contents,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([contents],{type}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
// Non-musical UI transients. Durations use the same playback rate as the scenes.
const sounds={click:[2100,830,42,.68],tap:[530,1240,82,.06],scene:[580,1750,210,1],slide:[1900,570,170,1],open:[345,690,165,.12],close:[540,240,135,.16],type:[1780,750,38,.88],select:[1230,930,45,.22],check:[610,1000,85,.11],order:[660,945,220,.04],message:[980,1160,210,.02],send:[590,2550,240,.86],bubble:[480,820,110,.06],sync:[330,640,130,.16],stock:[1200,840,60,.31],route:[280,950,250,.7],arrival:[480,880,240,.02],paper:[3700,1100,245,1],pay:[700,990,240,.03],fail:[310,205,200,.1],complete:[450,900,340,.03]}
let ctx,voice,volume=.28,muted=false,speed=1,stamp=-500
try{muted=localStorage.getItem('isa-step-sound')==='off';volume=Number(localStorage.getItem('isa-volume')||.28)}catch{}
function unlock(){
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)()
 if(ctx.state!=='running')ctx.resume().catch(()=>{})}catch{}
}
function silence(){
 if(voice)for(const node of voice)try{node.stop()}catch{}
 voice=null
}
function fx(name){
 if(!ctx||muted||!volume||document.hidden||!sounds[name])return
 const now=performance.now()
 if(now-stamp<65&&['bubble','type','scene','slide','click','tap'].includes(name))return
 stamp=now;silence()
 try{
 const [a,b,ms,hiss]=sounds[name],t=ctx.currentTime,len=ms/1000/speed
 const out=ctx.createGain(),osc=ctx.createOscillator(),noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate),wave=buf.getChannelData(0)
 for(let i=0;i<wave.length;i++)wave[i]=Math.random()*2-1
 noise.buffer=buf;filter.type='bandpass';filter.Q.value=1
 for(const p of [osc.frequency,filter.frequency]){p.setValueAtTime(a,t);p.exponentialRampToValueAtTime(b,t+len)}
 const dry=ctx.createGain(),wet=ctx.createGain()
 dry.gain.value=1-hiss;wet.gain.value=hiss*3
 osc.connect(dry).connect(out);noise.connect(filter).connect(wet).connect(out)
 out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(volume*(name==='type'?.12:.34),t+len*(hiss>.8&&ms>100?.35:.05))
 out.gain.exponentialRampToValueAtTime(.0001,t+len);out.connect(ctx.destination)
 voice=[osc,noise];for(const n of voice){n.start(t);n.stop(t+len)}
 }catch{}
}
const stockLeft=()=>[4,3,2][garments.indexOf(data.product)]
const phone=(name,text)=>'<div class="phone"><small>9:41 &nbsp; · &nbsp; Just now</small><div class="message"><b>'+icon('mail')+name+'</b>'+text+'</div><small>Delivered ✓✓</small></div>'
Object.assign(icons,{prev:'M5 5v14M19 5 8 12l11 7Z',next:'M19 5v14M5 5l11 7-11 7Z',pause:'M8 5v14M16 5v14',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',expand:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',shrink:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',audio:'M3 9h4l5-4v14l-5-4H3Z M16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3Z M16 9l6 6m0-6-6 6',ok:'M4 12l5 5L20 6',warn:'M12 4v10m0 5v1',cursor:'M4 3l16 11-8 1-4 7Z'})
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),touch=()=>matchMedia('(pointer:coarse),(max-width:760px)').matches
const durations=[[2500,3100,2800,5900,2700,4000],[3100,2350,2550,3900,2500,3200,2800],[2500,2200,2500,3850,2100,2200,2550,3200],[2950,3950,3000,3650,3650],[3650,3850,3400,3500,3600]]
let clock=0,previous=0,events=[],updateMap,hover,toastTime,remaining,typing,box,pointer,toast,progress,caption,status,bar,entered,manualFields,serialScene=0
const clamp=x=>Math.min(1,Math.max(0,x))
const span=()=>durations[kind][step]
const control=(key,label,glyph)=>'<button data-do="'+key+'" aria-label="'+label+'" title="'+label+'">'+icon(glyph)+'</button>'
function build(){
 modal.classList.add('studio')
 bar=modal.querySelector('.bar')
 $('#heading').innerHTML=icon(projects[kind][2])+'<span><small>Interactive Demo</small>'+projects[kind][0]+'</span>'
 stage.innerHTML='<aside class="signals"><div class="caption" aria-live="polite"></div><div class="meter" role="progressbar" aria-label="Simulation progress"><div>'+flows[kind].map(()=>'<i><em></em></i>').join('')+'</div></div><div id="status"></div><ol class="stepList">'+flows[kind].map((v,i)=>'<li><i>'+(i+1)+'</i>'+v.split('|')[0]+'</li>').join('')+'</ol></aside><div class="updates"><div id="toast" role="status"></div></div><div class="viewport"><div class="paper"></div></div>'
 stage.insertAdjacentHTML('afterend','<div id="pointer">'+icon('cursor')+'</div>')
 controls.innerHTML='<div class="deck">'+control('back','Previous step','prev')+control('play','Start simulation','play')+control('next','Next step','next')+control('reset','Replay','reset')+'<select aria-label="Playback speed" id="speed">'+[.75,1,1.25,1.5,2].map(x=>'<option value="'+x+'" '+(speed===x?'selected':'')+'>'+x+'×</option>').join('')+'</select>'+control('sound','Sound','audio')+'<input type="range" aria-label="Volume" id="volume" min="0" max="1" step=".01" value="'+volume+'">'+control('full','Fullscreen','expand')+'</div>'
 box=stage.querySelector('.paper');toast=$('#toast');status=$('#status');pointer=$('#pointer');caption=$('.caption');progress=$('.meter div')
 $('#speed').onchange=e=>{speed=+e.target.value;previous=performance.now();for(const a of modal.getAnimations({subtree:true}))a.playbackRate=speed;fx('select')}
 $('#volume').oninput=e=>{volume=+e.target.value;muted=!volume;settings()}
 $('#volume').onchange=()=>fx('tap')
 settings()
}
function settings(){
 if(muted)silence()
 const b=controls.querySelector('[data-do=sound]')
 b.innerHTML=icon(muted?'mute':'audio')
 b.title=muted?'Enable sound':'Mute sound';b.setAttribute('aria-label',b.title)
 try{localStorage.setItem('isa-step-sound',muted?'off':'on');localStorage.setItem('isa-volume',volume)}catch{}
}
function sync(){
 const [title,desc]=flows[kind][step].split('|')
 status.innerHTML='<h3>'+(done?'Completed':title)+'</h3><p>'+(done?'All steps completed successfully.':desc)+'</p>'
 stage.querySelectorAll('.stepList li').forEach((el,i)=>{
 el.className=done||i<step?'past':i===step?'current':''
 el.firstChild.innerHTML=done||i<step?icon('ok'):String(i+1)
 })
 const state=done?'Simulation completed':playing?'Simulation running…':started?'Paused':'Ready to play'
 caption.innerHTML='<strong>Step '+String(step+1).padStart(2,'0')+' / '+String(flows[kind].length).padStart(2,'0')+'</strong><small>'+(done?'Completed':playing?'Playing':started?'Paused':'Ready')+'</small><span class="sr">'+state+'</span>'
 const play=controls.querySelector('[data-do=play]')
 play.title=done?'Replay':playing?'Pause':started?'Resume':'Start simulation'
 play.setAttribute('aria-label',play.title)
 play.innerHTML=icon(playing?'pause':done?'reset':'play')+(!started&&!done?'<span>Start</span>':'')
 controls.querySelector('[data-do=back]').disabled=!history.length&&!done
 controls.querySelector('[data-do=next]').disabled=done
 modal.classList.toggle('finished',done)
}
function animate(el,frames,ms=320){
 if(!el||reduce.matches)return
 const a=el.animate(frames,{duration:ms,easing:'cubic-bezier(.22,.7,.28,1)'})
 a.playbackRate=speed
 return a
}
function note(title,body,sound='bubble',symbol='ok'){
 toast.dataset.intent=sound==='fail'?'error':symbol==='ok'?'success':'info'
 toast.innerHTML=icon(symbol)+'<div><b>'+title+'</b><small>'+body+'</small></div>'
 toastTime=2100;toast.hidden=false
 animate(toast,[{opacity:0,transform:touch()?'translateY(6px)':'translateY(10px)'},{opacity:1,transform:'none'}])
 fx(sound)
}
// Application-specific chrome stays outside the controls targeted by playback.
function brandScene(){
 const headers=[
 ['Dispatch','D-1042'],['Shipment desk',data.order.split(' · ')[0]],
 ['Checkout','BHD'],['Stock alerts','Linen shirt'],['Replenishment','R-018']
 ]
 const [app,ref]=headers[kind]
 const glyph=['truck','mail','cart','grid','box'][kind]
 let strip='<div class="appName"><b>'+icon(glyph)+app+'</b><span>'+ref+'</span></div>'
 if(kind===1){
 const label=['Inbox','Forward to','Category','New message','Outbox','Updates','Activity'][step]
 strip='<div class="appName"><b>'+icon('mail')+label+'</b><span>'+ref+'</span></div>'
 }
 if(kind===2&&step>=6&&data.id)strip='<div class="receiptTop">Point of sale <span>Paid</span></div>'
 if(kind===3&&step!==4){
 strip='<div class="productTitle"><svg aria-hidden="true" viewBox="0 0 64 64"><path fill="currentColor" fill-opacity=".12" d="M21 8 6 16l6 14 7-3v29h26V27l7 3 6-14L43 8 32 12Z"/><path d="M21 8 6 16l6 14 7-3v29h26V27l7 3 6-14L43 8 32 12ZM21 8l5 12 6-8 6 8 5-12M32 12v43M37 25h6v7h-6Z"/></svg><div><small>Product alerts</small><b>Linen shirt</b></div></div>'
 }
 if(kind===4)strip='<div class="appName"><b>'+icon('box')+'Stockroom</b><span class="sku">'+ref+'</span></div>'
 if(!(kind===1&&step===5||kind===3&&step===4))box.insertAdjacentHTML('afterbegin',strip)
 if(kind===3&&step<4){
 const item=box.querySelector('.line>div')
 if(item)item.textContent=step?'Size '+data.size:'Select size'
 }
 for(const el of box.querySelectorAll('.badge')){
 const text=el.textContent
 el.dataset.state=/Failed|Excluded/.test(text)?'error':/Sold out|Waiting|Pending|Draft|Syncing/.test(text)?'warning':/approved|Delivered|Sent|Paid|In stock|available|Resolved|confirmed|Reviewed|Synced|Assigned/i.test(text)?'success':'info'
 }
}
function draw(fresh=false){
 const old=box.parentElement.scrollTop
 box.innerHTML=[delivery,mail,pos,notify,shortage][kind]()
 box.className='paper project'+kind+' scene'+step
 if(kind===1&&step===4&&data.sent)box.innerHTML='<div class="confirmed">'+icon('mail')+'<h4>Message sent</h4>'+data.carrier+' · '+data.order+'</div>'
 if(kind===0&&step===5&&data.phase===3)box.innerHTML='<div class="confirmed">'+icon('ok')+'<h4>Settlement approved</h4>'+money(eligible().reduce((n,x)=>n+x[3],0))+' · '+data.date+'</div>'
 brandScene()
 box.parentElement.scrollTop=fresh?0:old
 if(fresh)animate(box,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}])
}
function perform(key){
 const d=data
 if(key==='subscribe'||key==='submit'){if(!playing)advance();else fx('check');return}
 if(key==='send'&&!data.sent&&!reduce.matches){
 const echo=box.cloneNode(true)
 echo.inert=true;echo.removeAttribute('id');echo.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
 echo.classList.add('outgoing')
 const parent=box.parentElement
 echo.style.cssText='position:absolute;pointer-events:none;top:'+box.offsetTop+'px;left:'+box.offsetLeft+'px;width:'+box.offsetWidth+'px;z-index:2;'
 parent.append(echo)
 const motion=animate(echo,[{transform:'none',opacity:1},{transform:'translate(45%,-18%) scale(.76)',opacity:0}],320)
 motion.onfinish=motion.oncancel=()=>echo.remove()
 }
 if(key==='approve')d.approved=true
 if(key.startsWith('size')&&kind===3){d.sold=true;events=[]}
 if(key==='another'){step=0;history=[];d.term='';d.product=garments.find(x=>!d.list.some(y=>y.product===x))||garments[0];d.units=10-stockLeft();enter();return}
 if(key==='print'){window.print();return}
 if(key==='save')return save('INV-'+d.id+'.html','<!doctype html><meta charset="utf-8"><title>Invoice</title><style>body{max-width:620px;margin:60px auto;font:18px Arial}.spread{display:flex;justify-content:space-between;padding:16px;border-bottom:1px solid #ddd}h4{font-size:32px}</style>Sample sale · Demo only'+receipt(),'text/html')
 action(key);draw()
 if(key==='pick')fx('check')
 if(key.startsWith('agent'))note('Driver assigned',d.agent+' · Bahrain Bay','check','truck')
 if(key.startsWith('outcome'))note(d.outcome,d.outcome==='Failed'?'Choose a failure reason.':'D-1042 · Bahrain Bay',d.outcome==='Failed'?'fail':'check',d.outcome==='Failed'?'warn':'ok')
 if(key==='phase'){if(d.phase!==3)fx('check');if(d.phase===3)note('Accounts approved','Settlement processed.','pay')}
 if(key==='send'){animate(box,[{transform:'translateX(-40px)',opacity:.1},{transform:'none',opacity:1}]);note('Email sent',d.carrier+' notified.','send','mail')}
 if(key==='pay')note('Payment confirmed',money(total())+' received.','pay','cart')
 if(key==='generate'){fx('paper');animate(box,[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],550)}
 if(key==='email')note('Invoice sent','Demo email delivered.','send','mail')
 if(key==='resolve')note('Resolved',d.order+' closed.','check')
 if(key==='approve')note('Approved','Picking list ready.','check')
 if(key.startsWith('add'))fx('stock')
}
// All event times refer to the current scene in milliseconds.
function at(time,fn){events.push({time,fn})}
function point(node){
 const r=node.getBoundingClientRect(),m=modal.getBoundingClientRect()
 return [r.left+r.width/2-m.left-modal.clientLeft,r.top+r.height/2-m.top-modal.clientTop]
}
function ring(x,y){
 const el=document.createElement('i');el.className='tapmark'
 el.style.left=x+'px';el.style.top=y+'px';modal.append(el)
 const a=animate(el,[{transform:'scale(.65)',opacity:1},{transform:'scale(1.45)',opacity:0}],400)
 if(a)a.onfinish=a.oncancel=()=>el.remove()
 else el.remove()
}
function aim(time,sel,fn){
 const get=()=>box.querySelector(sel)
 at(time-740,()=>{
 const el=get();if(!el)return
 const view=box.parentElement,r=el.getBoundingClientRect(),v=view.getBoundingClientRect()
 if(r.bottom>v.bottom-5||r.top<v.top+5){
 const start=view.scrollTop,delta=r.top-v.top+(r.height-v.height)/2
 hover={scroll:true,start,delta,from:time-740,el}
 fx('slide')
 }
 })
 at(time-540,()=>{
 const el=get();if(!el)return
 if(hover?.scroll)box.parentElement.scrollTop=hover.start+hover.delta
 hover={el,time,from:pointer._xy||point(box)}
 })
 at(time,()=>{
 const el=get()
 if(!el){hover=null;return}
 const [x,y]=point(el);pointer._xy=[x,y]
 ring(x,y);animate(el,[{transform:'scale(1)'},{transform:'scale(.94)'},{transform:'scale(1)'}],190)
 if(el.tagName==='SELECT')fx('select')
 else fx(touch()?'tap':'click')
 hover={el,time,from:[x,y],out:true}
 })
 at(time+115,()=>{if(get())fn(get())})
}
function push(time,key,guard=()=>true){
 const sel='[data-do="'+key+'"]'
 aim(time,sel,()=>{if(guard())perform(key)})
}
function write(time,key,value,length){
 const sel='[data-field="'+key+'"]'
 if(manualFields.has(key))return
 aim(time,sel,el=>{
 if(manualFields.has(key))return
 typing={el,value,begin:time+115,length,index:0,key}
 el.classList.add('editing');el.value='';if(!touch())el.focus({preventScroll:true})
 })
}
function plan(){
 const d=data
 switch(kind+'-'+step){
 case '0-0':at(230,()=>note('New order','Shopify · D-1042 received.','order','box'));break
 case '0-1':push(950,'pick');push(2110,'pick');break
 case '0-2':if(!d.assigned)push(1130,'agent1');break
 case '0-3':at(180,()=>note('Tracking link sent','Customer notified by SMS.','route','mail'));at(5400,()=>note('Driver arrived','Bahrain Bay','arrival','truck'));break
 case '0-4':if(!d.confirmed)push(1050,'outcome0');break
 case '0-5':[840,1900,2980].forEach((t,i)=>push(t,'phase',()=>d.phase===i));break
 case '1-0':write(780,'query','302',410);push(2050,'order0');break
 case '1-1':push(1050,'carrier1');break
 case '1-2':push(1050,'issue0');break
 case '1-3':{
 const el=$('#draft')
 const value=el.textContent;if(playing)el.textContent=''
 aim(760,'#draft',node=>{typing={el:node,value,begin:875,length:2400,index:0};node.classList.add('editing')});break}
 case '1-4':push(1020,'send');break
 case '1-5':at(210,()=>note('Customer notified','Shipment update delivered.','message','mail'));at(2120,()=>{d.synced=true;draw();fx('sync')});break
 case '1-6':push(1220,'resolve');break
 case '2-0':write(830,'search','tote',650);break
 case '2-1':if(!total())aim(890,'#results button',el=>perform(el.dataset.do));break
 case '2-2':{const i=d.qty.findIndex(Boolean);write(910,'q'+i,String(Math.min(999,d.qty[i]+1)),340);break}
 case '2-3':write(780,'customer','Demo shopper',740);write(2390,'email','shopper@example.test',970);break
 case '2-4':push(870,'method1');break
 case '2-5':push(880,'pay');break
 case '2-6':push(840,'generate');break
 case '2-7':push(1270,'email');break
 case '3-0':at(360,()=>{d.sold=true;draw();note('Out of stock','Select a size for alerts.','stock','box')});push(1630,'size1');break
 case '3-1':
 aim(760,'select',el=>el.classList.add('editing'))
 at(1350,()=>box.querySelector('select')?.classList.remove('editing'))
 aim(1640,'[data-field=language]',el=>el.classList.add('editing'))
 at(2350,()=>box.querySelector('[data-field=language]')?.classList.remove('editing'))
 push(3690,'subscribe');break
 case '3-2':at(270,()=>note('Subscribed',d.channel+' alert enabled.','bubble'));break
 case '3-3':at(840,()=>{d.stock=12;draw();animate(box.querySelector('strong'),[{transform:'scale(.65)',opacity:0},{transform:'none',opacity:1}]);note('Inventory updated','12 units available.','stock','box')});break
 case '3-4':at(390,()=>note('Alert delivered',d.channel+' · '+d.language,'message','mail'));break
 case '4-0':at(100,()=>{fx('sync');animate($('#results'),[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],650)});write(1340,'term',d.product.split(' ')[0],530);push(2680,'product'+garments.indexOf(d.product));break
 case '4-1':push(860,'size1');write(2050,'units',String(d.units),370);break
 case '4-2':push(3140,'submit');break
 case '4-3':at(200,()=>note('Request submitted','R-018 · In review.','sync','box'));push(2000,'approve');break
 case '4-4':at(200,()=>note('Request complete','R-018 ready for picking.','paper','box'));break
 }
 events.sort((a,b)=>a.time-b.time)
}
function fieldChange(k,v,auto=false){
 if(!auto){manualFields.add(k);if(['term','query','filter'].includes(k))events=[]}
 if(/^[qp]\d$/.test(k)){
 const i=+k[1],q=k[0]==='q'
 data[q?'qty':'price'][i]=Math.max(1,Math.min(q?999:9999000,Math.round(+v*(q?1:1000))))
 $('#amount').textContent=money(total())
 if(!auto||v)animate($('#amount'),[{opacity:.4},{opacity:1}],170)
 }else{
 data[k]=k==='units'?Math.min(999,Math.max(1,Math.round(+v))):v
 if(k==='date'){data.phase=0;done=false;sync()}
 if(['term','query','filter','search'].includes(k)&&$('#results'))$('#results').innerHTML=kind===4?shortageResults():matches()
 }
}
function typeFrame(force=false){
 if(!typing)return
 const a=typing,n=force||reduce.matches?a.value.length:Math.floor(clamp((clock-a.begin)/a.length)*a.value.length)
 if(n!==a.index){
 const val=a.value.slice(0,n)
 if(a.key){a.el.value=val;fieldChange(a.key,val,true)}
 else a.el.textContent=val
 a.index=n
 if(!force&&(!a.last||clock-a.last>102)){fx('type');a.last=clock}
 }
 if(n===a.value.length){a.el.classList.remove('editing');a.el.blur();typing=null}
}
function cursorFrame(){
 if(!hover||reduce.matches){pointer.style.opacity=0;return}
 const h=hover,mobile=touch();pointer.classList.toggle("touch",mobile)
 let x,y,alpha=1
 if(h.scroll){
 const t=clamp((clock-h.from)/200)
 box.parentElement.scrollTop=h.start+h.delta*t
 ;[x,y]=point(box.parentElement);y+=(.5-t)*60
 }else if(h.out){
 const t=clamp((clock-h.time)/380);alpha=1-t
 ;[x,y]=h.from;if(!mobile){x+=22*t;y+=12*t}
 if(t===1)hover=null
 }else{
 const t=clamp((clock-h.time+540)/435),u=t*t*(3-2*t)
 const p=point(h.el)
 ;[x,y]=p.map((z,i)=>mobile?z:h.from[i]+(z-h.from[i])*u)
 alpha=mobile?clamp((t-.65)*3):clamp(t*5)
 }
 pointer.style.opacity=alpha;pointer.style.transform='translate3d('+x+'px,'+y+'px,0)'
}
function clearScene(){
 generation++;map?.remove();map=null;updateMap=null
 hover=typing=null;events=[];pointer.style.opacity=0
 for(const a of stage.getAnimations({subtree:true}))a.cancel()
 modal.querySelectorAll('.tapmark').forEach(x=>x.remove())
}
function meter(){
 const list=durations[kind],ratio=done?1:(list.slice(0,step).reduce((a,b)=>a+b,0)+clock)/list.reduce((a,b)=>a+b)
 for(let i=0;i<progress.children.length;i++){
 const segment=progress.children[i]
 const fill=done||i<step?1:i===step?clamp(clock/span()):0
 segment.firstChild.style.transform='scaleX('+fill+')'
 segment.classList.toggle('live',!done&&i===step)
 }
 progress.parentElement.setAttribute('aria-valuenow',Math.round(ratio*100))
}
function enter(){
 clearScene();clock=0;manualFields=new Set();toast.hidden=true;toastTime=0
 sync();draw(true);meter()
 if(!kind&&step===3)route(generation)
 plan()
 if(started)fx(step%2?'scene':'slide')
}
function advance(){
 const d=data
 typeFrame(true)
 if((kind===1||kind===4)&&step===0){
 const b=$('#results .primary')||$('#results button')
 if(!b){pause();note('No matches','Clear the search to continue.','fail','warn');return}
 if(!$('#results .primary'))action(b.dataset.do)
 }
 if(kind===0){
 if(step===1)d.picked=2
 if(step===2)d.assigned=true
 if(step===4)d.confirmed=true
 if(step===5&&d.phase<3){if(!playing){perform('phase');return}d.phase=3}
 }
 if(kind===1){if(step===4)d.sent=true;if(step===5)d.synced=true;if(step===6)d.closed=true}
 if(kind===2){
 if(step===1&&!total()){
 const b=$('#results button')
 if(!b){pause();note('No products','Clear the search to continue.','fail','warn');return}
 action(b.dataset.do)
 }
 if(step===3){d.customer=d.customer.trim()||'Demo shopper';d.email=d.email.trim()||'shopper@example.test'}
 if(step===5)d.paid=true
 if(step===6&&!d.id)action('generate')
 }
 if(kind===3){if(step===0)d.sold=true;if(step===3)d.stock=12}
 if(kind===4&&step===3)d.approved=true
 if(step===flows[kind].length-1){
 done=true;playing=false;clock=span();meter();sync();draw();pointer.style.opacity=0;note('Simulation completed','All steps completed successfully.','complete');return
 }
 history.push(structuredClone(d))
 if(kind===4&&step===1){
 const same=d.list.find(x=>x.product===d.product&&x.size===d.size)
 if(same)same.units+=d.units
 else d.list.push({product:d.product,size:d.size,units:d.units})
 }
 step++;enter()
}
function tick(now){
 if(!modal.open||!modal.classList.contains('studio'))return
 const dt=Math.max(0,Math.min(100,now-previous))*speed;previous=now
 if(playing){
 clock=Math.min(span(),clock+dt)
 const current=generation
 while(events.length&&events[0].time<=clock&&current===generation)events.shift().fn()
 typeFrame();cursorFrame()
 if(!kind&&step===3){
 data.progress=reduce.matches?1:clamp((clock-180)/5150)
 updateMap?.(data.progress)
 }
 meter()
 if(clock>=span())advance()
 }
 if((playing||done||!started||manualNotice)&&toastTime>0){
 toastTime-=dt
 if(toastTime<=0){toastTime=0;const a=animate(toast,[{opacity:1},{opacity:0}],220)
 if(a)a.onfinish=()=>{if(!toastTime)toast.hidden=true};else toast.hidden=true}
 }
 frame=requestAnimationFrame(tick)
}
let manualNotice=false
function pause(){
 playing=false;manualNotice=false;silence()
 for(const a of modal.getAnimations({subtree:true}))a.pause()
 sync()
}
function resume(){
 if(done){reset();enter()}
 if(!started&&kind===3&&step===0){playing=true;draw()}
 for(const a of modal.getAnimations({subtree:true}))a.play()
 previous=performance.now();playing=started=true;manualNotice=false;sync()
}
function interrupt(){
 if(playing)pause()
 for(const a of modal.getAnimations({subtree:true}))if(a.playState==='paused')a.finish()
 manualNotice=true
 if(typing){
 if(typing.key){typing.el.classList.remove('editing');manualFields.add(typing.key)}
 else typeFrame(true)
 typing=null
 }
 hover=null;pointer.style.opacity=0
}
function toggleFull(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else if(modal.classList.contains('wide'))modal.classList.remove('wide')
 else if(document.fullscreenEnabled&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{modal.classList.add('wide');fit()})
 else modal.classList.add('wide')
 fit()
}
function fit(){
 const on=document.fullscreenElement||modal.classList.contains('wide'),el=controls.querySelector('[data-do=full]')
 if(el){el.innerHTML=icon(on?'shrink':'expand');el.title=on?'Exit fullscreen':'Fullscreen';el.setAttribute('aria-label',el.title)}
 modal.classList.toggle('maximized',!!on)
}
function click(e){
 const key=e.target.closest('[data-do]')?.dataset.do
 if(!key)return
 unlock()
 if(key==='sound'){muted=!muted;if(!muted&&!volume){volume=.28;$('#volume').value=volume}settings();fx('tap');return}
 if(key==='full'){toggleFull();return}
 if(key==='play'){if(playing)pause();else resume();return}
 if(key==='reset'){silence();reset();enter();resume();return}
 interrupt();started=true;sync()
 if(key==='next'){if(!kind&&step===5)data.phase=3;advance();return}
 if(key==='back'){
 if(done){done=false;clock=0}
 else if(history.length){data=history.pop();step--;data.progress=0}
 enter();return
 }
 fx(touch()?'tap':'click')
 if(done){done=false;sync()}
 perform(key)
 if(!playing){
 events=events.filter(item=>item.time>clock)
 if(['1-0','1-1','1-2','0-2','0-4','2-4','4-0','4-1'].includes(kind+'-'+step))events=[]
 }
}
function input(e){
 const el=e.target,k=el.dataset.field
 if(!k)return
 interrupt();fieldChange(k,el.value)
 if(el.tagName==='SELECT'){draw();fx('select');box.querySelector('[data-field="'+k+'"]')?.focus({preventScroll:true})}
 else fx('type')
}
function change(e){
 const k=e.target.dataset.field
 if(k==='units')e.target.value=data.units
 if(k&&/^[qp]\d$/.test(k))e.target.value=k[0]==='q'?data.qty[k[1]]:(data.price[k[1]]/1000).toFixed(3)
}
function closePlayer(){
 if(!modal.classList.contains('studio'))return
 playing=false;cancelAnimationFrame(frame);clearScene();silence()
 if(!document.hidden)fx('close')
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 modal.classList.remove('studio','wide','maximized','finished')
 pointer.remove();controls.innerHTML='';stage.innerHTML=''
 stage.onclick=controls.onclick=stage.oninput=stage.onchange=stage.onfocusin=modal.onpointerdown=null
 document.removeEventListener('visibilitychange',hide);document.removeEventListener('fullscreenchange',fit)
 modal.onclose=null
}
function hide(){if(document.hidden)pause()}
window.runDemo=i=>{
 if(!flows[i])return
 kind=i;reset();build();unlock();fx('open')
 stage.onclick=controls.onclick=click;stage.oninput=input;stage.onchange=change
 stage.onfocusin=e=>{if(playing&&typing?.el!==e.target&&e.target.matches('input,select'))interrupt()}
 modal.onpointerdown=e=>{
 unlock()
 if(touch()){const m=modal.getBoundingClientRect();ring(e.clientX-m.x,e.clientY-m.y)}
 if(stage.contains(e.target))interrupt()
 }
 modal.onclose=()=>{if(!modal.open)closePlayer()}
 document.addEventListener('visibilitychange',hide);document.addEventListener('fullscreenchange',fit)
 modal.showModal();enter();previous=performance.now();frame=requestAnimationFrame(tick)
}
})()
