// Haramaya Lounges — University Lounges SRS build (FR-01..FR-41).
// Static PWA + localStorage demo database on one device. Sample data is labelled sample.
(function () {
"use strict";
var STORE_KEY = "haramaya-lounges-v2";
var app = document.getElementById("app");
var ui = { search:"", filter:"all", sort:"rating", compare:[], menuTab:"All",
  offerFilter:"all", userLocation:null, routeLoungeId:null, flash:"", flashType:"success" };
var mapObj = null, markers = {}, routeLine = null, userMarker = null, installPrompt = null;

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function uid(p){return p+"-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);}
function money(n){return Number(n||0).toLocaleString("en-US",{maximumFractionDigits:2})+" ETB";}
function fmtDate(iso){if(!iso)return"—";var d=new Date(iso);return isNaN(d)?String(iso):d.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});}
function fmtDateTime(iso){if(!iso)return"—";var d=new Date(iso);return isNaN(d)?String(iso):d.toLocaleString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit"});}
function addDays(base,days){var d=new Date(base);d.setDate(d.getDate()+days);return d.toISOString();}
function addMonths(base,months){var d=new Date(base);d.setMonth(d.getMonth()+months);return d.toISOString();}
function todayKey(){return new Date().toISOString().slice(0,10);}
function toast(msg){var t=document.getElementById("toast");t.textContent=msg;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(function(){t.hidden=true;},3400);}
function flash(msg,type){ui.flash=msg;ui.flashType=type||"success";}
function flashHtml(){if(!ui.flash)return"";var h='<p class="'+(ui.flashType==="error"?"error":"success")+'">'+esc(ui.flash)+"</p>";ui.flash="";return h;}

/* ---------- password hashing: SHA-256 + salt, never plain text (NFR-05) ---------- */
function fallbackHash(str){var h1=0xdeadbeef,h2=0x41c6ce57;for(var i=0;i<str.length;i++){var ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return"fallback-"+(h2>>>0).toString(16)+(h1>>>0).toString(16);}
function hashPassword(password,salt){
  var text=salt+"::"+password;
  if(window.crypto&&crypto.subtle&&window.TextEncoder){
    return crypto.subtle.digest("SHA-256",new TextEncoder().encode(text)).then(function(buf){
      return "sha256-"+Array.prototype.map.call(new Uint8Array(buf),function(b){return b.toString(16).padStart(2,"0");}).join("");
    }).catch(function(){return fallbackHash(text);});
  }
  return Promise.resolve(fallbackHash(text));
}
function newSalt(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36);}

/* ---------- store ---------- */
function seedState(){
  var now=new Date();
  return {
    version:2, sessionUserId:null, favorites:[], resetCodes:{}, topupRequests:[],
    users:[], // demo users are added with hashed passwords at first start
    lounges:JSON.parse(JSON.stringify(window.SEED_LOUNGES)),
    offers:window.SEED_OFFERS.map(function(o){return{id:o.id,loungeId:o.loungeId,type:o.type,text:o.text,
      startDate:addDays(now,o.startOffsetDays),endDate:addDays(now,o.endOffsetDays)};}),
    contractOffers:JSON.parse(JSON.stringify(window.SEED_CONTRACT_OFFERS)),
    ratings:JSON.parse(JSON.stringify(window.SEED_RATINGS)),
    contracts:[], transactions:[]
  };
}
var DB=null;
function save(){try{localStorage.setItem(STORE_KEY,JSON.stringify(DB));}catch(e){}}
function load(){
  try{var raw=localStorage.getItem(STORE_KEY);if(raw){DB=JSON.parse(raw);if(DB&&DB.version===2)return;}}catch(e){}
  DB=seedState();save();
}
function demoUsers(){
  return [
    {id:"user-demo",name:"Demo Customer (sample)",contact:"demo@sample.et",password:"demo1234",role:"customer",status:"active"},
    {id:"user-owner",name:"Buna Corner Owner (sample)",contact:"owner@sample.et",password:"owner1234",role:"owner",status:"active"},
    {id:"user-admin",name:"Admin (sample)",contact:"admin@sample.et",password:"admin1234",role:"admin",status:"active"},
    {id:"user-owner-2",name:"Library Terrace Owner (sample)",contact:"owner2@sample.et",password:"owner1234",role:"owner",status:"active"},
    {id:"user-owner-3",name:"Student Union Owner (sample)",contact:"owner3@sample.et",password:"owner1234",role:"owner",status:"active"},
    {id:"user-owner-4",name:"Green Garden Owner (sample)",contact:"owner4@sample.et",password:"owner1234",role:"owner",status:"active"},
    {id:"user-owner-5",name:"Dorm Block Owner (sample)",contact:"owner5@sample.et",password:"owner1234",role:"owner",status:"active"},
    {id:"user-owner-6",name:"Science Café Owner (sample)",contact:"owner6@sample.et",password:"owner1234",role:"owner",status:"active"}
  ];
}
function ensureDemoUsers(){
  var missing=demoUsers().filter(function(d){return !DB.users.some(function(u){return u.id===d.id;});});
  if(!missing.length)return Promise.resolve();
  return Promise.all(missing.map(function(d){
    var salt=newSalt();
    return hashPassword(d.password,salt).then(function(hash){
      DB.users.push({id:d.id,name:d.name,contact:d.contact,role:d.role,status:d.status,
        salt:salt,passwordHash:hash,createdAt:new Date().toISOString(),sample:true});
    });
  })).then(save);
}
function currentUser(){return DB.users.filter(function(u){return u.id===DB.sessionUserId;})[0]||null;}
function userById(id){return DB.users.filter(function(u){return u.id===id;})[0]||null;}
function loungeById(id){return DB.lounges.filter(function(l){return l.id===id;})[0]||null;}
function visibleLounges(){return DB.lounges.filter(function(l){return l.status!=="removed"&&l.status!=="suspended";});}
function isOpen(l){var h=new Date().getHours();return h>=l.openHour&&h<l.closeHour;}
function fmtHour(h){if(h===24)return"12:00 AM";var s=h>=12?"PM":"AM",hh=h%12===0?12:h%12;return hh+":00 "+s;}
function hoursText(l){return fmtHour(l.openHour)+" – "+fmtHour(l.closeHour);}
function priceText(l){return l.priceLevel===1?"Low price":l.priceLevel===2?"Medium price":"High price";}
function ratingsFor(id){return DB.ratings.filter(function(r){return r.loungeId===id;});}
function ratingAvg(id){var r=ratingsFor(id);if(!r.length)return 0;return r.reduce(function(a,x){return a+x.stars;},0)/r.length;}
function ratingText(id){var r=ratingsFor(id);if(!r.length)return"No ratings yet";return ratingAvg(id).toFixed(1)+" ("+r.length+(r.length===1?" rating":" ratings")+")";}
function starsText(n){var full=Math.round(n),s="";for(var i=1;i<=5;i++)s+=i<=full?"★":"☆";return s;}
function seatState(l){
  if(!isOpen(l))return{label:"Closed now",cls:"full"};
  if(l.seatsFree===0)return{label:"Full — no seats free",cls:"full"};
  if(l.seatsFree<=10)return{label:"Busy — "+l.seatsFree+" seats free",cls:"busy"};
  return{label:l.seatsFree+" seats free",cls:""};
}
function currentOffers(){var now=new Date();return DB.offers.filter(function(o){
  return new Date(o.startDate)<=now&&new Date(o.endDate)>=now&&loungeById(o.loungeId)&&loungeById(o.loungeId).status==="approved";});}
function offersFor(id){return currentOffers().filter(function(o){return o.loungeId===id;});}
function contractOffersFor(id){return DB.contractOffers.filter(function(c){return c.loungeId===id;});}
function distanceKm(a,b){var R=6371,dLat=(b[0]-a[0])*Math.PI/180,dLng=(b[1]-a[1])*Math.PI/180;
  var x=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin(dLng/2)*Math.sin(dLng/2);
  return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));}
