import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatHeyPabloMessage, normalizeHeyPabloText } from '../src/utils/heyPabloFormatting.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function read(relPath) {
    return readFileSync(path.join(root, relPath), 'utf8');
}

function readJson(relPath) {
    return JSON.parse(read(relPath));
}

function walk(dir, ignored = new Set(['.git', '.vercel', '.firebase', '.claude', 'dist', 'node_modules'])) {
    const out = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (ignored.has(entry.name)) continue;
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...walk(fullPath, ignored));
        else out.push(fullPath);
    }
    return out;
}

function assertContains(haystack, needle, label) {
    assert.ok(haystack.includes(needle), `${label} doit contenir ${needle}`);
}

for (const relPath of ['package.json', 'vercel.json', 'manifest.json', 'firebase.json']) {
    readJson(relPath);
}

assert.ok(existsSync(path.join(root, 'docs/ARCHITECTURE.md')), 'La doc architecture doit exister.');

const formatted = formatHeyPabloMessage('Voici l essentiel : 1. **Creer un espace** - panier. 2. `Securiser` la maison ? <script>');
const plain = normalizeHeyPabloText('**A retenir** : `calme` ?');
assert.ok(!formatted.includes('**'), 'Hey Pablo ne doit pas afficher de Markdown gras brut.');
assert.ok(!formatted.includes('`'), 'Hey Pablo ne doit pas afficher de backticks bruts.');
assert.ok(formatted.includes('&lt;script&gt;'), 'Hey Pablo doit echapper le HTML.');
assert.ok(formatted.includes('<br><br>1.'), 'Hey Pablo doit aerer les listes numerotees.');
assert.equal(plain, 'A retenir : calme?');

const api = read('api/pablo-chat.js');
const avatarApi = read('api/pablo-avatar.js');
assertContains(api, 'verifyFirebaseUser', 'Le proxy IA');
assertContains(api, 'ALLOWED_ORIGINS', 'Le proxy IA');
assertContains(api, 'GROQ_API_KEY', 'Le proxy IA');
assertContains(api, 'Cache-Control", "no-store"', 'Le proxy IA');
assert.ok(!api.includes('Access-Control-Allow-Origin", "*"'), 'Le proxy IA ne doit pas ouvrir CORS a tout le monde.');
assertContains(avatarApi, 'verifyFirebaseUser', 'Le proxy avatar IA');
assertContains(avatarApi, 'OPENAI_IMAGE_MODEL', 'Le proxy avatar IA');
assertContains(avatarApi, 'OPENAI_API_KEY', 'Le proxy avatar IA');
assertContains(avatarApi, 'https://api.openai.com/v1/images/edits', 'Le proxy avatar IA');
assertContains(avatarApi, 'MAX_IMAGE_BYTES', 'Le proxy avatar IA');
assertContains(avatarApi, 'enforceRateLimit', 'Le proxy avatar IA');
assert.ok(!avatarApi.includes('Access-Control-Allow-Origin", "*"'), 'Le proxy avatar IA ne doit pas ouvrir CORS a tout le monde.');

