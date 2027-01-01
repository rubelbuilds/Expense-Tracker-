'use strict';
const CATEGORIES=[
 {name:'Food',emoji:'🍔'},{name:'Transport',emoji:'🚌'},{name:'Shopping',emoji:'🛍️'},
 {name:'Bills',emoji:'🧾'},{name:'Rent',emoji:'🏠'},{name:'Health',emoji:'💊'},
 {name:'Education',emoji:'📚'},{name:'Entertainment',emoji:'🎬'},{name:'Family',emoji:'👨‍👩‍👧'},
 {name:'Mobile/Internet',emoji:'📱'},{name:'Other',emoji:'📦'}
];
const KEY='expense_tracker_v1';
const $=id=>document.getElementById(id);
let expenses=[];try{expenses=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){expenses=[]}
let editId=null;
let currency=localStorage.getItem('expense_currency')||'৳';
const fmt=n=>currency+Number(n).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:2});
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const monthOf=s=>String(s).slice(0,7);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const catEmoji=n=>(CATEGORIES.find(c=>c.name===n)||{}).emoji||'📦';
function save(){localStorage.setItem(KEY,JSON.stringify(expenses))}
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}

function render(){
 const now=todayStr(),m=monthOf(now);
 const monthItems=expenses.filter(e=>monthOf(e.date)===m);
 const monthTotal=monthItems.reduce((s,e)=>s+e.amount,0);
 $('monthLabel').textContent=new Date().toLocaleDateString(undefined,{month:'long',year:'numeric'});
 $('monthTotal').textContent=fmt(monthTotal);
 $('monthCount').textContent=monthItems.length+' expense'+(monthItems.length===1?'':'s');
 $('todayTotal').textContent=fmt(expenses.filter(e=>e.date===now).reduce((s,e)=>s+e.amount,0));
 const day=new Date().getDate();
 $('dailyAvg').textContent=fmt(day?monthTotal/day:0);
 const byCat={};monthItems.forEach(e=>byCat[e.category]=(byCat[e.category]||0)+e.amount);
 const sorted=Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
 $('topCat').textContent=sorted.length?catEmoji(sorted[0][0])+' '+sorted[0][0]:'—';
 // category chart
 const max=sorted.length?sorted[0][1]:0;
 $('chart').innerHTML=sorted.length?sorted.map(([c,v])=>
  `<div class="bar-row"><span>${catEmoji(c)} ${esc(c)}</span><div class="bar-track"><div class="bar-fill" style="width:${max?Math.round(v/max*100):0}%"></div></div><b>${fmt(v)}</b></div>`).join('')
  :'<p class="empty">No expenses yet this month.</p>';
 // last 6 months chart
 const months=[];const base=new Date();base.setDate(1);
 for(let i=5;i>=0;i--){const d=new Date(base.getFullYear(),base.getMonth()-i,1);
  const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
  months.push({label:d.toLocaleDateString(undefined,{month:'short'}),total:expenses.filter(e=>monthOf(e.date)===key).reduce((s,e)=>s+e.amount,0)});}
 const mMax=Math.max(...months.map(x=>x.total),0);
 $('monthChart').innerHTML=mMax?months.map(x=>
  `<div class="bar-row"><span>${x.label}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round(x.total/mMax*100)}%"></div></div><b>${fmt(x.total)}</b></div>`).join('')
  :'<p class="empty">No data yet.</p>';
 // list with filters
 const fm=$('filterMonth').value,fc=$('filterCat').value,q=$('search').value.trim().toLowerCase();
 let items=expenses.filter(e=>(!fm||monthOf(e.date)===fm)&&(!fc||e.category===fc)&&(!q||(e.title+' '+e.note+' '+e.category).toLowerCase().includes(q)));
 items.sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
 $('filterTotal').textContent=items.length+' shown • Total: '+fmt(items.reduce((s,e)=>s+e.amount,0));
 $('emptyList').hidden=items.length>0;
 $('list').innerHTML=items.map(e=>`<li class="item"><span class="emoji">${catEmoji(e.category)}</span>
  <div class="info"><b>${esc(e.title)}</b><small>${esc(e.category)} • ${esc(e.date)}${e.note?' • '+esc(e.note):''}</small></div>
  <span class="amt">-${fmt(e.amount)}</span>
  <span class="acts"><button data-edit="${e.id}" aria-label="Edit">✏️</button><button data-del="${e.id}" aria-label="Delete">🗑</button></span></li>`).join('');
}