function requireLogin(next){
  if(currentUser())return true;
  flash("Please log in first.","error");location.hash="#/login";return false;
}

/* ---------- Phase 1: browsing, search, filter, sort, compare, menu (FR-05..FR-14) ---------- */
function filteredLounges(){
  var q=ui.search.trim().toLowerCase();
  var list=visibleLounges().filter(function(l){
    if(l.status!=="approved")return false;
    if(ui.filter==="open"&&!isOpen(l))return false;
    if(ui.filter==="seats"&&!(isOpen(l)&&l.seatsFree>0))return false;
    if(ui.filter==="quiet"&&l.tags.indexOf("quiet")<0)return false;
    if(ui.filter==="food"&&l.tags.indexOf("food")<0)return false;
    if(ui.filter==="coffee"&&l.tags.indexOf("coffee")<0)return false;
    if(ui.filter==="low"&&l.priceLevel!==1)return false;
    if(ui.filter==="rating4"&&ratingAvg(l.id)<4)return false;
    if(ui.filter==="meal-available"&&!l.menu.some(function(m){return m.available;}))return false;
    if(ui.filter==="fav"&&DB.favorites.indexOf(l.id)<0)return false;
    if(q){var hay=(l.name+" "+l.area+" "+l.tagline+" "+l.menu.map(function(m){return m.name;}).join(" ")).toLowerCase();
      if(hay.indexOf(q)<0)return false;}
    return true;
  });
  list.sort(function(a,b){
    if(ui.sort==="price")return a.priceLevel-b.priceLevel||ratingAvg(b.id)-ratingAvg(a.id);
    if(ui.sort==="distance"){
      if(ui.userLocation)return distanceKm(ui.userLocation,[a.lat,a.lng])-distanceKm(ui.userLocation,[b.lat,b.lng]);
      return a.walkMinutes-b.walkMinutes;
    }
    if(ui.sort==="name")return a.name.localeCompare(b.name);
    return ratingAvg(b.id)-ratingAvg(a.id);
  });
  return list;
}
function loungeCard(l){
  var open=isOpen(l),seats=seatState(l),pct=l.seatsTotal?Math.round(l.seatsFree/l.seatsTotal*100):0;
  var fav=DB.favorites.indexOf(l.id)>=0, checked=ui.compare.indexOf(l.id)>=0;
  return '<article class="card"><div class="card-img"><img src="'+esc(l.image)+'" alt="'+esc(l.name)+' (sample photo)" />'+
    '<span class="status'+(open?"":" closed")+'">'+(open?"Open now":"Closed")+'</span>'+
    '<button class="fav-btn'+(fav?" is-fav":"")+'" data-fav="'+l.id+'" aria-label="Save '+esc(l.name)+'">★</button></div>'+
    '<div class="card-body"><h3>'+esc(l.name)+'</h3><p class="tagline">'+esc(l.tagline)+'</p>'+
    '<div class="meta"><span>📍 '+esc(l.area)+'</span><span>🕐 '+hoursText(l)+'</span><span>🚶 '+l.walkMinutes+' min from gate</span></div>'+
    '<div class="meta"><span class="stars">'+starsText(ratingAvg(l.id))+'</span><span>'+ratingText(l.id)+'</span><span>'+priceText(l)+'</span></div>'+
    '<div class="seats '+seats.cls+'"><span>'+seats.label+'</span><span class="seats-bar"><i style="width:'+(open?pct:0)+'%"></i></span></div>'+
    '<label class="compare-check"><input type="checkbox" data-compare="'+l.id+'"'+(checked?" checked":"")+' /> Compare this lounge</label>'+
    '<div class="card-actions"><a class="btn" href="#/lounge/'+l.id+'">Menu &amp; details</a>'+
    '<a class="btn ghost" href="#/map/'+l.id+'">Map route</a></div></div></article>';
}
function mealResultsHtml(){
  var q=ui.search.trim().toLowerCase();if(q.length<2)return"";
  var rows=[];
  visibleLounges().forEach(function(l){l.menu.forEach(function(m){
    if(m.name.toLowerCase().indexOf(q)>=0)rows.push({lounge:l,item:m});});});
  if(!rows.length)return"";
  return '<section class="panel"><h3>Meals matching “'+esc(ui.search)+'”</h3>'+
    '<p class="muted small">Meal search across all lounges (sample menu data).</p><div class="table-wrap"><table>'+
    '<tr><th>Meal</th><th>Lounge</th><th>Price</th><th>Availability</th><th>Last updated</th></tr>'+
    rows.map(function(r){return '<tr><td><a href="#/lounge/'+r.lounge.id+'">'+esc(r.item.name)+'</a></td><td>'+esc(r.lounge.name)+
      '</td><td>'+money(r.item.price)+'</td><td>'+(r.item.available?'<span class="avail-tag">Available</span>':'<span class="sold-tag">Sold out</span>')+
      '</td><td>'+fmtDateTime(r.item.updatedAt||r.lounge.menuUpdatedAt)+'</td></tr>';}).join("")+
    '</table></div></section>';
}
function compareHtml(){
  var list=ui.compare.map(loungeById).filter(Boolean);
  if(list.length<2)return list.length?'<p class="demo-note">Choose one more lounge to compare side by side.</p>':"";
  function avg(l){return l.menu.length?l.menu.reduce(function(a,m){return a+m.price;},0)/l.menu.length:0;}
  function cheapest(l){var a=l.menu.filter(function(m){return m.available;});if(!a.length)a=l.menu;
    return a.slice().sort(function(x,y){return x.price-y.price;})[0];}
  function contractSummary(l){var c=contractOffersFor(l.id);if(!c.length)return"No contract offer";
    return c.map(function(x){return x.durationMonths+" month, "+x.discountPercent+"% off";}).join("; ");}
  var rows=[
    ["Area",function(l){return esc(l.area);}],
    ["Open / hours",function(l){return (isOpen(l)?"Open now":"Closed")+" · "+hoursText(l);}],
    ["Rating",function(l){return starsText(ratingAvg(l.id))+" "+ratingText(l.id);}],
    ["Price level",function(l){return priceText(l);}],
    ["Average menu price",function(l){return money(Math.round(avg(l)));}],
    ["Cheapest available meal",function(l){var c=cheapest(l);return c?esc(c.name)+" — "+money(c.price):"—";}],
    ["Current offers",function(l){return offersFor(l.id).length+" offer(s)";}],
    ["Contract terms",function(l){return esc(contractSummary(l));}],
    ["Seats",function(l){return seatState(l).label;}],
    ["Walk from Main Gate",function(l){return l.walkMinutes+" min";}]
  ];
  return '<section class="panel"><h3>Compare lounges</h3><div class="table-wrap"><table><tr><th></th>'+
    list.map(function(l){return '<th><a href="#/lounge/'+l.id+'">'+esc(l.name)+'</a></th>';}).join("")+'</tr>'+
    rows.map(function(r){return '<tr><th>'+r[0]+'</th>'+list.map(function(l){return '<td>'+r[1](l)+'</td>';}).join("")+'</tr>';}).join("")+
    '</table></div><p><button class="btn ghost small-btn" id="clear-compare">Clear comparison</button></p></section>';
}
function renderHome(){
  var list=filteredLounges();
  var filters=[["all","All"],["open","Open now"],["seats","Seats free"],["rating4","Rating 4+"],["meal-available","Meal available"],
    ["quiet","Quiet study"],["food","Food"],["coffee","Coffee"],["low","Low price"],["fav","★ Saved"]];
  app.innerHTML=flashHtml()+
  '<section class="hero"><p class="eyebrow">Inside Haramaya University</p>'+
  '<h1>Find your lounge.<br />See the menu. Follow the map.</h1>'+
  '<p class="hero-sub">Choose a lounge, check menu prices and availability, compare offers and contract terms, then walk there with the map.</p>'+
  '<div class="search-row"><input id="search" type="search" placeholder="Search lounge, area or meal…" value="'+esc(ui.search)+'" aria-label="Search lounges and meals" /></div>'+
  '<div class="chips">'+filters.map(function(f){return '<button class="chip'+(ui.filter===f[0]?" is-active":"")+'" data-filter="'+f[0]+'">'+f[1]+'</button>';}).join("")+'</div>'+
  '<div class="toolbar"><label>Sort by<select id="sort">'+
    [["rating","Rating"],["price","Price level"],["distance","Distance / walk time"],["name","Name"]].map(function(s){
      return '<option value="'+s[0]+'"'+(ui.sort===s[0]?" selected":"")+'>'+s[1]+'</option>';}).join("")+
  '</select></label><button class="btn ghost small-btn" id="locate-sort">Use my location for distance</button></div>'+
  '<p class="demo-note"><strong>Sample data:</strong> lounge names, menus, prices, offers, contracts, ratings and pins are sample data for now. Real data will replace them.</p></section>'+
  mealResultsHtml()+compareHtml()+
  '<div class="section-head"><h2>All lounges</h2><span class="muted">'+list.length+(list.length===1?" lounge":" lounges")+'</span></div>'+
  (list.length?'<div class="cards">'+list.map(loungeCard).join("")+'</div>':'<p class="empty">No lounge found. Try another search or filter.</p>');
  var search=document.getElementById("search");
  search.addEventListener("input",function(){ui.search=search.value;var pos=search.selectionStart;renderHome();
    var s2=document.getElementById("search");s2.focus();try{s2.setSelectionRange(pos,pos);}catch(e){}});
  document.getElementById("sort").addEventListener("change",function(e){ui.sort=e.target.value;renderHome();});
  document.getElementById("locate-sort").addEventListener("click",function(){locate(function(){ui.sort="distance";renderHome();});});
  var cc=document.getElementById("clear-compare");if(cc)cc.addEventListener("click",function(){ui.compare=[];renderHome();});
}
function locate(done){
  if(!navigator.geolocation){toast("Location is not available on this device.");if(done)done();return;}
  navigator.geolocation.getCurrentPosition(function(pos){
    ui.userLocation=[pos.coords.latitude,pos.coords.longitude];toast("Location found.");if(done)done();
  },function(){toast("Location was not allowed. Written directions are shown.");if(done)done();});
}
function menuHtml(l){
  var cats=["All"].concat(l.menu.map(function(m){return m.category;}).filter(function(c,i,a){return a.indexOf(c)===i;}));
  if(cats.indexOf(ui.menuTab)<0)ui.menuTab="All";
  var items=l.menu.filter(function(m){return ui.menuTab==="All"||m.category===ui.menuTab;});
  return '<div class="chips">'+cats.map(function(c){return '<button class="chip'+(ui.menuTab===c?" is-active":"")+'" data-menutab="'+esc(c)+'">'+esc(c)+'</button>';}).join("")+'</div>'+
    items.map(function(m){return '<div class="menu-item'+(m.available?"":" sold-out")+'"><span><strong>'+esc(m.name)+'</strong>'+
      (m.available?'<span class="avail-tag">Available</span>':'<span class="sold-tag">Sold out</span>')+
      '<br /><span class="muted small">'+esc(m.description||"")+' · '+esc(m.category)+'</span></span>'+
      '<span class="price">'+money(m.price)+'</span></div>';}).join("")+
    '<p class="muted small">Menu price and availability last updated: <strong>'+fmtDateTime(l.menuUpdatedAt)+'</strong> (sample data)</p>';
}
function detailOffersHtml(l){var o=offersFor(l.id);return o.length?o.map(offerCard).join(""):'<p class="muted">No current offer.</p>';}
function offerCard(o){var l=loungeById(o.loungeId);return '<div class="panel offer-card"><span class="tag">'+esc(offerTypeLabel(o.type))+'</span>'+
  '<h3 style="margin-top:8px">'+esc(l?l.name:"Lounge")+'</h3><p>'+esc(o.text)+'</p>'+
  '<p class="muted small">'+fmtDate(o.startDate)+' – '+fmtDate(o.endDate)+' · Sample offer</p></div>';}
