/// <reference path="../pb_data/types.d.ts" />
// R7 tree helpers — required from tree.pb.js handlers via
// require(`${__hooks}/tree_lib.js`). PB JSVM handlers run in an isolated
// scope: top-level functions/consts in a .pb.js file are NOT visible inside
// routerAdd/cronAdd handlers (proven on PB 0.28.4: "ReferenceError:
// verifyFirebase is not defined" -> HTTP 400). NOTE: tokenCache lives in
// this module and may reset per request VM; correctness does not depend on
// it (cache miss just re-verifies via Google tokeninfo).

const ADMIN_EMAIL = "arjungameryt408@gmail.com";
const FIREBASE_AUD = "r7-e-sports-2026";
// ACL is DEFAULT-DENY + explicit allowlist (see checkRead/checkWrite
// below), mirroring ~/workspace/r7-combined/database.rules.json plus
// live-app-only paths (teamCodes, meta/stats, scrimBroadcast host
// announce). Unknown roots, parent listings of private roots, and
// writes above a doc path are denied. Admin email bypasses (except
// _auth, which nobody may touch through the tree API).
const tokenCache = {}; // sha256(token) -> {uid,email,expMs}
// Admin-secret auth for Muse queue replies (AI/analyst/support).
// Only the SHA-256 hash lives in hooks; plaintext secret is stored
// privately in Muse workspace, never in this package/chat.
const ADMIN_SECRET_SHA256 = "1d7c20610f22d75cbbf578def30283fe5c87b68beb905a54dee0148096335d3f";
const ADMIN_PATHS = ["aiQueue", "analystQueue", "aiAssistant",
  "analystMine", "support", "announce", "meta"];
function verifyAdmin(e) {
  const s = e.request.header.get("X-R7-Admin-Secret") || "";
  if (!s || $security.sha256(s) !== ADMIN_SECRET_SHA256)
    throw new UnauthorizedError("bad admin secret");
  return { uid: "admin", email: ADMIN_EMAIL };
}
function checkAdminPath(path) {
  const s = segs(path);
  if (!ADMIN_PATHS.includes(s[0])) throw new ForbiddenError("admin path");
}

const GOOGLE_CERTS = {"81805e76fd5fa2fd91c2bb39e4b7ef05469bddce": {"n": "EC4D355CC2EFB3220762B6EE8BFA33F1988263C420A90B9B6202BB4DA4708C66302D84871A516DD04FD95B60CF0C2F1AAC692F1B0C10718A4A06A5D2736AC200057C5A216C06D65190548B3B52D39D26F425D5174B5F45D77FAC1DC707C2E1E7E2E7088B9D392F8C7738A80EAB8A0C1234AB05BB0354F625702037648C459F4489A3070097330953724F7212F4F4DD1E6643DEFE1AF2FC116107D08E23AA047934E12F5CC0447F84D12E0C9AB9AD4659786E959D3B094E4939AE262CB6E9F54EA1D76CB8185679D3E79DF165D6526EE90BB51AB749D70BA70DE7A7AC2439F6D54DDC0EAC09565D79A6EA7F3F02D9B3FFB3996A1F422FB0B22D54560D7B4B5567", "e": 65537}, "904b0f91be6eb0867dabbaab587dfc2e33f00a24": {"n": "DB6AB4E0FB01FEA8E8D5B4EA7697D799FDD438E3F41858AF63C3535F707C713335815C472F86E9270DB42EB9766B97C9B5E3B5CDB28CC7750A4A160A4250799602204AD0E1F504AE2EDB79BD50961452087475B5B2C9BBEB6D85E6A453F7BDFE246C552CB3CF90994E8E8A9B81AC10ED0D0C28964CF02070A1EA70A02BF89683019E5421AD0A86E8C1EFE4BD62D43E7FCB59DE3882E86DB14F09FA3174ED17835BC62AA794D2885D714ED5DC84F5399E395E4CE7B0211F7D50A6F755B09A35AE46B661D7127766CCB97AE1E7D043C1EBC3EC51ED754A966C34CB337C1D5609BEE5B8369D7B78BFBBC2B66B36B17F09C452A9B5792D3BADEF424103A7298EF0C7", "e": 65537}};
// Manual base64url decode — do NOT rely on atob/escape/unescape existing
// in the goja JSVM (their absence silently nulls local verify and forces
// the slow network fallback on every request).
function b64uBytes(s){
  const T="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const out=[]; let buf=0, bits=0;
  for (let i=0;i<s.length;i++){
    const v=T.indexOf(s[i]); if (v<0) continue;
    buf=(buf<<6)|v; bits+=6;
    if (bits>=8){ bits-=8; out.push((buf>>bits)&0xff); }
  }
  return out;
}
function utf8(bytes){
  let esc="";
  for (const b of bytes) esc+="%" + ("0"+b.toString(16)).slice(-2);
  try { return decodeURIComponent(esc); }
  catch(_){ return String.fromCharCode.apply(null,bytes); }
}
function rsaVerify(msg, sigB64, nHex, e) {
  const n = BigInt("0x" + nHex);
  let s = 0n; for (const b of b64uBytes(sigB64)) s = (s << 8n) | BigInt(b);
  let m = 1n, base = s % n, exp = BigInt(e);
  while (exp > 0n) { if (exp & 1n) m = (m * base) % n; base = (base * base) % n; exp >>= 1n; }
  let hex = m.toString(16); if (hex.length % 2) hex = "0" + hex;
  const em = []; for (let i = 0; i < hex.length; i += 2) em.push(parseInt(hex.substr(i,2),16));
  while (em.length < nHex.length/2) em.unshift(0);
  // PKCS1 v1.5: 00 01 FF..FF 00 DigestInfo(sha256) H
  if (em[0] !== 0 || em[1] !== 1) return false;
  let i = 2; while (em[i] === 0xff) i++;
  if (em[i] !== 0) return false; i++;
  const prefix = [0x30,0x31,0x30,0x0d,0x06,0x09,0x60,0x86,0x48,0x01,0x65,0x03,0x04,0x02,0x01,0x05,0x00,0x04,0x20];
  for (const p of prefix) if (em[i++] !== p) return false;
  const digestHex = $security.sha256(msg);
  for (let j = 0; j < 32; j++) if (em[i+j] !== parseInt(digestHex.substr(j*2,2),16)) return false;
  return true;
}

