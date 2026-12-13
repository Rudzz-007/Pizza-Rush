const $=s=>document.querySelector(s), items=[
['Pepperoni Rush',449,'Pepperoni, mozzarella, tomato, chilli flakes and basil'],
['Margherita',299,'Tomato, fresh mozzarella, olive oil and basil'],
['Tikka Paneer',399,'Spiced paneer, green peppers, red onion and mozzarella'],
['Wild Mushroom',379,'Roasted mushrooms, garlic, thyme and mozzarella'],
['BBQ Chicken',469,'Grilled chicken, red onion, mozzarella and smoky BBQ sauce'],
['Garden Fresh',349,'Cherry tomatoes, black olives, bell peppers and mozzarella'],
['Four Cheese',429,'Mozzarella, ricotta, cheddar, blue cheese and rosemary'],
['Chilli Chicken',479,'Roasted chicken, jalapeños, red chilli and mozzarella'],
['Golden Corn',329,'Sweet corn, green peppers and mozzarella'],
['Basil Pesto',419,'Basil pesto, cherry tomatoes, pine nuts and fresh mozzarella']]
const hero=$('.hero'),pie=$('#pie'),drawer=$('#drawer'),content=$('#content'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
let index=0,startX,timer,cart=JSON.parse(localStorage.getItem('rush-cart')||'{}')
$('.burst').style.setProperty('--star','polygon('+Array.from({length:36},(_,i)=>{let r=i%2?43:50,a=i*Math.PI/18;return (50+r*Math.cos(a))+'% '+(50+r*Math.sin(a))+'%'}).join(',')+')')
$('.tape div').textContent='  ✦   HAND STRETCHED   ✦   FRESH BASIL   ✦   HOT FROM THE OVEN   '.replaceAll(' ',' ').repeat(8)
let paused=reduce,auto,visible=true,holding=false
const play=$('#play')
function schedule(){
 clearTimeout(auto)
 if(!paused&&visible&&!holding&&!document.hidden&&!drawer.open)auto=setTimeout(()=>change(1),2500)
}
function toggle(){
 play.textContent=paused?'▶︎':'Ⅱ'
 play.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')
 schedule()
}
play.onclick=()=>{paused=!paused;toggle()}
toggle()
document.addEventListener('visibilitychange',schedule)
drawer.addEventListener('close',schedule)
new IntersectionObserver(([e])=>{visible=e.intersectionRatio>.45;schedule()},{threshold:[0,.45]}).observe(hero)
for(const el of [$('.info')]){
 const hold=()=>{holding=true;schedule()},release=()=>{holding=false;schedule()}
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hold()});el.addEventListener('pointerleave',release)
 if(el.matches('.info')){el.addEventListener('focusin',hold);el.addEventListener('focusout',release)}
}
function change(d){
 const old=pie.cloneNode();old.removeAttribute('id');old.alt=''
 index=(index+d+items.length)%items.length
 const [name,p]=items[index]
 pie.src=index+'.webp';pie.alt=name
 $('#name').textContent=name;$('#price').textContent='₹'+p
 $('#page').textContent=String(index+1).padStart(2,'0');$('#bar').style.width=(index+1)*10+'%'
 if(!reduce){
 const stage=$('.stage')
 stage.querySelectorAll('.out').forEach(n=>n.remove())
 old.className='out';old.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain'
 stage.append(old)
 const roll=(dir)=>({transform:'translateX('+dir*135+'%) rotate('+dir*155+'deg) scale(.75)',opacity:0})
 old.animate([{transform:'none',opacity:1},roll(-d)],{duration:650,easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove()
 pie.animate([roll(d),{transform:'none',opacity:1}],{duration:950,easing:'cubic-bezier(.3,.7,.2,1)'})
 for(const el of document.querySelectorAll('.burst,#name,.leaf'))el.animate([{opacity:0,translate:'0 25px'},{opacity:1,translate:'0 0'}],550)
 }
 schedule()
}
$('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1)
hero.onpointerdown=e=>startX=e.clientX
hero.onpointerup=e=>{if(Math.abs(e.clientX-startX)>55)change(e.clientX<startX?1:-1)}
if(!reduce){
 hero.onpointermove=e=>{if(e.pointerType==='mouse')hero.style.setProperty('--x',(e.clientX/innerWidth-.5)*32+'px')}
 addEventListener('scroll',()=>{let y=Math.min(scrollY,innerHeight);hero.style.setProperty('--r',y*.055+'deg');hero.style.setProperty('--y',y*.24+'px')},{passive:true})
}
const price=k=>items[k[0]][1]+120*Number(k[1]), size=k=>k[1]==='0'?'10″ Regular':'12″ Large'
const meat=i=>[0,4,7].includes(i)
const saved=new Set(JSON.parse(localStorage.getItem('rush-liked')||'[]'))
let category='All'
const filters=['All','Veg','Non-veg','Favourites']
$('#filters').innerHTML=filters.map(f=>`<button>${f}</button>`).join('')
function filterMenu(){
 let count=0
 for(const b of document.querySelectorAll('#filters button'))b.setAttribute('aria-pressed',b.textContent===category)
 document.querySelectorAll('article').forEach((card,i)=>{
 const show=category==='All'||(category==='Favourites'?saved.has(i):meat(i)===(category==='Non-veg'))
 card.hidden=!show
 if(show)count++
 })
 $('#empty').hidden=!!count
 $('#empty').textContent='Tap the heart on a pizza to save it here.'
}
$('#filters').onclick=e=>{if(e.target.tagName==='BUTTON'){category=e.target.textContent;filterMenu()}}
function like(btn,i){
 if(saved.has(i))saved.delete(i);else saved.add(i)
 localStorage.setItem('rush-liked',JSON.stringify([...saved]))
 btn.setAttribute('aria-pressed',saved.has(i))
 if(!reduce)btn.animate([{scale:1},{scale:1.25},{scale:1}],300)
 filterMenu()
}
$('#list').innerHTML=items.map(([name,p,desc],i)=>`<article><button class="heart" aria-pressed="${saved.has(i)}" aria-label="Favourite ${name}" onclick="like(this,${i})"><svg viewBox="0 0 24 24"><path d="M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z"/></svg></button><img src="${i}.webp" alt="${name}"><span class="diet ${meat(i)?'meat':''}">${meat(i)?'Non-veg':'Veg'}</span><h3>${name}</h3><p>${desc}</p><div class="row"><select aria-label="${name} size" onchange="this.nextElementSibling.textContent='Add • ₹'+price('${i}'+this.value)"><option value="0">10″ Regular ▾</option><option value="1">12″ Large ▾</option></select><button class="cta" onclick="add('${i}'+this.previousElementSibling.value)">Add • ₹${p}</button></div></article>`).join('')
filterMenu()
if(!reduce){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('hidden');io.unobserve(e.target)}}))
 document.querySelectorAll('article,#dough img').forEach(el=>{el.classList.add('hidden');io.observe(el)})
}
function update(){
 localStorage.setItem('rush-cart',JSON.stringify(cart))
 $('#count').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
}
function add(k){
 cart[k]=(cart[k]||0)+1;update()
 const n=$('#notice');n.textContent=items[k[0]][0]+' added · View cart ('+$('#count').textContent+')'
 n.style.cssText='opacity:1;pointer-events:auto;cursor:pointer'
 clearTimeout(timer);timer=setTimeout(()=>n.style.cssText='',2400)
}
$('#add').onclick=()=>add(index+'0')
function adjust(k,d){cart[k]+=d;if(!cart[k])delete cart[k];update();render()}
function render(review=false){
 let total=0
 let rows=Object.entries(cart).map(([k,q])=>{
 total+=price(k)*q
 return `<div class="row"><img alt="" src="${k[0]}.webp"><div><b>${items[k[0]][0]}</b><p>${size(k)}</p>${review?'Quantity '+q:`<button class="qty" aria-label="Decrease quantity" onclick="adjust('${k}',-1)">−</button> ${q} <button class="qty" aria-label="Increase quantity" onclick="adjust('${k}',1)">+</button>`}</div><b>₹${price(k)*q}</b></div>`
 }).join('')
 content.innerHTML='<h2>'+(review?'Checkout':'Your cart')+'</h2>'+rows+(total?`<div class="row"><b>Total</b><b>₹${total}</b></div>`+(review?`<p>Demo checkout. No payment will be taken and no order will be sent.</p><button onclick="render()">Edit cart</button><button class="cta" onclick="finish()">Complete demo order</button>`:'<button class="cta" onclick="render(true)">Checkout</button>'):'<p>Your cart is empty.</p><a class="cta" href="#menu" onclick="drawer.close()">Browse menu</a>')
}
function finish(){cart={};update();content.innerHTML='<h2>Demo complete</h2><p>No order was sent or payment taken.</p><button class="cta" onclick="drawer.close()">Keep browsing</button>'}
$('#bag').onclick=$('#notice').onclick=()=>{$('#notice').style.cssText='';render();drawer.showModal();schedule()}
drawer.onclick=e=>{if(e.clientX<drawer.getBoundingClientRect().left)drawer.close()}
update()
addEventListener('scroll',()=>$('#bag').classList.toggle('pinned',scrollY>innerHeight*.8),{passive:true})