function offerTypeLabel(t){return{"new-meal":"New meal","special-offer":"Special offer","student-discount":"Student discount","contract-offer":"Contract offer"}[t]||t;}
function detailContractHtml(l){var c=contractOffersFor(l.id);
  if(!c.length)return '<p class="muted">No contract offer.</p>';
  return c.map(function(x){return '<div class="panel"><h3>'+x.durationMonths+' month contract — '+x.discountPercent+'% discount</h3>'+
    '<p>'+esc(x.terms)+'</p><p><strong>Rules:</strong> '+esc(x.rules)+'</p>'+
    '<p><a class="btn green" href="#/contract/'+l.id+'/'+x.id+'">Open this contract</a></p></div>';}).join("");}
function detailRatingsHtml(l){return '<p><span class="stars">'+starsText(ratingAvg(l.id))+'</span> '+ratingText(l.id)+'</p>';}
function renderDetail(id){
  var l=loungeById(id);
  if(!l||l.status!=="approved"){app.innerHTML='<p class="empty">Lounge not found.</p>';return;}
  var open=isOpen(l),seats=seatState(l);
  app.innerHTML=flashHtml()+'<a class="back-link" href="#/">← All lounges</a>'+
  '<div class="detail-hero"><img src="'+esc(l.image)+'" alt="'+esc(l.name)+' (sample photo)" />'+
  '<span class="status'+(open?"":" closed")+'">'+(open?"Open now":"Closed now")+'</span></div>'+
  '<div class="section-head"><div><h2 style="font-size:clamp(30px,5vw,44px)">'+esc(l.name)+'</h2>'+
  '<p class="tagline">'+esc(l.tagline)+'</p></div><span class="tag">Sample data</span></div>'+
  '<p>'+esc(l.description)+'</p>'+
  '<div class="grid2"><div>'+
    '<section class="panel"><h3>Menu &amp; prices</h3>'+menuHtml(l)+'</section>'+
    '<section class="panel"><h3>Offers</h3>'+detailOffersHtml(l)+'</section>'+
    '<section class="panel"><h3>Contract offers</h3>'+detailContractHtml(l)+'</section>'+
    '<section class="panel"><h3>Ratings &amp; reviews</h3>'+detailRatingsHtml(l)+'</section>'+
  '</div><aside class="panel"><h3>Good to know</h3>'+
    '<div class="info-row"><span>Rating</span><b>'+ratingText(l.id)+'</b></div>'+
    '<div class="info-row"><span>Availability</span><b>'+seats.label+'</b></div>'+
    '<div class="info-row"><span>Seats</span><b>'+l.seatsFree+' free of '+l.seatsTotal+'</b></div>'+
    '<div class="info-row"><span>Opening hours</span><b>'+hoursText(l)+'</b></div>'+
    '<div class="info-row"><span>Location</span><b>'+esc(l.locationDetail)+'</b></div>'+
    '<div class="info-row"><span>Area</span><b>'+esc(l.area)+'</b></div>'+
    '<div class="info-row"><span>Contact</span><b>'+esc(l.contact||"—")+'</b></div>'+
    '<div class="info-row"><span>Walk from Main Gate</span><b>About '+l.walkMinutes+' min</b></div>'+
    '<div class="info-row"><span>Prices</span><b>'+priceText(l)+'</b></div>'+
    '<p><a class="btn" href="#/map/'+l.id+'" style="width:100%">Show route on map</a></p>'+
  '</aside></div>';
  wireRatingForm(l.id);
}