function verifyJwtLocal(token) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  let hdr, pay;
  try {
    hdr = JSON.parse(utf8(b64uBytes(parts[0])));
    pay = JSON.parse(utf8(b64uBytes(parts[1])));
  } catch (_) { return null; }
  const cert = GOOGLE_CERTS[hdr.kid];
  // Unknown kid = Google cert rotation: only then is the (slow, network)
  // Identity Toolkit fallback worth paying for. Known-kid failures
  // (expired/bad sig/wrong aud) reject locally — no fallback storm.
  if (!cert) return "unknown-kid";
  if (hdr.alg !== "RS256") return null;
  if (pay.aud !== FIREBASE_AUD) return null;
  if (pay.iss !== "https://securetoken.google.com/" + FIREBASE_AUD) return null;
  if (!pay.sub || Number(pay.exp) * 1000 < Date.now()) return null;
  if (!rsaVerify(parts[0] + "." + parts[1], parts[2], cert.n, cert.e)) return null;
  return { uid: pay.sub, email: pay.email || "", expMs: Number(pay.exp)*1000 - 60000 };
}
// Invalid-token rate limit: only guards the Identity Toolkit
// fallback (valid tokens verify locally / via _auth cache and never
// reach it), keyed by forwarded IP when present. 30 failures in
// 10 min blocks further fallback attempts from that IP for 10 min.
// Per-VM state is fine — worst case a fresh VM forgets the count.
const authFailures = {};
function clientIp(e) {
  const xff = e.request.header.get("X-Forwarded-For") || "";
  if (xff) return xff.split(",")[0].trim();
  return e.request.header.get("X-Real-IP") || "";
}
function authRateBlocked(ip) {
  if (!ip) return false;
  const r = authFailures[ip];
  return !!(r && r.blockedUntil > Date.now());
}
function recordAuthFailure(ip) {
  if (!ip) return;
  const now = Date.now();
  let r = authFailures[ip];
  if (!r || now - r.windowStart > 600000) {
    r = { count: 0, windowStart: now, blockedUntil: 0 };
    authFailures[ip] = r;
  }
  if (++r.count >= 30) r.blockedUntil = now + 600000;
  if (Object.keys(authFailures).length > 1000)
    for (const k in authFailures)
      if (authFailures[k].blockedUntil < now) delete authFailures[k];
}
function verifyFirebase(e) {
  const auth = e.request.header.get("Authorization") || "";
  const token = auth.replace(/^Bearer /, "");
  if (!token) throw new UnauthorizedError("no token");
  const hash = $security.sha256(token);
  const hit = tokenCache[hash];
  if (hit && hit.expMs > Date.now()) return hit;
  // DB-backed _auth cache: one indexed path lookup. REQUIRED — goja
  // BigInt RSA verify costs seconds per call and the in-memory cache
  // does not reliably survive across JSVM instances, so verifying on
  // every poll saturates the VM pool (proven 12 Dec: queue collapse).
  // Writes happen once per token (hourly per user), not per request.
  try {
    const cached = e.app.findFirstRecordByData("nodes", "path", "_auth/" + hash);
    const cv = cached.get("value");
    if (cv && cv.expMs > Date.now()) { tokenCache[hash] = cv; return cv; }
  } catch (_) {}
  const local = verifyJwtLocal(token);
  if (local && local !== "unknown-kid") {
    tokenCache[hash] = local;
    try { upsert(e.app, "_auth/" + hash, local); } catch (_) {}
    return local;
  }
  // Any local failure falls through to Identity Toolkit — safe now that
  // the DB _auth cache above makes this once-per-token, not per-request.
  // (Rejecting here caused total 401s when local verify broke in goja.)
  const ip = clientIp(e);
  if (authRateBlocked(ip)) throw new UnauthorizedError("rate limited");
  const res = $http.send({
    url: "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyCmG9rkEeKTtpypvKIAzSQXlXavXqn8gcM",
    method: "POST", timeout: 10,
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({idToken: token}),
  });
  if (res.statusCode !== 200 || !res.json || !res.json.users || !res.json.users[0]) {
    console.log("auth fallback reject status=" + res.statusCode +
      " local=" + String(local) + " body=" +
      String(res.raw || "").slice(0, 200));
    recordAuthFailure(ip);
    throw new UnauthorizedError("bad token");
  }
  const u = res.json.users[0];
  const who = { uid: u.localId, email: u.email || "",
    expMs: Date.now() + 3300000 };
  tokenCache[hash] = who;
  try { upsert(e.app, "_auth/" + hash, who); } catch (_) {}
  return who;
}

function segs(path) { return String(path || "").split("/").filter(Boolean); }

// Children cache (declared early: upsert/deleteTree invalidate it).
// v7 call fix: the cache had a 10s TTL with NO write invalidation,
// so a ring/SDP write could stay invisible to children() polls for
// up to 10s on top of the app's poll interval. Any write now drops
// cached listings at or above the written path.
const childrenCache = {};
let childrenCacheSize = 0;
function invalidateChildren(path) {
  for (const k in childrenCache) {
    const cachedPath = k.split("|")[0];
    if (path === cachedPath || path.startsWith(cachedPath + "/"))
      delete childrenCache[k];
  }
}
function isAdmin(who) { return who.email === ADMIN_EMAIL; }

