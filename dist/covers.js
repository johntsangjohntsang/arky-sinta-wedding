'use strict';
window.WeddingCovers=(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const labels={pause:['暫停輪播','Pause slideshow','Jeda tayangan'],play:['播放相片','Play photos','Putar foto'],preview:['相片預覽・左右滑動','Photo previews · swipe to browse','Pratinjau foto · geser untuk melihat']};
  // Representative images reviewed from each original album; the cover always opens the story.
  const picks={1:[0,5,8,11],2:[0,7,16,25,33],3:[0,2,5,8,10],4:[0,1,2,3,4],5:[0,4,10,15,21],6:[0,4,9,15,20],7:[0,7,16,25,34],8:[0,7,11,14],9:[0,8,18,28,38],10:[0,14,31,65],11:[0,3,6,10,13],12:[0,6,14,21,29],13:[0,2,4,6,8]};
  let controllers=[],frame=0,observer=null,drag=null,moved=false;
  function stop(){cancelAnimationFrame(frame);observer?.disconnect();controllers=[];drag=null;}
  function reveal(title){title.classList.add('cover-title');title.dataset.typeTitle='true';[...title.children].forEach((line,i)=>{line.style.setProperty('--type-steps',Math.max(1,[...line.textContent].length));line.style.setProperty('--type-delay',i*.34+'s');});}
  function render(albums,{root,image,tri,copy}){
    stop();root.replaceChildren();const titles=[];
    albums.forEach(album=>{
      const article=document.createElement('article');article.className='album-card is-slideshow';article.dataset.album=album.n;
      const cover=document.createElement('button');cover.className='cover-open';cover.type='button';cover.setAttribute('aria-label',album.titles.join(' / '));cover.onclick=()=>location.hash='album/'+album.n;
      const wrap=document.createElement('div');wrap.className='cover-wrap';
      const first=image(album.cover,album.titles[0]);first.className='cover-slide is-visible';
      first.addEventListener('load',()=>{if(!wrap.dataset.ratioSet){wrap.style.setProperty('--cover-ratio',first.naturalWidth/first.naturalHeight);article.dataset.orientation=first.naturalWidth<first.naturalHeight?'portrait':'landscape';wrap.dataset.ratioSet='true';}});
      wrap.append(first);cover.append(wrap);article.append(cover);
      const ordered=[album.photos.find(p=>p.id===album.cover),...album.photos.filter(p=>p.id!==album.cover)];
      const rail=document.createElement('div');rail.className='cover-filmstrip';rail.tabIndex=0;rail.setAttribute('aria-label',labels.preview.join(' / '));
      ordered.forEach((photo,index)=>{const button=document.createElement('button');button.type='button';button.className=index===0?'is-current':'';button.setAttribute('aria-current',String(index===0));button.setAttribute('aria-label',photo.name);button.append(image(photo,photo.name));button.onclick=()=>{if(!moved)location.hash='album/'+album.n+'/photo/'+album.photos.findIndex(p=>p.id===photo.id);};rail.append(button);});article.append(rail);
      const caption=document.createElement('div');caption.className='cover-caption';
      const titleLink=document.createElement('a');titleLink.href='#album/'+album.n;const title=document.createElement('h3');tri(title,album.titles);reveal(title);titles.push(title);titleLink.append(title);caption.append(titleLink);
      const details=document.createElement('div');details.className='cover-details';const count=document.createElement('span');tri(count,['zh','en','id'].map(l=>album.photos.length+' '+copy[l].photos));const open=document.createElement('a');open.href='#album/'+album.n;open.className='cover-view';tri(open,['zh','en','id'].map(l=>copy[l].view));details.append(count,open);caption.append(details);article.append(caption);root.append(article);
      const second=image(album.cover,album.titles[0]);second.className='cover-slide';second.setAttribute('aria-hidden','true');wrap.append(second);
      const pause=document.createElement('button');pause.type='button';pause.className='cover-pause';caption.append(pause);
      const c={album,article,rail,images:[first,second],slot:0,index:0,photos:ordered,selection:picks[album.n],bag:[],pause,paused:false,hover:false,visible:false,lastChange:performance.now(),delay:1500+album.n*40,loading:false,tri};
      c.setPaused=value=>{c.paused=value;c.lastChange=performance.now();updatePause(c);};pause.onclick=()=>c.setPaused(!c.paused);
      rail.addEventListener('wheel',()=>c.setPaused(true),{passive:true});rail.addEventListener('focusin',()=>c.setPaused(true));rail.addEventListener('keydown',()=>c.setPaused(true));rail.addEventListener('pointerdown',e=>{c.setPaused(true);if(e.pointerType==='mouse'){drag={rail,x:e.clientX,left:rail.scrollLeft};moved=false;}});
      controllers.push(c);updatePause(c);
    });
    const heroTitle=document.querySelector('.hero figcaption > span');if(heroTitle){reveal(heroTitle);titles.push(heroTitle);}
    if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.target.dataset.typeTitle){if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target);}return;}const c=controllers.find(c=>c.article===entry.target);if(c){if(entry.isIntersecting&&!c.visible)c.lastChange=performance.now();c.visible=entry.isIntersecting;}}),{threshold:0.15});controllers.forEach(c=>observer.observe(c.article));titles.forEach(title=>observer.observe(title));}else{controllers.forEach(c=>c.visible=true);titles.forEach(title=>title.classList.add('is-revealed'));}
    function tick(now){if(!document.hidden&&!document.getElementById('home').hidden){controllers.forEach(c=>{if(!c.visible||c.paused||c.hover||document.getElementById('lightbox').open){c.lastChange=now;return;}if(now-c.lastChange>=c.delay&&!c.loading)advance(c);});}frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);
  }
  function updatePause(c){c.tri(c.pause,labels[c.paused?'play':'pause']);c.pause.setAttribute('aria-pressed',String(c.paused));}
  function nextIndex(c){if(!c.bag.length){c.bag=c.selection.filter(i=>i!==c.index);for(let i=c.bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c.bag[i],c.bag[j]]=[c.bag[j],c.bag[i]];}}return c.bag.pop();}
  async function advance(c){c.loading=true;const next=nextIndex(c);const target=c.images[1-c.slot];target.src='photos/'+c.photos[next].id+'.jpg';target.alt=c.photos[next].name;try{await target.decode();if(!controllers.includes(c)||c.paused||c.hover||!c.visible||document.hidden||document.getElementById('home').hidden||document.getElementById('lightbox').open)return;const previous=c.images[c.slot];target.classList.remove('is-underneath');target.style.zIndex='2';previous.style.zIndex='1';previous.classList.add('is-underneath');target.classList.add('is-visible');target.removeAttribute('aria-hidden');previous.classList.remove('is-visible');previous.setAttribute('aria-hidden','true');setTimeout(()=>previous.classList.remove('is-underneath'),1850);c.slot=1-c.slot;c.index=next;[...c.rail.children].forEach((button,i)=>{button.classList.toggle('is-current',i===next);button.setAttribute('aria-current',String(i===next));});const button=c.rail.children[next];const left=Math.max(0,Math.min(c.rail.scrollWidth-c.rail.clientWidth,button.offsetLeft-(c.rail.clientWidth-button.offsetWidth)/2));c.rail.scrollTo({left,behavior:motion.matches?'auto':'smooth'});}catch{}finally{c.lastChange=performance.now();c.delay=6200+Math.random()*1400;c.loading=false;}}
  window.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>5){moved=true;drag.rail.classList.add('dragging');drag.rail.scrollLeft=drag.left-dx;e.preventDefault();}});window.addEventListener('pointerup',()=>{drag?.rail.classList.remove('dragging');drag=null;setTimeout(()=>moved=false,0);});
  return{render,stop};
})();
