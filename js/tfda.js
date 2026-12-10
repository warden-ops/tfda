/* Toujours Frères d'armes - boutique, panier, calendrier, formulaires (statique, sans dépendance) */
(function(){
'use strict';
var C=window.TFDA_CONFIG||{}, PRODS=window.TFDA_PRODUITS||[], CATS=window.TFDA_CATS||[];
var KEY='tfda-panier-v1';
var $=function(s,r){return(r||document).querySelector(s);}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var money=function(n){return n.toLocaleString('fr-CA',{minimumFractionDigits:2,maximumFractionDigits:2})+'\u00a0$';};
var round2=function(n){return Math.round(n*100)/100;};
var byId=function(id){for(var i=0;i<PRODS.length;i++)if(PRODS[i].id===id)return PRODS[i];return null;};
var catName=function(id){for(var i=0;i<CATS.length;i++)if(CATS[i].id===id)return CATS[i].nom;return'';};
var minPrice=function(p){if(!p.tailles||!p.tailles.length)return null;return Math.min.apply(null,p.tailles.map(function(t){return t.p;}));};
var maxPrice=function(p){if(!p.tailles||!p.tailles.length)return null;return Math.max.apply(null,p.tailles.map(function(t){return t.p;}));};
var priceLabel=function(p){if(p.surDemande)return'Prix sur demande';if(p.montantLibre)return'Montant au choix';var a=minPrice(p),b=maxPrice(p);return(a!==b?'À partir de ':'')+money(a);};
function visuel(p,cls){return'<div class="tf-visuel '+(cls||'')+'"><img src="images/tfda/logos/ecusson.webp" alt="" loading="lazy"><span>'+(p.images[0]==='visuel-ecusson'?'Écusson officiel':'Maquette à venir')+'</span></div>';}
function media(p,src,alt,cls){if(!src||src.indexOf('visuel')===0)return visuel(p,cls);return'<img src="'+esc(src)+'" alt="'+esc(alt||p.nom)+'" loading="lazy" class="'+(cls||'')+'">';}

/* ---------- Panier ---------- */
function load(){try{return JSON.parse(localStorage.getItem(KEY))||[];}catch(e){return[];}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}updateCount();}
function count(){return load().reduce(function(s,i){return s+i.qte;},0);}
function updateCount(){var n=count();$$('.tf-cart-count').forEach(function(el){el.textContent=n;el.classList.toggle('is-empty',n===0);});}
function totals(cart,mode){
  var sub=round2(cart.reduce(function(s,i){return s+i.prix*i.qte;},0));
  var taxable=round2(cart.filter(function(i){return i.taxable!==false;}).reduce(function(s,i){return s+i.prix*i.qte;},0));
  var merch=round2(cart.filter(function(i){return i.id!=='contribution';}).reduce(function(s,i){return s+i.prix*i.qte;},0));
  var seuil=C.freeShippingThreshold||50, liv=0, livTxt='';
  if(mode==='cueillette'){livTxt='Gratuite (cueillette)';}
  else if(merch===0){livTxt='Aucune';}
  else if(merch>=seuil){livTxt='Gratuite';}
  else if(typeof C.shippingFlatRate==='number'){liv=C.shippingFlatRate;livTxt=money(liv);}
  else{livTxt='Calculée à la confirmation';}
  var base=taxable+liv, tps=round2(base*(C.taxes?C.taxes.tps:0.05)), tvq=round2(base*(C.taxes?C.taxes.tvq:0.09975));
  return{sub:sub,merch:merch,liv:liv,livTxt:livTxt,tps:tps,tvq:tvq,total:round2(sub+liv+tps+tvq),reste:Math.max(0,round2(seuil-merch)),seuil:seuil};
}
function add(item){var c=load();var k=[item.id,item.couleur,item.taille,item.impression,item.perso,item.prix].join('|');item.key=k;var f=c.filter(function(i){return i.key===k;})[0];if(f)f.qte+=item.qte;else c.push(item);save(c);toast(item);}
function toast(item){var t=$('#tf-toast');if(!t){t=document.createElement('div');t.id='tf-toast';t.className='tf-toast';t.setAttribute('role','status');document.body.appendChild(t);}
  t.innerHTML='<img src="'+esc(item.img&&item.img.indexOf('visuel')!==0?item.img:'images/tfda/logos/ecusson.webp')+'" alt=""><div><strong>Ajouté au panier</strong><span>'+esc(item.nom)+(item.taille?' · '+esc(item.taille):'')+'</span></div><a href="panier.html" class="tf-btn tf-btn-sm">Voir le panier</a>';
  t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show');},4200);}

/* ---------- Cartes produit ---------- */
function card(p){var u='produit.html?p='+p.id;
  return'<div class="tf-card"><a class="tf-card-media" href="'+u+'">'+media(p,p.images[0])+(p.badge?'<span class="tf-badge">'+esc(p.badge)+'</span>':'')+'</a>'+
  '<div class="tf-card-body"><span class="tf-card-cat">'+esc(catName(p.cat))+'</span><h3 class="title"><a href="'+u+'">'+esc(p.nom)+'</a></h3>'+
  '<div class="tf-card-foot"><span class="tf-price">'+priceLabel(p)+'</span><a class="read-btn" href="'+u+'">CHOISIR<i class="fa-solid fa-arrow-right"></i></a></div></div></div>';}
function renderFeatured(){var el=$('#tf-vedettes');if(!el)return;el.innerHTML=(window.TFDA_VEDETTES||[]).map(byId).filter(Boolean).map(card).join('');}
function renderShop(){
  var el=$('#tf-shop');if(!el)return;var bar=$('#tf-filters');var cur=(location.hash||'').replace('#','')||'tous';
  if(!CATS.some(function(c){return c.id===cur;}))cur='tous';
  function draw(){
    bar.innerHTML=CATS.map(function(c){var n=c.id==='tous'?PRODS.length:PRODS.filter(function(p){return p.cat===c.id;}).length;return'<button type="button" class="tf-chip'+(c.id===cur?' active':'')+'" data-cat="'+c.id+'" aria-pressed="'+(c.id===cur)+'">'+esc(c.nom)+' <span>'+n+'</span></button>';}).join('');
    var list=PRODS.filter(function(p){return cur==='tous'||p.cat===cur;});var vis=function(p){return p.images[0].indexOf('visuel')===0?1:0;};list=list.map(function(p,i){return[p,i];}).sort(function(a,b){return vis(a[0])-vis(b[0])||a[1]-b[1];}).map(function(x){return x[0];});
    el.innerHTML=list.map(card).join('');
    var ct=$('#tf-shop-count');if(ct)ct.textContent=list.length+' article'+(list.length>1?'s':'');
  }
  window.addEventListener('hashchange',function(){var h=(location.hash||'').replace('#','')||'tous';if(CATS.some(function(c){return c.id===h;})){cur=h;draw();}});
  bar.addEventListener('click',function(e){var b=e.target.closest('[data-cat]');if(!b)return;cur=b.getAttribute('data-cat');history.replaceState(null,'',cur==='tous'?location.pathname:'#'+cur);draw();});
  draw();
}

/* ---------- Fiche produit ---------- */
function renderProduct(){
  var el=$('#tf-produit');if(!el)return;
  var id=new URLSearchParams(location.search).get('p');var p=byId(id)||PRODS[0];
  document.title=p.nom+' | Boutique Toujours Frères d\u2019armes';
  var bc=$('#tf-bc-produit');if(bc)bc.textContent=p.nom;var ph=$('#tf-page-title');if(ph)ph.textContent=p.nom;
  var st={couleur:p.couleurs?p.couleurs[0].nom:'',taille:p.tailles.length===1?p.tailles[0].t:'',impression:p.impression?'Standard':'',qte:1,img:p.images[0]};
  var imgs=p.images.slice();
  var html='<div class="tf-pp"><div class="tf-pp-gallery"><div class="tf-pp-main" id="tf-pp-main">'+media(p,imgs[0],p.nom)+'</div>'+
   (imgs.length>1?'<div class="tf-pp-thumbs">'+imgs.map(function(s,i){return'<button type="button" class="tf-thumb'+(i===0?' active':'')+'" data-src="'+esc(s)+'" aria-label="Image '+(i+1)+'">'+media(p,s,'')+'</button>';}).join('')+'</div>':'')+
   (p.photoExemple?'<p class="tf-small">Photo : exemple d\u2019impression standard.</p>':'')+'</div>'+
   '<div class="tf-pp-info"><span class="tf-eyebrow">'+esc(catName(p.cat))+'</span><h1 class="tf-pp-title">'+esc(p.nom)+'</h1>'+
   '<div class="tf-pp-price" id="tf-pp-price">'+priceLabel(p)+'</div><p class="tf-pp-desc">'+esc(p.desc)+'</p>';
  if(p.couleurs){html+='<fieldset class="tf-opt"><legend>Couleur : <strong id="tf-c-lbl">'+esc(st.couleur)+'</strong></legend><div class="tf-chips">'+p.couleurs.map(function(c,i){return'<button type="button" class="tf-chip'+(i===0?' active':'')+'" data-couleur="'+esc(c.nom)+'"'+(c.img?' data-img="'+esc(c.img)+'"':'')+'>'+esc(c.nom)+'</button>';}).join('')+'</div></fieldset>';}
  else if(p.couleurLibre){html+='<div class="tf-opt"><label for="tf-c-libre">Couleur'+(p.couleurLibre==='confirmer'?' (confirmée avec l\u2019équipe)':' (voir la palette dans les photos)')+'</label><input id="tf-c-libre" class="tf-input" type="text" placeholder="'+(p.couleurLibre==='confirmer'?'Couleur souhaitée, à confirmer':'Ex. : Military Green')+'" maxlength="60"></div>';}
  if(p.tailles.length>1){html+='<fieldset class="tf-opt"><legend>Grandeur : <strong id="tf-t-lbl">à choisir</strong></legend><div class="tf-chips">'+p.tailles.map(function(t){return'<button type="button" class="tf-chip tf-chip-size" data-taille="'+esc(t.t)+'">'+esc(t.t)+'</button>';}).join('')+'</div><p class="tf-small" id="tf-t-note"></p></fieldset>';}
  if(p.impression){html+='<fieldset class="tf-opt"><legend>Impression</legend><div class="tf-print">'+
    '<label class="tf-print-opt active"><input type="radio" name="imp" value="Standard" checked><img src="images/tfda/produits/tshirt-cc-noir-avant-dos.webp" alt=""><span><strong>Standard</strong>« I got your 6 » à l\u2019avant + écusson au dos</span></label>'+
    '<label class="tf-print-opt"><input type="radio" name="imp" value="Brothers"><img src="images/tfda/produits/option-brothers.webp" alt=""><span><strong>« Brothers »</strong>« brothers » sur la manche droite, sans écusson au dos</span></label></div></fieldset>';}
  if(p.perso){html+='<div class="tf-opt"><label for="tf-perso">'+esc(p.perso)+'</label><input id="tf-perso" class="tf-input" type="text" maxlength="30" placeholder="Ex. : Marc"></div>';}
  if(p.montantLibre){html+='<div class="tf-opt"><label for="tf-montant">Montant de la contribution ($)</label><div class="tf-chips" id="tf-montants">'+[10,25,50,100].map(function(m){return'<button type="button" class="tf-chip" data-m="'+m+'">'+m+'\u00a0$</button>';}).join('')+'</div><input id="tf-montant" class="tf-input" type="number" min="1" step="1" placeholder="Autre montant"></div>';}
  if(p.surDemande){html+='<a class="te-theme-btn" href="contact.html?sujet='+encodeURIComponent('Prix : '+p.nom)+'#formulaire">Demander un prix <i class="fa-solid fa-arrow-right"></i></a>';}
  else{html+='<div class="tf-buy"><div class="tf-qty"><button type="button" data-q="-1" aria-label="Diminuer">−</button><input id="tf-qte" type="number" min="1" max="99" value="1" aria-label="Quantité"><button type="button" data-q="1" aria-label="Augmenter">+</button></div><button type="button" class="te-theme-btn" id="tf-add">Ajouter au panier <i class="fa-solid fa-bag-shopping"></i></button></div><p class="tf-error" id="tf-err" role="alert"></p>';}
  html+='<ul class="tf-perks"><li><i class="fa-solid fa-truck-fast"></i>Livraison gratuite dès '+(C.freeShippingThreshold||50)+'\u00a0$</li><li><i class="fa-solid fa-location-dot"></i>Imprimé au Québec</li><li><i class="fa-solid fa-clock"></i>Environ 4 jours ouvrables de production après le paiement</li><li><i class="fa-solid fa-receipt"></i>Prix avant taxes (TPS et TVQ en sus)</li></ul></div></div>';
  el.innerHTML=html;
  var main=$('#tf-pp-main');
  function setImg(s){main.innerHTML=media(p,s,p.nom);st.img=s;$$('.tf-thumb',el).forEach(function(t){t.classList.toggle('active',t.getAttribute('data-src')===s);});}
  el.addEventListener('click',function(e){
    var t=e.target.closest('.tf-thumb');if(t){setImg(t.getAttribute('data-src'));return;}
    var c=e.target.closest('[data-couleur]');if(c){$$('[data-couleur]',el).forEach(function(b){b.classList.remove('active');});c.classList.add('active');st.couleur=c.getAttribute('data-couleur');$('#tf-c-lbl').textContent=st.couleur;if(c.getAttribute('data-img'))setImg(c.getAttribute('data-img'));return;}
    var s=e.target.closest('[data-taille]');if(s){$$('[data-taille]',el).forEach(function(b){b.classList.remove('active');});s.classList.add('active');st.taille=s.getAttribute('data-taille');$('#tf-t-lbl').textContent=st.taille;var tt=p.tailles.filter(function(x){return x.t===st.taille;})[0];$('#tf-pp-price').textContent=money(tt.p);$('#tf-t-note').textContent=tt.note||'';$('#tf-err').textContent='';return;}
    var m=e.target.closest('[data-m]');if(m){$$('[data-m]',el).forEach(function(b){b.classList.remove('active');});m.classList.add('active');$('#tf-montant').value=m.getAttribute('data-m');return;}
    var q=e.target.closest('[data-q]');if(q){var i=$('#tf-qte');i.value=Math.max(1,Math.min(99,(parseInt(i.value,10)||1)+parseInt(q.getAttribute('data-q'),10)));return;}
  });
  el.addEventListener('change',function(e){if(e.target.name==='imp'){st.impression=e.target.value;$$('.tf-print-opt',el).forEach(function(l){l.classList.toggle('active',l.querySelector('input').checked);});}});
  var addb=$('#tf-add');if(addb)addb.addEventListener('click',function(){
    var err=$('#tf-err');var prix;
    if(p.montantLibre){prix=parseFloat($('#tf-montant').value);if(!(prix>=1)){err.textContent='Choisissez un montant.';return;}}
    else{if(!st.taille){err.textContent='Choisissez une grandeur.';return;}prix=p.tailles.filter(function(x){return x.t===st.taille;})[0].p;}
    var couleur=st.couleur;var cl=$('#tf-c-libre');if(cl)couleur=cl.value.trim()||(p.couleurLibre==='confirmer'?'À confirmer':'À préciser');
    var perso=$('#tf-perso')?$('#tf-perso').value.trim():'';if(p.perso&&!perso){err.textContent='Indiquez le nom à imprimer.';return;}
    err.textContent='';
    add({id:p.id,nom:p.nom,img:st.img&&st.img.indexOf('palette')<0?st.img:p.images[0],couleur:couleur,taille:p.montantLibre?'':st.taille,impression:st.impression,perso:perso,qte:Math.max(1,parseInt($('#tf-qte').value,10)||1),prix:prix,taxable:!p.montantLibre});
  });
  var rel=$('#tf-related');if(rel){rel.innerHTML=PRODS.filter(function(x){return x.id!==p.id&&x.cat===p.cat;}).concat(PRODS.filter(function(x){return x.cat!==p.cat&&x.id!==p.id;})).slice(0,4).map(card).join('');}
}

/* ---------- Résumé / panier ---------- */
function lineHtml(i,editable){
  var opts=[i.couleur,i.taille,i.impression?'Impression '+i.impression.toLowerCase():'',i.perso?'Nom : '+i.perso:''].filter(Boolean).map(esc).join(' · ');
  return'<div class="tf-line" data-key="'+esc(i.key)+'"><div class="tf-line-img">'+(i.img&&i.img.indexOf('visuel')!==0?'<img src="'+esc(i.img)+'" alt="">':'<img src="images/tfda/logos/ecusson.webp" alt="" class="is-logo">')+'</div>'+
  '<div class="tf-line-info"><a href="produit.html?p='+esc(i.id)+'">'+esc(i.nom)+'</a><span>'+opts+'</span>'+
  (editable?'<div class="tf-line-actions"><div class="tf-qty tf-qty-sm"><button type="button" data-lq="-1" aria-label="Diminuer">−</button><input type="number" value="'+i.qte+'" min="1" max="99" aria-label="Quantité" data-lqi><button type="button" data-lq="1" aria-label="Augmenter">+</button></div><button type="button" class="tf-link" data-rm>Retirer</button></div>':'<span>Quantité : '+i.qte+'</span>')+
  '</div><div class="tf-line-price">'+money(i.prix*i.qte)+'</div></div>';}
function totalsHtml(t){
  return'<dl class="tf-totals"><div><dt>Sous-total</dt><dd>'+money(t.sub)+'</dd></div><div><dt>Livraison</dt><dd>'+esc(t.livTxt)+'</dd></div><div><dt>TPS (5 %)</dt><dd>'+money(t.tps)+'</dd></div><div><dt>TVQ (9,975 %)</dt><dd>'+money(t.tvq)+'</dd></div><div class="tf-total"><dt>Total</dt><dd>'+money(t.total)+'</dd></div></dl>';}
function shipBar(t){if(t.merch===0)return'';var pct=Math.min(100,Math.round(t.merch/t.seuil*100));
  return'<div class="tf-ship"><p>'+(t.reste>0?'Plus que <strong>'+money(t.reste)+'</strong> pour la livraison gratuite.':'<strong>Livraison gratuite</strong> débloquée.')+'</p><div class="tf-ship-bar"><span style="width:'+pct+'%"></span></div></div>';}
function renderCart(){
  var el=$('#tf-panier');if(!el)return;
  function draw(){var c=load();
    if(!c.length){el.innerHTML='<div class="tf-empty"><img src="images/tfda/logos/ecusson.webp" alt=""><h2>Votre panier est vide</h2><p>Découvrez la collection de la fraternité.</p><a class="te-theme-btn" href="boutique.html">Voir la boutique <i class="fa-solid fa-arrow-right"></i></a></div>';return;}
    var t=totals(c,'livraison');
    el.innerHTML='<div class="tf-cart"><div class="tf-cart-lines"><h2 class="tf-h3">'+count()+' article'+(count()>1?'s':'')+'</h2>'+c.map(function(i){return lineHtml(i,true);}).join('')+'<a class="tf-link" href="boutique.html"><i class="fa-solid fa-arrow-left"></i> Continuer mes achats</a></div>'+
    '<aside class="tf-summary"><h2 class="tf-h3">Résumé</h2>'+shipBar(t)+totalsHtml(t)+'<a class="te-theme-btn w-100" href="paiement.html">Passer à la caisse <i class="fa-solid fa-lock"></i></a><p class="tf-small">Les taxes sont calculées sur le sous-total. Cueillette possible à Saint-Raymond.</p></aside></div>';}
  el.addEventListener('click',function(e){var line=e.target.closest('.tf-line');if(!line)return;var k=line.getAttribute('data-key');var c=load();var it=c.filter(function(i){return i.key===k;})[0];if(!it)return;
    if(e.target.closest('[data-rm]')){c=c.filter(function(i){return i.key!==k;});}
    else if(e.target.closest('[data-lq]')){it.qte=Math.max(1,Math.min(99,it.qte+parseInt(e.target.closest('[data-lq]').getAttribute('data-lq'),10)));}
    else return;save(c);draw();});
  el.addEventListener('change',function(e){if(!e.target.hasAttribute('data-lqi'))return;var k=e.target.closest('.tf-line').getAttribute('data-key');var c=load();c.forEach(function(i){if(i.key===k)i.qte=Math.max(1,Math.min(99,parseInt(e.target.value,10)||1));});save(c);draw();});
  draw();
}

/* ---------- Caisse (checkout) ---------- */
function renderCheckout(){
  var el=$('#tf-checkout');if(!el)return;var c=load();
  if(!c.length){el.innerHTML='<div class="tf-empty"><img src="images/tfda/logos/ecusson.webp" alt=""><h2>Votre panier est vide</h2><a class="te-theme-btn" href="boutique.html">Voir la boutique</a></div>';return;}
  var form=$('#tf-checkout-form'), sum=$('#tf-checkout-summary');
  function mode(){var r=form.querySelector('input[name=mode]:checked');return r?r.value:'livraison';}
  function draw(){var t=totals(c,mode());sum.innerHTML='<h2 class="tf-h3">Votre commande</h2>'+c.map(function(i){return lineHtml(i,false);}).join('')+(mode()==='livraison'?shipBar(t):'')+totalsHtml(t);
    $('#tf-adresse').hidden=mode()!=='livraison';$$('#tf-adresse input,#tf-adresse select').forEach(function(i){i.required=mode()==='livraison'&&!i.hasAttribute('data-optional');});}
  form.addEventListener('change',draw);draw();
  form.addEventListener('submit',function(e){e.preventDefault();var out=$('#tf-checkout-msg');
    if(!form.checkValidity()){form.reportValidity();return;}
    var data={};new FormData(form).forEach(function(v,k){data[k]=v;});
    var t=totals(c,mode());var order={source:'toujoursfreresdarmes.ca',locationId:C.ghlLocationId||'',client:data,lignes:c,totaux:t,date:new Date().toISOString()};
    var url=C.checkoutUrl||'';
    if(!url&&c.length===1&&C.paymentLinks&&C.paymentLinks[c[0].id])url=C.paymentLinks[c[0].id];
    if(!url){
      out.hidden=false;
      var body='Bonjour,%0D%0A%0D%0AJe souhaite commander :%0D%0A'+c.map(function(i){return encodeURIComponent('- '+i.qte+' x '+i.nom+' ('+[i.couleur,i.taille,i.impression,i.perso].filter(Boolean).join(', ')+') : '+money(i.prix*i.qte));}).join('%0D%0A')+'%0D%0A%0D%0A'+encodeURIComponent('Total estimé : '+money(t.total)+' ('+t.livTxt+')')+'%0D%0A'+encodeURIComponent('Nom : '+(data.prenom||'')+' '+(data.nom||'')+' | Tél. : '+(data.telephone||''));
      out.innerHTML='<i class="fa-solid fa-circle-info"></i><div><strong>Le paiement en ligne sera activé sous peu.</strong><p>Votre commande n\u2019a pas été envoyée et aucun paiement n\u2019a été fait. En attendant, vous pouvez nous transmettre votre commande par courriel : nous vous enverrons une facture.</p><a class="tf-btn tf-btn-sm" href="mailto:'+esc(C.contact&&C.contact.email||'')+'?subject='+encodeURIComponent('Commande boutique Toujours Frères d\u2019armes')+'&body='+body+'">Envoyer ma commande par courriel</a></div>';
      out.scrollIntoView({behavior:'smooth',block:'center'});return;}
    var go=function(){location.href=url+(url.indexOf('?')<0?'?':'&')+'email='+encodeURIComponent(data.courriel||'')+'&name='+encodeURIComponent((data.prenom||'')+' '+(data.nom||''));};
    if(C.orderEndpoint){fetch(C.orderEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)}).then(go,go);}else go();
  });
}

