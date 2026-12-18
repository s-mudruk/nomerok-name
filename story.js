'use strict';

const $ = selector => document.querySelector(selector);
const menu = $('.menu');
function setMenu(open) {
  $('.mast').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Закрыть' : 'Разделы';
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => {
  if (e.target !== menu && menu.getAttribute('aria-expanded') === 'true') setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
$('.mast').addEventListener('focusout', e => {
  if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});
matchMedia('(min-width:741px)').addEventListener('change', () => setMenu(false));

function selector(id, update, hover = false) {
  const buttons = [...$(id).querySelectorAll('button')];
  let selected = -1;
  let timer;
  function select(index) {
    clearTimeout(timer);
    if (selected === index) return;
    selected = index;
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    update(index);
  }
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    if (hover) {
      b.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse') timer = setTimeout(() => select(i), 110);
      });
      b.addEventListener('pointerleave', () => clearTimeout(timer));
    }
    b.addEventListener('keydown', e => {
      const step = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = (i + step + buttons.length) % buttons.length;
      buttons[next].focus();
      select(next);
    });
  });
  select(0);
}

const phrases = [
  ['в «Номерке»', 'Гость бронирует номер. На ключе висит номерок. Из одного слова получились и название, и знак.'],
  ['в РМК', 'Без расшифровки «Российский менеджер каналов» трудно догадаться, что речь об отеле.'],
  ['на «Всеброни.ру»', 'Похоже на адрес сайта, где гости ищут жильё. А сервисом пользуется тот, кто его сдаёт.'],
  ['в «Сутоках»', 'В названии слышатся «сутки». Когда диктуешь его коллеге, приходится уточнять, куда вставить «о».'],
  ['в «Румруме»', 'Повтор легко подхватить на слух. Но в разговоре о рабочих задачах он звучит слишком по-детски.'],
  ['в «Хостлайне»', 'Можно решить, что это линия поддержки хостинга. Связь с гостиницами приходится объяснять.']
];
selector('#options', index => {
  $('#usage').textContent = phrases[index][0];
  $('#reason').textContent = phrases[index][1];
}, true);

// Geometry shared with the original Номерок editor.
function projector(s) {
    const k = s.flat ? 0 : s.bend / 100, rad = Math.PI / 180;
    const a = s.flat ? 0 : s.yaw * rad, b = s.flat ? 0 : s.pitch * rad;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    function curved(t) {
        return (1 - k) * t + (k * Math.sin(t * 1.17)) / Math.sin(1.17);
    }
    return (u, v) => {
        const x = curved(u) * (1 - 0.16 * k * v * v), y = curved(v) * (1 - 0.16 * k * u * u);
        const z = 0.44 * k * (1 - u * u) * (1 - v * v);
        const rotatedZ = z * ca - x * sa;
        return [
            128 + 117 * (x * ca + z * sa),
            128 + 117 * (y * cb - rotatedZ * sb),
        ];
    };
}
function paths(s) {
    const project = projector(s), r = s.diameter / 100 / s.size, dt = 0.0001, step = Math.PI / 4;
    return s.bits.map((active, i) => {
        const u = (2 * (i % s.size) + 1) / s.size - 1, v = (2 * Math.floor(i / s.size) + 1) / s.size - 1;
        const point = (t) => project(u + r * Math.cos(t), v + r * Math.sin(t));
        const nodes = Array.from({ length: 8 }, (_, j) => {
            const t = j * step, p = point(t), l = point(t - dt), h = point(t + dt);
            // Tangent handles of a circular cubic arc, transformed by the local derivative.
            const m = ((4 / 3) * Math.tan(step / 4)) / (2 * dt);
            return { p, dx: (h[0] - l[0]) * m, dy: (h[1] - l[1]) * m };
        });
        const xy = (x, y) => x.toFixed(2) + " " + y.toFixed(2);
        let d = "M" + xy(...nodes[0].p);
        nodes.forEach((n, j) => {
            const e = nodes[(j + 1) % nodes.length];
            d +=
                "C" +
                    xy(n.p[0] + n.dx, n.p[1] + n.dy) +
                    " " +
                    xy(e.p[0] - e.dx, e.p[1] - e.dy) +
                    " " +
                    xy(...e.p);
        });
        return { active, i, d: d + "Z" };
    });
}

