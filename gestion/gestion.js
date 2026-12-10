(() => {
  const CLE = 'gch-crm-v1', WEB = 'gch-web';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const IMG = { 'Tracteur routier': 'pete-avant.jpg', 'Camion de service ou nacelle': 'apres-2.jpg', 'Camion à grue ou plateforme': 'grue-bleue.jpg', 'Machinerie industrielle ou agricole': 'loadall.jpg' };
  const ETAPES = [['À rappeler', '#e3a83f'], ['Estimation envoyée', '#8fb8e8'], ['Travaux planifiés', '#c9a6e8'], ['En atelier', '#ff8d73'], ['Livré', '#7fc98a']];
  const h = n => Date.now() - n * 3600e3;
  const depart = () => ({
    demandes: [
      { id: 'd1', date: h(2), nom: 'Marc-André Bolduc', entreprise: 'Transport Bolduc', tel: '819 555-0142', courriel: 'ma.bolduc@exemple.ca', vehicule: 'Tracteur routier', travaux: ['Sablage', 'Peinture'], photos: 3, note: 'Peterbilt 2012, châssis rouillé, on veut garder le rouge.', statut: 'Nouvelle' },
      { id: 'd2', date: h(5), nom: 'Julie Ouellet', entreprise: 'Ferme Ouellet et fils', tel: '819 555-0177', courriel: '', vehicule: 'Machinerie industrielle ou agricole', travaux: ['Sablage', 'Peinture'], photos: 4, note: 'Épandeur à fumier, avant la saison.', statut: 'Nouvelle' },
      { id: 'd3', date: h(26), nom: 'Steve Gagnon', entreprise: 'Excavation SG', tel: '819 555-0109', courriel: 'steve@exemple.ca', vehicule: 'Camion à grue ou plateforme', travaux: ['Débosselage', 'Peinture'], photos: 2, note: 'Accrochage côté passager, dossier d’assurance ouvert.', statut: 'Rappelée' },
      { id: 'd4', date: h(50), nom: 'Caroline Pellerin', entreprise: '', tel: '819 555-0188', courriel: 'c.pellerin@exemple.ca', vehicule: 'Autre (VR, remorque, bateau, pièce)', travaux: ['Peinture'], photos: 1, note: 'Remorque à chevaux, deux tons.', statut: 'Pipeline' },
      { id: 'd5', date: h(96), nom: 'Luc Therrien', entreprise: 'Lignes Therrien', tel: '819 555-0155', courriel: '', vehicule: 'Camion de service ou nacelle', travaux: ['Sablage', 'Débosselage', 'Peinture'], photos: 6, note: 'Remise à neuf complète, deux unités.', statut: 'Pipeline' }
    ],
    cartes: [
      { id: 'c1', nom: 'Caroline Pellerin', entreprise: '', vehicule: 'Remorque à chevaux', travaux: 'Peinture', montant: 3200, etape: 0 },
      { id: 'c2', nom: 'Luc Therrien', entreprise: 'Lignes Therrien', vehicule: 'Camions-nacelles (2)', travaux: 'Remise à neuf complète', montant: 38500, etape: 1 },
      { id: 'c3', nom: 'Pascal Roy', entreprise: 'Béton Roy', vehicule: 'Bétonnière', travaux: 'Sablage, peinture', montant: 14800, etape: 1 },
      { id: 'c4', nom: 'Nadia Fortier', entreprise: 'Fortier Transport', vehicule: 'Tracteur routier', travaux: 'Peinture complète', montant: 12400, etape: 2 },
      { id: 'c5', nom: 'Éric Lemay', entreprise: 'Municipalité (voirie)', vehicule: 'Niveleuse', travaux: 'Sablage, peinture', montant: 21000, etape: 3 },
      { id: 'c6', nom: 'Alain Côté', entreprise: 'Ferme Côté', vehicule: 'Benne basculante', travaux: 'Sablage, peinture', montant: 6900, etape: 3 },
      { id: 'c7', nom: 'Sophie Hébert', entreprise: 'Grues Hébert', vehicule: 'Camion à grue', travaux: 'Débosselage, peinture', montant: 17300, etape: 4 }
    ]
  });
  let d;
  try { d = JSON.parse(localStorage.getItem(CLE)) || depart(); } catch { d = depart(); }
  // Demandes venues du vrai formulaire du site (même navigateur)
  try {
    const web = JSON.parse(localStorage.getItem(WEB) || '[]');
    web.forEach(w => { if (!d.demandes.some(x => x.id === w.id)) d.demandes.unshift({ ...w, statut: 'Nouvelle', duSite: true }); });
  } catch {}
  const sauve = () => { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} };
  sauve();
  const argent = n => n.toLocaleString('fr-CA') + ' $';
  const quand = t => { const m = Math.round((Date.now() - t) / 60e3); return m < 2 ? "à l'instant" : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toast = m => { const t = $('[data-toast]'); t.textContent = m; t.classList.add('vu'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('vu'), 2200); };
  const vig = (x, cls = 'vig') => x.images && x.images.length ? `<img class="${cls}" src="${x.images[0]}" alt="Photo du client">` : IMG[x.vehicule] ? `<img class="${cls}" src="../img/${IMG[x.vehicule]}" alt="">` : (cls === 'vig' ? `<span class="vig">${x.photos} photo${x.photos > 1 ? 's' : ''}</span>` : '');
  const badge = () => { const n = d.demandes.filter(x => x.statut === 'Nouvelle').length; $$('[data-badge]').forEach(b => { b.textContent = n; b.hidden = !n; }); };
  $('[data-reset]').addEventListener('click', () => { localStorage.removeItem(CLE); localStorage.removeItem(WEB); location.reload(); });

  const fiche = $('[data-fiche]'), voile = $('[data-voile]');
  const ferme = () => { fiche.hidden = voile.hidden = true; };
  voile.addEventListener('click', ferme);
  addEventListener('keydown', e => e.key === 'Escape' && ferme());

  /* ---------- Demandes ---------- */
  if (document.body.dataset.page === 'demandes') {
    let filtre = 'Toutes';
    const rendu = () => {
      const sem = d.demandes.filter(x => Date.now() - x.date < 7 * 864e5).length;
      const n = s => d.demandes.filter(x => x.statut === s).length;
      $('[data-chiffres]').innerHTML = [[n('Nouvelle'), 'nouvelles à traiter'], [sem, 'reçues cette semaine'], [n('Rappelée'), 'clients rappelés'], [n('Pipeline'), 'passées au pipeline']].map(c => `<div class="chiffre"><b>${c[0]}</b><span>${c[1]}</span></div>`).join('');
      $('[data-filtres]').innerHTML = ['Toutes', 'Nouvelle', 'Rappelée', 'Pipeline', 'Archivée'].map(f => `<button role="tab" aria-selected="${f === filtre}" data-f="${f}">${f === 'Toutes' ? 'Toutes' : f === 'Pipeline' ? 'Au pipeline' : f + 's'}</button>`).join('');
      const l = d.demandes.filter(x => filtre === 'Toutes' ? x.statut !== 'Archivée' : x.statut === filtre).sort((a, b) => b.date - a.date);
      $('[data-liste]').innerHTML = l.length ? l.map(x => `<button class="demande ${x.statut === 'Nouvelle' ? 'nouvelle' : ''}" data-id="${x.id}">
        ${vig(x)}
        <span><strong>${esc(x.nom)}</strong><small>${esc(x.entreprise || 'Particulier')} · ${esc(x.vehicule)}</small></span>
        <span class="travaux">${x.travaux.map(t => `<i class="tag" style="font-style:normal">${esc(t)}</i>`).join('')}</span>
        <span class="etat ${x.statut}">${x.statut === 'Pipeline' ? 'Au pipeline' : x.statut}</span>
        <span class="quand">${quand(x.date)}</span></button>`).join('') : '<div class="vide">Aucune demande dans cette vue.</div>';
      badge();
    };
    const ouvre = id => {
      const x = d.demandes.find(y => y.id === id); if (!x) return;
      fiche.innerHTML = `<button class="x" aria-label="Fermer">×</button>
        <h2>${esc(x.nom)}</h2><p class="sous">${esc(x.entreprise || 'Particulier')} · reçue ${quand(x.date)}${x.duSite ? ' · depuis le formulaire du site' : ''}</p>
        ${vig(x, 'grand')}
        <dl><div><dt>Véhicule</dt><dd>${esc(x.vehicule)}</dd></div><div><dt>Travaux</dt><dd>${esc(x.travaux.join(', '))}</dd></div>
        <div><dt>Photos</dt><dd>${x.photos ? x.photos + ' jointe' + (x.photos > 1 ? 's' : '') : 'Aucune'}</dd></div></dl>
        ${x.images && x.images.length ? `<div class="photos-c">${x.images.map((u, i) => `<button type="button" data-photo="${i}" aria-label="Agrandir la photo ${i + 1}"><img src="${u}" alt="Photo ${i + 1} du client"></button>`).join('')}</div>` : ''}
        <dl style="margin-top:0"><div><dt>Note</dt><dd>${esc(x.note || '—')}</dd></div>
        <div><dt>Téléphone</dt><dd>${esc(x.tel)}</dd></div><div><dt>Courriel</dt><dd>${esc(x.courriel || '—')}</dd></div>
        <div><dt>Statut</dt><dd><span class="etat ${x.statut}">${x.statut === 'Pipeline' ? 'Au pipeline' : x.statut}</span></dd></div></dl>
        <div class="actions">
          <a class="btn or" href="tel:${esc(x.tel.replace(/\D/g, ''))}" data-a="Rappelée">Appeler ${esc(x.tel)}</a>
          ${x.statut !== 'Pipeline' ? '<button class="btn ligne" data-a="Pipeline">Envoyer au pipeline</button>' : '<a class="btn ligne" href="pipeline.html">Voir dans le pipeline</a>'}
          ${x.statut === 'Nouvelle' ? '<button class="btn ligne" data-a="Rappelée">Marquer comme rappelée</button>' : ''}
          ${x.statut !== 'Archivée' ? '<button class="btn discret" data-a="Archivée">Archiver</button>' : ''}
        </div>`;
      fiche.hidden = voile.hidden = false;
      $('.x', fiche).onclick = ferme; $('.x', fiche).focus();
      $$('[data-photo]', fiche).forEach(b => b.addEventListener('click', () => { const g = $('img.grand', fiche); if (g) { g.src = x.images[+b.dataset.photo]; g.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } $$('[data-photo]', fiche).forEach(o => o.classList.toggle('actif', o === b)); }));
      $$('[data-a]', fiche).forEach(b => b.addEventListener('click', () => {
        const a = b.dataset.a;
        if (a === 'Pipeline' && !d.cartes.some(c => c.src === x.id)) d.cartes.unshift({ id: 'c' + Date.now(), src: x.id, nom: x.nom, entreprise: x.entreprise, vehicule: x.vehicule, travaux: x.travaux.join(', '), montant: 0, etape: 0, image: (x.images || [])[0] || '' });
        if (!(a === 'Rappelée' && x.statut !== 'Nouvelle')) x.statut = a;
        sauve(); rendu(); ouvre(id);
        toast(a === 'Pipeline' ? 'Ajoutée au pipeline, colonne « À rappeler »' : a === 'Archivée' ? 'Demande archivée' : 'Marquée comme rappelée');
        if (a === 'Archivée') ferme();
      }));
    };
    $('[data-filtres]').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filtre = b.dataset.f; rendu(); } });
    $('[data-liste]').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) ouvre(b.dataset.id); });
    rendu();
  }

  /* ---------- Pipeline ---------- */
  if (document.body.dataset.page === 'pipeline') {
    const zone = $('[data-colonnes]');
    const bouge = (id, n) => { const c = d.cartes.find(x => x.id === id); if (!c || n < 0 || n > 4 || c.etape === n) return; c.etape = n; sauve(); rendu(); toast(`${c.nom} → ${ETAPES[n][0]}`); };
    const rendu = () => {
      zone.innerHTML = ETAPES.map(([nom, coul], i) => {
        const cs = d.cartes.filter(c => c.etape === i), tot = cs.reduce((s, c) => s + c.montant, 0);
        return `<div class="col" data-col="${i}" style="--coul:${coul}"><header><h2>${nom}</h2><span>${cs.length} · ${argent(tot)}</span></header><div class="barre"></div><div class="cartes">${cs.map(c => `
          <article class="carte" draggable="true" data-id="${c.id}">${c.image ? `<img class="photo-carte" src="${c.image}" alt="" draggable="false">` : ''}<strong>${esc(c.nom)}</strong><small>${esc(c.entreprise || 'Particulier')}</small><small>${esc(c.vehicule)} · ${esc(c.travaux)}</small>
          <div class="pied-c"><span class="montant">${c.montant ? argent(c.montant) : 'À estimer'}</span><span class="fleches"><button aria-label="Reculer d'une étape" data-m="-1" ${i === 0 ? 'disabled' : ''}>←</button><button aria-label="Avancer d'une étape" data-m="1" ${i === 4 ? 'disabled' : ''}>→</button></span></div></article>`).join('')}</div></div>`;
      }).join('');
      const actif = d.cartes.filter(c => c.etape < 4).reduce((s, c) => s + c.montant, 0);
      $('[data-total]').innerHTML = `<b>${argent(actif)}</b>en cours, ${d.cartes.filter(c => c.etape < 4).length} dossiers`;
      badge();
    };
    zone.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; const c = d.cartes.find(x => x.id === b.closest('.carte').dataset.id); bouge(c.id, c.etape + +b.dataset.m); });
    let enMain = null;
    zone.addEventListener('dragstart', e => { const c = e.target.closest('.carte'); if (!c) return; enMain = c.dataset.id; c.classList.add('glisse'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', enMain); });
    zone.addEventListener('dragend', () => { enMain = null; $$('.cible,.glisse', zone).forEach(x => x.classList.remove('cible', 'glisse')); });
    zone.addEventListener('dragover', e => { const col = e.target.closest('.col'); if (!col || !enMain) return; e.preventDefault(); $$('.cible', zone).forEach(x => x !== col && x.classList.remove('cible')); col.classList.add('cible'); });
    zone.addEventListener('drop', e => { const col = e.target.closest('.col'); if (!col || !enMain) return; e.preventDefault(); bouge(enMain, +col.dataset.col); });
    rendu();
  }
})();
