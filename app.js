const el=id=>document.getElementById(id);
el('direct').href=GAS_URL;
const app=el('app'), install=el('install');
let promptEvent, timer, started=false;
const standalone=matchMedia('(display-mode: standalone)');
function installed(){install.hidden=standalone.matches||!!navigator.standalone}
installed();
standalone.addEventListener?.('change',installed);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e});
window.addEventListener('appinstalled',()=>{install.hidden=true;promptEvent=null});
install.onclick=async()=>{
  if(promptEvent){
    const event=promptEvent;promptEvent=null;
    try{await event.prompt();return}catch(e){}
  }
  el('guide').showModal();
};
function notice(text){el('hint').textContent=text;el('hint').hidden=!text}
function launch(){
  if(!navigator.onLine || document.documentElement.hasAttribute('data-cached')){
    document.documentElement.removeAttribute('data-cached');
    el('statusText').textContent='Tiada sambungan internet. Sambung semula untuk membuka penjana dan menyimpan RPH.';
    el('retry').hidden=false;
    return;
  }
  started=true;
  el('retry').hidden=true;
  el('statusText').textContent='Membuka penjana…';
  app.onload=()=>{clearTimeout(timer);el('panel').hidden=true};
  timer=setTimeout(()=>{
    el('statusText').textContent='Penjana lambat dimuatkan. Cuba lagi atau tekan Buka di Google untuk log masuk.';
    el('retry').hidden=false;
  },15000);
  app.src=el('direct').href;
  app.hidden=false;
}
el('retry').onclick=launch;
window.addEventListener('offline',()=>notice('Tiada internet. Semak sambungan sebelum menjana RPH.'));
window.addEventListener('online',()=>{notice('');if(!started)launch()});
if('serviceWorker' in navigator && isSecureContext){
  navigator.serviceWorker.register('./sw.js').catch(()=>{
    el('support').textContent='Mod luar talian tidak tersedia. Semak fail sw.js dan sambungan HTTPS.';
  });
}else el('support').textContent='Gunakan pautan HTTPS dalam pelayar yang menyokong PWA.';
launch();
