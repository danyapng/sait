'use strict';
const $=id=>document.getElementById(id);
const services=[
 ['Консультация','Осмотр, обсуждение жалоб и составление плана лечения.','1 500 ₽','Диагностика'],
 ['Профессиональная гигиена','Удаление зубных отложений, полировка и подбор домашнего ухода.','от 5 500 ₽','Профилактика'],
 ['Лечение кариеса','Восстановление зуба с помощью композитного материала.','от 4 800 ₽','Лечение'],
 ['Замена пломбы','Снятие старой пломбы и восстановление формы зуба.','от 5 000 ₽','Лечение'],
 ['Эстетическая реставрация','Восстановление формы, цвета и прозрачности переднего зуба.','от 8 000 ₽','Эстетика'],
 ['Лечение корневых каналов','Обработка и пломбирование каналов. Цена зависит от строения зуба.','от 9 500 ₽','Лечение']
];
const reviews=[
 ['«Больше всего боялась, что сразу начнут лечить. Анна сначала показала всё в зеркале и объяснила, с чего стоит начать. Я смогла спокойно задать вопросы.»','Мария · Консультация'],
 ['«После чистки Анна показала на модели, где я пропускаю участки щёткой. Впервые ушёл с приёма с понятным планом ухода.»','Алексей · Гигиена'],
 ['«Переживала, что восстановленный уголок зуба будет заметен. Оттенок подбирали вместе, а в конце дали время оценить результат у окна.»','Елена · Реставрация']
];
function el(tag,text,cls){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node}
function button(text,action){const b=el('button',text);b.type='button';b.onclick=action;return b}
function mark(node,on){node.setAttribute('aria-pressed',String(on))}
function showServices(filter){
 for(const b of $('filters').children)mark(b,b.textContent===filter);
 $('list').replaceChildren();
 services.forEach(([name,desc,price,cat],i)=>{
  if(filter!=='Все'&&filter!==cat)return;
  const row=el('div','','row'),copy=el('div','');
  row.id='item'+i;
  copy.append(el('h3',name),el('p',desc));
  const book=button('Записаться ↗',()=>openForm(i));book.setAttribute('aria-label','Записаться: '+name);
  row.append(copy,el('b',price),book);$('list').append(row)
 })
}
for(const cat of new Set(['Все',...services.map(s=>s[3])]))$('filters').append(button(cat,()=>showServices(cat)));
showServices('Все');
document.querySelectorAll('[data-service]').forEach(b=>b.onclick=()=>{showServices(services[b.dataset.service][3]);$('services').scrollIntoView()});
function menu(on){$('links').classList.toggle('show',on);$('menu').setAttribute('aria-expanded',String(on));$('menu').textContent=on?'×':'☰'}
$('menu').onclick=()=>menu(!$('links').classList.contains('show'));
document.addEventListener('click',e=>{if(e.target!==$('menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
let current=0;
function review(n){current=(n+reviews.length)%reviews.length;[$('quote').textContent,$('author').textContent]=reviews[current];$('counter').textContent=(current+1)+' / '+reviews.length}
$('prev').onclick=()=>review(current-1);$('next').onclick=()=>review(current+1);review(0);
const storageKey='sait-dental-demo-v1',modal=$('modal'),form=$('booking');
const formatDay=date=>new Date(date+'T12:00:00Z').toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'long',timeZone:'Europe/Moscow'});
const moscowDay=()=>new Date(Date.now()+10800000).toISOString().slice(0,10);
function read(){
 try{return JSON.parse(localStorage.getItem(storageKey)||'[]').filter(x=>x.day>=moscowDay()&&services[x.service])}catch{return []}
}
function save(rows){try{localStorage.setItem(storageKey,JSON.stringify(rows));return true}catch{return false}}
function free(day){
 const wd=new Date(day+'T12:00:00Z').getUTCDay(),rows=read();
 const times=wd===6?['10:00','11:30','13:30']:[1,3,5].includes(wd)?['09:00','10:30','12:00','14:00','15:30','17:00']:[];
 return times.filter(time=>Date.parse(day+'T'+time+':00+03:00')>Date.now()+3600000&&!rows.some(x=>x.day===day&&x.time===time))
}
let chosen='';
function slots(){
 chosen='';$('slots').replaceChildren();$('error').textContent='';
 const available=free($('day').value);
 for(const time of available){
  const b=button(time,()=>{chosen=time;for(const x of $('slots').children)mark(x,x===b);$('error').textContent=''});
  mark(b,false);$('slots').append(b)
 }
 if(!available.length)$('slots').textContent='Время занято. Выберите другую дату.'
}
function days(){
 $('day').replaceChildren();
 for(let i=0;i<36;i++){
  const d=new Date(Date.parse(moscowDay()+'T00:00:00Z')+86400000*i).toISOString().slice(0,10);
  if(free(d).length)$('day').add(new Option(formatDay(d),d))
 }
 slots()
}
services.forEach(([name,,price],i)=>$('service').add(new Option(name+' · '+price,i)));
$('day').onchange=slots;
function displayForm(on,title){
 $('booking').hidden=!on;$('history').hidden=on;$('title').textContent=title;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function openForm(id=0){
 form.reset();$('service').value=String(id);days();displayForm(true,'Запись на приём')
}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openForm());
$('close').onclick=()=>modal.close();
modal.onclose=()=>form.reset();
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
function historyView(created=false){
 displayForm(false,created?'Заявка сохранена':'Мои заявки');
 const area=$('history'),rows=read();area.replaceChildren();
 area.append(el('p',rows.length?'Демо · Эти заявки видны только в этом браузере. Врач их не получит. Реальная запись не оформлена.':'Пока нет предстоящих пробных заявок.','notice'));
 for(const item of rows){
  const card=el('div','','record');
  card.append(el('b','№ '+item.id+' · '+services[item.service][0]),el('p',formatDay(item.day)+' в '+item.time+' по Москве'),button('Отменить заявку',()=>{
   if(save(read().filter(x=>x.id!==item.id)))historyView();else card.append(el('p','Не удалось отменить заявку.'))
  }));area.append(card)
 }
 const more=button('Выбрать другое время',()=>openForm());more.className='btn';area.append(more)
}
$('mine').onclick=()=>historyView();
form.onsubmit=e=>{
 e.preventDefault();
 const fail=msg=>{$('error').textContent=msg};
 if(!/^[a-zа-яё][a-zа-яё '-]{1,59}$/i.test($('patient').value.trim()))return fail('Введите имя буквами, например Анна.');
 const tel=$('tel').value;
 if(!/^[0-9+() -]+$/.test(tel)||!/^([78])?\d{10}$/.test(tel.replace(/\D/g,'')))return fail('Укажите российский номер из 10 или 11 цифр.');
 if(!chosen)return fail('Выберите свободное время.');
 const day=$('day').value;
 if(!free(day).includes(chosen)){slots();return fail('Интервал больше недоступен. Выберите другой.')}
 const row={service:Number($('service').value),day,time:chosen,id:Date.now().toString(36).toUpperCase()};
 if(!save([row,...read()]))return fail('Браузер запрещает сохранять заявки. Проверьте доступ к локальному хранилищу.');
 form.reset();historyView(true)
};
