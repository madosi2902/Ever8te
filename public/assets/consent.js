/* Google Ads (gtag.js) mit Cookie-Einwilligung.
   Das Google-Skript wird erst geladen, wenn der Besucher im Banner zustimmt (DSGVO/TTDSG).
   Ohne Zustimmung geht keine Verbindung zu Google raus. */
(function(){
  var AW='AW-313395165';
  // Conversion-Label für „Klick auf Jetzt kaufen“ (Google Ads → Conversions → Tag einrichten,
  // Teil nach dem Schrägstrich in send_to). Leer = es wird nur das Ereignis begin_checkout gesendet.
  var CLICK_LABEL='';
  var KEY='e8-consent',loaded=false;

  window.dataLayer=window.dataLayer||[];
  function gtag(){dataLayer.push(arguments)}
  window.gtag=gtag;
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});

  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function put(v){try{localStorage.setItem(KEY,v)}catch(e){}}

  function load(){
    if(loaded){return}loaded=true;
    gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
    gtag('js',new Date());
    gtag('config',AW,{linker:{domains:['ever8te.de','the-tennisbase.com']}});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+AW;
    document.head.appendChild(s);
  }

  // Klick auf einen Shop-Link (Jetzt kaufen / In den Warenkorb) als Signal an Google Ads
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href*="the-tennisbase.com"]');
    if(!a||!loaded){return}
    var where=(a.href.match(/utm_content=([^&]+)/)||[])[1]||'link';
    if(CLICK_LABEL){gtag('event','conversion',{send_to:AW+'/'+CLICK_LABEL,value:24.9,currency:'EUR',transport_type:'beacon'})}
    gtag('event','begin_checkout',{currency:'EUR',value:24.9,link_position:where,transport_type:'beacon'});
  },true);

  function banner(){
    var old=document.getElementById('cookiebar');if(old){old.hidden=false;return}
    var d=document.createElement('div');d.id='cookiebar';d.className='cookiebar';
    d.setAttribute('role','dialog');d.setAttribute('aria-label','Cookie-Einstellungen');
    d.innerHTML='<p><strong>Cookies für Werbung?</strong> Mit deiner Zustimmung nutzen wir Google Ads, um zu messen, ob unsere Anzeigen zu Bestellungen führen. Dabei werden Cookies gesetzt und Daten an Google übertragen, auch in die USA. Du kannst die Wahl jederzeit unten unter „Cookie-Einstellungen“ ändern. <a href="/datenschutz#google-ads">Mehr dazu</a></p>'+
      '<div class="cookiebar-btns"><button type="button" class="btn small-btn" data-c="denied"><span>Ablehnen</span></button><button type="button" class="btn small-btn" data-c="granted"><span>Akzeptieren</span></button></div>';
    d.addEventListener('click',function(e){
      var b=e.target.closest('[data-c]');if(!b){return}
      var v=b.getAttribute('data-c'),was=get();put(v);d.hidden=true;
      if(v==='granted'){load()}else if(was==='granted'||loaded){location.reload()}
    });
    document.body.appendChild(d);
  }

  function init(){
    var nav=document.querySelector('footer nav');
    if(nav&&!document.getElementById('cookielink')){
      var l=document.createElement('a');l.href='#';l.id='cookielink';l.textContent='Cookie-Einstellungen';
      l.addEventListener('click',function(e){e.preventDefault();banner()});nav.appendChild(l);
    }
    if(!get()){banner()}
  }

  if(get()==='granted'){load()}
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init)}else{init()}
})();
