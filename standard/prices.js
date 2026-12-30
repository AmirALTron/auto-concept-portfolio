const priceGroups = [
  { name: "Техническое обслуживание",
    services: [
      ["Замена моторного масла (ДВС)", 1450, null],
      ["Замена масла в МКПП", 1200, null],
      ["Замена масла в АКПП (частичная)", 5300, null],
      ["Замена масла в редукторе и раздаточной коробке", 1200, null],
      ["Замена воздушного фильтра", 500, null],
      ["Замена салонного фильтра", 350, null],
      ["Замена топливного фильтра", 600, null],
      ["Замена технических жидкостей (антифриз, тормозная жидкость, жидкость ГУР)", 1800, null],
    ],
  },
  { name: "Диагностика автомобиля",
    services: [
      ["Компьютерная диагностика автомобиля", 1200, null],
      ["Диагностика двигателя", 5300, null],
      ["Диагностика подвески и ходовой части", 1200, "1 шт."],
      ["Проверка компрессии двигателя", 1800, "1 шт."],
      ["Диагностика давления масла в двигателе", 1800, "1 шт."],
    ],
  },
  { name: "Ремонт подвески и ходовой части",
    services: [
      ["Замена передних и задних амортизаторов (стоек)", 2350, null],
      ["Замена стоек стабилизатора", 1650, null],
      ["Замена втулок стабилизатора", 1200, null],
      ["Замена рычагов подвески", 1800, null],
      ["Замена сайлентблоков подвески", 600, null],
      ["Замена шаровых опор", 850, null],
      ["Замена рулевых наконечников", 1800, null],
      ["Замена рулевых тяг", 2350, null],
      ["Замена ступичных подшипников", 1800, "1 шт."],
    ],
  },
  { name: "Ремонт двигателя",
    services: [
      ["Замена прокладки клапанной крышки", 2350, null],
      ["Герметизация клапанной крышки (устранение течи масла)", 2350, null],
      ["Замена прокладки ГБЦ", 17550, null],
      ["Замена сальников клапанов (маслосъёмных колпачков)", 11700, null],
      ["Замена ремня ГРМ", 7650, null],
      ["Замена цепи ГРМ", 7650, null],
      ["Замена двигателя (снятие и установка ДВС)", 17550, null],
    ],
  },
  { name: "Ремонт тормозной системы",
    services: [
      ["Замена тормозных колодок", 1200, "1 шт."],
      ["Замена тормозных дисков", 1650, "1 шт."],
      ["Ремонт и обслуживание тормозных суппортов (ревизия, переборка, замена)", 1800, "1 шт."],
      ["Замена тормозных барабанов", 1200, "1 шт."],
      ["Замена троса ручного тормоза", 2500, "1 шт."],
    ],
  },
  { name: "Ремонт трансмиссии",
    services: [
      ["Замена сцепления", 8800, "1 шт."],
      ["Снятие, установка и замена МКПП", 8800, "1 шт."],
      ["Снятие, установка и замена АКПП", 8800, "1 шт."],
      ["Замена приводов и ШРУСов (наружных и внутренних)", 2350, "1 шт."],
    ],
  },
  { name: "Ремонт навесного оборудования",
    services: [
      ["Замена генератора", 1900, "1 шт."],
      ["Замена насоса гидроусилителя руля (ГУР)", 2950, "1 шт."],
      ["Замена приводного ремня и роликов навесного оборудования", 1200, "1 шт."],
    ],
  },
  { name: "Система охлаждения и кондиционирования",
    services: [
      ["Замена радиатора охлаждения двигателя", 3750, "1 шт."],
      ["Замена термостата", 2000, "1 шт."],
      ["Замена водяного насоса (помпы)", 5300, "1 шт."],
      ["Замена радиатора и компрессора кондиционера", 3400, "1 шт."],
    ],
  },
  { name: "Шиномонтаж",
    services: [
      ["Полная переобувка R13", 2150, null],
      ["Снятие / установка R13", 140, null],
      ["Демонтаж R13", 120, null],
      ["Монтаж R13", 120, null],
      ["Балансировка R13", 170, null],
    ],
    wheelSizes: ["R13", "R14", "R15", "R16", "R17", "R18", "R19", "R20"],
    wheelPrices: [
      [2150, 2250, 2600, 2700, 3050, 3400, null, null],
      [140, 140, 150, 150, 200, 230, 230, 330],
      [120, 130, 140, 150, 170, 180, 190, 260],
      [120, 130, 140, 150, 170, 180, 190, 260],
      [170, 170, 200, 210, 250, 260, 280, 330],
    ]
  },
];

