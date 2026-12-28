import { ENV } from '@/config/environment';
import { WC } from './webCrypto';

export async function checkBreached(password: string): Promise<boolean> {
  try {
    const hash = await WC.sha1Hex(password);
    const prefix = hash.slice(0, 5);
    const res = await fetch(`${ENV.hibpApiBase}/${prefix}`);
    if (!res.ok) return false;
    const text = await res.text();
    const suffix = hash.slice(5);
    return text.split('\r\n').some((line) => line.split(':')[0] === suffix);
  } catch {
    return false;
  }
}
