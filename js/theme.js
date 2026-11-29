// theme.js — Chỉnh màu nền: độ đậm và tông màu (lưu riêng trên từng thiết bị)

const THEME_KEY='forest-theme';
let theme={t:35,h:215};   // t: độ đậm 0–100 | h: tông màu (190 xanh ngọc ... 215 xanh dương ... 260 xanh tím)
try{Object.assign(theme,JSON.parse(localStorage.getItem(THEME_KEY)||'{}'))}catch(e){}

// Tính 3 màu của bầu trời từ độ đậm + tông màu rồi gán cho CSS
function applyTheme(){
  const t=theme.t/100,s=Math.round(60+30*t),c=l=>`hsl(${theme.h} ${s}% ${Math.round(l)}%)`;
  const r=document.documentElement.style;
  r.setProperty('--sky1',c(96-14*t));
  r.setProperty('--sky2',c(90-20*t));
  r.setProperty('--sky3',c(84-26*t));
}
applyTheme();

// Nút "Giao diện" ở thanh bên + hộp chỉnh màu
(function(){
  const b=document.createElement('button');
  b.className='nav';b.textContent='🎨 Giao diện';
  $('.side').insertBefore(b,$('#bkb'));
  const d=document.createElement('dialog');d.id='tdlg';
  d.innerHTML=`<h3 style="margin-top:0">Màu nền</h3>
    <div class="mut">Độ đậm: <b id="tv"></b></div><input type="range" id="tr" min="0" max="100">
    <div class="mut">Tông màu: xanh ngọc ↔ xanh dương ↔ xanh tím</div><input type="range" id="hr" min="190" max="260">
    <div class="row"><button class="rd" id="trs">Mặc định</button><button class="pri" id="tcl">Xong</button></div>`;
  document.body.appendChild(d);
  const sync=()=>{$('#tr').value=theme.t;$('#hr').value=theme.h;$('#tv').textContent=theme.t+'%'};
  const put=()=>{applyTheme();sync();try{localStorage.setItem(THEME_KEY,JSON.stringify(theme))}catch(e){}};
  $('#tr').oninput=e=>{theme.t=+e.target.value;put()};
  $('#hr').oninput=e=>{theme.h=+e.target.value;put()};
  $('#trs').onclick=()=>{theme={t:35,h:215};put()};
  $('#tcl').onclick=()=>d.close();
  b.onclick=()=>{sync();d.showModal()};
})();
