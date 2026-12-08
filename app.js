const $ = id => document.getElementById(id);

// Compte à rebours
const now = new Date();
const jours = Math.ceil((new Date(now.getFullYear(), 11, 25) - now) / 864e5);
$('compte').textContent = jours > 0
	? `Plus que ${jours} jour${jours > 1 ? 's' : ''} avant Noël`
	: 'Joyeux Noël ! 🎄';

// Compteur de caractères
const MAX = 400, MAX_DEST = 10;
$('message').addEventListener('input', () => {
	const n = $('message').value.length;
	$('compteur').textContent = `${n} / ${MAX} caractères`;
	$('compteur').classList.toggle('limite', n >= MAX - 40);
});

// La date ne peut pas être dans le passé
$('ouverture').min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);

function bouton(tag, classe, texte) {
	const el = document.createElement(tag);
	el.className = classe; el.textContent = texte;
	return el;
}

// Création des liens (un par destinataire)
$('form').addEventListener('submit', e => {
	e.preventDefault();
	const noms = [...new Set($('prenomdestinataire').value.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean))];
	if (!noms.length) return;
	const gardes = noms.slice(0, MAX_DEST);
	const ouv = $('ouverture').value ? new Date($('ouverture').value).getTime() : 0;

	$('liste').replaceChildren();
	gardes.forEach(nom => {
		const p = new URLSearchParams({
			de: $('prenom').value.trim(),
			pour: nom,
			t: $('occasion').value,
			msg: $('message').value.trim()
		});
		if (ouv) p.set('o', ouv);
		const url = new URL('carte.html', location.href).href + '?' + p;

		const li = document.createElement('li');
		const span = document.createElement('span');
		span.textContent = nom;

		const wa = bouton('a', 'whatsapp', 'WhatsApp');
		wa.href = 'https://wa.me/?text=' + encodeURIComponent(`🎄 ${nom}, j'ai une carte de Noël pour toi : ${url}`);
		wa.target = '_blank'; wa.rel = 'noopener';

		const cp = bouton('button', 'secondaire', 'Copier');
		cp.type = 'button';
		cp.onclick = async () => {
			try { await navigator.clipboard.writeText(url); cp.textContent = 'Copié ✓'; }
			catch { cp.textContent = 'Erreur'; }
		};

		const voir = bouton('a', 'voir', 'Voir');
		voir.href = url; voir.target = '_blank'; voir.rel = 'noopener';

		li.append(span, wa, cp, voir);
		$('liste').appendChild(li);
	});

	$('titreResultat').textContent = noms.length > MAX_DEST
		? `Seuls les ${MAX_DEST} premiers prénoms ont été gardés 🎁`
		: `${gardes.length} carte${gardes.length > 1 ? 's' : ''} prête${gardes.length > 1 ? 's' : ''} 🎁`;
	$('resultat').hidden = false;
	$('resultat').scrollIntoView({ behavior: 'smooth', block: 'center' });
});