document.addEventListener('DOMContentLoaded',function(){
  var toggle=document.querySelector('.nav-toggle');
  var links=document.querySelector('.nav-links');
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
