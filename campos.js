(()=>{
 const form=document.getElementById('request');
 const popup=document.createElement('dialog');
 popup.className='picker';
 document.body.append(popup);
 const button=(text,action)=>{
   const b=document.createElement('button');
   b.type='button';b.textContent=text;b.onclick=action;return b;
 };
 popup.onclick=e=>{
   const r=popup.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) {
     if(e.detail) popup.close();
   }
 };
 const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const format=d=>d.toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'});
 let anchor;
 function place(){
   const r=anchor.getBoundingClientRect(),h=popup.offsetHeight;
   const fit=(x,max)=>Math.max(8,Math.min(x,max-8));
   popup.style.left=fit(r.left,innerWidth-popup.offsetWidth)+'px';
   popup.style.top=fit(r.bottom+h+14<=innerHeight?r.bottom+6:r.top-h-6,innerHeight-h)+'px';
 }
 window.addEventListener('resize',()=>{if(popup.open)place()});
 function calendar(field,choose){
   let cursor=new Date((field.value||field.min)+'T12:00:00');
   const min=new Date(field.min+'T12:00:00');
   function render(focus='day'){
     const y=cursor.getFullYear(),m=cursor.getMonth();
     const first=new Date(y,m,1,12),last=new Date(y,m+1,0,12);
     const move=n=>{
       cursor=new Date(y,m+n,Math.min(cursor.getDate(),new Date(y,m+n+1,0).getDate()),12);
       if(cursor<min)cursor=new Date(min);
       render();
     };
     const prev=button('‹',()=>move(-1)),next=button('›',()=>move(1));
     prev.disabled=first<=min;
     prev.setAttribute('aria-label','Mês anterior');next.setAttribute('aria-label','Próximo mês');
     const row=document.createElement('div');row.className='month';
     const title=document.createElement('strong');
     title.textContent=first.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
     title.setAttribute('aria-live','polite');
     row.append(prev,title,next);
     const grid=document.createElement('div');grid.className='days';
     for(const letter of 'DSTQQSS'){
       const day=document.createElement('span');day.textContent=letter;grid.append(day);
     }
     let active;
     for(let i=1;i<=last.getDate();i++){
       const d=new Date(y,m,i,12),value=iso(d);
       const b=button(i,()=>choose(value));
       if(i===1)b.style.gridColumnStart=first.getDay()+1;
       b.disabled=d<min;b.setAttribute('aria-label',format(d));
       b.setAttribute('aria-pressed',value===field.value);
       if(value===field.min)b.setAttribute('aria-current','date');
       b.tabIndex=-1;
       if(i===cursor.getDate()){active=b;b.tabIndex=0}
       grid.append(b);
     }
     grid.onkeydown=e=>{
       const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
       if(delta){
         e.preventDefault();cursor.setDate(cursor.getDate()+delta);
         if(cursor<min)cursor=new Date(min);
         render();
       }else if(['PageUp','PageDown'].includes(e.key)){
         e.preventDefault();move(e.key==='PageUp'?-1:1);
       }
     };
     popup.replaceChildren(row,grid,button('Fechar',()=>popup.close()));
     place();active.focus({preventScroll:true});
   }
   render();
 }
 for(const field of form.querySelectorAll('select,input[type=date]')){
   const date=field.type==='date';
   const label=field.closest('label'),name=label.firstChild.textContent.trim();
   const wrap=document.createElement('div');wrap.className='field '+label.className;
   wrap.append(...label.childNodes);label.replaceWith(wrap);
   const trigger=button('',open);
   trigger.id='pick-'+field.name;trigger.className='pick'+(date?' date':'');
   trigger.setAttribute('aria-haspopup','dialog');
   field.after(trigger);field.hidden=true;
   function sync(){
     trigger.textContent=date?(field.value?field.value.split('-').reverse().join('/'):'dd/mm/aaaa'):field.selectedOptions[0].text;
     trigger.setAttribute('aria-label',name+', '+trigger.textContent);
     trigger.removeAttribute('aria-invalid');
   }
   field.addEventListener('change',sync);window.addEventListener('pageshow',sync);sync();
   if(date)field.addEventListener('invalid',e=>{
     e.preventDefault();trigger.setAttribute('aria-invalid','true');
     trigger.textContent='Escolha a data';trigger.focus();open();
   });
   function open(){
     if(popup.open)return;
     anchor=trigger;
     const choose=value=>{
       field.value=value;field.dispatchEvent(new Event('change',{bubbles:true}));popup.close();
     };
     popup.replaceChildren();
     popup.setAttribute('aria-label',name);
     popup.style.width=(date?324:Math.max(188,trigger.offsetWidth))+'px';
     popup.showModal();
     if(date){calendar(field,choose);return}
     const items=Array.from(field.options,o=>{
       const b=button(o.text,()=>choose(o.value));
       b.className='option';b.setAttribute('aria-pressed',o.selected);popup.append(b);return b;
     });
     items.forEach((b,i)=>b.onkeydown=e=>{
       const j={ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1}[e.key];
       if(j!==undefined){e.preventDefault();items[j].focus()}
     });
     place();items[field.selectedIndex].focus({preventScroll:true});
   }
   trigger.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();open()}};
 }
})();
