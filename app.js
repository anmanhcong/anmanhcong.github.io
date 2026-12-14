// Mỗi mẫu váy: tên, nhóm lọc, mã và ảnh. Muốn xóa/thêm mẫu chỉ cần xóa/thêm một dòng ở đây.
const products = [
  {name:'Caro than',     group:'Caro',     code:'C5', img:'assets/1.webp'},
  {name:'Đen caro',      group:'Caro',     code:'C5', img:'assets/2.webp'},
  {name:'Đen gấu',       group:'Họa tiết', code:'C5', img:'assets/3.webp'},
  {name:'Sọc hồng',      group:'Sọc',      code:'C5', img:'assets/4.webp'},
  {name:'Sọc xanh gấu',  group:'Sọc',      code:'C5', img:'assets/5.webp'},
  {name:'Kem cánh bướm', group:'Họa tiết', code:'C6', img:'assets/6.webp'},
  {name:'Caro đỏ',       group:'Caro',     code:'C5', img:'assets/7.webp'},
  {name:'Xanh lam',      group:'Caro',     code:'C5', img:'assets/8.webp'},
  {name:'Hồng phấn',     group:'Caro',     code:'C5', img:'assets/9.webp'},
  {name:'Hồng cute',     group:'Caro',     code:'C5', img:'assets/10.webp'},
  {name:'Hồng nhạt',     group:'Caro',     code:'C5', img:'assets/11.webp'},
  {name:'Xám',           group:'Sọc',      code:'C5', img:'assets/12.webp'},
  {name:'Xanh Nơ',       group:'Họa tiết', code:'C5', img:'assets/13.webp'}
];
const names = products.map(p => p.name);
const groups = products.map(p => p.group);
const code = i => products[i].code;
const img = i => products[i].img;
const modal = document.querySelector('#modal');
const inside = document.querySelector('#inside');
const grid = document.querySelector('#grid');
let chosen = [];
function show(html) {
  inside.innerHTML = html;
  if (!modal.open) modal.showModal();
}
function catalog(group) {
  grid.replaceChildren();
  for (const [i,name] of names.entries()) {
    if (group !== 'Tất cả' && groups[i] !== group) continue;
    const card = document.createElement('button');
    card.className = 'card';
    card.setAttribute('aria-label','Chọn mẫu '+name);
    card.innerHTML = '<span class="photo"><img loading="lazy" alt="'+name+'" src="'+img(i)+'"><span class="plus">+</span></span><span class="meta">'+code(i)+'</span><span class="name">'+name+'</span>';
    card.onclick = () => product(i);
    grid.append(card);
  }
}
for (const group of ['Tất cả','Caro','Sọc','Họa tiết']) {
  const b = document.createElement('button');
  b.textContent = group;
  b.setAttribute('aria-pressed',String(group==='Tất cả'));
  b.onclick = () => {
    document.querySelectorAll('.filters button').forEach(el => el.setAttribute('aria-pressed',String(el===b)));
    catalog(group);
  };
  document.querySelector('.filters').append(b);
}
function product(i) {
  show('<img alt="'+names[i]+'" src="'+img(i)+'"><h3>'+names[i]+'</h3><label>Chọn size &nbsp;<select id="fit"><option value="M">M · 40–57 kg</option><option value="L">L · 58–75 kg</option></select></label><button class="cta" id="add">Thêm vào danh sách</button>');
  document.querySelector('#add').onclick = () => {
    chosen.push({i,size:document.querySelector('#fit').value});
    basket();
  };
}
function basket() {
  document.querySelector('#count').textContent = chosen.length;
  const rows = chosen.map(({i,size},j)=>'<div class="line"><span>'+names[i]+' · Size '+size+'</span><button data-remove="'+j+'">Bỏ</button></div>').join('');
  let note = '1 váy 159.000₫ + 20.000₫ ship. 2 váy 300.000₫ và miễn ship.';
  if (chosen.length === 1) note = 'Tổng 179.000₫, gồm 159.000₫ tiền váy và 20.000₫ phí ship.';
  if (chosen.length === 2) note = 'Tổng 300.000₫ cho 2 váy, miễn ship.';
  if (chosen.length > 2) note = 'Shop sẽ xác nhận tổng tiền cho ' + chosen.length + ' váy.';
  show('<h3>Váy đã chọn</h3>'+ (rows || '<p>Bạn chưa chọn mẫu váy nào.</p>') + '<p>'+note+'</p><button id="more" class="bag">Chọn thêm mẫu</button> '+(rows ? '<button id="share" class="cta">Điền thông tin đặt váy</button>' : ''));
  inside.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{chosen.splice(Number(b.dataset.remove),1);basket()});
  document.querySelector('#more').onclick=()=>{modal.close();document.querySelector('#mau').scrollIntoView()};
  updateOrderSummary();
  if (rows) document.querySelector('#share').onclick = () => {
    modal.close();
    document.querySelector('#dang-ky').scrollIntoView();
    orderForm.elements.customer.focus({preventScroll:true});
  };
}

const orderForm = document.querySelector('#order-form');
const modelSelect = orderForm.elements.model;
modelSelect.add(new Option('Chọn mẫu', ''));
for (const [i, name] of names.entries()) modelSelect.add(new Option(name, i));

function describeItems(items) {
  return items.map(({i, size}) => code(i) + ' ' + names[i] + ' · Size ' + size);
}

function updateOrderSummary() {
  document.querySelector('#single-item').hidden = chosen.length > 0;
  modelSelect.disabled = chosen.length > 0;
  document.querySelector('#order-summary').textContent = describeItems(chosen).join(' / ');
}

const orderEndpoint = 'https://script.google.com/macros/s/AKfycbz4d0UV6jU5gdm7nI48E_VknCuCjNO9uXfseCf65LJZl6E998aAg0_EFXB6qcA8fmJ7AQ/exec';

orderForm.onsubmit = async event => {
  event.preventDefault();
  const button = event.submitter;
  const status = document.querySelector('#submit-status');
  const fields = new FormData(orderForm);
  const items = chosen.length ? chosen : [{i:Number(fields.get('model')), size:fields.get('size')}];
  const body = new URLSearchParams({
    customer: fields.get('customer').trim(),
    phone: fields.get('phone').trim(),
    address: fields.get('address').trim(),
    models: items.map(({i}) => code(i) + ' ' + names[i]).join(' / '),
    sizes: items.map(({size}) => size).join(', ')
  });

  button.disabled = true;
  status.textContent = 'Đang gửi đơn…';
  try {
    const response = await fetch(orderEndpoint, {method:'POST', body, credentials:'omit'});
    if (!response.ok) throw new Error('Không nhận được xác nhận');
    const result = await response.json();
    if (!result.ok) {
      status.textContent = 'Thông tin đặt váy chưa hợp lệ. Vui lòng kiểm tra lại.';
      return;
    }
    orderForm.reset();
    chosen = [];
    document.querySelector('#count').textContent = '0';
    updateOrderSummary();
    status.textContent = 'Shop đã nhận đăng ký đặt váy của bạn.';
  } catch {
    status.textContent = 'Chưa xác nhận được đơn. Vui lòng liên hệ shop trước khi gửi lại.';
  } finally {
    button.disabled = false;
  }
};
catalog('Tất cả');
document.querySelector('#open').onclick=basket;
document.querySelector('#close').onclick=()=>modal.close();
