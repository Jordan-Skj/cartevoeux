const $ = id => document.getElementById(id);
const q = new URLSearchParams(location.search);

/* ---------- Données de la carte (lues dans le lien) ---------- */
const pour = (q.get('pour') || 'Marie').trim();
const de = (q.get('de') || 'Thomas').trim();
const salut = ['Chère', 'Cher', 'Bonjour'].includes(q.get('s')) ? q.get('s') : 'Chère';
const formules = {
	amitie: 'Avec toute mon amitié,',
	amour: 'Avec tout mon amour,',
	affection: 'Avec toute mon affection,'
};
const msg = (q.get('msg') || "En cette période de fêtes, je voulais te remercier pour tout ce que nous avons partagé.\n\nQue cette nouvelle année t'apporte de la joie et une excellente santé.").trim();

// En décembre, les vœux sont pour l'année suivante
const d = new Date();
const an = String(d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear());

$('pour').textContent = pour;
document.title = `Une carte de Noël pour ${pour} 🎄`;
$('an2').textContent = an.slice(2);
document.querySelector('.a1').textContent = an.slice(0, 2);
$('titre').textContent = `Chaleureux Vœux pour ${an}`;
$('formule').textContent = formules[q.get('f')] || formules.amitie;
$('signature').textContent = de;

// Le corps de la lettre : un paragraphe par ligne vide (textContent = pas de HTML injecté)
const corps = $('corps');
const paragraphes = [`${salut} ${pour},`, ...msg.split(/\n+/).filter(Boolean)];
paragraphes.forEach(t => {
	const p = document.createElement('p');
	p.className = 'rev';
	p.textContent = t;
	corps.appendChild(p);
});

// Délais d'apparition en cascade
document.querySelectorAll('#lettre .rev').forEach((el, i) => el.style.setProperty('--i', i));

/* ---------- Navigation : couverture -> lettre ---------- */
const lettre = $('lettre');
$('suite').onclick = () => lettre.scrollIntoView({ behavior: 'smooth' });
new IntersectionObserver(([e]) => { if (e.isIntersecting) lettre.classList.add('on'); }, { threshold: 0.35 }).observe(lettre);

/* ---------- Neige sur la couverture ---------- */
const cv = $('neige'), ctx = cv.getContext('2d');
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, flocons = [], visible = true;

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

function dessiner(t) {
	ctx.clearRect(0, 0, W, H);
	ctx.fillStyle = 'rgba(255,255,255,.85)';
	for (const f of flocons) {
		if (!reduit) {
			f.y += f.v * (0.5 + f.r / 3);
			f.x += Math.sin(t / 1200 + f.ph) * 0.4;
			if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
		}
		ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
	}
}

function boucle(t) {
	if (visible) dessiner(t);
	if (!reduit) requestAnimationFrame(boucle);
}

taille();
dessiner(0);
if (!reduit) requestAnimationFrame(boucle);
addEventListener('resize', () => { taille(); dessiner(0); });
// On arrête la neige quand la couverture n'est plus visible (économise la batterie)
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe($('cover'));