// Selection, global search and wheel sizes. All catalogue prices come from the data above.
const catalogue = document.querySelector('#price-list');
const categoryButtons = document.querySelector('#categories');
const categorySelect = document.querySelector('#category-select');
const priceSearch = document.querySelector('#price-search');
const resultCount = document.querySelector('#result-count');
const catalogLayout = document.querySelector('#pricing');
const arrowIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#arrow"/></svg>';

let selectedGroup = 'all';
let wheelSize = 'R13';

function safeText(value) {
 return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function normalize(value) {
 return value.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/(?:r|р)\s*(1[3-9]|20)\b/g,'r$1').trim();
}
// Common grammatical forms in the published names, without treating
// "маслосъёмные колпачки" as a motor-oil replacement.
function matchesTerm(text,word) {
 if(/^(масло|масла|маслу|маслом|масле)$/.test(word))
  return /(?:^|[^а-я])масл(?:о|а|у|ом|е)(?=$|[^а-я])/.test(text);
 const stems = {
  замена:'замен', замену:'замен', замены:'замен', заменить:'замен',
  диагностика:'диагностик', диагностику:'диагностик', диагностики:'диагностик',
  фильтра:'фильтр', фильтры:'фильтр', фильтров:'фильтр', фильтром:'фильтр',
  радиатора:'радиатор', радиаторы:'радиатор', радиаторов:'радиатор',
  колодка:'колод', колодки:'колод', колодок:'колод'
 };
 return text.includes(Object.hasOwn(stems,word) ? stems[word] : word);
}
function money(value) {
 return new Intl.NumberFormat('ru-RU').format(value)+' ₽';
}
const categoryChoices = [['all','Все направления'],...priceGroups.map((group,i)=>[String(i),group.name])];
categoryButtons.innerHTML=categoryChoices.map(([i,name])=>
 '<button class="cat" type="button" data-category="'+i+'" aria-pressed="false"><span>'+safeText(name)+'</span></button>').join('');
categoryChoices.forEach(([i,name])=>categorySelect.add(new Option(name,i)));

function updateCategoryControls() {
 categorySelect.value=selectedGroup;
 categoryButtons.querySelectorAll('button').forEach(button=>{
  const active=button.dataset.category===selectedGroup;
  button.classList.toggle('on',active);
  button.setAttribute('aria-pressed',String(active));
 });
}

function getService(group, service, index) {
 let [name,price,unit]=service;
 if(group.wheelSizes){
  const wheelIndex=group.wheelSizes.indexOf(wheelSize);
  name=name.replace(/R13$/,wheelSize);
  price=group.wheelPrices[index][wheelIndex];
 }
 return {name,price,unit};
}

