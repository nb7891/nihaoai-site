(function(){
  'use strict';
  // 留言板存储（匿名可读写）
  var API = 'https://api.restful-api.dev/objects/ff808181a2289a8e01a26847f8f74dec';
  var listEl = document.getElementById('gbList');
  var form = document.getElementById('gbForm');
  var nameEl = document.getElementById('gbName');
  var textEl = document.getElementById('gbText');
  var hintEl = document.getElementById('gbHint');

  function esc(s){
    return String(s==null?'':s).replace(/[&<>"']/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function today(){
    var d=new Date(), p=function(n){return n<10?'0'+n:''+n;};
    return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  }
  function load(){
    listEl.innerHTML = '<div class="gb-loading">加载留言中…</div>';
    fetch(API, {cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(d){
        var msgs = (d.data && Array.isArray(d.data.messages)) ? d.data.messages : [];
        render(msgs);
      })
      .catch(function(){
        listEl.innerHTML = '<div class="gb-empty">留言暂时无法加载，请稍后刷新重试。</div>';
      });
  }
  function render(msgs){
    if(!msgs.length){ listEl.innerHTML='<div class="gb-empty">还没有留言，来当第一个吧～</div>'; return; }
    listEl.innerHTML='';
    msgs.slice().reverse().forEach(function(m){
      var item=document.createElement('div'); item.className='gb-item';
      var who = m.name || '匿名访客';
      item.innerHTML =
        '<div class="gb-item-head">'+
          '<div class="gb-item-name"><span class="gb-avatar">'+esc(who.charAt(0))+'</span>'+esc(who)+'</div>'+
          '<span class="gb-item-time">'+esc(m.time||'')+'</span>'+
        '</div>'+
        '<div class="gb-item-text">'+esc(m.text)+'</div>';
      listEl.appendChild(item);
    });
  }
  function submit(e){
    e.preventDefault();
    var text = textEl.value.trim();
    if(!text){ hintEl.textContent='请先写下留言内容'; textEl.focus(); return; }
    var name = nameEl.value.trim() || '匿名访客';
    var btn = form.querySelector('button[type=submit]');
    btn.disabled=true; hintEl.textContent='正在发表…';

    // 读-改-写
    fetch(API, {cache:'no-store'})
      .then(function(r){return r.json();})
      .then(function(d){
        var msgs = (d.data && Array.isArray(d.data.messages)) ? d.data.messages : [];
        msgs.push({name:name, text:text, time:today()});
        if(msgs.length>100) msgs = msgs.slice(-100); // 保留最近100条
        return fetch(API, {
          method:'PUT',
          headers:{'Content-Type':'application/json'},
          body: JSON.stringify({name:'nihaoai-guestbook', data:{messages:msgs}})
        });
      })
      .then(function(){ textEl.value=''; hintEl.textContent='最多 200 字 · 请勿发布违规内容'; btn.disabled=false; load(); })
      .catch(function(){ hintEl.textContent='发表失败，请稍后重试'; btn.disabled=false; });
  }
  form.addEventListener('submit', submit);
  load();
})();