const app = read('app.js');
const firestoreRules = read('firestore.rules');
const chatClient = read('src/services/pabloChatClient.mjs');
const avatarClient = read('src/services/pabloAvatarClient.mjs');
assertContains(app, 'formatHeyPabloMessage', 'app.js');
assertContains(app, 'callPabloChat', 'Service Hey Pablo');
assertContains(app, 'callPabloAvatar', 'Service avatar IA');
assertContains(app, 'PABLO_AVATAR_API_URL', 'Service avatar IA');
assertContains(app, 'VITE_FIREBASE_APPCHECK_SITE_KEY', 'App Check');
assertContains(app, 'exportPabloData', 'Export utilisateur');
assertContains(app, 'clearLocalCacheFromSettings', 'Cache utilisateur');
assertContains(app, 'client_error', 'Monitoring client');
assertContains(app, 'client_promise_error', 'Monitoring client');
assertContains(app, 'copyChatMessage', 'Hey Pablo premium');
assertContains(app, 'saveChatMessage', 'Hey Pablo premium');
assertContains(app, 'saveChatMessageToHealth', 'Hey Pablo vers carnet sante');
assertContains(app, 'rateChatMessage', 'Hey Pablo premium');
assertContains(app, 'askChatFollowUp', 'Hey Pablo premium');
assertContains(app, 'clearChatHistory', 'Hey Pablo premium');
assertContains(app, 'isChatSending', 'Hey Pablo anti double envoi');
assertContains(app, 'getDefaultHealthExtras', 'Profil sante premium');
assertContains(app, 'getProfileHealthScore', 'Profil sante premium');
assertContains(app, 'CARE_RULES', 'Rappels intelligents');
assertContains(app, 'EMERGENCY_GUIDES', 'Mode urgence');
assertContains(app, 'openEmergencyGuide', 'Mode urgence');
assertContains(app, 'saveEmergencyContacts', 'Contacts urgence');
assertContains(app, 'prepareAvatarSourceDataUrl', 'Avatar IA premium');
assertContains(app, 'magic_avatar_ai_generated', 'Avatar IA premium');
assertContains(app, 'useMagicAvatarAsProfile', 'Avatar magique actif');
assertContains(app, 'downloadMagicAvatar', 'Avatar magique actif');
assert.ok(!app.includes('cartoonizeImageData'), 'Le createur avatar ne doit pas utiliser le filtre local cheap.');
assert.ok(!app.includes('bientôt disponible'), 'Le createur avatar ne doit plus etre un faux bouton.');
assertContains(chatClient, 'getIdToken', 'Service Hey Pablo');
assertContains(chatClient, 'AbortController', 'Service Hey Pablo');
assertContains(chatClient, 'Authorization', 'Service Hey Pablo');
assertContains(avatarClient, 'getIdToken', 'Service avatar IA');
assertContains(avatarClient, 'AbortController', 'Service avatar IA');
assertContains(avatarClient, 'Authorization', 'Service avatar IA');
assert.ok(!app.includes('sk-proj-'), 'Aucune cle OpenAI ne doit etre dans app.js.');

const vercel = read('vercel.json');
assertContains(vercel, 'X-Content-Type-Options', 'Headers Vercel');
assertContains(vercel, 'Cross-Origin-Opener-Policy', 'Headers Vercel');
assertContains(vercel, 'same-origin-allow-popups', 'Headers Vercel');
const sitemap = read('public/sitemap.xml');
const llms = read('public/llms.txt');
const indexHtml = read('index.html');
assertContains(indexHtml, 'id="chat-send-btn"', 'Chat accessible');
assertContains(indexHtml, 'enterkeyhint="send"', 'Chat mobile');
assertContains(indexHtml, 'clearChatHistory()', 'Chat reset');
assertContains(indexHtml, 'profile-quality-fill', 'Profil sante premium');
assertContains(indexHtml, 'profile-birthdate', 'Profil sante premium');
assertContains(indexHtml, 'emergency-guide-panel', 'Mode urgence');
assertContains(indexHtml, "openEmergencyGuide('poison')", 'Mode urgence');
assertContains(indexHtml, 'magic-avatar-result', 'Avatar magique actif');
assertContains(indexHtml, 'magic-avatar-style', 'Avatar IA premium');
assertContains(indexHtml, "La photo est envoyée à OpenAI", 'Consentement avatar IA');
assertContains(indexHtml, 'useMagicAvatarAsProfile()', 'Avatar magique actif');
assertContains(app, 'applyBreederAccessUI', 'Accès Pablo Pro réservé');
assertContains(app, 'submitBreederAccessRequest', 'Demande accès éleveur');
assertContains(app, 'refreshBreederAccess', 'Actualisation du rôle éleveur');
assertContains(indexHtml, 'id="breeder-access-refresh"', 'Actualisation du rôle éleveur');
assertContains(app, 'runTransaction(db', 'Cession atomique');
assertContains(app, 'CESSION_ALREADY_CLAIMED', 'Cession sans double attribution');
assertContains(app, 'cession_${cessionId}', 'Import cession idempotent');
assertContains(app, "getLocalData(newId, 'profile', null)", 'Reprise import cession interrompu');
assertContains(firestoreRules, 'request.resource.data.keys().hasAll', 'Validation serveur des demandes éleveur');
assertContains(firestoreRules, "data.get('breederAccess', false) == true", 'Vérification du rôle éleveur côté Firestore');