function resetForm(){editId=null;$('expenseForm').reset();$('date').value=todayStr();$('formTitle').textContent='➕ Add expense';$('submitBtn').textContent='Add expense';$('cancelEdit').hidden=true}

$('expenseForm').addEventListener('submit',ev=>{
 ev.preventDefault();
 const data={title:$('title').value.trim(),amount:parseFloat($('amount').value),category:$('category').value,date:$('date').value,note:$('note').value.trim()};
 if(!data.title||!(data.amount>0)||!data.date){toast('⚠️ Title, amount and date are required');return}
 if(editId){const e=expenses.find(x=>x.id===editId);if(e)Object.assign(e,data);toast('✅ Expense updated')}
 else{expenses.push({id:Date.now(),...data});toast('✅ Expense added')}
 save();resetForm();render();
});
$('cancelEdit').addEventListener('click',resetForm);
$('list').addEventListener('click',ev=>{
 const del=ev.target.closest('[data-del]'),ed=ev.target.closest('[data-edit]');
 if(del){const e=expenses.find(x=>x.id==del.dataset.del);
   if(e&&confirm('Delete "'+e.title+'" ('+fmt(e.amount)+')?')){expenses=expenses.filter(x=>x.id!==e.id);save();render();toast('🗑 Deleted')}}
 if(ed){const e=expenses.find(x=>x.id==ed.dataset.edit);if(!e)return;
   editId=e.id;$('title').value=e.title;$('amount').value=e.amount;$('category').value=e.category;$('date').value=e.date;$('note').value=e.note||'';
   $('formTitle').textContent='✏️ Edit expense';$('submitBtn').textContent='Save changes';$('cancelEdit').hidden=false;
   window.scrollTo({top:0,behavior:'smooth'});$('title').focus()}
});
['filterMonth','filterCat','search'].forEach(id=>$(id).addEventListener('input',render));
$('currency').addEventListener('change',e=>{currency=e.target.value;localStorage.setItem('expense_currency',currency);render()});
$('themeBtn').addEventListener('click',()=>{
 const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
 document.documentElement.dataset.theme=next;localStorage.setItem('expense_theme',next);
 $('themeBtn').textContent=next==='dark'?'☀️':'🌙';
});
function download(name,content,type){if(window.AndroidDownload){AndroidDownload.save(name,content);return;}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('exportBtn').addEventListener('click',()=>{
 if(!expenses.length){toast('No expenses to export');return}
 const rows=[['Date','Title','Category','Amount','Note'],...expenses.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=>[e.date,e.title,e.category,e.amount,e.note||''])];
 download('expenses.csv',rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n'),'text/csv');
 toast('⬇ CSV exported');
});
$('backupBtn').addEventListener('click',()=>{download('expense-backup.json',JSON.stringify(expenses,null,2),'application/json');toast('💾 Backup saved')});
$('restoreFile').addEventListener('change',ev=>{
 const f=ev.target.files[0];if(!f)return;
 f.text().then(t=>{const data=JSON.parse(t);
   if(!Array.isArray(data))throw new Error('bad');
   const clean=data.filter(e=>e&&e.title&&Number(e.amount)>0&&e.date).map(e=>({id:e.id||Date.now()+Math.random(),title:String(e.title),amount:Number(e.amount),category:String(e.category||'Other'),date:String(e.date),note:String(e.note||'')}));
   if(!clean.length)throw new Error('empty');
   if(confirm('Restore '+clean.length+' expenses? This replaces current data.')){expenses=clean;save();render();toast('✅ Restored '+clean.length+' expenses')}
 }).catch(()=>toast('⚠️ Invalid backup file'));
 ev.target.value='';
});
$('clearBtn').addEventListener('click',()=>{
 if(expenses.length&&confirm('Delete ALL expenses? This cannot be undone.')){expenses=[];save();resetForm();render();toast('🗑 All cleared')}
});

// init
$('category').innerHTML=CATEGORIES.map(c=>`<option value="${c.name}">${c.emoji} ${c.name}</option>`).join('');
$('filterCat').innerHTML='<option value="">All categories</option>'+CATEGORIES.map(c=>`<option value="${c.name}">${c.emoji} ${c.name}</option>`).join('');
$('currency').value=currency;
$('themeBtn').textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';
resetForm();render();
