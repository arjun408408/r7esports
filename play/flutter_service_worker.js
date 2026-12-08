'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"version.json": "c7d5a4d60527db70487748e9101a475e",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"assets/assets/stickers/target.png": "103ee66ea7b197cea9448372e02bf10b",
"assets/assets/stickers/trophy.png": "0975ab1a5233d35398dca46352fa0f7b",
"assets/assets/stickers/flame.png": "1ec2b2a9f70f57a6b4023b8a8dbe951e",
"assets/assets/icon_circle.png": "196519b6b170f2d469e5ca26105cadfb",
"assets/assets/logo_shield.png": "2dc3fef89f3e2d046e434fa53e290a07",
"assets/assets/icons/ic_vehicle.png": "d77afdc1cc60b2d5ad617f814ca082c8",
"assets/assets/icons/ic_crate.png": "c74b8d2d366e7a80ec2d18f970a0481e",
"assets/assets/icons/ic_arsenal.png": "3d29ff7bf947bdb63ee3b1e6b876a62a",
"assets/assets/icons/ic_vending.png": "1a03b9f815b88a4177ff918f34e89e3c",
"assets/assets/icons/ic_gunrack.png": "1f3a3fe28b847dd7b6216324ff1d7296",
"assets/assets/icons/ic_coin.png": "8dcd07400b97c3f885ebb6adee87fbdb",
"assets/assets/icons/ic_hotdrop.png": "95a321bcb6b7b1cdf6d883cfdb221fcb",
"assets/assets/icons/ic_revive.png": "207dd29ca89f5384eb9612a6e9f1881d",
"assets/assets/icons/ic_airdrop.png": "6c7be285423357b07433795a74da28e5",
"assets/assets/maps/solara_named.jpg": "26149c04116383d2f46a4323acac5bb0",
"assets/assets/maps/bermuda.jpg": "889d3d31319746d5abcc84aa169eab31",
"assets/assets/maps/kalahari.png": "27df3a799203e180f7afeef6b03de9b0",
"assets/assets/maps/alpine.jpg": "371a449ee97b33ba202e0e25755ad8c8",
"assets/assets/maps/nexterra_named.jpg": "edccbe27e51d71d9e8ca1d10abe4ed72",
"assets/assets/maps/purgatory.webp": "50b2208d7c24350af0efe053413e5068",
"assets/assets/map-drops.json": "198510106c194612400bedd0c93e3815",
"assets/assets/sounds/ringtone_classic.wav": "99bfad4eb5ec52098c6614a885b5fce9",
"assets/assets/sounds/alarm_sound.wav": "5192e7805e53ce2c668f3aed93a21a6b",
"assets/assets/sounds/ringtone_chime.wav": "b1dbeb8d9d3f8d41597f893e1480799e",
"assets/assets/sounds/ringtone_beep.wav": "09089889b93d82ebc6780709d303188b",
"assets/assets/logo.png": "08bde83822eb609c7b16861695c01ea0",
"assets/fonts/MaterialIcons-Regular.otf": "89ee3a767b4c9aa8edd14916dfbc04e9",
"assets/AssetManifest.bin.json": "e104ddde12a1a41c71887af7f89cc8f6",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "e986ebe42ef785b27164c36a9abc7818",
"assets/FontManifest.json": "dc3d03800ccca4601324923c0b1d6d57",
"assets/AssetManifest.bin": "b7c7be30e9a2897ebe5dce3af77cf52c",
"assets/NOTICES": "fba984aaf83c0f90ad000b750178dd6c",
"assets/AssetManifest.json": "7877658f854b36f033962106fb94a1d5",
"flutter.js": "f393d3c16b631f36852323de8e583132",
"main.dart.js": "a9d12123fae124311b1c23b3d0d9d51b",
"index.html": "d1c00367f4fab1b2106d093a6ba69217",
"/": "d1c00367f4fab1b2106d093a6ba69217",
"icons/Icon-maskable-192.png": "96b6125b062bf58a282ca1b1f6cd5d97",
"icons/Icon-192.png": "96b6125b062bf58a282ca1b1f6cd5d97",
"icons/Icon-maskable-512.png": "17801aeffc301100e7631633a0a348a5",
"icons/Icon-512.png": "17801aeffc301100e7631633a0a348a5",
"favicon.png": "abdb3a1c6a41c17e5948155bce51f302",
"flutter_bootstrap.js": "adc4216bbbf755c2c88d41447024c736",
"canvaskit/skwasm.worker.js": "89990e8c92bcb123999aa81f7e203b1c",
"canvaskit/canvaskit.js.symbols": "48c83a2ce573d9692e8d970e288d75f7",
"canvaskit/canvaskit.wasm": "1f237a213d7370cf95f443d896176460",
"canvaskit/skwasm.js.symbols": "262f4827a1317abb59d71d6c587a93e2",
"canvaskit/skwasm.wasm": "9f0c0c02b82a910d12ce0543ec130e60",
"canvaskit/skwasm.js": "694fda5704053957c2594de355805228",
"canvaskit/chromium/canvaskit.js.symbols": "a012ed99ccba193cf96bb2643003f6fc",
"canvaskit/chromium/canvaskit.wasm": "b1ac05b29c127d86df4bcfbf50dd902a",
"canvaskit/chromium/canvaskit.js": "671c6b4f8fcc199dcc551c7bb125f239",
"canvaskit/canvaskit.js": "66177750aff65a66cb07bb44b8c6422b",
"manifest.json": "e40d1d039bec5e745f4b0ffad4c15e68"};
// The application shell files that are downloaded before a service worker can
// start.
const CORE = ["main.dart.js",
"index.html",
"flutter_bootstrap.js",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json"];

// During install, the TEMP cache is populated with the application shell files.
self.addEventListener("install", (event) => {
  self.skipWaiting();
  return event.waitUntil(
    caches.open(TEMP).then((cache) => {
      return cache.addAll(
        CORE.map((value) => new Request(value, {'cache': 'reload'})));
    })
  );
});
// During activate, the cache is populated with the temp files downloaded in
// install. If this service worker is upgrading from one with a saved
// MANIFEST, then use this to retain unchanged resource files.
self.addEventListener("activate", function(event) {
  return event.waitUntil(async function() {
    try {
      var contentCache = await caches.open(CACHE_NAME);
      var tempCache = await caches.open(TEMP);
      var manifestCache = await caches.open(MANIFEST);
      var manifest = await manifestCache.match('manifest');
      // When there is no prior manifest, clear the entire cache.
      if (!manifest) {
        await caches.delete(CACHE_NAME);
        contentCache = await caches.open(CACHE_NAME);
        for (var request of await tempCache.keys()) {
          var response = await tempCache.match(request);
          await contentCache.put(request, response);
        }
        await caches.delete(TEMP);
        // Save the manifest to make future upgrades efficient.
        await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
        // Claim client to enable caching on first launch
        self.clients.claim();
        return;
      }
      var oldManifest = await manifest.json();
      var origin = self.location.origin;
      for (var request of await contentCache.keys()) {
        var key = request.url.substring(origin.length + 1);
        if (key == "") {
          key = "/";
        }
        // If a resource from the old manifest is not in the new cache, or if
        // the MD5 sum has changed, delete it. Otherwise the resource is left
        // in the cache and can be reused by the new service worker.
        if (!RESOURCES[key] || RESOURCES[key] != oldManifest[key]) {
          await contentCache.delete(request);
        }
      }
      // Populate the cache with the app shell TEMP files, potentially overwriting
      // cache files preserved above.
      for (var request of await tempCache.keys()) {
        var response = await tempCache.match(request);
        await contentCache.put(request, response);
      }
      await caches.delete(TEMP);
      // Save the manifest to make future upgrades efficient.
      await manifestCache.put('manifest', new Response(JSON.stringify(RESOURCES)));
      // Claim client to enable caching on first launch
      self.clients.claim();
      return;
    } catch (err) {
      // On an unhandled exception the state of the cache cannot be guaranteed.
      console.error('Failed to upgrade service worker: ' + err);
      await caches.delete(CACHE_NAME);
      await caches.delete(TEMP);
      await caches.delete(MANIFEST);
    }
  }());
});
// The fetch handler redirects requests for RESOURCE files to the service
// worker cache.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  var origin = self.location.origin;
  var key = event.request.url.substring(origin.length + 1);
  // Redirect URLs to the index.html
  if (key.indexOf('?v=') != -1) {
    key = key.split('?v=')[0];
  }
  if (event.request.url == origin || event.request.url.startsWith(origin + '/#') || key == '') {
    key = '/';
  }
  // If the URL is not the RESOURCE list then return to signal that the
  // browser should take over.
  if (!RESOURCES[key]) {
    return;
  }
  // If the URL is the index.html, perform an online-first request.
  if (key == '/') {
    return onlineFirst(event);
  }
  event.respondWith(caches.open(CACHE_NAME)
    .then((cache) =>  {
      return cache.match(event.request).then((response) => {
        // Either respond with the cached resource, or perform a fetch and
        // lazily populate the cache only if the resource was successfully fetched.
        return response || fetch(event.request).then((response) => {
          if (response && Boolean(response.ok)) {
            cache.put(event.request, response.clone());
          }
          return response;
        });
      })
    })
  );
});
self.addEventListener('message', (event) => {
  // SkipWaiting can be used to immediately activate a waiting service worker.
  // This will also require a page refresh triggered by the main worker.
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  if (event.data === 'downloadOffline') {
    downloadOffline();
    return;
  }
});
// Download offline will check the RESOURCES for all files not in the cache
// and populate them.
async function downloadOffline() {
  var resources = [];
  var contentCache = await caches.open(CACHE_NAME);
  var currentContent = {};
  for (var request of await contentCache.keys()) {
    var key = request.url.substring(origin.length + 1);
    if (key == "") {
      key = "/";
    }
    currentContent[key] = true;
  }
  for (var resourceKey of Object.keys(RESOURCES)) {
    if (!currentContent[resourceKey]) {
      resources.push(resourceKey);
    }
  }
  return contentCache.addAll(resources);
}
// Attempt to download the resource online before falling back to
// the offline cache.
function onlineFirst(event) {
  return event.respondWith(
    fetch(event.request).then((response) => {
      return caches.open(CACHE_NAME).then((cache) => {
        cache.put(event.request, response.clone());
        return response;
      });
    }).catch((error) => {
      return caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((response) => {
          if (response != null) {
            return response;
          }
          throw error;
        });
      });
    })
  );
}
