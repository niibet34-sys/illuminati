(() => {
  const $ = selector => document.querySelector(selector);
  const menu = $('#languages');
  const choose = $('#choose');
  const letter = $('dialog');
  const page = document.documentElement;
  let language;
  function normalize(value) {
    if (!value) return null;
    const language = String(value).trim().replace(/_/g, "-").toLowerCase();
    if (/^zh-(tw|hk|mo|hant)(-|$)/.test(language)) return "zhHant";
    if (/^zh(-|$)/.test(language)) return "zh";
    const base = language.split("-")[0];
    return Object.prototype.hasOwnProperty.call(translations, base) ? base : null;
  }


  function render(code) {
    language = code;
    const words = translations[code];
    page.lang = code === 'zhHant' ? 'zh-Hant' : code;
    page.dir = code === 'ar' ? 'rtl' : 'ltr';
    $('#current').textContent = code === 'zhHant' ? '繁' : code.toUpperCase();
    document.querySelectorAll('[data-key]').forEach(node => node.textContent = words[node.dataset.key]);
    document.querySelectorAll('meta[name="description"],meta[property="og:description"]').forEach(node => node.content = words.meta);
    choose.setAttribute('aria-label', words.language + ' · ' + words.name);
    $('.close').setAttribute('aria-label',words.close);
    $('.copy').setAttribute('aria-label',words.copy);
    $('.copy').title=words.copy;
    for (const option of menu.children) option.setAttribute('aria-current',String(option.dataset.lang === code));
  }
  function toggle(open) {
    menu.hidden = !open;
    choose.setAttribute('aria-expanded',String(open));
    if(open) menu.querySelector('[aria-current=true]').focus();
  }
  for(const [code,words] of Object.entries(translations)){
    const item=document.createElement('button');
    item.type='button';
    item.textContent=words.name;
    item.lang=code==='zhHant'?'zh-Hant':code;
    item.dataset.lang=code;
    item.addEventListener('click',()=>{
      render(code);
      toggle(false);
      choose.focus();
      const url = new URL(location.href);
      url.searchParams.set('lang',page.lang);
      history.replaceState(null,'',url);
    });
    menu.append(item);
  }
  const requested = normalize(new URLSearchParams(location.search).get('lang'));
  render(requested || (navigator.languages || [navigator.language]).map(normalize).find(Boolean) || 'en');
  choose.addEventListener('click',()=>toggle(menu.hidden));
  document.addEventListener('click',e=>{if(!e.target.closest('.language')) toggle(false)});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.language')) toggle(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !menu.hidden){toggle(false);choose.focus()}
  });
  $('.write').addEventListener('click',()=>{toggle(false);letter.showModal();letter.scrollTop=0});
  $('.close').addEventListener('click',()=>letter.close());
  letter.addEventListener('click',e=>{if(e.target===letter) letter.close()});
  letter.addEventListener('close',()=>$('.feedback').textContent='');
  $('.copy').addEventListener('click',async()=>{
    const email=$('.address a');
    try{
      await navigator.clipboard.writeText(email.textContent);
      $('.feedback').textContent=translations[language].copied;
    } catch {
      const range=document.createRange();
      range.selectNodeContents(email);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $('.feedback').textContent=translations[language].copy;
    }
  });
  const sky=$('.stardust');
  for(let i=0;i<95;i++){
    const dot=document.createElement('i');
    dot.className='dust';
    dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*72+'%;animation-delay:-'+Math.random()*14+'s;transform:scale('+(Math.random()*.95+.35)+')';
    sky.append(dot);
  }
  const motion=matchMedia('(prefers-reduced-motion:no-preference) and (hover:hover) and (pointer:fine)');
  $('.scene').addEventListener('pointermove',e=>{
    if(motion.matches) sky.style.transform='translate('+((e.clientX/innerWidth-.5)*24)+'px,'+((e.clientY/innerHeight-.5)*14)+'px)';
  },{passive:true});
})();
