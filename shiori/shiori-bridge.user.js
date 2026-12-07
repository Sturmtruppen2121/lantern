// ==UserScript==
// @name         Shiori helper
// @namespace    shiori
// @version      1.0
// @description  Lets the Shiori reader fetch nhentai and E-Hentai pages from your own browser.
// @match        https://sturmtruppen2121.github.io/shiori/*
// @match        https://sturmtruppen2121.github.io/lantern/shiori/*
// @run-at       document-start
// @grant        GM.xmlHttpRequest
// @grant        GM_xmlhttpRequest
// @connect      nhentai.net
// @connect      e-hentai.org
// @connect      api.e-hentai.org
// @noframes
// ==/UserScript==
(function(){
  'use strict';
  // Only these hosts may be fetched, whatever the page asks for.
  var ALLOW=/^https:\/\/((www\.)?nhentai\.net|e-hentai\.org|api\.e-hentai\.org)\//;
  var xhr=(typeof GM!=='undefined'&&GM.xmlHttpRequest)?GM.xmlHttpRequest.bind(GM):(typeof GM_xmlhttpRequest!=='undefined'?GM_xmlhttpRequest:null);
  if(!xhr)return;
  function reply(d){document.dispatchEvent(new CustomEvent('shiori-res',{detail:JSON.stringify(d)}))}
  document.addEventListener('shiori-req',function(e){
    var r;try{r=JSON.parse(e.detail)}catch(_){return}
    if(!r||!ALLOW.test(String(r.url))){reply({id:r&&r.id,error:'That address is not allowed.'});return}
    var h=r.headers||{};
    xhr({method:r.method==='POST'?'POST':'GET',url:r.url,data:r.body||undefined,headers:h,timeout:25000,
      onload:function(x){reply({id:r.id,status:x.status,text:x.responseText})},
      onerror:function(){reply({id:r.id,error:'The site could not be reached.'})},
      ontimeout:function(){reply({id:r.id,error:'The site took too long to answer.'})}});
  });
  document.documentElement.dataset.shioriBridge='1';
  document.dispatchEvent(new CustomEvent('shiori-ready'));
})();
