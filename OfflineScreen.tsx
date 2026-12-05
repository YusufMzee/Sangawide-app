import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

const PING_URL = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/faculties?select=id&limit=1`;

export default function OfflineScreen() {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    let cancelled = false;

    const updateOnline = (online: boolean) => {
      if (!cancelled) setIsOnline(online);
    };

    const checkConnectivity = async () => {
      if (!navigator.onLine) {
        updateOnline(false);
        return;
      }
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        await fetch(PING_URL, {
          method: 'GET',
          headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
          signal: controller.signal,
        });
        clearTimeout(timeout);
        updateOnline(true);
      } catch {
        updateOnline(false);
      }
    };

    checkConnectivity();

    const handleOnline = () => checkConnectivity();
    const handleOffline = () => updateOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const interval = setInterval(checkConnectivity, 10000);

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed inset-0 z-[100] min-h-screen overflow-y-auto bg-[#1689dc] text-white">
      <div className="flex min-h-screen flex-col items-center px-6 py-12 text-center sm:justify-center">
        <div className="flex flex-col items-center">
          <div className="relative mb-14 flex h-44 w-56 items-center justify-center sm:mb-16 sm:h-52 sm:w-64">
            <WifiOff className="h-28 w-28 rotate-[-8deg] stroke-[2.5] text-[#074da8] sm:h-32 sm:w-32" />
          </div>

          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">Whooops!</h1>
          <p className="mt-6 max-w-md text-xl font-medium leading-relaxed text-white/95 sm:text-2xl">
            There seems to be a problem
            <br />
            with your network connection
          </p>

          <div className="mt-12 flex items-center gap-4 text-lg font-medium sm:text-xl">
            <span className="h-8 w-8 animate-spin rounded-full border-4 border-white/35 border-t-white" />
            <span>Trying to reconnect Sangawide...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