/* ---------- Phase 1: accounts (FR-01..FR-04) ---------- */
function demoAccountsHtml(){
  return '<section class="panel"><h3>Sample accounts for testing</h3>'+
  '<p class="muted small">These are sample accounts. Passwords are saved only as a secure hash.</p>'+
  '<div class="table-wrap"><table><tr><th>Role</th><th>Phone or email</th><th>Password</th></tr>'+
  '<tr><td>Customer</td><td>demo@sample.et</td><td>demo1234</td></tr>'+
  '<tr><td>Lounge owner (Buna Corner)</td><td>owner@sample.et</td><td>owner1234</td></tr>'+
  '<tr><td>Admin</td><td>admin@sample.et</td><td>admin1234</td></tr></table></div></section>';
}
function renderLogin(){
  if(currentUser()){location.hash="#/account";return;}
  app.innerHTML=flashHtml()+'<div class="section-head"><h2>Log in</h2></div>'+
  '<form class="form panel" id="login-form"><label>Phone number or email<input name="contact" required autocomplete="username" /></label>'+
  '<label>Password<input name="password" type="password" required autocomplete="current-password" /></label>'+
  '<button class="btn" type="submit">Log in</button>'+
  '<p class="small">New here? <a href="#/register">Create account</a> · <a href="#/forgot">Forgot password?</a></p></form>'+demoAccountsHtml();
  document.getElementById("login-form").addEventListener("submit",function(e){
    e.preventDefault();var f=new FormData(e.target);
    var contact=String(f.get("contact")).trim().toLowerCase(),password=String(f.get("password"));
    var user=DB.users.filter(function(u){return u.contact.toLowerCase()===contact;})[0];
    if(!user){flash("Account not found. Check phone/email or create account.","error");renderLogin();return;}
    if(user.status==="suspended"||user.status==="removed"){flash("This account is suspended. Talk to admin.","error");renderLogin();return;}
    hashPassword(password,user.salt).then(function(hash){
      if(hash!==user.passwordHash){flash("Wrong password.","error");renderLogin();return;}
      DB.sessionUserId=user.id;save();flash("Welcome, "+user.name+".");location.hash="#/account";
    });
  });
}
function renderRegister(){
  app.innerHTML=flashHtml()+'<div class="section-head"><h2>Create account</h2></div>'+
  '<form class="form panel" id="register-form"><label>Full name<input name="name" required autocomplete="name" /></label>'+
  '<label>Phone number or email<input name="contact" required autocomplete="username" /></label>'+
  '<label>Password<span class="hint">At least 6 characters. Saved only as a secure hash.</span><input name="password" type="password" required minlength="6" autocomplete="new-password" /></label>'+
  '<button class="btn" type="submit">Create account</button>'+
  '<p class="small">Already have account? <a href="#/login">Log in</a></p></form>';
  document.getElementById("register-form").addEventListener("submit",function(e){
    e.preventDefault();var f=new FormData(e.target);
    var name=String(f.get("name")).trim(),contact=String(f.get("contact")).trim(),password=String(f.get("password"));
    if(DB.users.some(function(u){return u.contact.toLowerCase()===contact.toLowerCase();})){
      flash("This phone/email already has an account. Log in.","error");renderRegister();return;}
    var salt=newSalt();
    hashPassword(password,salt).then(function(hash){
      var user={id:uid("user"),name:name,contact:contact,role:"customer",status:"active",
        salt:salt,passwordHash:hash,createdAt:new Date().toISOString()};
      DB.users.push(user);DB.sessionUserId=user.id;save();
      flash("Account created. Welcome, "+name+".");location.hash="#/account";
    });
  });
}
function renderForgot(){
  app.innerHTML=flashHtml()+'<div class="section-head"><h2>Forgot password</h2></div>'+
  '<p class="demo-note"><strong>Demo reset:</strong> in the real system the code is sent to your verified phone or email. '+
  'In this on-device sample build, the code is shown here so you can test the flow. No message is sent.</p>'+
  '<form class="form panel" id="forgot-form"><label>Phone number or email<input name="contact" required /></label>'+
  '<button class="btn" type="submit">Send reset code</button></form><div id="reset-box"></div>';
  document.getElementById("forgot-form").addEventListener("submit",function(e){
    e.preventDefault();var contact=String(new FormData(e.target).get("contact")).trim();
    var user=DB.users.filter(function(u){return u.contact.toLowerCase()===contact.toLowerCase();})[0];
    if(!user){flash("Account not found.","error");renderForgot();return;}
    var code=String(Math.floor(100000+Math.random()*900000));
    DB.resetCodes[user.id]={code:code,expiresAt:addDays(new Date(),0.01)};save();
    document.getElementById("reset-box").innerHTML='<form class="form panel" id="reset-form">'+
      '<p class="success">Demo reset code for '+esc(user.contact)+': <strong>'+code+'</strong></p>'+
      '<label>Reset code<input name="code" required inputmode="numeric" /></label>'+
      '<label>New password<input name="password" type="password" required minlength="6" /></label>'+
      '<button class="btn green" type="submit">Set new password</button></form>';
    document.getElementById("reset-form").addEventListener("submit",function(ev){
      ev.preventDefault();var f=new FormData(ev.target);
      var saved=DB.resetCodes[user.id];
      if(!saved||saved.code!==String(f.get("code")).trim()||new Date(saved.expiresAt)<new Date()){
        flash("Reset code is wrong or expired.","error");renderForgot();return;}
      var salt=newSalt();
      hashPassword(String(f.get("password")),salt).then(function(hash){
        user.salt=salt;user.passwordHash=hash;delete DB.resetCodes[user.id];save();
        flash("Password changed. Log in with your new password.");location.hash="#/login";
      });
    });
  });
}
function accountExtraHtml(user){return "";}
function renderAccount(){
  var user=currentUser();
  if(!user){app.innerHTML=flashHtml()+'<div class="section-head"><h2>Account</h2></div>'+
    '<section class="panel"><p>Log in to see your profile, contract balance and history.</p>'+
    '<p><a class="btn" href="#/login">Log in</a> <a class="btn ghost" href="#/register">Create account</a></p></section>'+demoAccountsHtml();return;}
  app.innerHTML=flashHtml()+'<div class="section-head"><h2>My account</h2><span class="tag green">'+esc(user.role)+'</span></div>'+
  '<section class="panel"><h3>Profile</h3><form class="form" id="profile-form">'+
  '<label>Full name<input name="name" value="'+esc(user.name)+'" required /></label>'+
  '<label>Phone number or email<input name="contact" value="'+esc(user.contact)+'" required /></label>'+
  '<button class="btn" type="submit">Save profile</button></form>'+
  '<p class="muted small">Account created: '+fmtDate(user.createdAt)+(user.sample?" · Sample account":"")+'</p>'+
  '<p><button class="btn dark" id="logout">Log out</button></p></section>'+
  accountExtraHtml(user)+
  '<section class="panel"><h3>App</h3><p class="muted">Install Haramaya Lounges on your phone like a mini app.</p>'+
  '<p><button class="btn green" id="install-btn">Install app</button></p>'+
  '<p class="muted small" id="install-help">If install does not start, open the browser menu and tap “Install app” or “Add to Home screen”.</p>'+
  '<hr style="border:0;border-top:1px solid var(--line)" />'+
  '<p><button class="btn ghost" id="reset-demo">Reset demo data</button></p>'+
  '<p class="muted small">Reset removes changes saved on this device and brings back the sample data.</p></section>';
  document.getElementById("profile-form").addEventListener("submit",function(e){
    e.preventDefault();var f=new FormData(e.target);
    var name=String(f.get("name")).trim(),contact=String(f.get("contact")).trim();
    if(DB.users.some(function(u){return u.id!==user.id&&u.contact.toLowerCase()===contact.toLowerCase();})){
      flash("Another account uses this phone/email.","error");renderAccount();return;}
    user.name=name;user.contact=contact;save();flash("Profile saved.");renderAccount();
  });
  document.getElementById("logout").addEventListener("click",function(){
    DB.sessionUserId=null;save();flash("Logged out.");location.hash="#/";});
  document.getElementById("reset-demo").addEventListener("click",function(){
    if(!confirm("Reset demo data on this device?"))return;
    localStorage.removeItem(STORE_KEY);DB=seedState();save();
    ensureDemoUsers().then(function(){flash("Demo data reset.");renderAccount();});
  });
  var ib=document.getElementById("install-btn");if(ib)ib.addEventListener("click",installApp);
}
function installApp(){toast("Open the browser menu and tap Install app / Add to Home screen.");}

