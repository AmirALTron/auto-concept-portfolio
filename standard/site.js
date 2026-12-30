
const services=[
['Диагностика','Компьютерная диагностика, проверка ходовой части и эндоскопия двигателя.','M4 5h32v23H4z M1 33h38M9 17h5l4-8 5 14 3-6h5'],
['Техобслуживание','Замена масла, приводного ремня, роликов и ремня ГРМ.','M3 16h6l6-6h10l4 4 7-5 2 3-10 12H12L3 19z M20 10V5m-6 0h12M34 22q-9 13 0 13t0-13Z'],
['Ремонт ходовой','Проверка подвески, восстановление рычагов и ремонт гидроусилителя руля.','M11 4h18M20 4v5M12 9h16l-16 5 16 1-16 5 16 1-16 5h16M16 26v6h8v-6M20 32v5M14 37h12'],
['Ремонт двигателя','Ремонт двигателя и головки блока цилиндров, чистка форсунок и ремонт системы охлаждения.','M6 14h5l4-5h10v5h5v5h4v-4h4v15h-4v-4h-4v6H15l-5-5H6zM2 15v12M2 21h4M14 5h10M19 5v4'],
['Автоэлектрика','Диагностика электрооборудования, ремонт генераторов и стартеров, установка парктроников.','M3 11h34v22H3zM8 11V7h6v4M26 11V7h6v4M8 21h8M12 17v8M24 21h8'],
['Шиномонтаж','Шиномонтаж для автомобилей и мотоциклов. Уточните стоимость по размеру колёс.','M37 20a17 17 0 1 1-34 0 17 17 0 1 1 34 0M31 20a11 11 0 1 1-22 0 11 11 0 1 1 22 0M20 9v8m-10 0 7 3m-3 9 5-7m7 7-5-7m9-5-7 3']];
const $=s=>document.querySelector(s), d=$('dialog'), menu=$('#menu'), nav=$('nav'), topic=$('#topic'), car=$('#car'), when=$('#when'), msg=$('#message');
if($('#list')) $('#list').innerHTML=services.map(([name,desc,path],i)=>'<button type="button" class="service book" data-id="'+i+'" aria-haspopup="dialog"><span class="row"><svg aria-hidden="true" class="part" viewBox="0 0 40 40"><path d="'+path+'"/></svg><svg aria-hidden="true" class="go"><use href="#arrow"/></svg></span><strong>'+name+'</strong><span class="desc">'+desc+'</span><span class="booklabel">Записаться на приём</span></button>').join('');
const selectedServices = new Map();
const types=['диагностику','техобслуживание','ремонт ходовой','ремонт двигателя','диагностику автоэлектрики','шиномонтаж','консультацию'];
services.forEach(([name],i)=>topic.add(new Option(name,i)));topic.add(new Option('Нужна консультация',6));

