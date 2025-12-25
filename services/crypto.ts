
// Utilities for client-side encryption using Web Crypto API

const ALGORITHM = 'AES-GCM';
const HASH = 'SHA-256';
const ITERATIONS = 100000;
const SALT_LEN = 16;
const IV_LEN = 12;

// Convert string to Uint8Array
const enc = new TextEncoder();
const dec = new TextDecoder();

// Derive a key from the PIN
const getKey = async (pin: string, salt: Uint8Array): Promise<CryptoKey> => {
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(pin),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: ITERATIONS,
      hash: HASH,
    },
    keyMaterial,
    { name: ALGORITHM, length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
};

// Encrypt data object
export const encryptData = async (data: any, pin: string): Promise<string> => {
  try {
    const salt = window.crypto.getRandomValues(new Uint8Array(SALT_LEN));
    const iv = window.crypto.getRandomValues(new Uint8Array(IV_LEN));
    const key = await getKey(pin, salt);

    const encodedData = enc.encode(JSON.stringify(data));
    const encryptedContent = await window.crypto.subtle.encrypt(
      { name: ALGORITHM, iv },
      key,
      encodedData
    );

    // Combine salt + iv + ciphertext for storage
    // We'll store as base64 string: JSON.stringify({s: salt, i: iv, c: data})
    const pack = {
      s: Array.from(salt),
      i: Array.from(iv),
      c: Array.from(new Uint8Array(encryptedContent))
    };

    return btoa(JSON.stringify(pack));
  } catch (e) {
    console.error("Encryption failed", e);
    throw new Error("Encryption failed");
  }
};

// Decrypt data object
export const decryptData = async (encryptedString: string, pin: string): Promise<any> => {
  try {
    const pack = JSON.parse(atob(encryptedString));
    const salt = new Uint8Array(pack.s);
    const iv = new Uint8Array(pack.i);
    const ciphertext = new Uint8Array(pack.c);

    const key = await getKey(pin, salt);

    const decryptedContent = await window.crypto.subtle.decrypt(
      { name: ALGORITHM, iv },
      key,
      ciphertext
    );

    return JSON.parse(dec.decode(decryptedContent));
  } catch (e) {
    console.error("Decryption failed", e);
    throw new Error("Invalid PIN or corrupted data");
  }
};

// Simple hash for PIN verification (not for data encryption)
export const hashPin = async (pin: string): Promise<string> => {
  const msgBuffer = enc.encode(pin);
  const hashBuffer = await window.crypto.subtle.digest(HASH, msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};
