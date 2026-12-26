const $ = s => document.querySelector(s)
const icons = {
 printer:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11h1',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 menu:'M3 6h18M3 12h18M3 18h18',arrow:'M3 12h18m-7-7 7 7-7 7',
 in:'M4 9v11M4 4v1M10 20V9m0 5c0-6 10-7 10 0v6',
 git:'M9 22v-4q0-2 1-2c-6 0-8-6-5-10L5 2l4 2h6l4-2v4c3 4 1 10-5 10q1 0 1 2v4M9 20c-5 1-4-3-7-3',
 box:'M12 2 2 7v10l10 5 10-5V7L12 2M2 7l10 5 10-5M12 12v10M7 4.5l10 5',
 truck:'M2 17V6h12v11H8m6-8h4l4 5v3h-2m-4 0h-2M8 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M21 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 mail:'M2 5h20v14H2zM2 6l10 7L22 6',cart:'M2 3h3l3 13h11l3-10H6M9 20h1m7 0h1',
 grid:'M3 3h18v18H3zM3 9h18M3 15h18M10 3v18',
 play:'M6 3v18l14-9z',code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18'
}
const icon = k => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
$('#contact .wrap').append($('.socials').cloneNode(true))
const projects=[
 ['BHO Delivery Management Portal','Delivery operations','truck','Follow a Shopify order from the picking shelf to the driver’s daily settlement.','Paper records made it hard to tell which orders belonged in a driver’s settlement.','I built separate views for shipping, drivers and accounts. Each handoff updates the order record. Only successful deliveries count toward that day’s total.','React · Shopify Flow · Role-based access','Picking lists · Driver assignment · Receipt approval'],
 ['Email & Shipment Management','Customer communication','mail','Turn a shipment issue into a trackable request, with the email and follow-up in one place.','Employees had to search separate email threads to find the latest update.','I linked order details to email templates and a shared request log so staff can check what was sent and close resolved cases.','Email templates · Request tracking','Issue filters · Draft preview · Activity history'],
 ['POS & Invoice Management','Retail systems','cart','Build a basket, take payment and issue a numbered invoice in Bahraini dinars.','Re-entering prices and customer details for each invoice slowed down checkout.','I connected product search to an editable cart. The same sale record supplies the printable invoice and invoice history.','HTML · PDF · Shopify','Product search · Cash and card · Invoice history'],
 ['Back-in-Stock Notifications','Shopify alerts','mail','Choose an unavailable size and see how a shopper gets a restock alert in English or Arabic.','Shoppers had to keep checking whether their preferred size was available.','I connected Shopify restock requests to WhatsApp and email. The alert matches the size and language the shopper selected.','Shopify · JavaScript · Interakt','Variant selection · Bilingual alerts · WhatsApp and email'],
 ['Shortage Request App','Stock replenishment','box','Search for a product, choose a size and quantity, then follow the request through review and printing.','Staff had to piece together requests from several lists before preparing stock.','I built a searchable form that groups products and quantities into one request. The reviewer checks the items and prints a picking list.','Google Apps Script · PDF','Product search · Size and quantity · Review queue'],
 ['Excel & Inventory Management','Inventory reporting','grid','Find stock shortages, calculate how many units to order and review the updated stock report.','Checking sheets row by row made it easy to miss low stock.','I used thresholds and target quantities to show the replenishment needed for each item and summarize stock on hand.','Excel · Google Sheets','Stock alerts · Sorting · CSV export']
]
const badge=t=>'<span class="badge">'+t+'</span>'
const line=(a,b)=>'<div class="spread line"><div>'+a+'</div><b>'+b+'</b></div>'
function panel(i){
 const views=[
 '<div class="map"><img alt="Illustrative route from Seef to Bahrain Bay" src="route.svg?v=2"><span class="van">'+icon('truck')+'</span></div>'+line('<small>Order #D-1042</small><strong>Seef → Bahrain Bay</strong>',badge('In transit'))+'<div class="track"><div></div></div><div class="spread"><small>Estimated arrival</small><b>12 min</b></div>',
 line('Inbox / #S-302',badge('In review'))+'<h4>Delayed delivery</h4><small>To &nbsp; dispatch@example.test</small><p>Hello team, could you confirm the updated delivery date for shipment S-302 to Riffa?</p>'+line('Email sent','10:24 AM'),
 line('Sale #INV-014',badge('Paid'))+line('Canvas tote × 2','12.000')+line('Desk pad × 1','4.500')+'<hr>'+line('Total','BHD 16.500'),
 line('Linen shirt · M',badge('Back in stock'))+'<h4>WhatsApp</h4><p>The linen shirt in size M is available again.</p>'+line('Language','English'),
 line('Request #R-018',badge('In review'))+line('Linen shirt · M','6 units')+line('Cotton tee · L','4 units')+line('Total','10 units'),
 '<div class="chart">'+[35,62,45,87,66,96,74,53,82,98].map(n=>'<div style="height:'+n+'%"></div>').join('')+'</div>'+line('Product','Stock / Target')+line('Canvas tote',badge('4 / 20'))+line('Desk pad','18 / 18')
 ]
 return '<div class="panel p'+i+'"><div class="spread panelhead"><b>'+icon(projects[i][2])+['Delivery tracking','Shipment desk','Point of sale','Restock alert','Shortage request','Stock report'][i]+'</b><small>Sample</small></div>'+views[i]+'</div>'
}
const switcher=$('#theme')
function theme(value){
 document.documentElement.dataset.theme=value
 switcher.querySelector('span').textContent=value==='dark'?'Light':'Dark'
 switcher.setAttribute('aria-label','Switch to '+switcher.querySelector('span').textContent+' mode')
 try{localStorage.setItem('isa-theme',value)}catch{}
}
let choice='dark'
try{choice=localStorage.getItem('isa-theme')||choice}catch{}
theme(choice)
switcher.onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark')
$('#work').innerHTML=projects.map(([name,category,key,intro,problem,solution,tech,features],i)=>`
<article class="split"><div><div class="eyebrow">0${i===0?1:i+2} &nbsp; / &nbsp; ${category}</div><h3>${name}</h3><p>${intro}</p>
<small>${tech}</small><div class="row">${i<5?`<button class="primary" data-demo="${i}">${icon('play')}Interactive demo</button>`:''}<button data-info="${i}">Project details</button></div></div>
<div class="scene">${panel(i)}</div></article>`).join('')
// Preserve the five simulator IDs while featuring Printing beside BHO.
const bulkCard=$('#bulkProject').content.cloneNode(true)
bulkCard.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
$('#work article').after(bulkCard)
const modal=$('dialog')
$('#close').onclick=()=>modal.close()
let demoScript
function demo(i){
 if(!demoScript)demoScript=new Promise(resolve=>{
 const s=document.createElement('script')
 s.onload=resolve;s.onerror=()=>{demoScript=null;alert('Unable to load the simulation. Please try again.')};s.src='simulators.js?v=5';document.head.append(s)
 })
 demoScript.then(()=>window.runDemo(i))
}
$('#work').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.bulk){
  $('#heading').textContent=$('#bulk-printing h3').textContent
  $('#stage').replaceChildren($('#bulkDetails').content.cloneNode(true))
  $('#controls').replaceChildren()
  const video=$('.bulkCase video')
  modal.addEventListener('close',()=>{video.pause();video.removeAttribute('src');video.load()},{once:true})
  modal.showModal()
  $('#stage').scrollTop=0
  if(b.dataset.bulk==='video'){
   video.scrollIntoView({block:'center',behavior:'instant'})
   video.play().catch(()=>video.focus())
  }
  return
 }
 if(b.dataset.demo)return demo(+b.dataset.demo)
 const i=+b.dataset.info,p=projects[i]
 $('#heading').textContent=p[0]
 $('#stage').innerHTML=['The problem','What I built','Technology & tools','Key features'].map((label,j)=>'<b>'+label+'</b><p>'+p[4+j]+'</p>').join('')
 if(i===5){$('#controls').innerHTML='';modal.showModal();$('#stage').scrollTop=0;return}
 $('#controls').innerHTML='<button class="primary">Interactive demo</button>'
 $('#controls button').onclick=()=>{modal.close();demo(i)}
 modal.showModal()
}
$('#tools').innerHTML=[
 ['code','Web development','HTML, CSS, React, Chrome extensions'],['code','Programming languages','JavaScript, Java, C#, Swift'],['grid','Databases','SQL, Firebase, D1'],['cart','E-commerce platforms','Shopify, POS systems'],['mail','Automation & integration','APIs, OAuth, Shopify Flow, Apps Script, Interakt'],['truck','Business operations','Inventory, logistics, Excel, Google Sheets, Asana'],['box','Development tools','Git, GitHub, Cloudflare Pages, Figma']
].map(([k,t,d])=>'<div><b>'+icon(k)+t+'</b><p>'+d+'</p></div>').join('')
const menu=$('nav'),toggle=$('#toggle')
function openNav(on){menu.classList.toggle('open',on);toggle.setAttribute('aria-expanded',on)}
toggle.onclick=()=>openNav(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!toggle.contains(e.target))openNav(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')openNav(false)})
function highlight(){
 let id=[...document.querySelectorAll('section')].filter(s=>s.getBoundingClientRect().top<140).pop()?.id
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)id='contact'
 for(const a of menu.children)a.classList.toggle('active',a.hash==='#'+id)
}
addEventListener('scroll',highlight,{passive:true});highlight()