// ---- ACL: default-deny allowlist -------------------------------------
// Mirrors database.rules.json; deviations for live v4.7.9 app paths
// are marked LIVE. checkWrite receives the FULL new doc value: for
// update() the caller passes the merged doc, for subpath writes the
// value is spliced into the existing doc here, so one rule per root
// covers set/update/txn/remove/lease at any depth under the doc.
// Doc depth = segments in the doc path (teams/{id}=2, dms/{pair}/
// {msg}=3, aiAssistant/{uid}/messages/{msg}=4, leaf roots=1).
const DOC_DEPTH = {
  announce: 1, scrimBroadcast: 1, membershipConfig: 1, paymentConfig: 1,
  adsConfig: 1, calls: 2, community: 2, support: 2, finding: 2,
  orgs: 2, inviteCodes: 2, coins: 2, memberships: 2,
  membershipWelcome: 2, presence: 2, scrims: 2, scrimSecrets: 2,
  reels: 2, teamInvites: 2, teams: 2, reports: 2, coachLessons: 2,
  siteReviews: 2, teamIndex: 2, teamCodes: 2, meta: 2, shopItems: 2,
  ratings: 2, referrals: 2, aiQueue: 2, analystQueue: 2, aiUsage: 2,
  dmInbox: 3, dms: 3, orgFollows: 3, orgReviews: 3,
  membershipPayments: 3, permRequests: 3, redemptions: 3,
  questClaims: 3, adRewards: 3, scrimPayments: 3, roomSignals: 3,
  scrimSquads: 3, customDrills: 3, teamSubmissions: 3,
  alarmSignals: 3, callInbox: 3, scrimChat: 3, scrimSignals: 3,
  scrimRewards: 3, scrimRewardClaims: 3, scrimSlots: 3, analystMine: 3,
  aiAssistant: 4,
};
// Roots any signed-in user may read, parent listing included
// (database.rules.json ".read": auth != null at that level).
const PUBLIC_READ = ["calls", "community", "support", "finding", "orgs",
  "orgFollows", "orgReviews", "inviteCodes", "membershipConfig",
  "memberships", "adsConfig", "paymentConfig", "shopItems", "announce",
  "presence", "scrims", "scrimBroadcast", "scrimSquads", "reels",
  "teamInvites", "teams", "coachLessons", "siteReviews", "teamIndex",
  "teamCodes", "scrimSlots", "permRequests"];
// Roots readable only under own uid segment (parent listing denied).
const OWN_READ = ["dmInbox", "coins", "membershipWelcome", "referrals",
  "aiUsage", "ratings", "membershipPayments", "redemptions",
  "questClaims", "adRewards", "analystMine", "aiAssistant", "callInbox",
  "roomSignals", "alarmSignals", "scrimSignals", "scrimRewardClaims"];
function pairHasUid(pair, uid) {
  return pair.startsWith(uid + "_") || pair.endsWith("_" + uid) ||
    pair.startsWith("u_" + uid + "_") || pair.endsWith("_u_" + uid);
}
function deny() { throw new ForbiddenError("forbidden"); }
function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
// Uids appear raw and u_-prefixed in stored maps (memberIds carries
// both); compare membership in either form.
function uidForms(uid) {
  const u = String(uid || "");
  return u.startsWith("u_") ? [u, u.slice(2)] : [u, "u_" + u];
}
function uidEq(a, uid) {
  return a !== undefined && a !== null &&
    uidForms(uid).includes(String(a));
}
function hasUid(map, uid) {
  if (!isObj(map)) return false;
  return uidForms(uid).some((f) => map[f] !== undefined &&
    map[f] !== null && map[f] !== false);
}
function existingDoc(app, path) {
  try { return readTree(app, path); } catch (_) { return null; }
}
function teamMember(app, teamId, uid) {
  const t = existingDoc(app, "teams/" + teamId);
  return !!t && (hasUid(t.memberIds, uid) ||
    uidEq(t.team && t.team.leaderId, uid));
}
function scrimHostOrJoined(app, scrimId, uid) {
  const sc = existingDoc(app, "scrims/" + scrimId);
  if (!sc) return { host: false, joined: false, scrim: null };
  return { host: uidEq(sc.hostUid, uid),
    joined: hasUid(sc.joinedMap, uid), scrim: sc };
}
function subsetKeys(oldMap, newMap) {
  if (!isObj(oldMap)) return true;
  if (!isObj(newMap)) return false;
  return Object.keys(oldMap).every((k) => newMap[k] !== undefined);
}

function checkRead(app, who, path) {
  const s = segs(path);
  if (!s.length || s[0] === "_auth") deny();
  if (isAdmin(who)) return;
  const root = s[0];
  if (DOC_DEPTH[root] === undefined) deny();
  if (PUBLIC_READ.includes(root)) return;
  if (OWN_READ.includes(root)) {
    if (s.length >= 2 && uidEq(s[1], who.uid)) return;
    deny();
  }
  switch (root) {
    case "dms":
      if (s.length >= 2 && pairHasUid(s[1], who.uid)) return;
      deny(); break;
    case "scrimSecrets": case "scrimChat": {
      if (s.length < 2) deny();
      const r = scrimHostOrJoined(app, s[1], who.uid);
      if (r.host || r.joined) return;
      deny(); break;
    }
    case "scrimRewards": {
      if (s.length < 2) deny();
      const r = scrimHostOrJoined(app, s[1], who.uid);
      if (r.host) return;
      if (s.length >= 3) {
        const doc = existingDoc(app, s.slice(0, 3).join("/"));
        if (doc && uidEq(doc.uid, who.uid)) return;
      }
      deny(); break;
    }
    case "customDrills": case "teamSubmissions":
      if (s.length >= 2 && teamMember(app, s[1], who.uid)) return;
      deny(); break;
    case "scrimPayments": // rules: auth read at $uid level
      if (s.length >= 2) return;
      deny(); break;
    case "analystQueue": { // own doc only; parent list is admin-only
      if (s.length >= 2) {
        const doc = existingDoc(app, s.slice(0, 2).join("/"));
        if (doc && uidEq(doc.uid, who.uid)) return;
      }
      deny(); break;
    }
    case "meta": // LIVE: only the public counters node
      if (s.length === 2 && s[1] === "stats") return;
      deny(); break;
    default: // reports, aiQueue, anything unlisted
      deny();
  }
}

