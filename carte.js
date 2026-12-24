const $ = id => document.getElementById(id);
const q = new URLSearchParams(location.hash.slice(1) || location.search); // ?… : anciens liens
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Données de la carte (lues dans le lien) ---------- */
const pour = (q.get('pour') || 'Marie').trim();
const de = (q.get('de') || 'Thomas').trim();
const salut = ['Chère', 'Cher', 'Bonjour'].includes(q.get('s')) ? q.get('s') : 'Bonjour';
const formules = {
	amitie: 'Avec toute mon amitié,',
	amour: 'Avec tout mon amour,',
	affection: 'Avec toute mon affection,'
};
const msg = (q.get('msg') || "En cette période de fêtes, je voulais te remercier pour tout ce que nous avons partagé.\n\nQue cette nouvelle année t'apporte de la joie et une excellente santé.").trim();

// En décembre, les vœux sont pour l'année suivante
const d = new Date();
const an = String(d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear());

const T = {
	noel:  { cover: 'Joyeux Noël !', sub: "Que la paix, l'amour et la joie illuminent vos cœurs.", titre: a => `Chaleureux Vœux pour ${a}`, annee: true, emoji: '🎄' },
	an:    { cover: 'Bonne année !', sub: 'Que cette nouvelle année vous apporte bonheur et réussite.', titre: a => `Meilleurs Vœux pour ${a}`, annee: true, emoji: '🎆' },
	anniv: { cover: 'Joyeux anniversaire !', sub: 'Une année de plus, mille raisons de te célébrer.', titre: () => 'Joyeux anniversaire', annee: false, emoji: '🎂' },
	mere:  { cover: 'Bonne fête maman !', sub: 'Merci pour ton amour, chaque jour.', titre: () => 'Bonne fête des mères', annee: false, emoji: '💐' }
};
const t = T[q.get('t')] ? q.get('t') : 'noel', th = T[t];
document.body.dataset.t = t;
document.querySelector('.cover h1').textContent = th.cover;
document.querySelector('.sous').textContent = th.sub;
if (t !== 'noel') {
	document.querySelector('svg.ornement').remove();
	$('emoji').hidden = false; $('emoji').textContent = th.emoji;
}
if (!th.annee) {
	document.querySelector('.annee').hidden = true;
	$('emojiL').hidden = false; $('emojiL').textContent = th.emoji;
}

$('pour').textContent = pour;
document.title = `Une carte pour ${pour} ${th.emoji}`;
$('an2').textContent = an.slice(2);
document.querySelector('.a1').textContent = an.slice(0, 2);
$('titre').textContent = th.titre(an);

/* ---------- Effet machine à écrire ---------- */
const lettre = $('lettre');

// Le texte complet est déjà dans la page (caché) : la mise en page ne bouge pas pendant la frappe
function preparer(el, texte) {
	el.dataset.texte = texte;
	el.replaceChildren();
	const v = document.createElement('span'); v.className = 'v';
	const h = document.createElement('span'); h.className = 'h'; h.textContent = texte;
	el.append(v, h);
}

// Le corps de la lettre : un paragraphe par ligne vide (textContent = pas de HTML injecté)
const corps = $('corps');
[`${salut} ${pour},`, ...msg.split(/\n+/).filter(Boolean)].forEach(texte => {
	const p = document.createElement('p');
	preparer(p, texte);
	corps.appendChild(p);
});
preparer($('formule'), formules[q.get('f')] || formules.amitie);
preparer($('signature'), de);

// Délais d'apparition en cascade (année, trait, titre)
document.querySelectorAll('#lettre .rev').forEach((el, i) => el.style.setProperty('--i', i));

let rapide = false, demarre = false;
lettre.addEventListener('click', () => { rapide = true; }); // un clic affiche tout de suite

function taper(el) {
	return new Promise(fin => {
		const texte = el.dataset.texte, v = el.querySelector('.v'), h = el.querySelector('.h');
		let i = 0;
		(function tick() {
			if (reduit || rapide) i = texte.length; else i++;
			v.textContent = texte.slice(0, i);
			h.textContent = texte.slice(i);
			if (i < texte.length) setTimeout(tick, 26); else fin();
		})();
	});
}

async function ecrire() {
	for (const el of document.querySelectorAll('[data-texte]')) {
		await taper(el);
		if (!rapide && !reduit) await new Promise(r => setTimeout(r, 300));
	}
	lettre.classList.add('fini'); // fait apparaître les boutons
}

// Le texte se lance une seule fois, quand la page 2 devient visible
new IntersectionObserver(([e]) => {
	if (e.isIntersecting && !demarre) {
		demarre = true;
		lettre.classList.add('on');
		setTimeout(ecrire, 1200); // laisse le temps à l'année et au titre d'apparaître
	}
}, { threshold: 0.35 }).observe(lettre);

