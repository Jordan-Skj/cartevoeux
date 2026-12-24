const $ = id => document.getElementById(id);

// Compte à rebours : Noël jusqu'au 25, puis Nouvel An
const now = new Date();
const auj = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const mois = now.getMonth(), jour = now.getDate();
const dans = date => Math.round((date - auj) / 864e5);
const plusQue = (n, fete) => `Plus que ${n} jour${n > 1 ? 's' : ''} avant ${fete}`;
let compte = '';
if (mois === 0 && jour <= 15) compte = 'Bonne année ! 🎆';
else if (mois === 11 && jour === 25) compte = 'Joyeux Noël ! 🎄';
else if (mois === 11 && jour > 25) compte = plusQue(dans(new Date(now.getFullYear() + 1, 0, 1)), 'le Nouvel An');
else if (mois >= 9) compte = plusQue(dans(new Date(now.getFullYear(), 11, 25)), 'Noël');
$('compte').textContent = compte;
$('compte').hidden = !compte;

// Occasion proposée selon la date
$('occasion').value = (mois === 11 && jour > 25) || (mois === 0 && jour <= 15) ? 'an'
	: mois >= 9 ? 'noel' : 'anniv';

// Texte du message WhatsApp selon l'occasion
const PARTAGE = {
	noel: ['🎄', 'une carte de Noël'],
	an: ['🎆', 'une carte de Nouvel An'],
	anniv: ['🎂', "une carte d'anniversaire"]
};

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
			msg: $('message').value.trim(),
			s: $('salut').value,
			f: $('formule').value
		});
		if (ouv) p.set('o', ouv);
		const url = new URL('carte.html', location.href).href + '#' + p;

		const li = document.createElement('li');
		const span = document.createElement('span');
		span.textContent = nom;

		const wa = bouton('a', 'whatsapp', 'WhatsApp');
		const [emoji, carte] = PARTAGE[$('occasion').value];
		wa.href = 'https://wa.me/?text=' + encodeURIComponent(`${emoji} ${nom}, j'ai ${carte} pour toi : ${url}`);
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

// Messages prédéfinis : ils remplissent la zone de texte, qui reste modifiable
const MODELES = {
	noel: {
		'Chaleureux': "Je te souhaite un très joyeux Noël, rempli de paix, de rires et de bons moments avec ceux que tu aimes.",
		'Famille': "En ce jour de Noël, je pense fort à toi. Que notre famille reste unie et que la joie remplisse ta maison.",
		'Spirituel': "Que la naissance du Christ apporte la paix dans ton cœur et ses bénédictions sur ta famille. Joyeux Noël !"
	},
	an: {
		'Chaleureux': "Bonne et heureuse année ! Qu'elle t'apporte la santé, la joie et la réussite dans tout ce que tu entreprends.",
		'Reconnaissance': "Merci pour tous les moments partagés cette année. Que la nouvelle soit encore plus belle pour toi.",
		'Spirituel': "Que Dieu te bénisse et te garde tout au long de cette nouvelle année. Santé, paix et prospérité !"
	},
	anniv: {
		'Chaleureux': "Joyeux anniversaire ! Que cette nouvelle année de ta vie soit pleine de joie, de santé et de belles surprises.",
		'Amitié': "Une année de plus et toujours la même belle personne. Merci d'être là. Profite bien de ta journée !",
		'Spirituel': "Joyeux anniversaire ! Que Dieu t'accorde longue vie, santé et tout ce que ton cœur désire."
	}
};

function remplirModeles() {
	const textes = MODELES[$('occasion').value];
	$('modele').replaceChildren(new Option("J'écris mon propre message", ''),
		...Object.entries(textes).map(([nom, texte]) => new Option(nom, texte)));
}
function ecrireMessage(texte) {
	$('message').value = texte;
	$('message').dispatchEvent(new Event('input')); // met le compteur à jour
}

let dernierModele = '';
$('modele').addEventListener('change', () => {
	const texte = $('modele').value;
	// Ne pas effacer sans prévenir un message écrit ou retouché à la main
	const perso = $('message').value.trim() && $('message').value !== dernierModele;
	if (texte && (!perso || confirm('Remplacer ton message par ce modèle ?'))) {
		ecrireMessage(texte);
		dernierModele = texte;
	}
});
$('occasion').addEventListener('change', () => {
	// Un modèle non retouché ne convient plus à la nouvelle occasion : on le retire
	if (dernierModele && $('message').value === dernierModele) ecrireMessage('');
	dernierModele = '';
	remplirModeles();
});
remplirModeles();
