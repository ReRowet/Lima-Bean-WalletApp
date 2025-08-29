# Security Architecture

Our application is built with a robust, multi-layered security architecture designed to protect sensitive user data, particularly private keys. This document outlines the key principles and technologies we implement to ensure a high level of security.

---

## 🛡️ 1. Encryption Layer

We use industry-standard cryptographic techniques to secure all sensitive data.

### **AES-GCM Encryption**

The Web Crypto API is used for powerful, browser-based encryption. We employ **AES-GCM (Advanced Encryption Standard - Galois/Counter Mode)**, which provides both confidentiality and data authenticity, ensuring that encrypted data cannot be tampered with.

```javascript
// Using the Web Crypto API with AES-GCM
const encryptedData = await crypto.subtle.encrypt(
  {
    name: 'AES-GCM',
    iv: iv // Initialization Vector (random)
  },
  key, // Key from PBKDF2
  encodedData
);
```

### **PBKDF2 Key Derivation**

To protect user passwords, we never store them directly. Instead, we use **PBKDF2 (Password-Based Key Derivation Function 2)** with a high iteration count. This makes brute-force attacks computationally expensive and impractical. The key for AES-GCM is derived from the user's password using a unique salt.

```javascript
// Derive key from password with salt and high iterations
const key = await crypto.subtle.deriveKey(
  {
    name: 'PBKDF2',
    salt: salt, // Random salt
    iterations: 100000, // ⬅️ High iterations for slow hashing
    hash: 'SHA-256'
  },
  keyMaterial,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt', 'decrypt']
);
```

---

## 🗄️ 2. Storage Layer

We handle data storage with distinct security considerations for different types of data.

### **Encrypted Local Storage**

Private keys are never stored in plain text. The encrypted private key is persisted in the browser's `localStorage` within a vault object. This provides a persistent yet secure way to store data on the user's device.

```javascript
// Data is stored encrypted in localStorage
{
  "vault": "encrypted_data...", // ✅ Encrypted private key
  "timestamp": 1734850123456,
  "version": "1.0"
}
```

### **Temporary Session Storage**

For convenience and a smooth user experience, temporary login data is stored in `sessionStorage`. This data, such as a temporary private key and public address, is encoded (not plain text) and is automatically cleared when the browser session ends.

```javascript
// For auto-login (30-minute expiry)
{
  "privateKey": "base64_encoded...", // ✅ Base64 encoded (not plain text)
  "address": "BEANX:0x...",
  "expiry": 1734850123456 // ⬅️ Auto expiry
}
```

---

## 🔒 3. Memory Layer

Sensitive data, like private keys, is handled with extreme care while in memory.

### **`useRef()` for Private Keys**

In our React application, we store private keys in a `useRef()` hook instead of a standard state variable (`useState`). This prevents the key from being exposed to React DevTools and avoids unnecessary re-renders that could risk its exposure.

```javascript
// Private key is stored in a ref, not React state
const privateKeyRef = useRef(null);
// ✅ Safe from React devtools and unnecessary re-renders
privateKeyRef.current = "actual_private_key";
```

### **Getter Function with Validation**

Access to the in-memory private key is controlled through a dedicated getter function. This ensures that the key is only accessed when necessary and includes validation to prevent unauthorized access.

```javascript
const getPrivateKey = useCallback(() => {
  if (!privateKeyRef.current) {
    throw new Error('Private key not available');
  }
  return privateKeyRef.current; // ✅ Controlled access
}, []);
```

---

## ⏰ 4. Time-based Security

We implement time-based controls to mitigate risks associated with idle sessions.

### **Auto-Lock Timer**

To prevent unauthorized access to an unlocked wallet, an auto-lock timer is initiated upon wallet access. The wallet is automatically locked after a period of inactivity (e.g., 30 minutes), clearing the private key from memory.

```javascript
// Auto-lock after 30 minutes of inactivity
setTimeout(() => {
  lockWallet(); // ✅ Clears the private key from memory
}, 30 * 60 * 1000);
```

---

## 🔐 5. Access Control

We have put in place measures to protect against common access-related attacks.

### **Failed Attempts Limiter**

To protect against brute-force password attacks, we limit the number of consecutive failed login attempts. After a specified number of failures, access is temporarily blocked for a set period.

```javascript
// Brute force protection
if (attempts.count >= 5) {
  throw new Error('Too many failed attempts. Try again in 15 minutes.');
}
```

### **Password Validation**

All user-created passwords must meet minimum security requirements, such as a minimum length, to ensure they are difficult to guess.

```javascript
// Minimum password requirements
if (password.length < 8) {
  throw new Error('Password must be at least 8 characters long');
}
```

---

## 🚫 6. Security Best Practices Implemented

### **✅ No Plain Text Storage**
Private keys and other sensitive data are **never** stored in plain text. They are always encrypted or encoded before being persisted.

```javascript
// ❌ NEVER stored in plain text:
// localStorage.setItem('private_key', 'abc123...');
// ✅ ALWAYS encrypted/encoded:
localStorage.setItem('vault', 'encrypted_data...');
```

### **✅ Clear Memory on Lock/Refresh**
When the wallet is locked or a component unmounts, we actively clear the private key from memory, mitigating the risk of data leakage.

```javascript
// On lock or unmount
useEffect(() => {
  return () => {
    privateKeyRef.current = null; // ✅ Clears from memory
  };
}, []);
```

### **✅ Isolation of Sensitive Data**
Private keys are isolated from the main application state (`useState`). The public data (address, public key) is stored in the state, while the sensitive private key is handled separately in a `useRef()`, ensuring a clear separation of concerns and minimizing exposure.

```javascript
// Private key is isolated from React state
const [wallet, setWallet] = useState({
  // ✅ Only public data
  address: "BEANX:0x...",
  publicKey: "04...",
  isLocked: false
  // ❌ NO privateKey here
});