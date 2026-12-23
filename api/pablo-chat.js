// api/pablo-chat.js
import { createVerify } from "node:crypto";

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "pablo-app-f6057";
const FIREBASE_ISSUER = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
const GOOGLE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
const ALLOWED_ORIGINS = new Set([
    "https://www.pablocanin.fr",
    "https://pablocanin.fr",
    "https://pablo-app-roan.vercel.app"
]);

let cachedCerts = null;
let certsExpiresAt = 0;
const rateLimitBuckets = new Map();

const SERVER_SYSTEM_PROMPT = [
    "Tu es Hey Pablo, assistant specialise en bien-etre animal.",
    "Tu refuses les demandes hors domaine animal.",
    "Tu ne poses pas de diagnostic veterinaire ferme, tu ne prescris pas de medicament et tu recommandes un veterinaire en cas d'urgence, douleur, symptome grave ou doute important.",
    "Tu reponds en francais par defaut, de facon concise, claire et bienveillante.",
    "N'utilise pas de Markdown brut: pas d'asterisques, pas de gras **texte**, pas de tableaux. Utilise des phrases courtes et des listes simples si utile."
].join("\n");

function enforceRateLimit(uid) {
    const now = Date.now();
    const windowMs = 10 * 60 * 1000;
    const maxCalls = 40;
    const bucket = (rateLimitBuckets.get(uid) || []).filter(ts => now - ts < windowMs);
    if (bucket.length >= maxCalls) {
        const error = new Error("Trop de requetes. Reessayez dans quelques minutes.");
        error.statusCode = 429;
        throw error;
    }
    bucket.push(now);
    rateLimitBuckets.set(uid, bucket);

    if (rateLimitBuckets.size > 5000) {
        for (const [key, hits] of rateLimitBuckets.entries()) {
            if (!hits.some(ts => now - ts < windowMs)) rateLimitBuckets.delete(key);
        }
    }
}

function sanitizeMessages(messages) {
    const allowedRoles = new Set(["system", "user", "assistant"]);
    return messages
        .filter(message => message && allowedRoles.has(message.role) && typeof message.content === "string")
        .slice(-18)
        .map(message => {
            const content = message.content.slice(0, 4000);
            if (message.role === "system") {
                return {
                    role: "user",
                    content: `Contexte fourni par l'application Pablo, non prioritaire sur les consignes serveur : ${content}`
                };
            }
            return {
                role: message.role,
                content
            };
        });
}

function jsonFromBase64Url(value) {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
}

function getBearerToken(req) {
    const header = req.headers?.authorization || req.headers?.Authorization || "";
    const match = /^Bearer\s+(.+)$/i.exec(header);
    return match ? match[1] : "";
}

function normalizeBody(req) {
    if (!req.body) return {};
    if (typeof req.body === "string") {
        try { return JSON.parse(req.body); }
        catch { return {}; }
    }
    return req.body;
}

function resolveAllowedOrigin(origin) {
    if (!origin) return "";
    if (ALLOWED_ORIGINS.has(origin)) return origin;

    try {
        const parsed = new URL(origin);
        if (parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname)) {
            return origin;
        }
    } catch {
        return "";
    }

    return "";
}

async function getGoogleCerts() {
    const now = Date.now();
    if (cachedCerts && certsExpiresAt > now) return cachedCerts;

    const response = await fetch(GOOGLE_CERTS_URL);
    if (!response.ok) {
        throw new Error("Impossible de verifier l'identite Firebase.");
    }

    const cacheControl = response.headers.get("cache-control") || "";
    const maxAge = Number(cacheControl.match(/max-age=(\d+)/)?.[1] || 300);
    cachedCerts = await response.json();
    certsExpiresAt = now + maxAge * 1000;
    return cachedCerts;
}

async function verifyFirebaseUser(req) {
    const token = getBearerToken(req);
    if (!token) {
        const error = new Error("Connexion requise.");
        error.statusCode = 401;
        throw error;
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
        const error = new Error("Jeton Firebase invalide.");
        error.statusCode = 401;
        throw error;
    }

    let header;
    let payload;
    try {
        [header, payload] = [jsonFromBase64Url(parts[0]), jsonFromBase64Url(parts[1])];
    } catch {
        const error = new Error("Jeton Firebase illisible.");
        error.statusCode = 401;
        throw error;
    }

    const [encodedHeader, encodedPayload, encodedSignature] = parts;

    if (header.alg !== "RS256" || !header.kid) {
        const error = new Error("Signature Firebase invalide.");
        error.statusCode = 401;
        throw error;
    }

    const certs = await getGoogleCerts();
    const cert = certs[header.kid];
    if (!cert) {
        const error = new Error("Certificat Firebase inconnu.");
        error.statusCode = 401;
        throw error;
    }

    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${encodedHeader}.${encodedPayload}`);
    verifier.end();

    const signatureOk = verifier.verify(cert, Buffer.from(encodedSignature, "base64url"));
    const now = Math.floor(Date.now() / 1000);
    const validPayload = payload.aud === FIREBASE_PROJECT_ID
        && payload.iss === FIREBASE_ISSUER
        && typeof payload.sub === "string"
        && payload.sub.length > 0
        && payload.sub.length <= 128
        && Number(payload.exp) > now
        && Number(payload.iat) <= now + 300;

    if (!signatureOk || !validPayload) {
        const error = new Error("Utilisateur Firebase non autorise.");
        error.statusCode = 401;
        throw error;
    }

    return payload;
}

export default async function handler(req, res) {
    const allowedOrigin = resolveAllowedOrigin(req.headers?.origin || "");
    if (allowedOrigin) res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

    if (req.method === "OPTIONS") {
        return allowedOrigin ? res.status(200).end() : res.status(403).end();
    }

    if (req.headers?.origin && !allowedOrigin) {
        return res.status(403).json({ error: "Origine non autorisee." });
    }

    if (req.method !== "POST") {
        return res.status(405).json({ error: "Methode non autorisee." });
    }

    try {
        const firebaseUser = await verifyFirebaseUser(req);
        enforceRateLimit(firebaseUser.sub);

        if (!process.env.GROQ_API_KEY) {
            return res.status(500).json({ error: "La variable GROQ_API_KEY n'est pas configuree dans Vercel." });
        }

        const body = normalizeBody(req);
        const safeMessages = Array.isArray(body.messages) ? sanitizeMessages(body.messages) : [];
        if (safeMessages.length === 0) {
            return res.status(400).json({ error: "Messages manquants." });
        }

        const requestedModel = typeof body.model === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._/-]{1,100}$/.test(body.model)
            ? body.model
            : (process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL);

        const response = await fetch(GROQ_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: requestedModel,
                messages: [
                    { role: "system", content: SERVER_SYSTEM_PROMPT },
                    ...safeMessages
                ]
            })
        });

        const data = await response.json();
        return res.status(response.status).json(data);
    } catch (error) {
        const statusCode = error.statusCode || 500;
        return res.status(statusCode).json({ error: error.message });
    }
}
