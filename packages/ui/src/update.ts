export interface VersionInfo {
  readonly builtAt: string;
  readonly commit?: string | undefined;
}

export type UpdateCheck =
  | { readonly kind: 'latest' }
  | { readonly kind: 'available'; readonly remote: VersionInfo }
  | { readonly kind: 'unreachable' };

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

export async function checkForUpdate(base: string, current: VersionInfo, fetcher: Fetch = fetch): Promise<UpdateCheck> {
  let remote: unknown;
  try {
    const response = await fetcher(`${base}version.json`, { cache: 'no-store' });
    if (!response.ok) return { kind: 'unreachable' };
    remote = await response.json();
  } catch {
    return { kind: 'unreachable' };
  }
  if (!isVersionInfo(remote)) return { kind: 'unreachable' };
  return remote.builtAt === current.builtAt && remote.commit === current.commit ? { kind: 'latest' } : { kind: 'available', remote };
}

function isVersionInfo(value: unknown): value is VersionInfo {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record['builtAt'] === 'string' && (record['commit'] === undefined || typeof record['commit'] === 'string');
}

const ACTIVATE_TIMEOUT = 15_000;

export async function applyUpdate(): Promise<void> {
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration) {
    await registration.update();
    if (registration.installing ?? registration.waiting) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, ACTIVATE_TIMEOUT);
        navigator.serviceWorker.addEventListener(
          'controllerchange',
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true },
        );
      });
    }
  }
  window.location.reload();
}
