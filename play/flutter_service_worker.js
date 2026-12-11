'use strict';
const MANIFEST = 'flutter-app-manifest';
const TEMP = 'flutter-temp-cache';
const CACHE_NAME = 'flutter-app-cache';

const RESOURCES = {"favicon.png": "abdb3a1c6a41c17e5948155bce51f302",
"icons/Icon-192.png": "96b6125b062bf58a282ca1b1f6cd5d97",
"icons/Icon-512.png": "17801aeffc301100e7631633a0a348a5",
"icons/Icon-maskable-192.png": "96b6125b062bf58a282ca1b1f6cd5d97",
"icons/Icon-maskable-512.png": "17801aeffc301100e7631633a0a348a5",
"manifest.json": "e40d1d039bec5e745f4b0ffad4c15e68",
"assets/NOTICES": "de80abc9a77598b936cf39a11baa3941",
"assets/FontManifest.json": "dc3d03800ccca4601324923c0b1d6d57",
"assets/AssetManifest.bin": "5afd9a7f7b3ddb30ea88264682aabb18",
"assets/AssetManifest.bin.json": "1c6ae327f399ffca1d34bbe7cfccbc9b",
"assets/AssetManifest.json": "88cea444589de8ff08fafd562e56d1e7",
"assets/shaders/ink_sparkle.frag": "ecc85a2e95f5e9f53123dcaf8cb9b6ce",
"assets/fonts/MaterialIcons-Regular.otf": "171f2c9a2bf90b4245b2d8d368bf7803",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "e986ebe42ef785b27164c36a9abc7818",
"assets/assets/map-drops.json": "14631a439bda8e6ebd4acc42a5fbcc96",
"assets/assets/compounds/ac-house.webp": "cbf865a9b17d36783bb7b014e80d26ea",
"assets/assets/compounds/ghost.webp": "43dded89f3152592669ef86f6a2a5662",
"assets/assets/compounds/bada-blue-house.webp": "9cd7f57326653dfd0d35437c16fcd339",
"assets/assets/compounds/2floor-house.webp": "986a2d938a24d105942bff9bec587586",
"assets/assets/compounds/atc-tower.webp": "8abbe9d4e84e8755fb8e97f2f1b0741d",
"assets/assets/compounds/bayfront-clock-tower.webp": "5911d6e6b4f3c3b3d0b2c771dfae13ed",
"assets/assets/compounds/big-house.webp": "e01e7aec1c6f01833e0b62815587d0bf",
"assets/assets/compounds/black-cottage.webp": "94b5cd0b54a94015dad610f84e751de5",
"assets/assets/compounds/black-house.webp": "a143b199f91606ebd142569f635f2c73",
"assets/assets/compounds/blue-house.webp": "7ae2f6f9e1b9c770aad1b97cba5ea9d1",
"assets/assets/compounds/boxing-gym.webp": "a39e04448dfc3e8587d2fbdfff743e74",
"assets/assets/compounds/broken.webp": "8f00371abab43bc58bf4594a9ed7b3bf",
"assets/assets/compounds/cemented.webp": "1267b9fa418c71a7dcb94f725770efd8",
"assets/assets/compounds/center-tower.webp": "227465e9fac56269d8202b031074be82",
"assets/assets/compounds/check-post.webp": "6c7a6d186b06f0c4aaac8fadc2f565c0",
"assets/assets/compounds/chimney.webp": "0486a2062c9c6913706cff95a2e708ae",
"assets/assets/compounds/command-post.webp": "9e78685bc941bdad98cfadb622e207a3",
"assets/assets/compounds/confinement-watchtower.webp": "4db0d00d28820e3a5448a4e7eb2b9463",
"assets/assets/compounds/container-house.webp": "78d026df3c10d425279b3db0ce02e195",
"assets/assets/compounds/corner-shop.webp": "c79a90e2e3115020c58d9ff95cb7bac0",
"assets/assets/compounds/council-hall.webp": "30c06747e5e46c5a6d4bfe6b249f6889",
"assets/assets/compounds/deca-square.webp": "7226f0836830cfa67e9d6a42662b6db5",
"assets/assets/compounds/dome-house.webp": "ca4eb9abc1807b3644d83f84edd634d5",
"assets/assets/compounds/double-dg.webp": "a23860dbc3c01849c44c36f86cf8ccd5",
"assets/assets/compounds/double-door-lab.webp": "86057742e60cef3f05e56df0b72e437a",
"assets/assets/compounds/double-door.webp": "0b11ca8af93e9593b4345c2def64d1cb",
"assets/assets/compounds/double-gate-house.webp": "b0ba54162581e4e684125c4cd77bcc73",
"assets/assets/compounds/farmtopia.webp": "3cfecf0bde9074e12fb5f02f00b5f2d8",
"assets/assets/compounds/double-hut.webp": "33807b386645f3163cabe0bf2a9dd462",
"assets/assets/compounds/double-window-lab.webp": "7b1ecd7cde8b7ce66c4d25e47db8a547",
"assets/assets/compounds/farm-house.webp": "b8ff5594917891e978727c72ed5aaf44",
"assets/assets/compounds/fire-brigade.webp": "01d82dcf12ab78dc50508484565fdae5",
"assets/assets/compounds/football-tower.webp": "5c242aa1ff73c314e55dfda8c47cf065",
"assets/assets/compounds/garage.webp": "d7922fb14ac8ecadf5927b8e27a03c33",
"assets/assets/compounds/godown.webp": "86032aa2f29fc3dc14a3bbd6c23c03d2",
"assets/assets/compounds/grav-labs.webp": "24e4249b66c923e84c577fc71b1b7921",
"assets/assets/compounds/green-house.webp": "538d5c5c6e57a8ea8db160f48cb5d72c",
"assets/assets/compounds/hangar.webp": "7f000f8a23b6c7c0318253c3733d033a",
"assets/assets/compounds/hostel.webp": "7946af5bd1033996541fa3d1220c9472",
"assets/assets/compounds/kali-chhat-house.webp": "43a4c42e3bc38f22c7d4b440b7617a39",
"assets/assets/compounds/l-shape.webp": "b1484ba03d89cd0e13411bfb1d31a17e",
"assets/assets/compounds/mini-house.webp": "10d398571be6964b98395bfca2288985",
"assets/assets/compounds/lal-chhat-house.webp": "29f059676f2227d96a815311ca9a6094",
"assets/assets/compounds/light-house.webp": "c744f00a4a6007b35445b01d2672dfc6",
"assets/assets/compounds/long-house.webp": "dc29b1be18bcf3096f29efc8c7cbccd3",
"assets/assets/compounds/lumber-mill.webp": "52a7a8f59abc409258a00df329e4a3f9",
"assets/assets/compounds/metro-station.webp": "3d7b2726b4bbbdae63afbcc02ec96503",
"assets/assets/compounds/mini-lab.webp": "b2c7e4b793224f201f5db4b7502e642e",
"assets/assets/compounds/mobile-tower.webp": "3d6fd06a1c4adbbe615ada96174d0fd6",
"assets/assets/compounds/modern-house.webp": "bc14a96bb8b26a77d8399a5205d610ad",
"assets/assets/compounds/mortar-ruins.webp": "a6d3a0735d2a300e071075194e182603",
"assets/assets/compounds/pc-house.webp": "db44e79a051eb47cbf5761ff793ad45c",
"assets/assets/compounds/mountain-house.webp": "2dced3f189be648cbfc1e2d0fa4cc7b8",
"assets/assets/compounds/multi-window.webp": "25a68eacdd7e181d7712c3c454ad8b80",
"assets/assets/compounds/refinery.webp": "6fad3a1f3b279bfbbd8f34ba7d3f7c6d",
"assets/assets/compounds/tv-tower.webp": "3b4df05965ec9a53e03dd3f3891ba9b6",
"assets/assets/compounds/petrol-pump.webp": "e3419a01e4dc6ef376a0009414a0a0f3",
"assets/assets/compounds/rust-town.webp": "31ab97cc69efbb878a327e89a3a0ede5",
"assets/assets/compounds/pan-shop.webp": "5a3f6cd0ba1c0c382c478d028357e95a",
"assets/assets/compounds/red-tower.webp": "c8ea9ef44b8860bae06f3044f1556a80",
"assets/assets/compounds/museum.webp": "c40e8fdb4d663f343719cc3ef91d0613",
"assets/assets/compounds/storehouse.webp": "da3141029f49978216b6954021e7b336",
"assets/assets/compounds/old-hampton.webp": "0980a685cba954fee3b59323d16c9e2e",
"assets/assets/compounds/pizza-shop.webp": "dbff480965c27a7a4f6d3929d0c6c139",
"assets/assets/compounds/pink-house.webp": "6261ac3546ec01cde85296f775c86c32",
"assets/assets/compounds/multi-window-lab.webp": "09b66870bfaa3eee7559e25b7b97e8fc",
"assets/assets/compounds/ram-tower.webp": "e46da1c10cd0edd599576ea7874f27f9",
"assets/assets/compounds/salon.webp": "1777282e6b16e46083d9873229a55b74",
"assets/assets/compounds/santa-catarina-ship.webp": "e05161d74b0d043c358a561f3aa8f8f5",
"assets/assets/compounds/ski-lodge.webp": "4565e0efece42f1da4b665f4f05c3983",
"assets/assets/compounds/wooden.webp": "fbbb5dcbdff3636cbf08c69212c7e018",
"assets/assets/compounds/small-black-house.webp": "98a712ac5d25528788ba4777d72d04a3",
"assets/assets/compounds/sniping-tower.webp": "12625e65581a1c2868530b90a047e519",
"assets/assets/compounds/stairs-house.webp": "2f5e3e860be2e38a2a9f27ae3f070958",
"assets/assets/compounds/station-house.webp": "3123747999f8dcbf45b933195354f905",
"assets/assets/compounds/studio-room.webp": "5635ef6a144cf4260b8fecbfd9ce7ea0",
"assets/assets/compounds/t-shape-house.webp": "3cc8fe630f34fc33273fc9b0747b5180",
"assets/assets/compounds/terrace-house.webp": "5990307512681a4f70058284e2a2fe74",
"assets/assets/compounds/the-sub.webp": "884490f5f1abeb9e21c9729148762665",
"assets/assets/compounds/tree-house.webp": "689360bf34c8da1a3b5b41cbaef81c5d",
"assets/assets/compounds/triangle-house.webp": "dc5a1e6a7b18bd7e8fa8e06ae4896cf0",
"assets/assets/compounds/vending-house.webp": "1ee31c00e41276456c0b1aa5eda9f17f",
"assets/assets/compounds/warehouse.webp": "c9bc897029d537e59c1f525ebc1b40f7",
"assets/assets/compounds/white-wooden-cottage.webp": "2dd49ece93b3427fb95d21a7cc7338d7",
"assets/assets/compounds/yellow-shop.webp": "b67d6ef4accbfcc51d9a97368b673746",
"assets/assets/compounds/zipline-house.webp": "8e4f05cecb18354f126d8b8113626264",
"assets/assets/icons/ic_airdrop.png": "6c7be285423357b07433795a74da28e5",
"assets/assets/icons/ic_arsenal.png": "3d29ff7bf947bdb63ee3b1e6b876a62a",
"assets/assets/icons/ic_coin.png": "8dcd07400b97c3f885ebb6adee87fbdb",
"assets/assets/icons/ic_crate.png": "c74b8d2d366e7a80ec2d18f970a0481e",
"assets/assets/icons/ic_vehicle.png": "d77afdc1cc60b2d5ad617f814ca082c8",
"assets/assets/icons/ic_gunrack.png": "1f3a3fe28b847dd7b6216324ff1d7296",
"assets/assets/icons/ic_hotdrop.png": "95a321bcb6b7b1cdf6d883cfdb221fcb",
"assets/assets/icons/ic_revive.png": "207dd29ca89f5384eb9612a6e9f1881d",
"assets/assets/icons/ic_vending.png": "1a03b9f815b88a4177ff918f34e89e3c",
"assets/assets/maps/solara_named.jpg": "26149c04116383d2f46a4323acac5bb0",
"assets/assets/maps/nexterra_named.jpg": "edccbe27e51d71d9e8ca1d10abe4ed72",
"assets/assets/maps/alpine.jpg": "371a449ee97b33ba202e0e25755ad8c8",
"assets/assets/maps/kalahari.png": "27df3a799203e180f7afeef6b03de9b0",
"assets/assets/maps/purgatory.webp": "50b2208d7c24350af0efe053413e5068",
"assets/assets/maps/bermuda.jpg": "1eb853204191bc17b635e049c91952c1",
"assets/assets/stickers/flame.png": "1ec2b2a9f70f57a6b4023b8a8dbe951e",
"assets/assets/stickers/target.png": "103ee66ea7b197cea9448372e02bf10b",
"assets/assets/stickers/trophy.png": "0975ab1a5233d35398dca46352fa0f7b",
"assets/assets/logo_shield.png": "2dc3fef89f3e2d046e434fa53e290a07",
"assets/assets/logo.png": "08bde83822eb609c7b16861695c01ea0",
"assets/assets/sounds/call_end.ogg": "a06b19bcfaf2a16ad6af387da544a211",
"assets/assets/sounds/call_click.ogg": "715fc45b708fe23a5333f37fdc2f28e5",
"assets/assets/sounds/call_connect.ogg": "8fc844b55d4bb0633391231a195afe44",
"assets/assets/sounds/call_ringback.ogg": "3a27bf273c0dcdd999acc90504b98636",
"assets/assets/sounds/ringtone_beep.wav": "09089889b93d82ebc6780709d303188b",
"assets/assets/sounds/ringtone_chime.wav": "b1dbeb8d9d3f8d41597f893e1480799e",
"assets/assets/sounds/ringtone_classic.wav": "99bfad4eb5ec52098c6614a885b5fce9",
"assets/assets/sounds/alarm_sound.wav": "de357b5ddcecaa3645bc28a999f53210",
"assets/assets/icon_circle.png": "196519b6b170f2d469e5ca26105cadfb",
"assets/assets/payment/phonepe_qr.png": "c2a950ccc10c3e5193604a4d70908968",
"version.json": "ab187e3cb3d56e94eb4753c8d69b1ef9",
"main.dart.js": "7df793871a1a4f784c4bea18aa048fcc",
"index.html": "8333cfca29e3bfb61ef263983e1aa765",
"/": "8333cfca29e3bfb61ef263983e1aa765",
"flutter_bootstrap.js": "e4eaecd51bc2b6ee89046f83689256cd",
"flutter.js": "f393d3c16b631f36852323de8e583132",
"canvaskit/skwasm.worker.js": "89990e8c92bcb123999aa81f7e203b1c",
"canvaskit/skwasm.wasm": "9f0c0c02b82a910d12ce0543ec130e60",
"canvaskit/skwasm.js.symbols": "262f4827a1317abb59d71d6c587a93e2",
"canvaskit/skwasm.js": "694fda5704053957c2594de355805228",
"canvaskit/chromium/canvaskit.wasm": "b1ac05b29c127d86df4bcfbf50dd902a",
"canvaskit/chromium/canvaskit.js.symbols": "a012ed99ccba193cf96bb2643003f6fc",
"canvaskit/chromium/canvaskit.js": "671c6b4f8fcc199dcc551c7bb125f239",
"canvaskit/canvaskit.wasm": "1f237a213d7370cf95f443d896176460",
"canvaskit/canvaskit.js.symbols": "48c83a2ce573d9692e8d970e288d75f7",
"canvaskit/canvaskit.js": "66177750aff65a66cb07bb44b8c6422b"};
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