/* ---------- Calendrier des événements ---------- */
var EVENTS=window.TFDA_EVENEMENTS||[];
function renderCalendar(){
  var el=$('#tf-cal');if(!el)return;var mois=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  var now=new Date(), y=now.getFullYear(), m=now.getMonth();
  function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function draw(){
    var first=new Date(y,m,1), start=(first.getDay()+6)%7, days=new Date(y,m+1,0).getDate(), today=iso(now);
    var h='<div class="tf-cal-head"><button type="button" class="tf-cal-nav" data-d="-1" aria-label="Mois précédent"><i class="fa-solid fa-chevron-left"></i></button><h3>'+mois[m]+' '+y+'</h3><button type="button" class="tf-cal-nav" data-d="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button></div><div class="tf-cal-grid">'+['lun','mar','mer','jeu','ven','sam','dim'].map(function(d){return'<span class="tf-cal-dow">'+d+'</span>';}).join('');
    for(var i=0;i<start;i++)h+='<span class="tf-cal-day is-out"></span>';
    var found=[];
    for(var d=1;d<=days;d++){var k=iso(new Date(y,m,d));var ev=EVENTS.filter(function(e){return e.date===k;});found=found.concat(ev);
      h+='<span class="tf-cal-day'+(k===today?' is-today':'')+(ev.length?' has-event':'')+'"'+(ev.length?' title="'+esc(ev[0].titre)+'"':'')+'><b>'+d+'</b>'+(ev.length?'<i>'+esc(ev[0].court||ev[0].titre)+'</i>':'')+'</span>';}
    h+='</div><p class="tf-cal-foot">'+(found.length?found.length+' événement'+(found.length>1?'s':'')+' ce mois-ci.':'Aucun événement publié pour ce mois. Les prochaines dates seront annoncées ici et dans le groupe Facebook.')+'</p>';
    el.innerHTML=h;}
  el.addEventListener('click',function(e){var b=e.target.closest('[data-d]');if(!b)return;m+=parseInt(b.getAttribute('data-d'),10);if(m<0){m=11;y--;}if(m>11){m=0;y++;}draw();});
  draw();
  var up=$('#tf-upcoming');if(up){var t=iso(now);var list=EVENTS.filter(function(e){return e.date>=t;});up.innerHTML=list.length?list.map(evCard).join(''):'<div class="tf-note-card"><i class="fa-regular fa-calendar"></i><div><strong>Les dates 2027 s\u2019en viennent.</strong><p>Inscrivez-vous à l\u2019infolettre ou joignez le groupe Facebook pour être avisé en premier.</p></div></div>';}
}
function renderPast(){var past=$('#tf-past');if(!past)return;var n=new Date();var t2=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');past.innerHTML=EVENTS.filter(function(e){return e.date<t2;}).map(evCard).join('');}
function evCard(e){var pos=e.pos?' style="object-position:'+e.pos+'"':'';var d=new Date(e.date+'T12:00:00');var mo=['janv.','févr.','mars','avril','mai','juin','juil.','août','sept.','oct.','nov.','déc.'][d.getMonth()];
  return'<article class="tf-ev"><div class="tf-ev-img">'+(e.img?'<img src="'+esc(e.img)+'" alt="" loading="lazy"'+pos+'>':'')+'<div class="tf-ev-date"><b>'+d.getDate()+'</b><span>'+mo+' '+d.getFullYear()+'</span></div></div><div class="tf-ev-body"><span class="tf-eyebrow">'+esc(e.type)+'</span><h3>'+esc(e.titre)+'</h3><p>'+esc(e.desc)+'</p>'+(e.lien?'<a class="tf-link" href="'+esc(e.lien)+'">'+esc(e.lienTxt||'En savoir plus')+' <i class="fa-solid fa-arrow-right"></i></a>':'')+'</div></article>';}

/* ---------- Formulaires (contact, infolettre) ---------- */
function initForms(){
  $$('form[data-tfda-form]').forEach(function(f){
    f.addEventListener('submit',function(e){e.preventDefault();var kind=f.getAttribute('data-tfda-form');var msg=f.querySelector('.tf-form-msg');
      if(!f.checkValidity()){f.reportValidity();return;}
      var cfg=(C.forms&&C.forms[kind])||{};var data={};new FormData(f).forEach(function(v,k){data[k]=v;});data.formulaire=kind;data.locationId=C.ghlLocationId||'';data.page=location.pathname;
      if(!cfg.endpoint){msg.className='tf-form-msg is-info';msg.innerHTML=kind==='newsletter'?'L\u2019inscription en ligne sera activée sous peu. Rien n\u2019a été envoyé.':'Le formulaire sera relié sous peu : rien n\u2019a été envoyé. Écrivez-nous à <a href="mailto:'+esc(C.contact.email)+'">'+esc(C.contact.email)+'</a>.';return;}
      var btn=f.querySelector('[type=submit]');btn.disabled=true;
      fetch(cfg.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){if(!r.ok)throw 0;msg.className='tf-form-msg is-ok';msg.textContent=kind==='newsletter'?'Merci! Vous êtes inscrit à l\u2019infolettre.':'Merci! Votre message a été transmis.';f.reset();})
      .catch(function(){msg.className='tf-form-msg is-err';msg.innerHTML='L\u2019envoi n\u2019a pas fonctionné. Écrivez-nous à <a href="mailto:'+esc(C.contact.email)+'">'+esc(C.contact.email)+'</a>.';}).then(function(){btn.disabled=false;});
    });});
  var sj=new URLSearchParams(location.search).get('sujet');var si=$('#c-sujet');if(sj&&si)si.value=sj;
}

