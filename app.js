// Haramaya Lounges — basic version app logic.
(function () {
  var lounges = window.LOUNGES || [];
  var state = {
    view: "home",
    filter: "all",
    search: "",
    selectedId: null,
    menuTab: "All",
    favorites: JSON.parse(localStorage.getItem("campus-lounges-favs") || "[]"),
    userLocation: null
  };
  var map = null, markers = {}, routeLine = null, userMarker = null;

  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function isOpen(l) { var h = new Date().getHours(); return h >= l.openHour && h < l.closeHour; }
  function hoursText(l) { return fmtHour(l.openHour) + " – " + fmtHour(l.closeHour); }
  function fmtHour(h) {
    if (h === 24) return "12:00 AM";
    var suffix = h >= 12 ? "PM" : "AM", hh = h % 12 === 0 ? 12 : h % 12;
    return hh + ":00 " + suffix;
  }
  function seatState(l) {
    if (!isOpen(l)) return { label: "Closed now", cls: "full" };
    if (l.seatsFree === 0) return { label: "Full — no seats free", cls: "full" };
    if (l.seatsFree <= 10) return { label: "Busy — " + l.seatsFree + " seats free", cls: "busy" };
    return { label: l.seatsFree + " seats free", cls: "" };
  }
  function priceText(l) { return l.priceLevel === 1 ? "Low price" : "Medium price"; }
  function byId(id) { return lounges.filter(function (l) { return l.id === id; })[0]; }

  function showView(name) {
    state.view = name;
    ["home", "detail", "map"].forEach(function (v) {
      $("#view-" + v).classList.toggle("is-active", v === name);
    });
    document.querySelectorAll(".nav-btn").forEach(function (b) {
      b.classList.toggle("is-active", b.dataset.nav === name || (name === "detail" && b.dataset.nav === "home"));
    });
    window.scrollTo({ top: 0 });
    if (name === "map") initMap();
  }

  function filtered() {
    var q = state.search.trim().toLowerCase();
    return lounges.filter(function (l) {
      if (state.filter === "open" && !isOpen(l)) return false;
      if (state.filter === "seats" && !(isOpen(l) && l.seatsFree > 0)) return false;
      if (state.filter === "quiet" && l.tags.indexOf("quiet") < 0) return false;
      if (state.filter === "food" && l.tags.indexOf("food") < 0) return false;
      if (state.filter === "coffee" && l.tags.indexOf("coffee") < 0) return false;
      if (state.filter === "low" && l.priceLevel !== 1) return false;
      if (state.filter === "fav" && state.favorites.indexOf(l.id) < 0) return false;
      if (q) {
        var hay = (l.name + " " + l.area + " " + l.tagline + " " +
          l.menu.map(function (m) { return m.name; }).join(" ")).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  function renderCards() {
    var list = filtered();
    $("#list-count").textContent = list.length + (list.length === 1 ? " lounge" : " lounges");
    $("#empty").hidden = list.length > 0;
    $("#cards").innerHTML = list.map(function (l) {
      var open = isOpen(l), seats = seatState(l);
      var pct = Math.round((l.seatsFree / l.seatsTotal) * 100);
      var fav = state.favorites.indexOf(l.id) >= 0;
      return '<article class="card">' +
        '<div class="card-img"><img src="' + l.image + '" alt="' + esc(l.name) + '" />' +
        '<span class="status ' + (open ? "open" : "closed") + '">' + (open ? "Open now" : "Closed") + "</span>" +
        '<button class="fav-btn' + (fav ? " is-fav" : "") + '" data-fav="' + l.id + '" aria-label="Save ' + esc(l.name) + '">★</button></div>' +
        '<div class="card-body"><h3>' + esc(l.name) + "</h3>" +
        '<p class="tagline">' + esc(l.tagline) + "</p>" +
        '<div class="meta"><span>📍 ' + esc(l.area) + "</span><span>🕐 " + hoursText(l) + "</span>" +
        "<span>🚶 " + l.walkMinutes + " min from gate</span><span>" + priceText(l) + "</span></div>" +
        '<div class="seats ' + seats.cls + '"><span>' + seats.label + '</span>' +
        '<span class="seats-bar"><i style="width:' + (open ? pct : 0) + '%"></i></span></div>' +
        '<div class="card-actions">' +
        '<button class="btn btn-primary" data-open="' + l.id + '">Menu &amp; details</button>' +
        '<button class="btn btn-ghost" data-route="' + l.id + '">Map route</button>' +
        "</div></div></article>";
    }).join("");
  }

  function renderDetail(id) {
    var l = byId(id); if (!l) return;
    state.selectedId = id;
    var open = isOpen(l), seats = seatState(l);
    var cats = ["All"].concat(l.menu.map(function (m) { return m.category; })
      .filter(function (c, i, a) { return a.indexOf(c) === i; }));
    if (cats.indexOf(state.menuTab) < 0) state.menuTab = "All";
    var items = l.menu.filter(function (m) { return state.menuTab === "All" || m.category === state.menuTab; });

    $("#detail").innerHTML =
      '<div class="detail-hero"><img src="' + l.image + '" alt="' + esc(l.name) + '" />' +
      '<span class="status ' + (open ? "open" : "closed") + '">' + (open ? "Open now" : "Closed now") + "</span></div>" +
      '<div class="detail-title"><h2>' + esc(l.name) + '</h2><p class="tagline">' + esc(l.tagline) + "</p>" +
      "<p>" + esc(l.description) + "</p></div>" +
      '<div class="detail-grid">' +
        '<div class="panel"><h3>Menu &amp; prices</h3>' +
          '<div class="menu-tabs">' + cats.map(function (c) {
            return '<button class="chip' + (state.menuTab === c ? " is-active" : "") + '" data-menutab="' + c + '">' + c + "</button>";
          }).join("") + "</div>" +
          items.map(function (m) {
            return '<div class="menu-item' + (m.available ? "" : " sold-out") + '"><span>' + esc(m.name) +
              (m.available ? "" : '<span class="sold-tag">Sold out</span>') +
              '</span><span class="price">' + m.price + " ETB</span></div>";
          }).join("") +
        "</div>" +
        '<div class="panel"><h3>Good to know</h3>' +
          '<div class="info-row"><span>Availability</span><b>' + seats.label + "</b></div>" +
          '<div class="info-row"><span>Seats</span><b>' + l.seatsFree + " free of " + l.seatsTotal + "</b></div>" +
          '<div class="info-row"><span>Opening hours</span><b>' + hoursText(l) + "</b></div>" +
          '<div class="info-row"><span>Location</span><b>' + esc(l.locationDetail) + "</b></div>" +
          '<div class="info-row"><span>Walk from Main Gate</span><b>About ' + l.walkMinutes + " min</b></div>" +
          '<div class="info-row"><span>Prices</span><b>' + priceText(l) + "</b></div>" +
          '<button class="btn btn-primary route-btn" data-route="' + l.id + '">Show route on map</button>' +
        "</div>" +
      "</div>";
    showView("detail");
  }

  function initMap() {
    if (!$("#map-list").innerHTML) {
      $("#map-list").innerHTML = lounges.map(function (l) {
        return '<button class="map-item" data-route="' + l.id + '"><b>' + esc(l.name) + "</b><span>" +
          esc(l.area) + " · " + seatState(l).label + " · " + l.walkMinutes + " min walk</span></button>";
      }).join("");
    }
    if (!window.L) return;
    if (!map) {
      map = L.map("map").setView(window.CAMPUS_CENTER, 17);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: "© OpenStreetMap contributors"
      }).addTo(map);
      L.marker([window.MAIN_GATE.lat, window.MAIN_GATE.lng])
        .addTo(map).bindPopup("<b>Main Gate</b><br>Sample start point");
      lounges.forEach(function (l) {
        var icon = L.divIcon({ className: "", html: '<div class="pin' + (isOpen(l) ? "" : " closed") + '">' + esc(l.name) + "</div>",
          iconSize: null, iconAnchor: [30, 14] });
        markers[l.id] = L.marker([l.lat, l.lng], { icon: icon }).addTo(map)
          .bindPopup("<b>" + esc(l.name) + "</b><br>" + esc(l.area) + "<br>" + seatState(l).label +
            '<br><button class="popup-btn" data-open="' + l.id + '">Menu &amp; details</button> ' +
            '<button class="popup-btn" data-route="' + l.id + '">Show route</button>');
      });
    }
    setTimeout(function () { map.invalidateSize(); }, 60);
  }

  function showRoute(id) {
    var l = byId(id); if (!l) return;
    showView("map");
    initMap();
    var start = state.userLocation || [window.MAIN_GATE.lat, window.MAIN_GATE.lng];
    var startName = state.userLocation ? "your location" : "the Main Gate";
    if (routeLine) map.removeLayer(routeLine);
    routeLine = L.polyline([start, [l.lat, l.lng]], { color: "#b4532a", weight: 5, dashArray: "8 8" }).addTo(map);
    map.fitBounds(routeLine.getBounds(), { padding: [50, 50] });
    if (markers[id]) markers[id].openPopup();
    var box = $("#route-box");
    box.hidden = false;
    box.innerHTML = "<h3>Route to " + esc(l.name) + "</h3>" +
      '<p class="muted">Follow the dashed line from ' + startName + ". About " + l.walkMinutes +
      " min walk from the Main Gate. (Sample route — real paths will be added.)</p><ol>" +
      l.directions.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ol>" +
      '<p><button class="btn btn-primary" data-open="' + l.id + '">See menu &amp; prices</button></p>';
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function toggleFav(id) {
    var i = state.favorites.indexOf(id);
    if (i >= 0) state.favorites.splice(i, 1); else state.favorites.push(id);
    localStorage.setItem("campus-lounges-favs", JSON.stringify(state.favorites));
    renderCards();
  }

  document.addEventListener("click", function (e) {
    var nav = e.target.closest("[data-nav]");
    if (nav) { e.preventDefault(); showView(nav.dataset.nav); return; }
    var fav = e.target.closest("[data-fav]");
    if (fav) { toggleFav(fav.dataset.fav); return; }
    var open = e.target.closest("[data-open]");
    if (open) { renderDetail(open.dataset.open); return; }
    var route = e.target.closest("[data-route]");
    if (route) { showRoute(route.dataset.route); return; }
    var tab = e.target.closest("[data-menutab]");
    if (tab) { state.menuTab = tab.dataset.menutab; renderDetail(state.selectedId); return; }
    var chip = e.target.closest("#filters .chip");
    if (chip) {
      state.filter = chip.dataset.filter;
      document.querySelectorAll("#filters .chip").forEach(function (c) {
        c.classList.toggle("is-active", c === chip);
      });
      renderCards();
    }
  });

  $("#search").addEventListener("input", function (e) {
    state.search = e.target.value; renderCards();
  });

  $("#locate-btn").addEventListener("click", function () {
    if (!navigator.geolocation) { alert("Location is not available on this device."); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      state.userLocation = [pos.coords.latitude, pos.coords.longitude];
      initMap();
      if (userMarker) map.removeLayer(userMarker);
      userMarker = L.marker(state.userLocation).addTo(map).bindPopup("<b>You are here</b>").openPopup();
      map.setView(state.userLocation, 16);
      alert("Location found. Now tap a lounge and “Show route” — the line will start from you.");
    }, function () {
      alert("Location was not allowed. The route will start from the Main Gate.");
    });
  });

  renderCards();
  // Deep links: #map or #lounge/<id>
  if (location.hash === "#map") showView("map");
  var m = location.hash.match(/^#lounge\/(.+)$/);
  if (m && byId(m[1])) renderDetail(m[1]);
})();
