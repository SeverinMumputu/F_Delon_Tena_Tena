
const TARGET_DATE = new Date(Date.UTC(2025, 11, 1, 0, 0, 0)); // months: 0-11
/* ========== DOM Elements ========== */
const cdDays = document.getElementById('cd-days');
const cdHours = document.getElementById('cd-hours');
const cdMins = document.getElementById('cd-mins');
const cdSecs = document.getElementById('cd-secs');
const yearEl = document.getElementById('year');
const langBtns = Array.from(document.querySelectorAll('.lang-btn'));
const bodyEl = document.body;
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');
const mobileLangBtns = Array.from(document.querySelectorAll('.mobile-lang .lang-btn'));
const allTextNodes = Array.from(document.querySelectorAll('[data-fr]'));

/* ========== Utilities ========== */
function pad(n){return String(n).padStart(2,'0')}

/* Countdown logic */
function updateCountdown(){
  const now = new Date();
  const diff = TARGET_DATE - now;
  if(diff <= 0){
    cdDays.textContent = '00';
    cdHours.textContent = '00';
    cdMins.textContent = '00';
    cdSecs.textContent = '00';
    return;
  }
  const s = Math.floor(diff / 1000);
  const days = Math.floor(s / (3600*24));
  const hours = Math.floor((s % (3600*24)) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;

  cdDays.textContent = pad(days);
  cdHours.textContent = pad(hours);
  cdMins.textContent = pad(mins);
  cdSecs.textContent = pad(secs);
}
updateCountdown();
setInterval(updateCountdown, 1000);

/* Set current year */
//yearEl.textContent = new Date().getFullYear();

/* Language toggle (simple content swap) */
function setLanguage(lang){
  // set body class for RTL or styles if needed
  bodyEl.classList.remove('fr','en');
  bodyEl.classList.add(lang);

  // update aria-pressed for buttons
  langBtns.forEach(b=>{
    b.classList.toggle('active', b.dataset.lang === lang);
    b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false');
  });
  mobileLangBtns.forEach(b=>{
    b.classList.toggle('active', b.dataset.lang === lang);
  });

  // swap text for every element with data-fr and data-en
  allTextNodes.forEach(el=>{
    const fr = el.getAttribute('data-fr');
    const en = el.getAttribute('data-en');
    if(!fr || !en) return;
    el.textContent = (lang === 'en') ? en : fr;
  });
}

/* Attach language button handlers */
langBtns.forEach(btn=>{
  btn.addEventListener('click', e=>{
    const lang = btn.dataset.lang;
    setLanguage(lang);
  })
});
mobileLangBtns.forEach(btn=>{
  btn.addEventListener('click', e=>{
    const lang = btn.dataset.lang;
    setLanguage(lang);
    // close mobile menu for UX
    closeMobileMenu();
  })
});

/* Initialize default language from body attribute or browser */
(function initLang(){
  let preferred = 'fr';
  // If user previously chose a language, persist in localStorage
  try{
    const stored = localStorage.getItem('dtt_lang');
    if(stored) preferred = stored;
  }catch(e){}
  setLanguage(preferred);
})();

/* Persist language changes */
document.addEventListener('click', e=>{
  if(e.target.matches('.lang-btn')){
    try{ localStorage.setItem('dtt_lang', e.target.dataset.lang) }catch(e){}
  }
});

/* Mobile menu controls */
function openMobileMenu(){
  mobileMenu.setAttribute('aria-hidden','false');
  mobileMenu.style.transform = 'translateX(0)';
  hamburger.setAttribute('aria-expanded','true');
  document.body.style.overflow = 'hidden';
}
function closeMobileMenu(){
  mobileMenu.setAttribute('aria-hidden','true');
  mobileMenu.style.transform = 'translateX(120%)';
  hamburger.setAttribute('aria-expanded','false');
  document.body.style.overflow = '';
}
hamburger.addEventListener('click', openMobileMenu);
mobileClose.addEventListener('click', closeMobileMenu);

/* Close mobile menu on outside click */
mobileMenu.addEventListener('click', (e)=>{
  if(e.target === mobileMenu) closeMobileMenu();
});

    // ---------- Small helper functions ----------
    function showToast(message, type='default', duration=4200){
      const t = document.getElementById('toast');
      t.className = 'toast';
      if(type==='success') t.classList.add('success');
      t.textContent = message;
      t.classList.remove('hide');
      if(duration>0){
        setTimeout(()=>{ t.classList.add('hide'); }, duration);
      }
    }

    // ---------- Reveal on scroll ----------
    const reveals = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      })
    },{threshold:0.12});
    reveals.forEach(r=>io.observe(r));

    // ---------- Button anchors ----------
  

    // ---------- Ambassador toggle & form handling ----------
    const ambToggle = document.getElementById('amb-toggle');
    const ambFormWrap = document.getElementById('amb-form');
    const ambCancel = document.getElementById('amb-cancel');
    const ambBtn = document.getElementById('btn-ambassador');

    function openForm(){
      ambFormWrap.classList.add('open');
      ambFormWrap.scrollIntoView({behavior:'smooth',block:'center'});
    }
    function closeForm(){
      ambFormWrap.classList.remove('open');
      // bring hero into view
      window.scrollTo({top:0,behavior:'smooth'});
    }

    [ambToggle, ambBtn].forEach(el=>el.addEventListener('click', openForm));
    ambCancel.addEventListener('click', closeForm);

    // Form validation & simulated submission
    const form = document.getElementById('ambassadorForm');
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      // basic validation: required fields
      const requiredIds = ['fullname','age','city','email','phone','why'];
      const missing = requiredIds.filter(id=>{
        const el = document.getElementById(id);
        if(!el) return false;
        if(el.type==='number') return el.value === '' || isNaN(Number(el.value));
        return !el.value || el.value.trim()==='';
      });
      if(missing.length){
        showToast('Veuillez remplir tous les champs obligatoires ⚠');
        // highlight first missing
        document.getElementById(missing[0]).focus();
        return;
      }

      // Email simple pattern check
      const email = document.getElementById('email').value.trim();
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!re.test(email)){
        showToast('Adresse e-mail invalide ⚠');
        document.getElementById('email').focus();
        return;
      }

      // simulate upload / network
      showToast('Envoi en cours...');
      // disable submit
      form.querySelector('button[type=submit]').disabled = true;
      setTimeout(()=>{
        form.querySelector('button[type=submit]').disabled = false;
        form.reset();
        closeForm();
        showToast('Candidature envoyée avec succès ✅', 'success', 5000);
      },1200);
    });

    // Accessibility: allow Esc to close form
    document.addEventListener('keydown', (e)=>{
      if(e.key === 'Escape' && ambFormWrap.classList.contains('open')) closeForm();
    });

    // Small UX: prevent accidental file upload description in unsupported browsers
    document.getElementById('cv').addEventListener('change', (e)=>{
      const f = e.target.files[0];
      if(f && f.size > 6_000_000){ // 6MB limit demo
        showToast('Le fichier est trop volumineux. Limite 6MB ⚠');
        e.target.value = '';
      }
    });