function checkWrite(app, who, path, value, opts) {
  const s = segs(path);
  if (!s.length || s[0] === "_auth") deny();
  if (isAdmin(who)) return;
  const root = s[0], depth = DOC_DEPTH[root];
  if (depth === undefined || s.length < depth) deny();
  const docPath = s.slice(0, depth).join("/");
  const rel = s.slice(depth);
  const existing = existingDoc(app, docPath);
  let doc = value === undefined ? null : value;
  if (rel.length) { // subpath write: splice into the existing doc
    doc = isObj(existing) ? JSON.parse(JSON.stringify(existing)) : {};
    let node = doc;
    for (let i = 0; i + 1 < rel.length; i++) {
      if (!isObj(node[rel[i]])) node[rel[i]] = {};
      node = node[rel[i]];
    }
    if (doc === null || value === null || value === undefined)
      delete node[rel[rel.length - 1]];
    else node[rel[rel.length - 1]] = value;
  }
  const del = doc === null;
  const create = existing === null || existing === undefined;
  const uid = who.uid;
  if (opts && opts.lease) { // onDisconnectRemove: own presence only
    if (root === "presence" && uidEq(s[1], uid) && !create) return;
    deny();
  }
  if (isObj(doc)) {
    if (doc.isAdmin === true) deny();
    if (typeof doc.text === "string" && doc.text.length > 2000 &&
        ["community", "support", "dms", "scrimChat"].includes(root))
      throw new BadRequestError("text");
  }
  const ownSeg = (i) => uidEq(s[i], uid);
  switch (root) {
    // Admin-only writes (admin already returned above).
    case "announce": case "membershipConfig": case "paymentConfig":
    case "adsConfig": case "coachLessons": case "shopItems":
    case "memberships":
      deny(); break;
    case "scrimBroadcast": // LIVE: any host announces a new scrim
      if (!del && isObj(doc) && typeof doc.scrimId === "string" &&
          typeof doc.title === "string" && doc.title.length <= 200 &&
          (doc.kind === "scrim" || doc.kind === "tournament") &&
          typeof doc.atMs === "number") return;
      deny(); break;
    case "meta": { // LIVE: meta/stats bump txn, counters never drop
      if (s[1] !== "stats" || del || !isObj(doc)) deny();
      for (const f of ["teams", "players"]) {
        const nv = doc[f], ov = isObj(existing) &&
          typeof existing[f] === "number" ? existing[f] : 0;
        if (typeof nv !== "number" || nv < ov || nv - ov > 10000) deny();
      }
      return;
    }
    case "calls":
      if (create && !del && isObj(doc) && uidEq(doc.callerUid, uid)) return;
      if (!create && isObj(existing) &&
          (uidEq(existing.callerUid, uid) ||
           hasUid(existing.participantMap, uid) ||
           hasUid(existing.notifyMap, uid)) &&
          (!del || uidEq(existing.callerUid, uid))) return;
      deny(); break;
    case "callInbox": // ring write into callee inbox + state mirror
      if (ownSeg(1)) return;
      if (isObj(doc) && uidEq(doc.callerUid, uid) &&
          Array.isArray(doc.notifyUids) &&
          doc.notifyUids.some((u) => uidEq(s[1], u))) return;
      if (isObj(existing) && !del &&
          (uidEq(existing.callerUid, uid) ||
           (Array.isArray(existing.notifyUids) &&
            existing.notifyUids.some((u) => uidEq(u, uid))))) return;
      // State-only mirror update into an inbox row that does not
      // exist yet (inert: watchIncoming requires callerUid/notifyUids).
      if (!del && opts && opts.update && isObj(doc) &&
          Object.keys(doc).every((k) => k === "state") &&
          ["ringing", "active", "ended"].includes(doc.state)) return;
      deny(); break;
    case "dmInbox": // both-inbox writes: pair key contains writer
      if (ownSeg(1)) return;
      if (!del && s[2] && pairHasUid(s[2], uid)) return;
      deny(); break;
    case "dms":
      if (!pairHasUid(s[1], uid)) deny();
      if (del) { if (isObj(existing) && uidEq(existing.from, uid)) return; deny(); }
      if (isObj(doc) && uidEq(doc.from, uid) &&
          (create || (isObj(existing) && uidEq(existing.from, uid)))) return;
      deny(); break;
    case "community": case "support": case "finding":
      // Flat uid-stamped posts; support/{msgId} included (was wrongly
      // denied by the old PRIVATE_OWN denylist).
      if (del) {
        if (isObj(existing) && uidEq(existing.uid, uid)) return;
        deny();
      }
      if (isObj(doc) && uidEq(doc.uid, uid) &&
          (create || (isObj(existing) && uidEq(existing.uid, uid)))) return;
      deny(); break;
    case "coins": {
      if (del || !isObj(doc) || typeof doc.balance !== "number" ||
          doc.balance < 0) deny();
      if (ownSeg(1)) return;
      // Referral cross-credit: +0..50 to my referrer, never a debit.
      const ref = existingDoc(app, "referrals/" + uid);
      const oldBal = isObj(existing) &&
        typeof existing.balance === "number" ? existing.balance : 0;
      if (ref && uidEq(ref.referrerUid, s[1]) &&
          doc.balance >= oldBal && doc.balance <= oldBal + 50) return;
      deny(); break;
    }
    case "membershipPayments": // own pending claim; admin flips status
      if (ownSeg(1) && create && !del && isObj(doc) &&
          doc.status === "pending") return;
      deny(); break;
    case "membershipWelcome":
      if (ownSeg(1) && create && !del) return;
      deny(); break;
    case "redemptions":
      if (ownSeg(1) && create && !del && isObj(doc) &&
          doc.status === "pending") return;
      deny(); break;
    case "referrals": // create-only; own delete = redeem rollback
      if (ownSeg(1) && ((create && !del) || del)) return;
      deny(); break;
    case "questClaims":
      if (ownSeg(1) && create && !del) return;
      deny(); break;
    case "adRewards": {
      if (!ownSeg(1) || del || !isObj(doc) ||
          typeof doc.count !== "number" || doc.count < 1 ||
          doc.count > 5) deny();
      if (create || (isObj(existing) && doc.count === existing.count + 1))
        return;
      deny(); break;
    }
    case "inviteCodes":
      if (del) { if (uidEq(existing, uid)) return; deny(); }
      if (uidEq(doc, uid) && (create || uidEq(existing, uid))) return;
      deny(); break;
    case "teamCodes": { // LIVE: code -> teamId, members publish it
      if (del) {
        if (typeof existing === "string" &&
            teamMember(app, existing, uid)) return;
        deny();
      }
      if (typeof doc !== "string" || !teamMember(app, doc, uid)) deny();
      if (!create && typeof existing === "string" && existing !== doc &&
          !teamMember(app, existing, uid)) deny(); // no code hijack
      return;
    }
    case "teamInvites":
      if (del) {
        if (typeof existing === "string" &&
            teamMember(app, existing, uid)) return;
        deny();
      }
      if (typeof doc === "string" && teamMember(app, doc, uid)) return;
      deny(); break;
    case "presence":
      if (ownSeg(1) && (del || (isObj(doc) &&
          typeof doc.lastSeenMs === "number"))) return;
      deny(); break;
    case "orgs":
      if (del) {
        if (isObj(existing) && uidEq(existing.ownerUid, uid)) return;
        deny();
      }
      if (isObj(doc) && uidEq(doc.ownerUid, uid) &&
          (create || (isObj(existing) &&
           uidEq(existing.ownerUid, uid)))) return;
      deny(); break;
    case "orgFollows":
      if (ownSeg(2)) return;
      deny(); break;
    case "orgReviews":
      if (ownSeg(2) && (del || (isObj(doc) && uidEq(doc.uid, s[2])))) return;
      deny(); break;
    case "ratings":
      if (ownSeg(1) && !del && isObj(doc) && uidEq(doc.uid, s[1]) &&
          typeof doc.stars === "number" && doc.stars >= 1 &&
          doc.stars <= 5) return;
      deny(); break;
    case "reports": // create-only, reporter-stamped
      if (create && !del && isObj(doc) && uidEq(doc.reporterUid, uid))
        return;
      deny(); break;
    case "permRequests":
      if (create && !del && isObj(doc) && uidEq(doc.memberUid, uid) &&
          (doc.status === "pending" || doc.status === "alert")) return;
      if (!create && ownSeg(1)) return; // leader decides / clears
      if (del && isObj(existing) && uidEq(existing.memberUid, uid)) return;
      deny(); break;
    case "scrims": {
      if (create && !del && isObj(doc) && uidEq(doc.hostUid, uid)) return;
      if (create || !isObj(existing)) deny();
      if (del) { if (uidEq(existing.hostUid, uid)) return; deny(); }
      if (!isObj(doc) || !uidEq(doc.hostUid, existing.hostUid)) deny();
      if (uidEq(existing.hostUid, uid)) return; // host edits / adds
      // Join-only update by a non-host: nothing but joined* may
      // change, nobody may be removed, writer adds only themself.
      const keys = {};
      Object.keys(existing).concat(Object.keys(doc))
        .forEach((k) => { keys[k] = true; });
      for (const k in keys) {
        if (k === "joinedMap" || k === "joinedUids") continue;
        if (JSON.stringify(existing[k]) !== JSON.stringify(doc[k])) deny();
      }
      if (!hasUid(doc.joinedMap, uid) ||
          !subsetKeys(existing.joinedMap, doc.joinedMap)) deny();
      const oldList = Array.isArray(existing.joinedUids) ?
        existing.joinedUids : [];
      const newList = Array.isArray(doc.joinedUids) ? doc.joinedUids : [];
      if (!oldList.every((u) => newList.some((v) => uidEq(v, u)))) deny();
      if (!newList.every((u) => uidEq(u, uid) ||
          oldList.some((v) => uidEq(v, u)))) deny();
      if (hasUid(existing.joinedMap, uid) ||
          !existing.startAtMs || Date.now() < existing.startAtMs) return;
      deny(); break;
    }
    case "scrimSecrets": { // host read/write own; joined may read
      const r = scrimHostOrJoined(app, s[1], uid);
      if (r.host) return;
      deny(); break;
    }
    case "roomSignals": { // host shares room id to joined inboxes
      if (del && ownSeg(1)) return;
      if (!del && scrimHostOrJoined(app, s[2], uid).host) return;
      deny(); break;
    }
    case "alarmSignals":
      if (del && ownSeg(1)) return;
      if (create && !del && isObj(doc) && uidEq(doc.fromUid, uid)) return;
      deny(); break;
    case "scrimSignals":
      if (del && ownSeg(1)) return;
      if (create && !del && isObj(doc) && uidEq(doc.fromUid, uid) &&
          !ownSeg(1)) return;
      deny(); break;
    case "scrimChat": {
      const r = scrimHostOrJoined(app, s[1], uid);
      if (del) {
        if (r.host || (isObj(existing) && uidEq(existing.uid, uid)))
          return;
        deny();
      }
      if (create && isObj(doc) && uidEq(doc.uid, uid) &&
          (r.host || (r.joined && doc.replyTo))) return;
      deny(); break;
    }
    case "scrimSquads":
      if (del) {
        if (isObj(existing) && uidEq(existing.joinedByUid, uid)) return;
        deny();
      }
      if (isObj(doc) && uidEq(doc.joinedByUid, uid) &&
          (create || (isObj(existing) &&
           uidEq(existing.joinedByUid, uid)))) {
        const sc = existingDoc(app, "scrims/" + s[1]);
        if (!create || !sc || !sc.startAtMs ||
            Date.now() < sc.startAtMs ||
            uidEq(sc.hostUid, uid)) return;
      }
      deny(); break;
    case "scrimSlots":
      if (scrimHostOrJoined(app, s[1], uid).host) return;
      deny(); break;
    case "scrimPayments": {
      if (ownSeg(2) && !del && isObj(doc) && doc.status === "pending" &&
          (doc.method === "upi" || doc.method === "coins") &&
          (create || (isObj(existing) &&
           existing.status === "pending"))) return;
      // Host flips status only; payer marks own rejected claim refunded.
      if (!create && !del && isObj(existing) && isObj(doc) &&
          doc.method === existing.method &&
          uidEq(doc.uid, existing.uid)) {
        if (scrimHostOrJoined(app, s[1], uid).host &&
            ["approved", "rejected", "pending"].includes(doc.status))
          return;
        if (ownSeg(2) && existing.status === "rejected" &&
            doc.status === "rejected" && doc.refunded === true) return;
      }
      deny(); break;
    }
    case "scrimRewards": { // host creates rank rewards, capped
      const caps = { "1": 50, "2": 30, "3": 20 };
      const r = scrimHostOrJoined(app, s[1], uid);
      if (create && !del && r.host && isObj(doc) &&
          uidEq(doc.fromUid, uid) && !uidEq(doc.uid, uid) &&
          hasUid(r.scrim && r.scrim.joinedMap, doc.uid) &&
          typeof doc.amount === "number" && caps[s[2]] &&
          doc.amount >= 1 && doc.amount <= caps[s[2]]) return;
      deny(); break;
    }
    case "scrimRewardClaims": {
      if (!ownSeg(1) || del || !isObj(doc)) deny();
      if (create && doc.credited === false) {
        const rew = existingDoc(app,
          "scrimRewards/" + s[2] + "/" + doc.rank);
        if (rew && uidEq(rew.uid, uid) && rew.amount === doc.amount &&
            uidEq(rew.fromUid, doc.fromUid)) return;
      }
      if (!create && isObj(existing) && existing.credited === false &&
          doc.credited === true && doc.rank === existing.rank &&
          doc.amount === existing.amount &&
          uidEq(doc.fromUid, existing.fromUid)) return;
      deny(); break;
    }
    case "teams": {
      const leaderOf = (d) => d && d.team && d.team.leaderId;
      if (create && !del && isObj(doc) &&
          (uidEq(leaderOf(doc), uid) || hasUid(doc.memberIds, uid)))
        return;
      if (create || !isObj(existing)) deny();
      if (del) { // leader-only delete
        if (uidEq(leaderOf(existing), uid)) return;
        deny();
      }
      if (!isObj(doc)) deny();
      const wasMember = hasUid(existing.memberIds, uid) ||
        uidEq(leaderOf(existing), uid);
      if (wasMember) {
        // Leadership transfer only by the current leader.
        if (uidEq(leaderOf(doc), leaderOf(existing)) ||
            uidEq(leaderOf(existing), uid)) return;
        deny();
      }
      // Join write by a non-member: roster only grows, leader and
      // join code unchanged.
      if (hasUid(doc.memberIds, uid) &&
          subsetKeys(existing.memberIds, doc.memberIds) &&
          uidEq(leaderOf(doc), leaderOf(existing)) &&
          JSON.stringify(doc.code) === JSON.stringify(existing.code) &&
          JSON.stringify(doc.team && doc.team.code) ===
            JSON.stringify(existing.team && existing.team.code)) return;
      deny(); break;
    }
    case "teamIndex":
      if (del) {
        if (isObj(existing) && uidEq(existing.leaderId, uid)) return;
        deny();
      }
      if (isObj(doc) && (hasUid(doc.memberIds, uid) ||
          uidEq(doc.leaderId, uid) ||
          (isObj(existing) && (hasUid(existing.memberIds, uid) ||
           uidEq(existing.leaderId, uid))))) return;
      deny(); break;
    case "customDrills":
      if (!teamMember(app, s[1], uid)) deny();
      if (del) {
        if (isObj(existing) && uidEq(existing.byUid, uid)) return;
        deny();
      }
      if (isObj(doc) && uidEq(doc.byUid, uid) &&
          (create || (isObj(existing) &&
           uidEq(existing.byUid, uid)))) return;
      deny(); break;
    case "teamSubmissions": {
      if (!teamMember(app, s[1], uid)) deny();
      if (del) {
        if (isObj(existing) && uidEq(existing.memberId, uid)) return;
        deny();
      }
      if (create && isObj(doc) && uidEq(doc.memberId, uid)) return;
      if (!create && isObj(existing) && isObj(doc) &&
          uidEq(doc.memberId, existing.memberId) &&
          (uidEq(existing.memberId, uid) ||
           uidEq((existingDoc(app, "teams/" + s[1]) || {}).team &&
             existingDoc(app, "teams/" + s[1]).team.leaderId, uid)))
        return;
      deny(); break;
    }
    case "reels":
      if (del) {
        if (isObj(existing) && (uidEq(existing.uid, uid) ||
            (typeof existing.createdAt === "number" &&
             existing.createdAt < Date.now() - 1209600000))) return;
        deny();
      }
      if (isObj(doc) && uidEq(doc.uid, uid) &&
          typeof doc.videoUrl === "string" &&
          (create || (isObj(existing) &&
           uidEq(existing.uid, uid)))) return;
      deny(); break;
    case "siteReviews": // create-only, validated (website reviews)
      if (create && !del && isObj(doc) &&
          typeof doc.name === "string" && doc.name.length >= 1 &&
          doc.name.length <= 60 && typeof doc.stars === "number" &&
          doc.stars >= 1 && doc.stars <= 5 &&
          typeof doc.text === "string" && doc.text.length >= 1 &&
          doc.text.length <= 500 && typeof doc.ts === "number" &&
          doc.ts > 0) return;
      deny(); break;
    case "aiQueue": // own pending create; replies are admin-only
      if (create && !del && isObj(doc) && uidEq(doc.uid, uid) &&
          doc.status === "pending") return;
      deny(); break;
    case "analystQueue":
      if (create && !del && isObj(doc) && uidEq(doc.uid, uid) &&
          doc.status === "queued") return;
      deny(); break;
    case "analystMine":
      if (!ownSeg(1) || del || !isObj(doc)) deny();
      if (create && doc.status === "queued") return;
      // Owner cleanup (videoDeleted) may not change status.
      if (!create && isObj(existing) && doc.status === existing.status)
        return;
      deny(); break;
    case "aiAssistant": // own user-role messages only
      if (ownSeg(1) && s[2] === "messages" && create && !del &&
          isObj(doc) && doc.role === "user") return;
      deny(); break;
    case "aiUsage":
      if (ownSeg(1) && !del && isObj(doc) &&
          typeof doc.count === "number" && doc.count >= 0 &&
          doc.count <= 20) return;
      deny(); break;
    default:
      deny();
  }
}

