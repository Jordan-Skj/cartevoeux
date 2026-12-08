const $ = id => document.getElementById(id);

// Compte à rebours
const now = new Date();
const jours = Math.ceil((new Date(now.getFullYear(), 11, 25) - now) / 864e5);
$('compte').textContent = jours > 0
	? `Plus que ${jours} jour${jours > 1 ? 's' : ''} avant Noël`
	: 'Joyeux Noël ! 🎄';

// Compteur de caractères
const MAX = 400;
$('message').addEventListener('input', () => {
	const n = $('message').value.length;
	$('compteur').textContent = `${n} / ${MAX} caractères`;
	$('compteur').classList.toggle('limite', n >= MAX - 40);
});

// Création du lien
let url = '';
$('form').addEventListener('submit', e => {
	e.preventDefault();
	const p = new URLSearchParams({
		de: $('prenom').value.trim(),
		pour: $('prenomdestinataire').value.trim(),
		t: $('occasion').value,
		msg: $('message').value.trim()
	});
	url = new URL('carte.html', location.href).href + '?' + p;
	$('lien').textContent = url;
	$('wa').href = 'https://wa.me/?text=' + encodeURIComponent("🎄 J'ai une carte de Noël pour toi : " + url);
	$('voir').href = url;
	$('resultat').hidden = false;
	if (navigator.share) $('partager').hidden = false;
	$('resultat').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

$('copier').onclick = async () => {
	try { await navigator.clipboard.writeText(url); $('copier').textContent = 'Lien copié ✓'; }
	catch { $('copier').textContent = 'Copie le lien à la main'; }
};

$('partager').onclick = async () => {
	try { await navigator.share({ title: 'Une carte pour toi', text: "💌 J'ai une carte pour toi :", url }); } catch {}
};