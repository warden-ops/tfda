/* Comportements repris du modèle Blackhawak (menu mobile, galerie, défilement) */
(function($){'use strict';$(function(){
  $('#main-menu').meanmenu({meanMenuContainer:'.te-mobile-nav-menu',meanScreenWidth:'1199',meanExpand:['<i class="fa-solid fa-plus"></i>']});
  $('.te-mobile-menu-toggle-btn').on('click',function(e){e.preventDefault();$('body').css('overflow','hidden');$('.te-menu-sidebar-area,.te-body-overlay').addClass('active');});
  $('.te-menu-sidebar-close-btn,.te-body-overlay').on('click',function(e){e.preventDefault();$('body').css('overflow','');$('.te-menu-sidebar-area,.te-body-overlay').removeClass('active');});
  if($.fn.magnificPopup){$('.gallery-photo').magnificPopup({type:'image',gallery:{enabled:true},tClose:'Fermer (Échap)',tLoading:'Chargement...',gallery:{enabled:true,tPrev:'Précédente',tNext:'Suivante',tCounter:'%curr% de %total%'}});}
});})(jQuery);