/* ---------- stubs replaced in later phases ---------- */

/* ---------- Phase 2: Offers section (FR-15..FR-18) ---------- */
function renderOffers(){
  var types=[["all","All offers"],["new-meal","New meal"],["special-offer","Special offer"],
    ["student-discount","Student discount"],["contract-offer","Contract offer"]];
  var list=currentOffers().filter(function(o){return ui.offerFilter==="all"||o.type===ui.offerFilter;});
  app.innerHTML=flashHtml()+'<div class="section-head"><h2>Offers</h2><span class="muted">'+list.length+' current offer(s)</span></div>'+
  '<p class="muted">Lounges compete here with new meals, special offers, student discounts and contract offers. Expired offers are hidden automatically. Sample offers are labelled sample.</p>'+
  '<div class="chips">'+types.map(function(t){return '<button class="chip'+(ui.offerFilter===t[0]?" is-active":"")+'" data-offerfilter="'+t[0]+'">'+t[1]+'</button>';}).join("")+'</div>'+
  (list.length?'<div class="grid-equal" style="margin-top:16px">'+list.map(function(o){
      var l=loungeById(o.loungeId);
      return '<div class="panel offer-card" style="margin:0"><span class="tag">'+esc(offerTypeLabel(o.type))+'</span>'+
      '<h3 style="margin-top:8px"><a href="#/lounge/'+o.loungeId+'">'+esc(l?l.name:"Lounge")+'</a></h3>'+
      '<p>'+esc(o.text)+'</p><p class="muted small">'+fmtDate(o.startDate)+' – '+fmtDate(o.endDate)+' · Sample offer</p>'+
      '<p><a class="btn ghost small-btn" href="#/lounge/'+o.loungeId+'">See lounge &amp; menu</a></p></div>';}).join("")+'</div>'
    :'<p class="empty">No current offer of this type.</p>');
}

/* ---------- Phase 2: Ratings & reviews (FR-29..FR-32) ---------- */
function detailRatingsHtml(l){
  var user=currentUser(), list=ratingsFor(l.id).slice().sort(function(a,b){return new Date(b.createdAt)-new Date(a.createdAt);});
  var mine=user?list.filter(function(r){return r.userId===user.id;})[0]:null;
  var html='<p><span class="stars">'+starsText(ratingAvg(l.id))+'</span> <strong>'+ratingText(l.id)+'</strong></p>';
  html+=list.length?list.map(function(r){
    return '<div class="menu-item"><span><span class="stars">'+starsText(r.stars)+'</span> <strong>'+esc(r.userName)+'</strong>'+
      '<br />'+esc(r.comment||"")+'<br /><span class="muted small">'+fmtDate(r.createdAt)+'</span></span>'+
      (user&&r.userId===user.id?'<span><button class="btn ghost small-btn" data-rating-edit="'+r.id+'">Edit</button> '+
        '<button class="btn ghost small-btn" data-rating-delete="'+r.id+'">Delete</button></span>':"")+'</div>';}).join("")
    :'<p class="muted">No reviews yet. Be the first.</p>';
  if(!user){
    html+='<p><a class="btn" href="#/login">Log in to rate this lounge</a></p>';
  }else{
    html+='<form class="form" id="rating-form" style="margin-top:14px"><label>'+(mine?"Edit your rating":"Rate this lounge")+
      '<span class="star-input" id="star-input">'+[1,2,3,4,5].map(function(n){
        return '<button type="button" data-star="'+n+'" class="'+(mine&&mine.stars>=n?"on":"")+'" aria-label="'+n+' stars">★</button>';}).join("")+'</span></label>'+
      '<input type="hidden" name="stars" value="'+(mine?mine.stars:5)+'" />'+
      '<label>Short review<textarea name="comment" rows="2" maxlength="240" placeholder="How was the food and service?">'+esc(mine?mine.comment:"")+'</textarea></label>'+
      '<button class="btn green" type="submit">'+(mine?"Save my rating":"Send rating")+'</button></form>';
  }
  return html;
}
function wireRatingForm(loungeId){
  var form=document.getElementById("rating-form");if(!form)return;
  var starsInput=form.querySelector("[name=stars]");
  form.querySelectorAll("[data-star]").forEach(function(btn){
    btn.addEventListener("click",function(){
      starsInput.value=btn.getAttribute("data-star");
      form.querySelectorAll("[data-star]").forEach(function(b){
        b.classList.toggle("on",Number(b.getAttribute("data-star"))<=Number(starsInput.value));});
    });
  });
  form.addEventListener("submit",function(e){
    e.preventDefault();var user=currentUser();if(!user){requireLogin();return;}
    var f=new FormData(form),stars=Math.min(5,Math.max(1,Number(f.get("stars"))||5));
    var mine=DB.ratings.filter(function(r){return r.loungeId===loungeId&&r.userId===user.id;})[0];
    if(mine){mine.stars=stars;mine.comment=String(f.get("comment")).trim();mine.createdAt=new Date().toISOString();}
    else DB.ratings.push({id:uid("rating"),loungeId:loungeId,userId:user.id,userName:user.name,
      stars:stars,comment:String(f.get("comment")).trim(),createdAt:new Date().toISOString()});
    save();flash("Thank you. Your rating is saved.");renderDetail(loungeId);
  });
}


