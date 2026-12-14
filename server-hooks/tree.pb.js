/// <reference path="../pb_data/types.d.ts" />
// R7 tree API routes over PocketBase `nodes` collection — implements the
// exact RtdbTree semantics (lib/services/rtdb.dart) so the Flutter adapter
// is a drop-in. Auth: Firebase ID token (Bearer), verified via Google
// tokeninfo. ACL mirrors database.rules.json (phase-1 simplification, see
// ../PLAN.md). Deploy: copy tree.pb.js AND tree_lib.js to
// /opt/pocketbase/pb_hooks/.
// PB JSVM handlers run in an isolated scope — helpers must be require()d
// inside each handler (top-level defs are invisible there, PB 0.28.4).

routerAdd("GET", "/api/r7/tree/get", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  const who = L.verifyFirebase(e);
  const path = L.segs(e.request.url.query().get("path")).join("/");
  L.checkRead(e.app, who, path);
  return e.json(200, { value: L.readTree(e.app, path) });
});
routerAdd("GET", "/api/r7/tree/children", (e) => { try {
  const L = require(`${__hooks}/tree_lib.js`);
  const who = L.verifyFirebase(e);
  const q = e.request.url.query();
  const path = L.segs(q.get("path")).join("/");
  L.checkRead(e.app, who, path);
  const limit = Math.min(Number(q.get("limitLast") || 50), 1000);
  if (q.get("child")) { // queryChildrenEqualTo / range-from
    const all = L.children(e.app, path, 1000, null).filter((c) => {
      const v = c.value && c.value[q.get("child")];
      return q.get("from") !== null && q.get("from") !== ""
        ? typeof v === "number" && v >= Number(q.get("from"))
        : String(v) === q.get("eq");
    });
    return e.json(200, { children: all.slice(-limit) });
  }
  // In-memory cache (tree_lib, write-invalidated) — no DB writes on
  // the read path. fresh=1 (call signalling) bypasses it entirely.
  const kids = q.get("fresh") === "1"
    ? L.children(e.app, path, limit, q.get("beforeKey"))
    : L.cachedChildren(e.app, path, limit, q.get("beforeKey"));
  return e.json(200, { children: kids });
  } catch (err) { console.log("children error", String(err)); throw err; }
});
routerAdd("POST", "/api/r7/tree/set", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  const who = L.verifyFirebase(e);
  const b = e.requestInfo().body;
  const path = L.segs(b.path).join("/");
  const value = L.stamp(b.value);
  L.checkWrite(e.app, who, path, value);
  L.setTree(e.app, path, value); // full replace: no descendant resurrection
  return e.json(200, { ok: true });
});
routerAdd("POST", "/api/r7/tree/update", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  const who = L.verifyFirebase(e);
  const b = e.requestInfo().body;
  const path = L.segs(b.path).join("/");
  const cur = L.readTree(e.app, path);
  const merged = (cur && typeof cur === "object" && !Array.isArray(cur))
    ? Object.assign({}, cur) : {};
  const stamped = {};
  for (const k in b.values) { // keys may be sub-paths a/b
    const ks = L.segs(k); let node = merged;
    ks.slice(0, -1).forEach((s) => { node[s] = node[s] || {}; node = node[s]; });
    const v = L.stamp(b.values[k]);
    stamped[k] = v;
    if (v === null) delete node[ks[ks.length - 1]];
    else node[ks[ks.length - 1]] = v;
  }
  L.checkWrite(e.app, who, path, merged, { update: true });
  L.upsert(e.app, path, merged);
  L.replaceSubkeys(e.app, path, stamped);
  return e.json(200, { ok: true });
});
routerAdd("POST", "/api/r7/tree/remove", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  const who = L.verifyFirebase(e);
  const path = L.segs(e.requestInfo().body.path).join("/");
  L.checkWrite(e.app, who, path, null);
  L.deleteTree(e.app, path);
  return e.json(200, { ok: true });
});
routerAdd("POST", "/api/r7/tree/txn", (e) => {
  // CAS: adapter read value+hash, computed next, commits iff unchanged.
  const L = require(`${__hooks}/tree_lib.js`);
  const who = L.verifyFirebase(e);
  const b = e.requestInfo().body;
  const path = L.segs(b.path).join("/");
  L.checkWrite(e.app, who, path, L.stamp(b.value));
  const cur = L.readTree(e.app, path);
  const hash = $security.sha256(JSON.stringify(cur));
  // v7 call fix: a txn on an EXISTING node without expectHash used
  // to blind-commit, so parallel ArrayUnion writes (ICE candidates,
  // two people joining) overwrote each other. Force the CAS retry.
  if (cur !== null && (!b.expectHash || b.expectHash !== hash))
    return e.json(409, { value: cur, hash });
  const value = L.stamp(b.value);
  L.setTree(e.app, path, value);
  return e.json(200, { ok: true, hash: $security.sha256(JSON.stringify(value)) });
});
routerAdd("POST", "/api/r7/tree/lease", (e) => {
  // onDisconnectRemove emulation: renew while alive, cron reaps expired.
  const L = require(`${__hooks}/tree_lib.js`);
  const who = L.verifyFirebase(e);
  const b = e.requestInfo().body;
  const path = L.segs(b.path).join("/");
  L.checkWrite(e.app, who, path, null, { lease: true });
  const rec = L.findNode(e.app, path);
  if (rec) { rec.set("leaseExpMs", Date.now() + (b.ttlSec || 90) * 1000);
    e.app.save(rec); }
  return e.json(200, { ok: true });
});

