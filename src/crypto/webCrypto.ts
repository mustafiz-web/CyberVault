// Web Crypto API engine — preserves exact PBKDF2 (310k, SHA-256) + AES-256-GCM (12-byte IV) format

export const WC = {
  b64enc(buf: ArrayBuffer): string {
    const bytes = new Uint8Array(buf);
    let binary = '';
    const chunkSize = 8192;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
    }
    return btoa(binary);
  },

  b64dec(str: string): Uint8Array {
    const binary = atob(str);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  },

  strEnc(s: string): Uint8Array {
    return new TextEncoder().encode(s);
  },

  newSalt(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    return this.b64enc(bytes.buffer);
  },

  async deriveKey(password: string, saltB64: string): Promise<CryptoKey> {
    const saltBytes = this.b64dec(saltB64);
    const keyMat = await crypto.subtle.importKey(
      'raw',
      this.strEnc(password) as BufferSource,
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes as BufferSource, iterations: 310000, hash: 'SHA-256' },
      keyMat,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },

  async encrypt<T>(data: T, cryptoKey: CryptoKey): Promise<string> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const enc = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      this.strEnc(JSON.stringify(data)) as BufferSource
    );
    const combined = new Uint8Array(12 + enc.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(enc), 12);
    return this.b64enc(combined.buffer);
  },

  async decrypt<T>(b64: string, cryptoKey: CryptoKey): Promise<T | null> {
    try {
      const buf = this.b64dec(b64);
      const iv = buf.slice(0, 12);
      const data = buf.slice(12);
      const dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, cryptoKey, data);
      return JSON.parse(new TextDecoder().decode(dec)) as T;
    } catch {
      return null;
    }
  },

  async hashMaster(password: string, saltB64: string): Promise<string> {
    const saltBytes = this.b64dec(saltB64);
    const keyMat = await crypto.subtle.importKey(
      'raw',
      this.strEnc(password) as BufferSource,
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBytes as BufferSource, iterations: 310000, hash: 'SHA-256' },
      keyMat,
      256
    );
    return this.b64enc(bits);
  },

  async sha1Hex(str: string): Promise<string> {
    const buf = await crypto.subtle.digest('SHA-1', this.strEnc(str) as BufferSource);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  },
};
