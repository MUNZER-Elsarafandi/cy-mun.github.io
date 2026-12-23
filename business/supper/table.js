'use strict';
(() => {
  const get = id=>document.getElementById(id);
  const fields = ['guests','veggie','vegan'].map(get);
  const menus = Array.from(document.querySelectorAll('input[name="menu"]'));
  const titles = ['Garden','Harvest','Celebration'];
  const date = get('date');
  const eur = value => new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:Number.isInteger(value)?0:2,maximumFractionDigits:2}).format(value);
  let enquiry = '';
  function update() {
    const now = new Date();
    date.min = [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    const [n,veg,vegan] = fields.map(e=>e.valueAsNumber);
    const validCount = Number.isInteger(n) && n>=8 && n<=48;
    get('less').disabled = n<=8;
    get('more').disabled = n>=48;
    get('status').textContent = '';
    get('manual').hidden = true;
    get('manual').value = '';
    let error = '';
    if (!validCount) error = 'Enter a whole number of guests from 8 to 48.';
    else if (![veg,vegan].every(v=>Number.isInteger(v)&&v>=0)) error='Use whole numbers of zero or more for dietary preferences.';
    else if (veg+vegan>n) error='Dietary requests cannot exceed the number of guests.';
    get('other').textContent = error ? '—' : String(n-veg-vegan);
    if (!error && (date.validity.badInput || (date.value && date.value<date.min))) error='Choose today or a future date, or leave the date blank.';
    get('error').textContent = error;
    get('error').hidden = !error;
    get('print').disabled = get('copy').disabled = !!error;
    menus.forEach((m,i)=>{
      get('cost'+i).textContent=validCount ? eur(Math.max(400,n*Number(m.value)))+' total' : 'per guest';
    });
    if (error) {
      get('basis').textContent='Menu subtotal';
      for(const id of ['total','split','subtotal'])get(id).textContent='—';
      get('topupRow').hidden = true;
      get('brief').textContent=error;
      enquiry='';
      return;
    }
    const idx=menus.findIndex(menu=>menu.checked);
    const rate=Number(menus[idx].value),food=n*rate,due=Math.max(food,400),extra=due-food;
    const when=date.value ? new Date(date.value+'T12:00:00').toLocaleDateString('en-IE',{day:'numeric',month:'long',year:'numeric'}) : 'Flexible date';
    const guests=n+' guests';
    const basis=titles[idx]+' · '+n+' × '+eur(rate);
    get('basis').textContent=basis;
    get('subtotal').textContent=eur(food);
    get('topupRow').hidden=extra===0;
    get('topup').textContent=eur(extra);
    get('total').textContent=eur(due);
    get('split').textContent=eur(due/n);
    const mealCount=(n-veg-vegan)+' standard, '+veg+' vegetarian, '+vegan+' vegan';
    const details=[
      when+' · '+guests,
      titles[idx]+' menu at '+eur(rate)+' per guest',
      mealCount,
      '',
      'Food subtotal   '+eur(food),
      'Minimum spend adjustment   '+eur(extra),
      'Estimated total   '+eur(due),
      'Average per guest   '+eur(due/n),
      '',
      '€400 minimum spend. Drinks and service are excluded.',
      'Check availability, substitutions and allergies with the venue.'
    ];
    get('brief').textContent = details.join('\n');
    enquiry = ['Hello,','','Could you confirm availability for a private dinner for '+guests+'?',when,'','We are considering the '+titles[idx]+' menu with '+mealCount+' meals.','Could you confirm the menu, dietary options and full price including any additional charges?','','Thank you.'].join('\n');
  }
  function change(by) {
    const n=fields[0].valueAsNumber;
    fields[0].value=String(Number.isInteger(n)? Math.min(48,Math.max(8,n+by)):12);
    update();
  }
  for(const field of [...fields,date,...menus])field.addEventListener('input',update);
  get('less').onclick=()=>change(-1);
  get('more').onclick=()=>change(1);
  get('reset').onclick=()=>{
    for(const field of fields)field.value=field.defaultValue;
    date.value='';
    menus[1].checked=true;
    update();
  };
  get('print').onclick=()=>{
    update();
    if(enquiry) window.print();
  };
  get('copy').onclick=async()=>{
    update();
    const text = enquiry;
    if(!text)return;
    try{
      await navigator.clipboard.writeText(text);
      if(text===enquiry)get('status').textContent='Enquiry copied. Nothing has been sent.';
    }catch{
      if(text!==enquiry)return;
      get('status').textContent='Select and copy the enquiry below.';
      get('manual').hidden=false;
      get('manual').value=text;
      get('manual').focus();
      get('manual').select();
    }
  };
  update();
})();
