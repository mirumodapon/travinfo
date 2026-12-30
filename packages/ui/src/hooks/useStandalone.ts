import { useEffect, useState } from 'react';

export function useStandalone(): boolean {
  const [standalone, setStandalone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(display-mode: standalone)');
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setStandalone(query.matches || iosStandalone);
  }, []);
  return standalone;
}
