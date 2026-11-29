// state.js — Trạng thái hiện tại (ngày chọn, tab...) và hằng số

/* ===== TRẠNG THÁI ===== */
let view=new Date();view.setDate(1);
let sel=ks(new Date()),tab='all',flt='all';
const NAV=[['all','🗓️','Trong ngày'],['note','📝','Ghi chú'],['diary','📖','Nhật ký'],['qn','🗒️','Quick Note']];
const FL=[['all','Tất cả'],['td','Việc'],['ev','Hẹn'],['note','Ghi chú'],['diary','Nhật ký']];
const SN=['Chờ làm','Đang làm','Xong'];
const MOODS=['😞','😕','😐','🙂','😄'];