assertContains(app, 'function renderDashboardOverview()', 'Synthèse tableau de bord');
assertContains(app, 'pablo-dashboard-overview', 'Synthèse tableau de bord');
assertContains(firestoreRules, 'affectedKeys().hasOnly', 'Cession : champs de revendication limités');
assertContains(app, 'careWithoutHistory', 'Rappels sans fausse échéance');
const dashboardStart = app.indexOf('function renderDashboardOverview()');
const dashboardEnd = app.indexOf('// TRACKERS QUOTIDIENS', dashboardStart);
const remindersStart = app.indexOf('function renderReminders()');
const remindersEnd = app.indexOf('// ÉDUCATION', remindersStart);
assert.ok(dashboardStart >= 0 && dashboardEnd > dashboardStart, 'Le tableau de bord doit avoir une fonction autonome.');
assert.ok(!app.slice(dashboardStart, dashboardEnd).includes('careWithoutHistory'), 'Le tableau de bord ne doit pas référencer les rappels locaux.');
assert.ok(remindersStart >= 0 && remindersEnd > remindersStart, 'Les rappels doivent avoir une fonction autonome.');
assertContains(app.slice(remindersStart, remindersEnd), 'careWithoutHistory.length > 0', 'Rappels sans historique');

assertContains(app, 'function getTodayIsoDate()', 'Dates locales');
assertContains(app, 'getTodayIsoDate();', 'Trackers date locale');
assertContains(indexHtml, 'data-breeder-nav hidden class="pablo-shortcut"', 'Raccourci Pablo Pro restreint');

assertContains(indexHtml, 'id="pablo-dashboard-overview"', 'Synthèse tableau de bord');
assertContains(indexHtml, 'Les échéances sont des repères d'organisation', 'Prudence des rappels santé');

assertContains(indexHtml, 'id="pro-access-gate"', 'Verrou espace éleveur');
assertContains(indexHtml, 'data-breeder-nav hidden', 'Navigation espace éleveur masquée');
assertContains(firestoreRules, "match /breeder_access_requests/{uid}", 'Demandes accès éleveur');
assertContains(firestoreRules, 'request.resource.data.get(\'breederAccess\', false) == resource.data.get(\'breederAccess\', false)', 'Rôle éleveur non modifiable par le client');

const seoPages = [
    'carnet-sante-chien-numerique',
    'rappel-vaccin-chien',
    'application-eleveur-canin',
    'ration-berger-allemand',
    'calendrier-vaccins-chiot',
    'suivi-poids-chiot',
    'alimentation-chiot-croissance'
];

for (const slug of seoPages) {
    const relPath = `public/blog/${slug}.html`;
    assert.ok(existsSync(path.join(root, relPath)), `${relPath} doit exister.`);
    const html = read(relPath);
    assertContains(indexHtml, '<meta name="description"', relPath);
    assertContains(indexHtml, '<link rel="canonical"', relPath);
    assertContains(indexHtml, 'application/ld+json', relPath);
    assertContains(vercel, `/blog/${slug}`, 'vercel.json');
    assertContains(sitemap, `https://www.pablocanin.fr/blog/${slug}`, 'sitemap.xml');
    assertContains(llms, `/blog/${slug}`, 'llms.txt');
}

for (const relPath of ['sw.js', 'public/sw.js']) {
    const sw = read(relPath);
    assertContains(sw, "url.pathname.startsWith('/api/')", relPath);
    assertContains(sw, 'CACHE_NAME', relPath);
}

const sourceFiles = walk(root)
    .filter(file => /\.(js|mjs|html|json|md|xml|txt|rules)$/i.test(file))
    .filter(file => !file.endsWith('.env') && !file.includes(`${path.sep}package-lock.json`));

for (const file of sourceFiles) {
    const content = readFileSync(file, 'utf8');
    assert.ok(!/sk-proj-[A-Za-z0-9_-]{20,}/.test(content), `Cle OpenAI detectee dans ${path.relative(root, file)}`);
}

console.log('Pablo quality check OK');