function stamp(v) { // resolve {"$sv":"timestamp"} markers recursively
  if (Array.isArray(v)) return v.map(stamp);
  if (v && typeof v === "object") {
    if (v.$sv === "timestamp") return Date.now();
    const out = {}; for (const k in v) out[k] = stamp(v[k]); return out;
  }
  return v;
}

function findNodes(app, path) {
  // Duplicate records for one path exist in the wild (import +
  // concurrent upserts, no unique index): findFirst returned an
  // arbitrary copy, so an answered queue entry kept a stale
  // "pending" twin the app still listed, and a team doc twin
  // hid members (Zeus) who existed in the other copy.
  try {
    return app.findRecordsByFilter("nodes", "path = {:p}",
      "updatedMs", 50, 0, { p: path });
  } catch (_) { return []; }
}
function findNode(app, path) {
  const all = findNodes(app, path);
  return all.length ? all[all.length - 1] : null; // newest copy
}
function upsert(app, path, value) {
  const s = segs(path);
  const dups = findNodes(app, path);
  let rec = dups.length ? dups[dups.length - 1] : null;
  // Collapse duplicate twins on write so stale copies die here.
  for (let i = 0; i + 1 < dups.length; i++) {
    try { app.delete(dups[i]); } catch (_) {}
  }
  if (!rec) {
    rec = new Record(app.findCollectionByNameOrId("nodes"));
    rec.set("path", path);
    rec.set("parent", s.slice(0, -1).join("/"));
    rec.set("key", s[s.length - 1] || "");
  }
  rec.set("value", value === undefined ? {} : value);
  rec.set("updatedMs", Date.now());
  app.save(rec);
  invalidateChildren(path);
  // Ensure ancestors exist so children(parent=...) walks work. Fast path:
  // if the immediate parent exists its ancestors were ensured when it was
  // created — one indexed lookup instead of a walk per write.
  if (s.length > 1 && !findNode(app, s.slice(0, -1).join("/"))) {
    for (let i = 1; i < s.length; i++) {
      const p = s.slice(0, i).join("/");
      if (!findNode(app, p)) upsert(app, p, {});
    }
  }
  return rec;
}
function descendants(app, path) {
  const lo = path + "/", hi = path + "/\ufffd";
  return app.findRecordsByFilter("nodes",
    "path > {:lo} && path < {:hi}", "path", 10000, 0, { lo, hi });
}
function deleteTree(app, path) {
  const recs = descendants(app, path);
  for (const r of findNodes(app, path)) recs.push(r);
  app.runInTransaction((tx) => { recs.forEach((r) => tx.delete(r)); });
  invalidateChildren(path);
}
function buildTree(recs, baseSegs) {
  const root = {};
  // Duplicate descendant twins merge oldest->newest.
  recs = recs.slice().sort((a, b) =>
    (a.get("updatedMs") || 0) - (b.get("updatedMs") || 0));
  for (const r of recs) {
    const rel = segs(r.get("path")).slice(baseSegs);
    let node = root;
    rel.forEach((seg, i) => {
      if (i === rel.length - 1) {
        if (node[seg] === undefined) node[seg] = r.get("value");
        else if (typeof node[seg] === "object" && typeof r.get("value") === "object")
          Object.assign(node[seg], r.get("value"));
      } else { node[seg] = node[seg] || {}; node = node[seg]; }
    });
  }
  return root;
}
function readTree(app, path) {
  const recs = findNodes(app, path);
  if (!recs.length) return null;
  const kids = descendants(app, path);
  // Merge duplicate twins oldest->newest so fields only present
  // in one copy (members, status) survive; newest wins conflicts.
  let own = null;
  for (const r of recs) {
    const v = r.get("value");
    own = (own && typeof own === "object" && !Array.isArray(own) &&
           v && typeof v === "object" && !Array.isArray(v))
      ? Object.assign({}, own, v) : v;
  }
  if (!kids.length) return own;
  const root = buildTree(kids, segs(path).length);
  return (own && typeof own === "object" && !Array.isArray(own))
    ? Object.assign({}, own, root) : root;
}
function children(app, path, limitLast, beforeKey) {
  let filter = "parent = {:p}", params = { p: path };
  if (beforeKey) { filter += " && key < {:b}"; params.b = beforeKey; }
  const rawRecs = app.findRecordsByFilter("nodes", filter, "-key",
    (limitLast || 500) * 3, 0, params).reverse();
  if (!rawRecs.length) return [];
  // Dedupe duplicate twins by key (merge oldest->newest): the app
  // must see ONE entry per key, with the newest status/report.
  const byKey = {};
  const recs = [];
  for (const r of rawRecs.slice().sort((a, b) =>
      (a.get("updatedMs") || 0) - (b.get("updatedMs") || 0))) {
    const k = r.get("key");
    if (!byKey[k]) { byKey[k] = r; recs.push(r); }
    else {
      const prev = byKey[k].get("value"), v = r.get("value");
      if (prev && typeof prev === "object" && v && typeof v === "object")
        r.set("value", Object.assign({}, prev, v));
      recs[recs.indexOf(byKey[k])] = r;
      byKey[k] = r;
    }
  }
  recs.sort((a, b) => a.get("key") < b.get("key") ? -1 : 1);
  const trimmed = recs.slice(-(limitLast || 500));
  recs.length = 0; recs.push.apply(recs, trimmed);
  // Single range scan for ALL selected children's subtrees (was one
  // descendants() query per child — N+1 full scans under polling load).
  // Range is bounded by first/last selected key; rows between them that
  // belong to unselected children are filtered out by first segment.
  const wanted = {};
  for (const r of recs) wanted[r.get("key")] = true;
  const lo = path + "/" + recs[0].get("key") + "/";
  const hi = path + "/" + recs[recs.length - 1].get("key") + "/\ufffd";
  const sub = app.findRecordsByFilter("nodes",
    "path > {:lo} && path < {:hi}", "path", 30000, 0, { lo, hi });
  const byChild = {};
  const base = segs(path).length;
  for (const rec of sub) {
    const childKey = segs(rec.get("path"))[base];
    if (!wanted[childKey]) continue;
    (byChild[childKey] = byChild[childKey] || []).push(rec);
  }
  return recs.map((r) => {
    const k = r.get("key");
    const sub = byChild[k] || [];
    let value = r.get("value");
    if (sub.length) {
      const root = buildTree(sub, base + 1);
      value = (value && typeof value === "object" && !Array.isArray(value))
        ? Object.assign({}, value, root) : root;
    }
    return { key: k, value };
  });
}

