(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Barre du haut et dock mobile */
  const barre = $('#barre'), dock = $('#dock'), estimation = $('#estimation');
  const surDefile = () => {
    barre.classList.toggle('pleine', scrollY > 40);
    const r = estimation.getBoundingClientRect();
    const dansForm = r.top < innerHeight * 0.7 && r.bottom > innerHeight * 0.3;
    dock.classList.toggle('visible', scrollY > innerHeight * 0.6 && !dansForm);
    majAnnee();
  };
  addEventListener('scroll', surDefile, { passive: true });

  /* Menu mobile */
  const tiroir = $('#tiroir'), ouvrir = $('#ouvrir-menu');
  const menu = (etat) => {
    tiroir.classList.toggle('ouvert', etat);
    tiroir.setAttribute('aria-hidden', !etat);
    ouvrir.setAttribute('aria-expanded', etat);
    document.body.style.overflow = etat ? 'hidden' : '';
    if (etat) $('#fermer-menu').focus();
  };
  ouvrir.addEventListener('click', () => menu(true));
  $('#fermer-menu').addEventListener('click', () => { menu(false); ouvrir.focus(); });
  $$('a', tiroir).forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && tiroir.classList.contains('ouvert')) menu(false); });

  /* Vidéo du héros : une seule source, selon l’écran */
  const video = $('#video-heros');
  if (video && !reduit) {
    video.src = innerWidth < 760 ? 'video/atelier-mobile.mp4' : 'video/atelier-1080.mp4';
    video.play().catch(() => {});
  }

  /* Révélations */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
  }), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  $$('.rev,.rev-img').forEach(el => io.observe(el));

  /* 1957 qui se remplit */
  const annee = $('#annee');
  function majAnnee() {
    if (!annee) return;
    const r = annee.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * 0.92 - r.top) / (innerHeight * 0.55)));
    annee.style.setProperty('--rempli', (reduit ? 100 : p * 100) + '%');
  }

  /* Comparateurs avant / après */
  $$('[data-compare]').forEach(c => {
    const input = $('input', c);
    const pose = v => c.style.setProperty('--p', v + '%');
    input.addEventListener('input', () => { c.dataset.touche = '1'; pose(input.value); });
    pose(50);
    if (reduit) return;
    const vu = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      vu.disconnect();
      const t0 = performance.now();
      const anim = t => {
        if (c.dataset.touche) return;
        const k = Math.min(1, (t - t0) / 1900);
        const v = 50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k * 0.35);
        pose(v); input.value = v;
        if (k < 1) requestAnimationFrame(anim); else { pose(50); input.value = 50; }
      };
      requestAnimationFrame(anim);
    }, { threshold: 0.6 });
    vu.observe(c);
  });

  /* Carte (chargée seulement à l’approche) */
  const carte = $('#carte');
  if (carte) {
    const voir = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      voir.disconnect();
      const s = document.createElement('script');
      s.src = 'vendor/leaflet.js';
      s.onload = () => {
        const pos = [46.172283, -71.984775];
        const large = innerWidth >= 940;
        const m = L.map(carte, { scrollWheelZoom: false, dragging: !('ontouchstart' in window), zoomControl: large, attributionControl: true })
          .setView(large ? [pos[0], pos[1] - 0.09] : [pos[0] + 0.025, pos[1]], 11);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
        L.marker(pos, { icon: L.divIcon({ className: '', html: '<div class="epingle"><img src="img/logo-gch-320.png" alt=""></div>', iconSize: [54, 54], iconAnchor: [27, 27] }), title: 'Garage Camille Houle' }).addTo(m);
      };
      document.body.appendChild(s);
    }, { rootMargin: '500px' });
    voir.observe(carte);
  }

  /* Estimation par étapes */
  const form = $('#form');
  const etat = { vehicule: '', img: '', travaux: [], details: [], photos: 0 };
  const fichiers_joints = [];
  // Réduit une photo (max 1000 px, JPEG) pour la joindre à la demande
  const reduire = f => new Promise(res => {
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); res(null); };
    img.src = url;
  });
  let etape = 1;
  const suivant = $('#suivant'), retour = $('#retour'), mention = $('#mention');
  const barres = $$('.progres i', form);
  const txt = (id, v, vide) => { const el = $(id); el.textContent = v || vide; el.classList.toggle('vide', !v); };

  function majRecap() {
    txt('#r-vehicule', etat.vehicule, 'À choisir');
    const t = etat.travaux.map(x => {
      const d = etat.details.filter(y => y.t === x).map(y => y.d);
      return d.length ? `${x} (${d.join(', ').toLowerCase()})` : x;
    }).join(' · ');
    txt('#r-travaux', t, 'À choisir');
    txt('#r-photos', etat.photos ? `${etat.photos} photo${etat.photos > 1 ? 's' : ''} jointe${etat.photos > 1 ? 's' : ''}` : '', "Aucune pour l'instant");
    const ap = $('#apercu');
    if (etat.img && ap.dataset.img !== etat.img) { ap.dataset.img = etat.img; ap.innerHTML = `<img src="${etat.img}" alt="">`; }
    else if (!etat.img && etat.vehicule) { ap.dataset.img = ''; ap.innerHTML = '<em>' + etat.vehicule + '</em>'; }
    const court = { 'Tracteur routier': 'votre tracteur routier', 'Camion de service ou nacelle': 'votre camion de service', 'Camion à grue ou plateforme': 'votre camion à grue', 'Machinerie industrielle ou agricole': 'votre machinerie' }[etat.vehicule];
    $('#titre-2').textContent = court ? `Que faut-il faire sur ${court}?` : 'Que faut-il faire dessus?';
  }

  function valide() {
    if (etape === 1) return !!etat.vehicule;
    if (etape === 2) return etat.travaux.length > 0;
    return true;
  }

  function affiche() {
    $$('.etape', form).forEach(e => e.classList.toggle('active', +e.dataset.etape === etape));
    barres.forEach((b, i) => b.classList.toggle('fait', i < etape));
    retour.hidden = etape === 1;
    mention.hidden = etape !== 4;
    suivant.firstChild.textContent = etape === 4 ? "Envoyer ma demande " : etape === 3 && !etat.photos ? 'Continuer sans photo ' : 'Continuer ';
    suivant.disabled = !valide();
    majRecap();
  }

  function choisir(groupe, valeur, forcer) {
    const boite = $(`[data-groupe="${groupe}"]`, form);
    const un = boite.dataset.mode === 'un';
    $$('.tuile', boite).forEach(t => {
      const moi = t.dataset.valeur === valeur;
      if (un) t.setAttribute('aria-pressed', moi);
      else if (moi) t.setAttribute('aria-pressed', forcer ? true : t.getAttribute('aria-pressed') !== 'true');
      else if (valeur === 'À évaluer ensemble' || t.dataset.valeur === 'À évaluer ensemble') { if (!forcer || t.dataset.valeur === 'À évaluer ensemble') t.setAttribute('aria-pressed', false); }
    });
    if (groupe === 'vehicule') {
      const t = $(`.tuile[data-valeur="${CSS.escape(valeur)}"]`, boite);
      etat.vehicule = valeur; etat.img = t ? t.dataset.img : '';
    } else {
      etat.travaux = $$('.tuile[aria-pressed="true"]', boite).map(t => t.dataset.valeur);
      etat.details = etat.details.filter(d => etat.travaux.includes(d.t));
    }
    affiche();
  }

  $$('.tuiles', form).forEach(boite => boite.addEventListener('click', e => {
    const t = e.target.closest('.tuile'); if (!t) return;
    choisir(boite.dataset.groupe, t.dataset.valeur);
    if (boite.dataset.mode === 'un' && !reduit) setTimeout(() => { if (etape === 1) aller(2); }, 380);
  }));

  function aller(n) {
    etape = n; affiche();
    const r = form.getBoundingClientRect();
    if (r.top < 70 || r.top > innerHeight * 0.5) scrollTo({ top: scrollY + r.top - 90, behavior: reduit ? 'auto' : 'smooth' });
  }

  const champOk = () => {
    let ok = true;
    const test = (id, f) => { const i = $(id); const bon = f(i.value.trim()); i.closest('.champ').classList.toggle('invalide', !bon); if (!bon && ok) { i.focus(); } ok = ok && bon; };
    test('#nom', v => v.length > 1);
    test('#tel', v => v.replace(/\D/g, '').length >= 10);
    test('#courriel', v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    return ok;
  };

  suivant.addEventListener('click', () => {
    if (etape < 4) return aller(etape + 1);
    if (!champOk()) return;
    suivant.disabled = true; suivant.firstChild.textContent = 'Envoi… ';
    setTimeout(async () => {
      $$('.etape', form).forEach(e => e.classList.remove('active'));
      $('#nav-etapes').hidden = true; $('#nav-etapes').style.display = 'none'; mention.hidden = true;
      $('.progres', form).style.display = 'none';
      const prenom = $('#nom').value.trim().split(' ')[0];
      $('#merci-texte').textContent = `Merci ${prenom}. Demande reçue pour ${etat.vehicule.toLowerCase()} : ${etat.travaux.join(', ').toLowerCase()}. On vous rappelle au ${$('#tel').value.trim()}.`;
      const images = (await Promise.all(fichiers_joints.map(reduire))).filter(Boolean);
      const demande = { id: 'w' + Date.now(), date: Date.now(), nom: $('#nom').value.trim(), entreprise: $('#entreprise').value.trim(), tel: $('#tel').value.trim(), courriel: $('#courriel').value.trim(), vehicule: etat.vehicule, travaux: etat.travaux, photos: etat.photos, note: $('#note').value.trim(), images };
      // Si le navigateur manque de place, on garde moins de photos plutôt que de perdre la demande
      for (;;) {
        try {
          const web = JSON.parse(localStorage.getItem('gch-web') || '[]');
          web.push(demande); localStorage.setItem('gch-web', JSON.stringify(web)); break;
        } catch (e) { if (!demande.images.length) break; demande.images.pop(); }
      }
      $('#merci').classList.add('active');
      scrollTo({ top: scrollY + form.getBoundingClientRect().top - 90, behavior: reduit ? 'auto' : 'smooth' });
    }, 700);
  });
  retour.addEventListener('click', () => aller(etape - 1));
  $$('.champ input', form).forEach(i => i.addEventListener('input', () => i.closest('.champ').classList.remove('invalide')));

  /* Photos : aperçu local seulement */
  const photos = $('#photos'), vignettes = $('#vignettes'), depot = $('#depot');
  const ajoute = fichiers => {
    [...fichiers].filter(f => f.type.startsWith('image/')).slice(0, 8 - etat.photos).forEach(f => {
      const img = new Image(); img.src = URL.createObjectURL(f); img.alt = 'Photo jointe';
      vignettes.appendChild(img); etat.photos++;
      fichiers_joints.push(f);
    });
    affiche();
  };
  photos.addEventListener('change', () => ajoute(photos.files));
  ['dragover', 'dragenter'].forEach(n => depot.addEventListener(n, e => { e.preventDefault(); depot.classList.add('survol'); }));
  ['dragleave', 'drop'].forEach(n => depot.addEventListener(n, e => { e.preventDefault(); depot.classList.remove('survol'); }));
  depot.addEventListener('drop', e => ajoute(e.dataTransfer.files));

  /* Préremplissage depuis les services et les véhicules */
  $$('[data-vehicule]').forEach(a => a.addEventListener('click', () => {
    if ($('#merci').classList.contains('active')) return;
    choisir('vehicule', a.dataset.vehicule); etape = 2; affiche();
  }));
  $$('[data-travail]').forEach(a => a.addEventListener('click', () => {
    if ($('#merci').classList.contains('active')) return;
    choisir('travaux', a.dataset.travail, true);
    if (!etat.details.some(d => d.t === a.dataset.travail && d.d === a.dataset.detail)) etat.details.push({ t: a.dataset.travail, d: a.dataset.detail });
    etape = etat.vehicule ? 2 : 1; affiche();
  }));

  /* Galerie : défilement automatique en boucle, pause au survol ou au toucher */
  const galerie = $('.galerie');
  if (galerie && !reduit) {
    const piste = document.createElement('div'); piste.className = 'piste';
    const figs = $$('figure', galerie);
    figs.forEach(f => { $('img', f).loading = 'eager'; piste.appendChild(f); });
    figs.forEach(f => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); piste.appendChild(c); });
    galerie.appendChild(piste); galerie.classList.add('auto');
    piste.style.setProperty('--duree', figs.length * 12 + 's');
    let t;
    galerie.addEventListener('touchstart', () => { clearTimeout(t); galerie.classList.add('pause'); }, { passive: true });
    galerie.addEventListener('touchend', () => { t = setTimeout(() => galerie.classList.remove('pause'), 1500); }, { passive: true });
  }

  affiche(); surDefile();
})();
