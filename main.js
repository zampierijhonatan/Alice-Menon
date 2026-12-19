const $ = id => document.getElementById(id);
const photos = [
 [15,'Noiva à janela','reel/DZXyDs5RuMc'],
 [24,'Coque alto','p/Dg0yQTskfcO'],
 [14,'Luz e tiara','reel/DenPaORRua2'],
 [21,'Ondas definidas','p/Dg-U8Mhkchr'],
 [16,'Olhar de noiva','p/DbTY8gBEd5J'],
 [25,'Tons de ameixa','p/Dgz-7GQkaqs']
];
let index=0;
function slide(delta){
 index=(index+delta+photos.length)%photos.length;
 const [id,title]=photos[index];
 $('photo').src=id+'.jpg';
 $('photo').alt=title;
 $('caption').textContent='0'+(index+1)+'　/　06　 '+title;
}
$('prev').onclick=()=>slide(-1);
$('next').onclick=()=>slide(1);
slide(0);
for(const [id,title,path] of photos){
 const button=document.createElement('button');
 button.innerHTML='<img loading="lazy" alt="" src="'+id+'.jpg">'+title;
 button.setAttribute('aria-label','Escolher referência: '+title);
 const value=title+' — https://www.instagram.com/alicemenoncello/'+path+'/';
 $('ref').add(new Option(title,value));
 button.onclick=()=>{
   $('ref').value=value;
   document.getElementById('ref').dispatchEvent(new Event('change'));
   if(location.hash!=='#agenda') history.pushState(null,'','#agenda');
   document.getElementById('agenda').scrollIntoView({block:'start'});
   document.getElementById('pick-look').focus({preventScroll:true});
 };
 $('looks').append(button);
}
const today=new Date();
$('request').elements.date.min=new Date(today-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
$('request').onsubmit=e=>{
 e.preventDefault();
 const {occasion,service,city,date,look}=Object.fromEntries(new FormData(e.target));
 const text='Oi, Alice! Gostaria de consultar disponibilidade e valores para '+service.toLowerCase()+
 ' em '+city+' no dia '+date.split('-').reverse().join('/')+'. Ocasião: '+occasion+'.'+
 (look?' Minha inspiração: '+look:'');
 location.href='https://wa.me/5519971208264?text='+encodeURIComponent(text);
};

const cover = document.querySelector('.cover');
let start;
cover.addEventListener('touchstart', e => {
  start = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
cover.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) slide(dx < 0 ? 1 : -1);
  start = null;
}, {passive:true});

function updateThumb(){
 const selected=photos[$('ref').selectedIndex-1];
 $('thumb').hidden=!selected;
 if(selected) $('thumb').src=selected[0]+'.jpg';
}
$('ref').addEventListener('change',updateThumb);
window.addEventListener('pageshow',updateThumb);
const topics=[...document.querySelectorAll('.topics button')];
topics.forEach(topic=>topic.onclick=()=>{
 const active=topic.getAttribute('aria-pressed')==='true';
 topic.setAttribute('aria-pressed',String(!active));
 const interests=topics.filter(t=>t.getAttribute('aria-pressed')==='true').map(t=>t.textContent.toLowerCase());
 const msg='Oi, Alice! Quais são as próximas datas e o valor do curso Power Makeup?'+(interests.length?' Tenho interesse em: '+interests.join(', ')+'.':'');
 $('courseLink').href='https://wa.me/5519971208264?text='+encodeURIComponent(msg);
 document.getElementById('courseLink').textContent=interests.length?'Enviar interesses pelo WhatsApp':'Consultar datas do curso';
});



