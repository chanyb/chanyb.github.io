'use strict';
const config = window.INVITATION;
const $ = selector => document.querySelector(selector);
for(const [id,key] of [['main-photo','mainPhoto'],['couple-photo','couplePhoto'],['ring-photo','ringPhoto'],['sunset-photo','sunsetPhoto']]) $('#'+id).src=config[key];
for(const [person,number] of Object.entries(config.phones)) document.querySelector(`[data-phone="${person}"]`).href='tel:'+number;
const dialog=$('#photo-dialog');
const desktopPhotoInput = window.matchMedia('(hover: hover) and (pointer: fine)');
function openPhoto(src,alt,caption){if(desktopPhotoInput.matches)return;dialog.querySelector('img').src=src;dialog.querySelector('img').alt=alt;dialog.querySelector('p').textContent=caption;dialog.showModal();document.body.classList.add('modal-open')}
$('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
$('[data-photo="couple"]').addEventListener('click',()=>openPhoto(config.couplePhoto,'숲길에서 함께한 병찬과 주희','병찬 · 주희'));
$('[data-photo="rings"]').addEventListener('click',()=>openPhoto(config.ringPhoto,'두 사람의 결혼반지',''));
config.story.forEach(item=>{
 const li=document.createElement('li');li.className='story-item reveal';
 const button=document.createElement('button');button.className='photo-button';button.setAttribute('aria-label',item.caption.replaceAll('\n',' ')+' 사진 크게 보기');
 const img=document.createElement('img');img.src=item.image;img.alt=item.alt;img.loading='lazy';img.width=120;img.height=120;img.style.objectPosition=item.position||'50% 50%';button.append(img);
 button.addEventListener('click',()=>openPhoto(item.image,item.alt,item.caption));
 const caption=document.createElement('p');caption.className='story-caption';caption.textContent=item.caption;li.append(button,caption);$('#story-items').append(li);
});
function updatePhotoButtons() {
  document.querySelectorAll('.photo-button').forEach((button) => {
    button.disabled = desktopPhotoInput.matches;
  });
}
updatePhotoButtons();
desktopPhotoInput.addEventListener('change', updatePhotoButtons);
for(let cell=0;cell<29;cell++){const el=document.createElement('span');if(cell>0){el.textContent=cell;el.setAttribute('aria-label',`2월 ${cell}일`)}else{el.setAttribute('aria-hidden','true')}if(cell===27){el.className='wedding-day';el.setAttribute('aria-label','2월 27일 토요일, 오전 11시 결혼식')}$('#dates').append(el)}
for(const key of ['bus','subway','car','parking']) $('#'+key+'-guide').textContent=config.transport[key];
const KST=9*60*60*1000;
function togetherDuration(now,start){
 const a=new Date(start+KST),b=new Date(now+KST);
 let months=(b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth();
 let anchor=Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+months,a.getUTCDate(),a.getUTCHours(),a.getUTCMinutes(),a.getUTCSeconds())-KST;
 if(anchor>now){months--;anchor=Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+months,a.getUTCDate(),a.getUTCHours(),a.getUTCMinutes(),a.getUTCSeconds())-KST}
 let seconds=Math.max(0,Math.floor((now-anchor)/1000));
 const days=Math.floor(seconds/86400);seconds%=86400;const hours=Math.floor(seconds/3600);seconds%=3600;const minutes=Math.floor(seconds/60);seconds%=60;
 return `${Math.floor(months/12)}년 ${months%12}개월 ${days}일 ${hours}시간 ${minutes}분 ${seconds}초`;
}
function updateClocks(){
 const now=Date.now(),today=new Date(now+KST),date=new Date(Date.parse(config.wedding)+KST);
 const diff=Math.round((Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())-Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()))/86400000);
 $('#countdown').textContent=diff>0?`D-${diff}`:diff===0?'D-Day':`D+${-diff}`;
 const start=Date.parse(config.since);$('#together-time').textContent=now>=start?`“${togetherDuration(now,start)}”`:'우리의 시간이 곧 시작됩니다.';
}
updateClocks();setInterval(updateClocks,1000);
let toastTimer;
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3500)}
async function copy(text){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text)}else{const field=document.createElement('textarea');field.value=text;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();const ok=document.execCommand('copy');field.remove();if(!ok)throw new Error('copy')}toast('복사되었습니다.')}catch{toast('내용을 길게 눌러 복사해 주세요.')}}
for(const side of ['groom','bride']){
 const target=$('#'+side+'-accounts');const rows=config.accounts[side];
 if(!rows.length){const p=document.createElement('p');p.textContent='계좌정보는 추후 안내드리겠습니다.';target.append(p)}
 else{rows.forEach(account=>{const row=document.createElement('div');row.className='account-row';const p=document.createElement('p');p.textContent=account.name+' · '+account.bank+'\n'+account.number;const button=document.createElement('button');button.textContent='복사';button.setAttribute('aria-label',account.name+' 계좌번호 복사');button.addEventListener('click',()=>copy(account.number));row.append(p,button);target.append(row)})}
}
$('#share').addEventListener('click',async()=>{if(location.protocol==='file:'){toast('웹사이트에 게시한 후 링크를 공유해 주세요.');return}const url=location.href.split('#')[0];try{if(navigator.share){await navigator.share({title:'유병찬 ♥ 김주희 결혼합니다.',text:'2027년 2월 27일(토) 오전 11시 마리드엘 웨딩홀 6층',url})}else{await copy(url)}}catch(error){if(error.name!=='AbortError')await copy(url)}});
if('IntersectionObserver' in window){document.documentElement.classList.add('js-motion');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}

const music = $('#wedding-music');
const musicToggle = $('#music-toggle');
const tracks = ['wedding-a-thousand-years.mp3', 'wedding-marry-you.mp3'];
music.src = tracks[Math.floor(Math.random() * tracks.length)];

function updateMusicButton() {
  musicToggle.setAttribute('aria-pressed', String(!music.paused));
  musicToggle.setAttribute('aria-label', music.paused ? '배경음악 재생' : '배경음악 일시정지');
  musicToggle.firstElementChild.textContent = music.paused ? '♫' : 'Ⅱ';
}

music.addEventListener('playing', updateMusicButton);
music.addEventListener('pause', updateMusicButton);
musicToggle.addEventListener('click', async (event) => {
  if (!music.paused) {
    music.pause();
    return;
  }
  try {
    await music.play();
  } catch {
    updateMusicButton();
    if (event.isTrusted) toast('배경음악을 재생할 수 없습니다.');
  }
});
musicToggle.click();

const invitationPhoto = '.invitation-page img, #photo-dialog img';
for (const eventName of ['contextmenu', 'dragstart']) {
  document.addEventListener(eventName, (event) => {
    if (event.target instanceof Element && event.target.matches(invitationPhoto)) {
      event.preventDefault();
    }
  });
}

const photoZoomArea = invitationPhoto + ', .invitation-page .photo-button, #photo-dialog';
for (const eventName of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange']) {
  document.addEventListener(eventName, (event) => {
    const isPinch = !event.touches || event.touches.length > 1;
    if (isPinch && event.cancelable && event.target instanceof Element &&
        event.target.closest(photoZoomArea)) {
      event.preventDefault();
    }
  }, { passive: false });
}