// --- Admin-secret tree API (Muse AI/analyst/support queue replies) ---
// Auth: X-R7-Admin-Secret header. Paths restricted to queue/reply nodes
// (see ADMIN_PATHS in tree_lib.js). Same semantics as /api/r7/tree/*.
routerAdd("GET", "/api/r7/admin/tree/get", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  L.verifyAdmin(e);
  const path = L.segs(e.request.url.query().get("path")).join("/");
  L.checkAdminPath(path);
  return e.json(200, { value: L.readTree(e.app, path) });
});
routerAdd("GET", "/api/r7/admin/tree/children", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  L.verifyAdmin(e);
  const q = e.request.url.query();
  const path = L.segs(q.get("path")).join("/");
  L.checkAdminPath(path);
  const limit = Math.min(Number(q.get("limitLast") || 50), 1000);
  return e.json(200, { children: L.children(e.app, path, limit, q.get("beforeKey")) });
});
routerAdd("POST", "/api/r7/admin/tree/set", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  L.verifyAdmin(e);
  const b = e.requestInfo().body;
  const path = L.segs(b.path).join("/");
  L.checkAdminPath(path);
  const value = L.stamp(b.value);
  L.setTree(e.app, path, value);
  return e.json(200, { ok: true });
});
routerAdd("POST", "/api/r7/admin/tree/update", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  L.verifyAdmin(e);
  const b = e.requestInfo().body;
  const path = L.segs(b.path).join("/");
  L.checkAdminPath(path);
  const cur = L.readTree(e.app, path);
  const merged = (cur && typeof cur === "object" && !Array.isArray(cur))
    ? Object.assign({}, cur) : {};
  const stamped = {};
  for (const k in b.values) {
    const ks = L.segs(k); let node = merged;
    ks.slice(0, -1).forEach((s) => { node[s] = node[s] || {}; node = node[s]; });
    const v = L.stamp(b.values[k]);
    stamped[k] = v;
    if (v === null) delete node[ks[ks.length - 1]];
    else node[ks[ks.length - 1]] = v;
  }
  L.upsert(e.app, path, merged);
  L.replaceSubkeys(e.app, path, stamped);
  return e.json(200, { ok: true });
});
routerAdd("POST", "/api/r7/admin/tree/remove", (e) => {
  const L = require(`${__hooks}/tree_lib.js`);
  L.verifyAdmin(e);
  const path = L.segs(e.requestInfo().body.path).join("/");
  L.checkAdminPath(path);
  L.deleteTree(e.app, path);
  return e.json(200, { ok: true });
});

cronAdd("r7-lease-reap", "* * * * *", () => {
  const L = require(`${__hooks}/tree_lib.js`);
  const app = $app;
  const dead = app.findRecordsByFilter("nodes",
    "leaseExpMs > 0 && leaseExpMs < {:now}", "", 500, 0, { now: Date.now() });
  dead.forEach((r) => L.deleteTree(app, r.get("path")));
});

cronAdd("r7-auth-reap", "17 * * * *", () => {
  const L = require(`${__hooks}/tree_lib.js`);
  const n = L.reapAuth($app);
  if (n) console.log("reaped expired _auth rows:", n);
});