/* ---------- Musique + navigation couverture -> lettre ---------- */
const musique = $('musique');
musique.volume = 0.5;
let veutSon = false;
function son(on) {
	veutSon = on;
	if (on) musique.play().catch(() => {}); else musique.pause();
	$('son').classList.toggle('mute', !on);
}
$('suite').onclick = () => {
	lettre.scrollIntoView({ behavior: 'smooth' });
	$('son').hidden = false;
	son(true); // le clic est un geste de l'utilisateur : le navigateur autorise le son
};
$('son').onclick = () => son(!veutSon);
// On coupe la musique si la personne quitte la page (par exemple pour revenir sur WhatsApp)
document.addEventListener('visibilitychange', () => {
	if (document.hidden) musique.pause();
	else if (veutSon) musique.play().catch(() => {});
});

/* ---------- Ouverture programmée ---------- */
const ouv = Number(q.get('o')) || 0;
let minuteur;
function majVerrou() {
	const reste = ouv - Date.now();
	const bloque = reste > 0;
	lettre.hidden = bloque;
	$('suite').hidden = bloque;
	$('decompte').hidden = !bloque;
	if (!bloque) { clearInterval(minuteur); return; }
	const j = Math.floor(reste / 864e5), h = Math.floor(reste % 864e5 / 36e5),
		m = Math.floor(reste % 36e5 / 6e4), s = Math.floor(reste % 6e4 / 1e3);
	$('decompte').textContent = `🔒 Cette carte s’ouvrira le ${new Date(ouv).toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}\n${j} j ${h} h ${m} min ${s} s`;
}
if (ouv) { majVerrou(); minuteur = setInterval(majVerrou, 1000); }

/* ---------- Neige et confettis sur la couverture ---------- */
const cv = $('neige'), ctx = cv.getContext('2d');
let W, H, flocons = [], confettis = [], visible = true;

function taille() {
	const dpr = window.devicePixelRatio || 1;
	W = cv.offsetWidth; H = cv.offsetHeight;
	cv.width = W * dpr; cv.height = H * dpr;
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	const nb = Math.min(110, Math.round(W / 6));
	flocons = Array.from({ length: nb }, () => ({
		x: Math.random() * W, y: Math.random() * H,
		r: 1 + Math.random() * 3,
		v: 0.4 + Math.random() * 1.1,
		ph: Math.random() * Math.PI * 2
	}));
}

function dessiner(temps) {
	ctx.clearRect(0, 0, W, H);
	ctx.fillStyle = 'rgba(255,255,255,.85)';
	for (const f of flocons) {
		if (!reduit) {
			f.y += f.v * (0.5 + f.r / 3);
			f.x += Math.sin(temps / 1200 + f.ph) * 0.4;
			if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
		}
		ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
	}
	confettis = confettis.filter(c => c.y < H + 20);
	for (const c of confettis) {
		c.vy += 0.18; c.x += c.vx; c.y += c.vy; c.rot += c.vr;
		ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
		ctx.fillStyle = c.col; ctx.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2); ctx.restore();
	}
}

// Toucher la décoration : elle se secoue et lâche des confettis
const COULEURS = ['#f2c14e', '#ffffff', '#ff9bb0', '#ffd98a'];
function fete(e) {
	const el = e.currentTarget, r = el.getBoundingClientRect(), cr = cv.getBoundingClientRect();
	el.classList.remove('secoue'); void el.offsetWidth; el.classList.add('secoue');
	if (reduit) return;
	for (let i = 0; i < 70; i++) confettis.push({
		x: r.left + r.width / 2 - cr.left, y: r.top + r.height * 0.6 - cr.top,
		vx: (Math.random() - 0.5) * 9, vy: -2 - Math.random() * 8,
		s: 5 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
		col: COULEURS[i % COULEURS.length]
	});
	if (navigator.vibrate) navigator.vibrate(30);
}
document.querySelectorAll('.ornement').forEach(el => { el.style.cursor = 'pointer'; el.addEventListener('click', fete); });

function boucle(temps) {
	if (visible) dessiner(temps);
	if (!reduit) requestAnimationFrame(boucle);
}

taille();
dessiner(0);
if (!reduit) requestAnimationFrame(boucle);
addEventListener('resize', () => { taille(); dessiner(0); });
// On arrête la neige quand la couverture n'est plus visible (économise la batterie)
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe($('cover'));

/* ---------- Télécharger la carte en image ---------- */
$('telecharger').onclick = async () => {
	const b = $('telecharger'), texte = b.textContent;
	b.textContent = 'Création de l’image…';
	document.body.classList.add('capture');
	try {
		const canvas = await html2canvas(lettre, { scale: 2, backgroundColor: '#f4f1ea' });
		const blob = await new Promise(ok => canvas.toBlob(ok, 'image/png'));
		const fichier = new File([blob], 'ma-carte.png', { type: 'image/png' });
		if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
			try { await navigator.share({ files: [fichier] }); } catch {}
		} else {
			const a = document.createElement('a');
			a.href = URL.createObjectURL(blob); a.download = 'ma-carte.png'; a.click();
			setTimeout(() => URL.revokeObjectURL(a.href), 4000);
		}
		b.textContent = texte;
	} catch {
		b.textContent = 'Échec, réessaie';
	} finally {
		document.body.classList.remove('capture');
	}
};