// quicknotes.js — Trang Quick Note: ghi chú chia theo nhóm (cột), có tìm kiếm

let qnSearch='';   // chữ đang tìm

// Dữ liệu: db.qn = {groups:[{id,name}], notes:[{id,gid,title,body,ts}]}
function qnEnsure(){
  if(!db.qn)db.qn={groups:[{id:'g1',name:'Ý tưởng'},{id:'g2',name:'Cá nhân'},{id:'g3',name:'Công việc'}],notes:[]};
  return db.qn;
}
// Bỏ dấu + chữ thường để tìm kiếm không phân biệt dấu
const qnNorm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');

// Chuyển giữa trang Lịch và trang Quick Note theo tab đang chọn ở thanh bên
function showView(){
  $('#calmain').hidden=(tab==='qn');
  $('#qnmain').hidden=(tab!=='qn');
}

// Vẽ cả trang: tiêu đề + nút + ô tìm kiếm + các cột
function drawQN(){
  $('#qnmain').innerHTML=`<div class="qh"><h1>Quick Note</h1><button class="pri" id="qadd">+ Thêm ghi chú</button></div>
    <div class="qh2"><input type="text" id="qs" placeholder="Tìm trong ghi chú…"><button class="rd" id="qgrp">+ Thêm nhóm</button></div>
    <div class="qcols" id="qcols"></div>`;
  $('#qs').value=qnSearch;
  $('#qs').oninput=e=>{qnSearch=e.target.value;qnCols()};   // chỉ vẽ lại các cột để ô tìm kiếm không mất con trỏ
  $('#qadd').onclick=()=>qnEdit(null);
  $('#qgrp').onclick=()=>{
    const v=prompt('Tên nhóm mới:');
    if(v&&v.trim()){qnEnsure().groups.push({id:uid(),name:v.trim()});save();qnCols()}
  };
  qnCols();
}

// Vẽ các cột (nhóm) và thẻ ghi chú
function qnCols(){
  const q=qnEnsure(),kw=qnNorm(qnSearch);
  const fmt=t=>{const d=new Date(t);return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()+' · '+pad(d.getHours())+':'+pad(d.getMinutes())};
  $('#qcols').innerHTML=q.groups.map(g=>{
    const ns=q.notes.filter(n=>n.gid===g.id&&(!kw||qnNorm(n.title+' '+n.body).includes(kw))).sort((a,b)=>b.ts-a.ts);
        return `<div class="qcol" data-col="${g.id}"><div class="qch" draggable="true" data-gh="${g.id}"><b data-g="${g.id}" title="Bấm để đổi tên hoặc xóa nhóm">${esc(g.name)}</b><span class="qr"><button class="qmv" data-mv="${g.id}|-1" title="Chuyển sang trái">‹</button><button class="qmv" data-mv="${g.id}|1" title="Chuyển sang phải">›</button><em>${ns.length}</em></span></div>
      <div class="qlist">${ns.map(n=>`<div class="qcard" data-n="${n.id}"><b>${esc(n.title||'Không tiêu đề')}</b><p>${esc(n.body)}</p><small>${fmt(n.ts)}</small></div>`).join('')||'<div class="mut">Chưa có ghi chú</div>'}</div></div>`;
  }).join('')||'<div class="mut">Chưa có nhóm nào. Bấm "+ Thêm nhóm".</div>';

  document.querySelectorAll('#qcols [data-n]').forEach(el=>el.onclick=()=>qnEdit(el.dataset.n));
  
  // Đổi chỗ nhóm bằng nút ‹ ›
  document.querySelectorAll('#qcols [data-mv]').forEach(el=>el.onclick=()=>{
    const [id,dir]=el.dataset.mv.split('|'),i=q.groups.findIndex(x=>x.id===id),j=i+Number(dir);
    if(j<0||j>=q.groups.length)return;
    q.groups.splice(j,0,q.groups.splice(i,1)[0]);
    save();qnCols();
  });
  // Đổi chỗ nhóm bằng kéo thả tiêu đề (máy tính): thả lên cột nào thì lấy chỗ của cột đó
  let dragId=null;
  document.querySelectorAll('#qcols [data-gh]').forEach(h=>h.ondragstart=e=>{dragId=h.dataset.gh;e.dataTransfer.setData('text/plain',dragId)});
  document.querySelectorAll('#qcols .qcol').forEach(c=>{
    c.ondragover=e=>{if(dragId){e.preventDefault();c.classList.add('over')}};
    c.ondragleave=()=>c.classList.remove('over');
    c.ondrop=e=>{
      e.preventDefault();c.classList.remove('over');
      const from=q.groups.findIndex(x=>x.id===dragId),to=q.groups.findIndex(x=>x.id===c.dataset.col);
      dragId=null;
      if(from<0||to<0||from===to)return;
      q.groups.splice(to,0,q.groups.splice(from,1)[0]);
      save();qnCols();
    };
  });
  document.querySelectorAll('#qcols [data-g]').forEach(el=>el.onclick=()=>{      // đổi tên / xóa nhóm
    const g=q.groups.find(x=>x.id===el.dataset.g);
    const v=prompt('Đổi tên nhóm (xóa hết chữ để xóa nhóm):',g.name);
    if(v===null)return;
    if(v.trim())g.name=v.trim();
    else if(confirm('Xóa nhóm "'+g.name+'" và mọi ghi chú trong nhóm?')){
      q.groups=q.groups.filter(x=>x.id!==g.id);q.notes=q.notes.filter(n=>n.gid!==g.id);
    }
    save();drawQN();
  });
}

// Hộp thêm / sửa ghi chú (id=null là thêm mới)
function qnEdit(id){
  const q=qnEnsure(),n=id?q.notes.find(x=>x.id===id):null;
  if(!q.groups.length){alert('Hãy thêm một nhóm trước.');return}
  const old=$('#qdlg');if(old)old.remove();
  const d=document.createElement('dialog');d.id='qdlg';
  d.innerHTML=`<h3 style="margin-top:0">${n?'Sửa ghi chú':'Ghi chú mới'}</h3>
    <div class="row"><input type="text" id="qt" placeholder="Tiêu đề"><select id="qg">${q.groups.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></div>
    <textarea id="qb" style="height:200px" placeholder="Nội dung…"></textarea>
    <div class="row"><button class="pri" id="qsv">Lưu</button>${n?'<button class="rd" id="qdel">Xóa</button>':''}<button class="rd" id="qcl">Hủy</button></div>`;
  document.body.appendChild(d);
  $('#qt').value=n?n.title:'';$('#qb').value=n?n.body:'';$('#qg').value=n?n.gid:q.groups[0].id;
  $('#qcl').onclick=()=>d.close();
  $('#qsv').onclick=()=>{
    const t=$('#qt').value.trim(),b=$('#qb').value;
    if(!t&&!b.trim())return;
    if(n){n.title=t;n.body=b;n.gid=$('#qg').value;n.ts=Date.now()}
    else q.notes.push({id:uid(),gid:$('#qg').value,title:t,body:b,ts:Date.now()});
    save();d.close();drawQN();
  };
  if(n)$('#qdel').onclick=()=>{
    if(!confirm('Xóa ghi chú này?'))return;
    q.notes=q.notes.filter(x=>x.id!==n.id);save();d.close();drawQN();
  };
  d.showModal();
}
