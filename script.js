document.addEventListener('DOMContentLoaded',function(){
  if('serviceWorker' in navigator){
    var inEmpire = location.pathname.indexOf('/empire/') !== -1;
    var swPath = inEmpire ? '../sw.js' : 'sw.js';
    var swScope = inEmpire ? '../' : './';
    navigator.serviceWorker.register(swPath, { scope: swScope }).catch(function(){});
  }

  var root=document.documentElement;
  var themeBtn=document.getElementById('themeToggle');
  var themeIcon=themeBtn?themeBtn.querySelector('.theme-icon'):null;

  function isDark(){ return root.getAttribute('data-theme')==='dark'; }
  function syncThemeControl(){
    if(!themeBtn) return;
    var dark=isDark();
    if(themeIcon){ themeIcon.textContent=dark?'\u2600':'\u263D'; }
    themeBtn.setAttribute('aria-label', dark?'Switch to light theme':'Switch to dark theme');
  }
  syncThemeControl();
  if(themeBtn){
    themeBtn.addEventListener('click',function(){
      var next=isDark()?'light':'dark';
      root.setAttribute('data-theme',next);
      try{ localStorage.setItem('mukisa-theme',next); }catch(e){}
      syncThemeControl();
    });
  }

  var toggle=document.querySelector('.nav-toggle');
  var links=document.querySelector('.nav-links');

  var rankTabBtns = document.querySelectorAll('.rank-tab-btn');
  if (rankTabBtns.length) {
    rankTabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-rank-tab');
        document.querySelectorAll('.rank-tab-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        document.querySelectorAll('.rank-tab-panel').forEach(function (p) {
          p.classList.toggle('active', p.id === 'rank-panel-' + tab);
        });
      });
    });
  }
  if(toggle&&links){
    toggle.addEventListener('click',function(){
      links.classList.toggle('open');
      toggle.textContent=links.classList.contains('open')?'✕':'☰';
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){ links.classList.remove('open'); toggle.textContent='☰'; });
    });
  }

  if('IntersectionObserver' in window){
    var els=document.querySelectorAll('.reveal');
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    },{threshold:0.12});
    els.forEach(function(el){ io.observe(el); });
  }
});