// In-memory children cache (10s TTL, write-invalidated above). Replaces the DB-backed _cache nodes:
// every cache miss used to WRITE a node (+ancestors), so polling load
// generated constant WAL writes and lock contention. Per-VM state is
// fine — a miss just recomputes. Bounded: cleared wholesale past 500 keys.
function cachedChildren(app, path, limitLast, beforeKey) {
  const k = path + "|" + (limitLast || "") + "|" + (beforeKey || "");
  const hit = childrenCache[k];
  if (hit && Date.now() - hit.ts < 10000) return hit.kids;
  const kids = children(app, path, limitLast, beforeKey);
  if (childrenCacheSize > 500) {
    for (const key in childrenCache) delete childrenCache[key];
    childrenCacheSize = 0;
  }
  if (!childrenCache[k]) childrenCacheSize++;
  childrenCache[k] = { ts: Date.now(), kids };
  return kids;
}

// Full-replace write: delete descendants first so subkeys removed
// from the new value cannot resurrect via readTree's descendant
// merge. Object subkeys are then materialised as child nodes (2
// levels) so subpath reads the app relies on (teams/{id}/memberIds,
// teams/{id}/branding/logo, calls/{id}/peers/{peer}, scrims/{id}/
// joinedMap) keep working after a full-doc set().
function deleteDescendants(app, path) {
  const recs = descendants(app, path);
  if (recs.length)
    app.runInTransaction((tx) => { recs.forEach((r) => tx.delete(r)); });
  invalidateChildren(path);
}
function materialize(app, path, value, depth) {
  if (depth >= 2 || !value || typeof value !== "object" ||
      Array.isArray(value)) return;
  for (const k in value) {
    const v = value[k];
    if (v && typeof v === "object") {
      upsert(app, path + "/" + k, v);
      materialize(app, path + "/" + k, v, depth + 1);
    }
  }
}
function setTree(app, path, value) {
  if (value === null || value === undefined) { deleteTree(app, path); return; }
  deleteDescendants(app, path);
  upsert(app, path, value);
  materialize(app, path, value, 0);
}
// update(): merged doc is upserted by the caller; each replaced or
// nulled subkey's old subtree is deleted (no resurrection), then a
// non-null subkey is re-materialised so subpath reads still work.
// Untouched subtrees (e.g. calls/{id}/peers during a state update)
// are left alone.
function replaceSubkeys(app, path, stampedValues) {
  for (const k in stampedValues) {
    const sub = path + "/" + segs(k).join("/");
    const v = stampedValues[k];
    deleteTree(app, sub);
    if (v !== null && v !== undefined) {
      upsert(app, sub, v);
      materialize(app, sub, v, 0);
    }
  }
}
// Expired _auth cache rows (one per token ever seen) — reaped hourly
// by cron in tree.pb.js. Bounded batch per run.
function reapAuth(app) {
  let recs = [];
  try {
    recs = app.findRecordsByFilter("nodes", "parent = {:p}", "", 500, 0,
      { p: "_auth" });
  } catch (_) { return 0; }
  let n = 0;
  for (const r of recs) {
    const v = r.get("value");
    if (!v || !v.expMs || v.expMs < Date.now()) {
      try { app.delete(r); n++; } catch (_) {}
    }
  }
  return n;
}

module.exports = { verifyFirebase, verifyAdmin, checkAdminPath, segs, checkRead, checkWrite, stamp,
  findNode, upsert, deleteTree, setTree, replaceSubkeys, reapAuth,
  readTree, children, cachedChildren };
