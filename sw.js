const CACHE_NAME = 'health-history-ai-v2';
const URLS_TO_CACHE = [
  '/',
  '/index.html',
  '/icon.svg',
  '/manifest.json',
  'https://cdn.tailwindcss.com',
  '/index.tsx',
  '/App.tsx',
  '/types.ts',
  '/services/geminiService.ts',
  '/services/googleFitService.ts',
  '/services/offlineSyncService.ts',
  '/utils/fileUtils.ts',
  '/components/Header.tsx',
  '/components/NewRecordForm.tsx',
  '/components/HealthRecordCard.tsx',
  '/components/ProfileSidebar.tsx',
  '/components/ComparisonModal.tsx',
  '/components/ChatAssistantModal.tsx',
  '/components/Dashboard.tsx',
  '/components/SymptomLogModal.tsx',
  '/components/AppointmentModal.tsx',
  '/components/ConsultationPrepModal.tsx',
  '/components/CameraScanner.tsx',
  '/components/LineChart.tsx',
  '/components/BarChart.tsx',
  '/components/PrintReport.tsx',
  '/components/VaccineModal.tsx',
  '/components/GrowthRecordModal.tsx',
  '/components/WellbeingLogModal.tsx',
  '/components/GrowthChartDetailModal.tsx',
  '/components/MetricHistoryModal.tsx',
  '/components/FoodLogModal.tsx',
  '/components/icons/AnalyzeIcon.tsx',
  '/components/icons/BarChartIcon.tsx',
  '/components/icons/BellIcon.tsx',
  '/components/icons/BookOpenIcon.tsx',
  '/components/icons/CalendarIcon.tsx',
  '/components/icons/CameraIcon.tsx',
  '/components/icons/ChartIcon.tsx',
  '/components/icons/ChatAssistantIcon.tsx',
  '/components/icons/CheckCircleIcon.tsx',
  '/components/icons/ClipboardIcon.tsx',
  '/components/icons/ClockIcon.tsx',
  '/components/icons/CloseIcon.tsx',
  '/components/icons/CompareIcon.tsx',
  '/components/icons/DarkModeIcon.tsx',
  '/components/icons/DoctorIcon.tsx',
  '/components/icons/DropletIcon.tsx',
  '/components/icons/ExportIcon.tsx',
  '/components/icons/FileTextIcon.tsx',
  '/components/icons/ForkKnifeIcon.tsx',
  '/components/icons/GoogleFitIcon.tsx',
  '/components/icons/HealthConnectIcon.tsx',
  '/components/icons/HeartIcon.tsx',
  '/components/icons/ImportIcon.tsx',
  '/components/icons/InstallIcon.tsx',
  '/components/icons/LightModeIcon.tsx',
  '/components/icons/PillIcon.tsx',
  '/components/icons/PlusIcon.tsx',
  '/components/icons/PrintIcon.tsx',
  '/components/icons/RulerIcon.tsx',
  '/components/icons/SamsungHealthIcon.tsx',
  '/components/icons/SearchIcon.tsx',
  '/components/icons/SendIcon.tsx',
  '/components/icons/SymptomsIcon.tsx',
  '/components/icons/TagIcon.tsx',
  '/components/icons/TrendingUpIcon.tsx',
  '/components/icons/UploadIcon.tsx',
  '/components/icons/UserIcon.tsx',
  '/components/icons/VaccineIcon.tsx',
  '/components/icons/XCircleIcon.tsx',
  '/components/icons/PawPrintIcon.tsx'
];

self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching app shell');
        return cache.addAll(URLS_TO_CACHE);
      })
      .catch(err => {
        console.error('Service Worker: Caching failed', err);
      })
  );
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Clearing old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request).catch(() => caches.match('/index.html'))
        );
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                if (response) {
                    return response;
                }
                // Important: Clone the request. A request is a stream and
                // can only be consumed once. Since we are consuming this
                // once by cache and once by the browser for fetch, we need
                // to clone the response.
                const fetchRequest = event.request.clone();
                
                return fetch(fetchRequest).then(
                    (networkResponse) => {
                        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic' && !networkResponse.url.startsWith('https://aistudiocdn.com')) {
                            return networkResponse;
                        }
                        
                        const responseToCache = networkResponse.clone();
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                            });
                        return networkResponse;
                    }
                );
            })
    );
});

// Listener for Background Sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-health-data') {
    console.log('Service Worker: Sync event triggered for sync-health-data');
    event.waitUntil(notifyClientsToSync());
  }
});

async function notifyClientsToSync() {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  clients.forEach(client => {
    console.log('Service Worker: Notifying client to sync.');
    client.postMessage({ type: 'SYNC_DATA' });
  });
}