const ns = 'http://www.w3.org/2000/svg';
const digits = [
  ['111','001','111','001','111'],
  ['111','101','101','101','111'],
  ['111','001','010','010','010']
];
function number307() {
  const svg = document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 11 5');
  digits.forEach((rows,k) => rows.forEach((row,y) => [...row].forEach((value,x) => {
    if (value !== '1') return;
    const c = document.createElementNS(ns,'circle');
    c.setAttribute('cx',k * 4 + x + .5);
    c.setAttribute('cy',y + .5);
    c.setAttribute('r','.425');
    c.setAttribute('fill','currentColor');
    svg.append(c);
  })));
  $('.room-digits').append(svg);
}
number307();
const tag = ['0000000','0001110','0011010','0111110','0111100','0011000','0000000'];
const key = ['0000000','0100000','1010000','1011111','0100101','0000001','0000000'];
const glyphs = [[tag], [key], digits.map(rows => ['0000000',...rows.map(row => '00'+row+'00'),'0000000'])];
const captions = [
  ['17 точек в сетке 7 × 7','Просвет вверху бирки оставили под кольцо. К краям точки сжимаются и поворачиваются, как на выпуклой бирке.','Гостиничная бирка из семнадцати точек'],
  ['13 точек в той же сетке','Шесть точек образуют кольцо ключа. Остальные семь складываются в стержень и два зубца.','Ключ из тринадцати точек'],
  ['По одной сетке на цифру','У каждой цифры три столбца и пять рядов. Пустые столбцы по краям задают расстояние между цифрами.','Цифры 307 из точек'],
  ['Почти одна высота','Высота бирки в оригинале 120 пикселей, надписи 121. Ножка буквы «р» уходит чуть ниже края бирки.']
];
const symbol = $('#symbol');
const flat = paths({size:7, bits:Array(49).fill(true), flat:true, diameter:88});
const curved = paths({size:7, bits:Array(49).fill(true), flat:false, bend:80, yaw:-5, pitch:4, diameter:86});
function draw(index) {
  const lockup = index === 3;
  symbol.style.display = lockup ? 'none' : '';
  $('.lockup').hidden = !lockup;
  $('.lockup').classList.toggle('measured', $('#grid').checked);
  $('#mode-label').textContent = lockup ? 'Показать размеры' : 'Показать сетку';
  if (lockup) return;
  const strip = glyphs[index];
  const unit = index === 2 ? ($('#grid').checked ? 256 : 152) : 256;
  const scale = 256 / (unit * strip.length);
  const fragments = document.createDocumentFragment();
  strip.forEach((rows,i) => {
    const group = document.createElementNS(ns,'g');
    const x = 128 + (i-(strip.length-1)/2) * unit * scale;
    group.setAttribute('transform','translate('+x+' 128) scale('+scale+') translate(-128 -128)');
    const pattern = rows.join('');
    for (const {d,i:pos} of index === 0 ? curved : flat) {
      const node = document.createElementNS(ns,'path');
      node.setAttribute('d', d);
      if (pattern[pos] === '0') node.classList.add('missing');
      group.append(node);
    }
    fragments.append(group);
  });
  symbol.replaceChildren(fragments);
  symbol.classList.toggle('show', $('#grid').checked);
  symbol.setAttribute('aria-label',captions[index][2]);
}
let lastShape;
selector('#shapes', index => {
  lastShape = index;
  $('#measure').textContent = captions[index][0];
  $('#construction').textContent = captions[index][1];
  draw(index);
},true);
$('#grid').addEventListener('change', () => draw(lastShape));

// Published measures for groups 8, 3 and 1, respectively. Table 2, de Lencastre et al. (2023).
const metrics = [
  ['Сколько участников назвали бренд по памяти, без подсказки', [40,32,3]],
  ['Сколько участников узнали бренд среди других названий', [83,66,36]],
  ['Сколько участников смогли связать бренд с категорией товаров', [55,37,7]]
];
function paint(matrix, amount) {
  matrix.setAttribute('aria-hidden','true');
  if (!matrix.children.length) {
    for (let i=0; i<100; i++) matrix.append(document.createElement('i'));
  }
  const last = Number(matrix.dataset.amount ?? amount);
  const start = Math.min(amount, last);
  [...matrix.children].forEach((dot,i) => {
    const unit = 90 - Math.floor(i / 10) * 10 + i % 10;
    dot.style.setProperty('--delay', Math.min(155, Math.max(0, unit - start) * 4) + 'ms');
    dot.classList.toggle('filled', unit < amount);
  });
  matrix.dataset.amount = amount;
}
selector('#metrics', index => {
  const [definition, values] = metrics[index];
  $('#definition').textContent = definition;
  document.querySelectorAll('.plots figure').forEach((figure,i) => {
    paint(figure.querySelector('.matrix'), values[i]);
    figure.querySelector('strong').textContent = values[i] + '%';
  });
});

const dialog = $('#poll');
function showExample() {
  // Mock responses only. This dialog is separate from the published experiment.
  const example = [['Номерок',78],['Всеброни.ру',46],['Сутоки',41],['Румрум',36],['Хостлайн',32],['РМК',24]];
  for (const [label, yes] of example) {
    const figure = document.createElement('figure');
    const matrix = document.createElement('div');
    matrix.className = 'matrix';
    paint(matrix, yes);
    const caption = document.createElement('figcaption');
    const value = document.createElement('strong');
    value.textContent = 'Да ' + yes + '%';
    caption.append(label, value, 'Нет ' + (100-yes) + '%');
    figure.append(matrix, caption);
    $('.ballots').append(figure);
  }
}
$('.open-vote').addEventListener('click', () => {
  if (!$('.ballots').children.length) showExample();
  dialog.showModal();
  dialog.scrollTop = 0;
});
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