// Enhance the native service select, which remains the source of truth.
function createTopicPicker() {
 const wrapper = topic.parentElement;
 const trigger = document.createElement('button');
 trigger.type = 'button';
 trigger.className = 'topic-trigger';
 trigger.id = 'topic-trigger';
 trigger.setAttribute('aria-haspopup','listbox');
 trigger.setAttribute('aria-expanded','false');
 trigger.setAttribute('aria-controls','topic-options');
 trigger.setAttribute('aria-labelledby','topic-label topic-value');
 trigger.innerHTML = '<span id="topic-value"></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';

 const listbox = document.createElement('div');
 listbox.id = 'topic-options';
 listbox.className = 'topic-options';
 listbox.tabIndex = -1;
 listbox.setAttribute('role','listbox');
 listbox.setAttribute('aria-labelledby','topic-label');
 listbox.setAttribute('aria-hidden','true');
 wrapper.append(trigger,listbox);
 const value = trigger.querySelector('#topic-value');
 let active = 0;

 const isOpen = () => wrapper.classList.contains('is-open');

 function setActive(index) {
  active = Math.max(0,Math.min(topic.options.length-1,index));
  const options = Array.from(listbox.children);
  options.forEach((option,i) => option.classList.toggle('is-active',i===active));
  const option = options[active];
  if(!option) return;
  listbox.setAttribute('aria-activedescendant',option.id);
  if(option.offsetTop<listbox.scrollTop) listbox.scrollTop=option.offsetTop;
  else if(option.offsetTop+option.offsetHeight>listbox.scrollTop+listbox.clientHeight)
   listbox.scrollTop=option.offsetTop+option.offsetHeight-listbox.clientHeight;
 }

 function buildOptions() {
  listbox.textContent = '';
  for(const [index,entry] of Array.from(topic.options).entries()) {
   const option = document.createElement('div');
   option.className = 'topic-option';
   option.id = 'topic-option-'+index;
   option.dataset.value = entry.value;
   option.dataset.index = index;
   option.setAttribute('role','option');
   option.setAttribute('aria-selected',String(index===topic.selectedIndex));
   const text = document.createElement('span');
   text.textContent = entry.textContent;
   option.append(text);
   option.insertAdjacentHTML('beforeend','<svg class="topic-check" aria-hidden="true" viewBox="0 0 20 20"><path d="m4 10 4 4 8-8"/></svg>');
   listbox.append(option);
  }
  setActive(topic.selectedIndex);
 }

 function sync() {
  value.textContent = topic.selectedOptions[0]?.textContent || 'Выберите услугу';
  if(isOpen()) buildOptions();
 }

 function open(index = topic.selectedIndex) {
  if(isOpen()) return;
  wrapper.classList.add('is-open');
  trigger.setAttribute('aria-expanded','true');
  listbox.setAttribute('aria-hidden','false');
  buildOptions();
  // Fit the popup inside the scrolling dialog, including short mobile screens.
  let room = d.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom - 12;
  if(room<135) {
   d.scrollTop += 135 - room;
   room = d.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom - 12;
  }
  listbox.style.maxHeight = Math.max(44,Math.min(340,room)) + 'px';
  setActive(index);
  listbox.focus({preventScroll:true});
 }

 function close(restoreFocus = false) {
  if(!isOpen()) return;
  if(restoreFocus && d.open) trigger.focus({preventScroll:true});
  wrapper.classList.remove('is-open');
  trigger.setAttribute('aria-expanded','false');
  listbox.setAttribute('aria-hidden','true');
 }

 function choose(index) {
  if(index!==topic.selectedIndex) {
   topic.selectedIndex = index;
   topic.dispatchEvent(new Event('change',{bubbles:true}));
  }
  close(true);
 }

 trigger.addEventListener('click',() => isOpen() ? close(true) : open());
 trigger.addEventListener('keydown',event => {
  if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
  event.preventDefault();
  open(event.key==='Home'?0:event.key==='End'?topic.options.length-1:topic.selectedIndex);
 });
 listbox.addEventListener('keydown',event => {
  const keys=['ArrowDown','ArrowUp','Home','End','Enter',' ','Escape'];
  if(!keys.includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  switch(event.key) {
   case 'ArrowDown': setActive(active+1); break;
   case 'ArrowUp': setActive(active-1); break;
   case 'Home': setActive(0); break;
   case 'End': setActive(topic.options.length-1); break;
   case 'Enter':
   case ' ': choose(active); break;
   case 'Escape': close(true); break;
  }
 });
 listbox.addEventListener('pointerdown',event => {
  if(event.target.closest('[role="option"]') && event.pointerType==='mouse') event.preventDefault();
 });
 listbox.addEventListener('click',event => {
  const option = event.target.closest('[role="option"]');
  if(option) choose(Number(option.dataset.index));
 });
 document.addEventListener('pointerdown',event => {
  if(!isOpen() || wrapper.contains(event.target)) return;
  const interactive = event.target.closest('button,a,input,select,textarea,label,[tabindex]');
  close(!interactive);
 });
 document.addEventListener('focusin',event => {
  if(isOpen() && !wrapper.contains(event.target)) close();
 });
 d.addEventListener('cancel',event => {
  if(isOpen()) { event.preventDefault(); close(true); }
 });

 sync();
 wrapper.classList.add('is-enhanced');
 topic.tabIndex = -1;
 topic.setAttribute('aria-hidden','true');
 $('#topic-label').htmlFor = trigger.id;
 return {sync,close,focus:()=>trigger.focus({preventScroll:true})};
}

let topicPicker = {
 sync() {},
 close() {},
 focus() { topic.focus({preventScroll:true}); }
};
try {
 topicPicker = createTopicPicker();
} catch(error) {
 // Keep the original select usable if enhancement cannot be initialized.
 const wrapper = topic.parentElement;
 wrapper.classList.remove('is-enhanced','is-open');
 wrapper.querySelectorAll('.topic-trigger,.topic-options').forEach(element=>element.remove());
 topic.removeAttribute('aria-hidden');
 topic.removeAttribute('tabindex');
 $('#topic-label').htmlFor = topic.id;
}
topic.addEventListener('change',topicPicker.sync);

function links(){
$('#copy').textContent='Скопировать текст';
}
function draft(){
const selected=selectedServices.get(topic.value);
const request=selected
 ? (selected.ask ? 'Здравствуйте! Подскажите, пожалуйста, стоимость услуги: '+selected.name+'.' : 'Здравствуйте! Хочу записаться на услугу: '+selected.name+'.')
 : 'Здравствуйте! Хочу записаться на '+types[topic.value]+'.';
return [request,car.value.trim()?'Автомобиль: '+car.value.trim()+'.':'',when.value.trim()?'Мне удобно: '+when.value.trim()+'. Подойдёт ли это время?':'Подскажите, когда можно приехать?'].filter(Boolean).join('\n')}
let last='',edited=false,previous='',drafts={};
function refresh(){
if(previous!==topic.value){if(previous!==''&&edited)drafts[previous]={value:msg.value,base:last};previous=topic.value;const saved=drafts[previous];edited=!!saved;last=saved?.base||'';msg.value=saved?.value||''}
const next=draft();
if(!edited||msg.value===last||!msg.value.trim()){msg.value=next;edited=false;delete drafts[previous]}else{
const old=last.split('\n'),fresh=next.split('\n');let value=msg.value;
for(let key of ['Автомобиль:','Мне удобно:','Подскажите, когда']){
const before=old.find(l=>l.startsWith(key)),after=fresh.find(l=>l.startsWith(key));
if(before&&before!==after)value=value.replace(before,()=>after||'');
if(!before&&after&&!value.includes(after))value+='\n'+after
}
msg.value=value.replace(/\n{2,}/g,'\n').trim()
}last=next;links()}
msg.oninput=()=>{edited=true;links()};msg.onblur=()=>{if(!msg.value.trim())refresh()};
car.oninput=when.oninput=topic.onchange=refresh;
// The catalogue passes the selected operation, including the selected wheel size.
let bookingTrigger = null;
function openBooking(id=6, selected=null, trigger=null){
 topicPicker.close();
 bookingTrigger = trigger || document.activeElement;
 if(selected){
  const key='price:'+selected.name+(selected.ask?':ask':'');
  if(!selectedServices.has(key)) {
   selectedServices.set(key,selected);
   topic.add(new Option(selected.name,key));
  }
  topic.value=key;
 }else topic.value=id;
 refresh(); topicPicker.sync(); d.showModal(); d.scrollTop=0;
 topicPicker.focus();
}
document.addEventListener('click',e=>{
 const button=e.target.closest('.book');
 if(!button) return;
 openBooking(button.dataset.id??6,button.dataset.service?{name:button.dataset.service,ask:button.dataset.ask==='true'}:null,button);
});
$('#preview').onclick=()=>{$('#preview-status').textContent='Черновик готов. Данные не отправлены.'};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(msg.value);$('#copy').textContent='Скопировано'}catch{msg.select();$('#copy').textContent=document.execCommand('copy')?'Скопировано':'Выделено для копирования'}};
$('#close').onclick = () => d.close();
d.onclick = event => {
 const r = d.getBoundingClientRect();
 if(event.target===d && (event.clientY<r.top || event.clientY>r.bottom || event.clientX<r.left || event.clientX>r.right)) d.close();
};
d.addEventListener('close', () => {
 if(d.open) return; // A new booking may have opened before the queued close event.
 topicPicker.close();
 if(bookingTrigger?.isConnected && (document.activeElement===document.body || d.contains(document.activeElement)))
  bookingTrigger.focus({preventScroll:true});
 bookingTrigger = null;
});

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window && !reduceMotion.matches) {
 const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
   if(entry.isIntersecting) {
    entry.target.classList.add('rise');
    observer.unobserve(entry.target);
   }
  });
 }, {threshold:.08});
 document.querySelectorAll('.home .service, .home article').forEach((el,i) => {
  el.style.setProperty('--delay',(i%2)*.05+'s');
  observer.observe(el);
 });
}

function setMenu(open) {
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
}
menu.addEventListener('click',() => setMenu(!nav.classList.contains('open')));
document.addEventListener('click',event => {
 if(nav.classList.contains('open') && (!menu.contains(event.target) && !nav.contains(event.target) || event.target.closest('nav a'))) setMenu(false);
});
document.addEventListener('keydown',event => {
 if(event.key==='Escape' && !d.open && nav.classList.contains('open')) {
  setMenu(false);
  menu.focus({preventScroll:true});
 }
});
matchMedia('(max-width: 710px)').addEventListener('change',() => setMenu(false));

const sticky = document.querySelector('.sticky');
function updateSticky() { sticky.classList.toggle('show', scrollY > 350); }
addEventListener('scroll',updateSticky,{passive:true});
updateSticky();