function renderPrices(animate=false, keepWheelFocus=false) {
 const query=normalize(priceSearch.value);
 const words=query.split(/\s+/).filter(Boolean);
 const visible=[];
 let count=0;
 priceGroups.forEach((group,i)=>{
  if(selectedGroup!=='all' && selectedGroup!==String(i))return;
  const rows=group.services.map((service,j)=>getService(group,service,j)).filter(service=>{
   const text=normalize(group.name+' '+service.name);
   return words.every(word=>matchesTerm(text,word));
  });
  if(!rows.length)return;
  count+=rows.length;
  const wheel=group.wheelSizes?'<label class="wheel-control"><span>Размер колеса</span><select id="wheel-size" aria-label="Размер колеса">'+group.wheelSizes.map(size=>'<option'+(size===wheelSize?' selected':'')+'>'+size+'</option>').join('')+'</select></label>':'';
  const lines=rows.map(({name,price,unit})=>{
   const ask=price===null;
   const amount=ask?'<strong class="unknown">Уточнить</strong>':'<strong>'+money(price)+'</strong>'+(unit?'<span class="unit">/ '+safeText(unit)+'</span>':'');
   const label=(ask?'Уточнить стоимость: ':'Записаться: ')+name;
   return '<div class="prrow"><span class="service-name">'+safeText(name)+'</span><div class="price-value">'+amount+'</div><button class="book" type="button" aria-haspopup="dialog" aria-label="'+safeText(label)+'" title="'+safeText(label)+'" data-service="'+safeText(name)+'" data-ask="'+ask+'">'+arrowIcon+'</button></div>';
  }).join('');
  const wheelNote=group.wheelSizes?'<p class="wheel-note">Пример цен для выбранного размера. Для R19 и R20 показан сценарий уточнения стоимости.</p>':'';
  visible.push('<section class="prgroup" id="group-'+i+'" aria-labelledby="heading-'+i+'"><div class="prtitle"><h2 id="heading-'+i+'">'+safeText(group.name)+'</h2></div>'+wheel+'<div class="labels"><b>УСЛУГА</b><b>СТОИМОСТЬ</b></div>'+lines+wheelNote+'</section>');
 });
 resultCount.textContent='Найдено услуг: '+count+(selectedGroup==='all'&&!query?' · Направлений: '+priceGroups.length:'');
 catalogue.classList.toggle('price-animate',animate);
 catalogue.innerHTML=visible.join('')||'<div class="empty-state"><b>Ничего не нашли</b><p>Попробуйте другое название или посмотрите весь прайс.</p><button type="button" id="reset-search">Показать все услуги</button></div>';
 if(keepWheelFocus)document.querySelector('#wheel-size')?.focus({preventScroll:true});
 updateCategoryControls();
}

// The category and search controls remain sticky while browsing. If a reader
// filters from far down the list, bring the new results back into view.
function topIfScrolled() {
 const top = catalogLayout.getBoundingClientRect().top + window.scrollY;
 return window.scrollY > top + 36 ? Math.max(0, top - 8) : null;
}
function returnToResults(top) {
 if(top !== null) window.scrollTo({top,behavior:'instant'});
}
function selectCategory(value) {
 const top=topIfScrolled();
 selectedGroup=value;
 priceSearch.value='';
 renderPrices(true);
 returnToResults(top);
}
categoryButtons.addEventListener('click',event=>{
 const button=event.target.closest('button[data-category]');
 if(button)selectCategory(button.dataset.category);
});
categorySelect.addEventListener('change',()=>selectCategory(categorySelect.value));
priceSearch.addEventListener('input',()=>{
 const top=topIfScrolled();
 selectedGroup='all'; // Searching always checks all directions rather than a hidden subset.
 const radius=normalize(priceSearch.value).match(/\br(1[3-9]|20)\b/);
 if(radius)wheelSize='R'+radius[1];
 renderPrices(false);
 returnToResults(top);
});
catalogue.addEventListener('change',event=>{
 if(event.target.id==='wheel-size'){
  wheelSize=event.target.value;
  // A size in the search must follow the manually selected size.
  priceSearch.value=priceSearch.value.replace(/(?:r|р)\s*(?:1[3-9]|20)\b/gi,wheelSize);
  renderPrices(false,true);
 }
});
catalogue.addEventListener('click',event=>{
 if(event.target.id==='reset-search'){
  selectCategory('all');
  priceSearch.focus({preventScroll:true});
 }
});
renderPrices(true);
// Featured links on the home page refer to existing category IDs.
if(/^#group-[0-8]$/.test(location.hash)){
 const followHash=()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start',behavior:'instant'});
 window.addEventListener('load',followHash,{once:true});
}