/* ---------- Témoins (Loi 25) ---------- */
function initConsent(){
  var K='tfda-temoins';var b=$('#tf-consent');if(!b)return;
  function show(){b.hidden=false;requestAnimationFrame(function(){b.classList.add('show');});}
  if(!localStorage.getItem(K))setTimeout(show,600);
  b.addEventListener('click',function(e){var v=e.target.getAttribute('data-consent');if(!v)return;localStorage.setItem(K,v);b.classList.remove('show');setTimeout(function(){b.hidden=true;},300);
    /* Aucun script non essentiel n'est chargé tant que v !== 'accepte'. Brancher ici GA4 / pixel une fois les identifiants fournis. */});
  $$('[data-manage-consent]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();show();});});
}

/* ---------- Galerie (filtre) + révélations ---------- */
function initGallery(){var bar=$('#tf-gal-filters');if(!bar)return;bar.addEventListener('click',function(e){var b=e.target.closest('[data-f]');if(!b)return;var f=b.getAttribute('data-f');$$('[data-f]',bar).forEach(function(x){x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b);});$$('.tf-gal-item').forEach(function(it){it.hidden=!(f==='tous'||it.getAttribute('data-type')===f);});});}
function initReveal(){var els=$$('.tf-reveal');if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(function(e){e.classList.add('in');});return;}
  document.documentElement.classList.add('tf-js');var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{rootMargin:'0px 0px -8% 0px'});els.forEach(function(e){io.observe(e);});}

document.addEventListener('DOMContentLoaded',function(){updateCount();renderFeatured();renderShop();renderProduct();renderCart();renderCheckout();renderCalendar();renderPast();initForms();initConsent();initGallery();initReveal();
  $$('[data-year]').forEach(function(e){e.textContent=new Date().getFullYear();});});
window.addEventListener('storage',updateCount);
})();