/* ---------- Phase 3: Contract account & balance (FR-19..FR-28) ---------- */
function contractById(id){return DB.contracts.filter(function(c){return c.id===id;})[0]||null;}
function myContracts(){var u=currentUser();if(!u)return[];return DB.contracts.filter(function(c){return c.userId===u.id;});}
function contractStatus(c){if(c.status!=="active")return c.status;return new Date(c.expiryDate)<new Date()?"expired":"active";}
function txnsFor(contractId){return DB.transactions.filter(function(t){return t.contractId===contractId;})
  .sort(function(a,b){return new Date(b.createdAt)-new Date(a.createdAt);});}
function discountedMealsToday(contractId){
  return DB.transactions.filter(function(t){return t.contractId===contractId&&t.type==="meal"&&
    t.discount>0&&String(t.createdAt).slice(0,10)===todayKey();}).length;
}
function recordTxn(contract,type,mealName,amount,discount,recordedById){
  var txn={id:uid("txn"),contractId:contract.id,loungeId:contract.loungeId,userId:contract.userId,
    type:type,mealName:mealName,amount:amount,discount:discount||0,
    balanceAfter:contract.balance,recordedBy:recordedById,createdAt:new Date().toISOString()};
  DB.transactions.push(txn);return txn;
}
function historyHtml(contract){
  var rows=txnsFor(contract.id);
  if(!rows.length)return '<p class="muted">No history yet.</p>';
  return '<div class="table-wrap"><table><tr><th>Date</th><th>Meal / service</th><th>Amount</th><th>Discount</th><th>Balance after</th><th>Recorded by</th></tr>'+
  rows.map(function(t){var by=userById(t.recordedBy);
    return '<tr><td>'+fmtDateTime(t.createdAt)+'</td><td>'+esc(t.mealName)+' <span class="tag">'+esc(t.type)+'</span></td>'+
    '<td>'+(t.type==="topup"?"+":"−")+money(t.amount)+'</td><td>'+(t.discount?money(t.discount):"—")+'</td>'+
    '<td>'+money(t.balanceAfter)+'</td><td>'+esc(by?by.name:t.recordedBy)+'</td></tr>';}).join("")+'</table></div>';
}
function contractCardHtml(c){
  var l=loungeById(c.loungeId),status=contractStatus(c);
  var items=l?l.menu.filter(function(m){return m.available;}):[];
  return '<section class="panel"><div class="section-head" style="margin:0 0 8px"><h3>'+esc(l?l.name:"Lounge")+' contract</h3>'+
  '<span class="tag '+(status==="active"?"green":"")+'">'+esc(status)+'</span></div>'+
  '<p class="muted small" style="margin:0">Balance left</p><div class="balance-big">'+money(c.balance)+'</div>'+
  '<div class="info-row"><span>Duration</span><b>'+c.durationMonths+' month(s)</b></div>'+
  '<div class="info-row"><span>Discount</span><b>'+c.discountPercent+'%</b></div>'+
  '<div class="info-row"><span>Daily discounted-meal limit</span><b>'+c.dailyLimit+' per day · used today: '+discountedMealsToday(c.id)+'</b></div>'+
  '<div class="info-row"><span>Started</span><b>'+fmtDate(c.startDate)+'</b></div>'+
  '<div class="info-row"><span>Expiry date</span><b>'+fmtDate(c.expiryDate)+'</b></div>'+
  '<div class="info-row"><span>Terms agreed</span><b>'+fmtDateTime(c.agreedAt)+'</b></div>'+
  '<p class="muted small">This balance works <strong>only at '+esc(l?l.name:"this lounge")+'</strong>. Self only — only you can use it.</p>'+
  (status==="active"?
  '<div class="grid-equal"><form class="form panel" style="margin:0" data-pay-form="'+c.id+'"><h3>Pay with balance</h3>'+
    '<label>Meal or service<select name="item"><option value="">Other amount (write below)</option>'+
    items.map(function(m){return '<option value="'+esc(m.id)+'">'+esc(m.name)+' — '+money(m.price)+'</option>';}).join("")+'</select></label>'+
    '<label>Or amount in ETB<input name="amount" type="number" min="1" step="0.01" placeholder="Example: 150" /></label>'+
    '<label>Pay at lounge<select name="loungeId">'+visibleLounges().map(function(x){
      return '<option value="'+x.id+'"'+(x.id===c.loungeId?" selected":"")+'>'+esc(x.name)+'</option>';}).join("")+'</select>'+
      '<span class="hint">Balance is rejected at any other lounge.</span></label>'+
    '<label class="check-line"><input type="checkbox" name="fullPrice" /> Pay full price (no discount)</label>'+
    '<button class="btn green" type="submit">Pay from balance</button></form>'+
  '<form class="form panel" style="margin:0" data-topup-request="'+c.id+'"><h3>Request top-up</h3>'+
    '<p class="muted small">Pay money at the lounge first. The lounge owner or admin confirms and records the top-up. Online payment is not in version 1.</p>'+
    '<label>Amount paid at lounge (ETB)<input name="amount" type="number" min="1" step="0.01" required /></label>'+
    '<button class="btn" type="submit">Send top-up request</button>'+
    pendingTopupsHtml(c.id)+'</form></div>'
  :'<p class="error">This contract is '+esc(status)+'. Balance payment is closed.</p>')+
  '<h3 style="margin-top:18px">Meal &amp; transaction history</h3>'+historyHtml(c)+'</section>';
}
function pendingTopupsHtml(contractId){
  var rows=DB.topupRequests.filter(function(r){return r.contractId===contractId&&r.status==="pending";});
  if(!rows.length)return"";
  return '<p class="muted small">Waiting for owner/admin confirmation: '+rows.map(function(r){return money(r.amount);}).join(", ")+'</p>';
}
function ownerTopupHtml(){
  var user=currentUser();if(!user||(user.role!=="owner"&&user.role!=="admin"))return"";
  var contracts=DB.contracts.filter(function(c){
    var l=loungeById(c.loungeId);
    return user.role==="admin"||(l&&l.ownerId===user.id);});
  var pending=DB.topupRequests.filter(function(r){
    var c=contractById(r.contractId);if(!c)return false;var l=loungeById(c.loungeId);
    return r.status==="pending"&&(user.role==="admin"||(l&&l.ownerId===user.id));});
  return '<section class="panel"><h3>Owner / admin: confirm top-ups</h3>'+
  '<p class="muted small">Record a top-up only after the customer pays at the lounge. Every change is written in audit history with who recorded it, when, and the amount.</p>'+
  (pending.length?pending.map(function(r){var c=contractById(r.contractId),l=loungeById(c.loungeId),u=userById(c.userId);
      return '<div class="menu-item"><span><strong>'+money(r.amount)+'</strong> · '+esc(u?u.name:"Customer")+' · '+esc(l?l.name:"")+
      '<br /><span class="muted small">Requested '+fmtDateTime(r.createdAt)+'</span></span>'+
      '<span><button class="btn green small-btn" data-topup-confirm="'+r.id+'">Confirm payment</button> '+
      '<button class="btn ghost small-btn" data-topup-reject="'+r.id+'">Reject</button></span></div>';}).join("")
    :'<p class="muted">No pending top-up request.</p>')+
  (contracts.length?'<form class="form" id="direct-topup" style="margin-top:14px"><label>Contract account<select name="contractId">'+
    contracts.map(function(c){var l=loungeById(c.loungeId),u=userById(c.userId);
      return '<option value="'+c.id+'">'+esc(u?u.name:"Customer")+' · '+esc(l?l.name:"")+' · balance '+money(c.balance)+'</option>';}).join("")+
    '</select></label><label>Top-up amount (ETB)<input name="amount" type="number" min="1" step="0.01" required /></label>'+
    '<button class="btn" type="submit">Record top-up</button></form>'
    :'<p class="muted">No contract account for your lounge yet.</p>')+'</section>';
}
function renderContract(loungeId,offerId){
  var user=currentUser();
  if(loungeId&&offerId){
    var l=loungeById(loungeId),offer=DB.contractOffers.filter(function(c){return c.id===offerId&&c.loungeId===loungeId;})[0];
    if(!l||!offer){app.innerHTML='<p class="empty">Contract offer not found.</p>';return;}
    if(!user){flash("Log in first to open a contract account.","error");location.hash="#/login";return;}
    var existing=myContracts().filter(function(c){return c.loungeId===loungeId&&contractStatus(c)==="active";})[0];
    if(existing){app.innerHTML=flashHtml()+'<div class="section-head"><h2>My contract</h2></div>'+
      '<p class="demo-note">You already have an active contract with '+esc(l.name)+'.</p>'+contractCardHtml(existing)+ownerTopupHtml();
      wireContractForms();return;}
    app.innerHTML=flashHtml()+'<a class="back-link" href="#/lounge/'+l.id+'">← '+esc(l.name)+'</a>'+
    '<div class="section-head"><h2>Open contract account</h2><span class="tag">Sample terms</span></div>'+
    '<section class="panel"><h3>'+esc(l.name)+' — '+offer.durationMonths+' month(s), '+offer.discountPercent+'% discount</h3>'+
    '<p><strong>Terms — please read:</strong></p><p>'+esc(offer.terms)+'</p>'+
    '<p><strong>Rules:</strong> '+esc(offer.rules)+'</p>'+
    '<p class="muted">Daily discounted-meal limit: '+offer.dailyLimit+'. Balance works only at '+esc(l.name)+'.</p>'+
    '<form class="form" id="open-contract">'+
    '<label class="check-line"><input type="checkbox" name="agree" required /> I read the terms and rules and I agree.</label>'+
    '<button class="btn green" type="submit">Agree and open contract account</button></form></section>';
    document.getElementById("open-contract").addEventListener("submit",function(e){
      e.preventDefault();
      if(!new FormData(e.target).get("agree")){flash("Please read and agree to the terms first.","error");renderContract(loungeId,offerId);return;}
      var now=new Date();
      var contract={id:uid("contract"),userId:user.id,loungeId:l.id,contractOfferId:offer.id,
        durationMonths:offer.durationMonths,discountPercent:offer.discountPercent,dailyLimit:offer.dailyLimit,
        balance:0,startDate:now.toISOString(),expiryDate:addMonths(now,offer.durationMonths),
        agreedAt:now.toISOString(),status:"active"};
      DB.contracts.push(contract);save();
      flash("Contract account opened at "+l.name+". Pay at the lounge, then owner/admin records your top-up.");
      location.hash="#/contract";
    });
    return;
  }
  var mine=myContracts();
  var allOffers=DB.contractOffers.filter(function(c){var l=loungeById(c.loungeId);return l&&l.status==="approved";});
  app.innerHTML=flashHtml()+'<div class="section-head"><h2>Contract</h2></div>'+
  '<p class="muted">Open a contract account with one lounge, agree to its written terms, fill a prepaid balance at that lounge, and spend it only there with your discount. Sample terms are labelled sample.</p>'+
  (!user?'<section class="panel"><p>Log in to open a contract and see your balance and history.</p><p><a class="btn" href="#/login">Log in</a></p></section>':"")+
  (user&&mine.length?mine.map(contractCardHtml).join(""):"")+
  (user&&!mine.length?'<section class="panel"><p>You have no contract account yet. Choose a contract offer below.</p></section>':"")+
  ownerTopupHtml()+
  '<div class="section-head"><h2>Contract offers</h2></div><div class="grid-equal">'+
  allOffers.map(function(o){var l=loungeById(o.loungeId);
    return '<div class="panel" style="margin:0"><h3>'+esc(l?l.name:"Lounge")+'</h3>'+
    '<p><strong>'+o.durationMonths+' month(s) · '+o.discountPercent+'% discount</strong></p>'+
    '<p class="muted small">'+esc(o.rules)+'</p>'+
    '<p><a class="btn green" href="#/contract/'+o.loungeId+'/'+o.id+'">Read terms &amp; open</a></p></div>';}).join("")+
  '</div>';
  wireContractForms();
}
function wireContractForms(){
  document.querySelectorAll("[data-pay-form]").forEach(function(form){
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var contract=contractById(form.getAttribute("data-pay-form")),user=currentUser();
      var f=new FormData(form),l=loungeById(contract.loungeId);
      if(!contract||!user||contract.userId!==user.id){flash("Contract not found for your account.","error");renderContract();return;}
      if(contractStatus(contract)!=="active"){flash("This contract is "+contractStatus(contract)+". Payment is closed.","error");renderContract();return;}
      if(String(f.get("loungeId"))!==contract.loungeId){
        flash("Rejected: this balance works only at "+(l?l.name:"the contract lounge")+". Remaining balance: "+money(contract.balance),"error");
        renderContract();return;}
      var itemId=String(f.get("item")||""),item=l?l.menu.filter(function(m){return m.id===itemId;})[0]:null;
      var amount=item?item.price:Number(f.get("amount"));
      var mealName=item?item.name:"Meal / service";
      if(item&&!item.available){flash(item.name+" is sold out.","error");renderContract();return;}
      if(!amount||amount<=0){flash("Choose a meal or write an amount.","error");renderContract();return;}
      var fullPrice=!!f.get("fullPrice"),discount=0;
      if(!fullPrice){
        if(discountedMealsToday(contract.id)>=contract.dailyLimit){
          flash("Daily discounted-meal limit reached ("+contract.dailyLimit+" per day). Tick “Pay full price” or come tomorrow.","error");
          renderContract();return;}
        discount=Math.round(amount*contract.discountPercent)/100;
      }
      var payable=Math.round((amount-discount)*100)/100;
      if(payable>contract.balance){
        flash("Rejected: balance is not enough. Remaining balance: "+money(contract.balance)+". You need "+money(payable)+".","error");
        renderContract();return;}
      contract.balance=Math.round((contract.balance-payable)*100)/100;
      recordTxn(contract,"meal",mealName,payable,discount,user.id);
      save();flash("Paid "+money(payable)+" for "+mealName+(discount?" (discount "+money(discount)+")":"")+". Balance left: "+money(contract.balance)+".");
      renderContract();
    });
  });
  document.querySelectorAll("[data-topup-request]").forEach(function(form){
    form.addEventListener("submit",function(e){
      e.preventDefault();var contract=contractById(form.getAttribute("data-topup-request")),user=currentUser();
      var amount=Number(new FormData(form).get("amount"));
      if(!contract||!user||!amount||amount<=0){flash("Write a correct top-up amount.","error");renderContract();return;}
      DB.topupRequests.push({id:uid("topup"),contractId:contract.id,amount:amount,status:"pending",
        requestedBy:user.id,createdAt:new Date().toISOString()});
      save();flash("Top-up request sent. Owner/admin confirms after payment at the lounge.");renderContract();
    });
  });
  var direct=document.getElementById("direct-topup");
  if(direct)direct.addEventListener("submit",function(e){
    e.preventDefault();var f=new FormData(direct),user=currentUser();
    var contract=contractById(String(f.get("contractId"))),amount=Number(f.get("amount"));
    if(!contract||!user||!amount||amount<=0){flash("Write a correct top-up amount.","error");renderContract();return;}
    var l=loungeById(contract.loungeId);
    if(user.role!=="admin"&&(!l||l.ownerId!==user.id)){flash("Rejected: you can record top-ups only for your own lounge.","error");renderContract();return;}
    contract.balance=Math.round((contract.balance+amount)*100)/100;
    recordTxn(contract,"topup","Balance top-up (paid at lounge)",amount,0,user.id);
    save();flash("Top-up recorded: "+money(amount)+". New balance: "+money(contract.balance)+".");renderContract();
  });
}
function accountExtraHtml(user){
  var mine=myContracts();
  if(!mine.length)return '<section class="panel"><h3>My contract</h3><p class="muted">No contract account yet.</p><p><a class="btn green" href="#/contract">See contract offers</a></p></section>';
  return '<section class="panel"><h3>My contract balance</h3>'+mine.map(function(c){var l=loungeById(c.loungeId);
    return '<div class="info-row"><span>'+esc(l?l.name:"Lounge")+' · '+c.durationMonths+' month(s) · '+c.discountPercent+'% off · expires '+fmtDate(c.expiryDate)+'</span><b>'+money(c.balance)+'</b></div>';}).join("")+
    '<p><a class="btn green" href="#/contract">Open contract, pay &amp; history</a></p></section>';
}

function renderMap(){app.innerHTML='<div class="section-head"><h2>Campus map</h2></div><p class="empty">Map comes in Phase 4.</p>';}

/* ---------- router + events ---------- */
function setActiveNav(name){
  document.querySelectorAll("[data-nav]").forEach(function(a){
    a.classList.toggle("is-active",a.getAttribute("data-nav")===name);});
}
function route(){
  var hash=location.hash||"#/",parts=hash.replace(/^#\//,"").split("/").filter(Boolean);
  mapObj=null;
  if(!parts.length){setActiveNav("home");renderHome();}
  else if(parts[0]==="lounge"){setActiveNav("home");ui.menuTab="All";renderDetail(parts[1]);}
  else if(parts[0]==="offers"){setActiveNav("offers");renderOffers();}
  else if(parts[0]==="map"){setActiveNav("map");renderMap(parts[1]);}
  else if(parts[0]==="contract"){setActiveNav("contract");renderContract(parts[1],parts[2]);}
  else if(parts[0]==="account"){setActiveNav("account");renderAccount();}
  else if(parts[0]==="login"){setActiveNav("account");renderLogin();}
  else if(parts[0]==="register"){setActiveNav("account");renderRegister();}
  else if(parts[0]==="forgot"){setActiveNav("account");renderForgot();}
  else{setActiveNav("home");renderHome();}
  window.scrollTo({top:0});
}
document.addEventListener("click",function(e){
  var fav=e.target.closest("[data-fav]");
  if(fav){var id=fav.getAttribute("data-fav"),i=DB.favorites.indexOf(id);
    if(i>=0)DB.favorites.splice(i,1);else DB.favorites.push(id);save();route();return;}
  var chip=e.target.closest("[data-filter]");
  if(chip){ui.filter=chip.getAttribute("data-filter");renderHome();return;}
  var tc=e.target.closest("[data-topup-confirm]");
  if(tc){var user2=currentUser();var req=DB.topupRequests.filter(function(r){return r.id===tc.getAttribute("data-topup-confirm");})[0];
    if(req&&user2&&req.status==="pending"){var c2=contractById(req.contractId);var l2=c2?loungeById(c2.loungeId):null;
      if(user2.role!=="admin"&&(!l2||l2.ownerId!==user2.id)){flash("Rejected: only the lounge owner or admin can confirm this top-up.","error");}
      else{c2.balance=Math.round((c2.balance+req.amount)*100)/100;req.status="confirmed";req.confirmedBy=user2.id;
        recordTxn(c2,"topup","Balance top-up (paid at lounge)",req.amount,0,user2.id);save();
        flash("Top-up confirmed: "+money(req.amount)+". New balance: "+money(c2.balance)+".");}}
    renderContract();return;}
  var tr=e.target.closest("[data-topup-reject]");
  if(tr){var req2=DB.topupRequests.filter(function(r){return r.id===tr.getAttribute("data-topup-reject");})[0];
    if(req2&&req2.status==="pending"){req2.status="rejected";save();flash("Top-up request rejected.");}
    renderContract();return;}
  var of=e.target.closest("[data-offerfilter]");
  if(of){ui.offerFilter=of.getAttribute("data-offerfilter");renderOffers();return;}
  var rd=e.target.closest("[data-rating-delete]");
  if(rd){var user=currentUser();var r=DB.ratings.filter(function(x){return x.id===rd.getAttribute("data-rating-delete");})[0];
    if(r&&user&&r.userId===user.id&&confirm("Delete your rating?")){
      DB.ratings=DB.ratings.filter(function(x){return x.id!==r.id;});save();
      flash("Your rating is deleted.");renderDetail(r.loungeId);}return;}
  var re=e.target.closest("[data-rating-edit]");
  if(re){var form=document.getElementById("rating-form");if(form){form.scrollIntoView({behavior:"smooth"});
    var c=form.querySelector("[name=comment]");if(c)c.focus();}return;}
  var tab=e.target.closest("[data-menutab]");
  if(tab){ui.menuTab=tab.getAttribute("data-menutab");
    var parts=(location.hash||"").replace(/^#\//,"").split("/");renderDetail(parts[1]);return;}
});
document.addEventListener("change",function(e){
  var c=e.target.closest("[data-compare]");
  if(c){var id=c.getAttribute("data-compare");
    if(c.checked&&ui.compare.indexOf(id)<0)ui.compare.push(id);
    if(!c.checked)ui.compare=ui.compare.filter(function(x){return x!==id;});
    renderHome();}
});
window.addEventListener("hashchange",route);
load();
ensureDemoUsers().then(route);
})();
