# LimaBean Wallet

LimaBean Wallet is a secure web3 wallet built specifically for the **BeanChain** ecosystem. With a primary focus on security and user experience (UX), we have designed this wallet from the ground up to protect your digital assets.

This project is an evolution of our initial prototype built with Vanilla JavaScript, which has now been developed with the power of **React** for better performance and scalability.

>  **Visit Our Site:** [limabean.xyz](https://limabean.xyz)
>  **Core Repository:** [BeanChain-Core/LimaBeanWallet](https://github.com/BeanChain-Core/LimaBeanWallet)
>  **See the Initial Prototype:** [ReRowet/Lima-Bean-Wallet-Prototype](https://github.com/ReRowet/Lima-Bean-Wallet-Prototype)

---

## Layered Security Architecture

We understand that security is a top priority. That's why we have implemented a layered security architecture to protect your sensitive data, from encryption to memory management.

1.  **Strong Encryption**: Uses **AES-GCM** with **PBKDF2** algorithms to secure your data.
2.  **Memory Isolation**: Sensitive data (such as the *private key*) is stored in a `useRef` (private memory) and never enters the `React State` (public memory), reducing the risk of exposure.
3.  **Encrypted Storage**: Data is stored in an ***encrypted vault*** in Local Storage, ensuring no plain text data is ever saved.
4.  **Time-Based Protection**: *Auto-lock* and *expiry* features automatically lock the wallet after a period of inactivity.
5.  **Access Control**: Strict attempt limits and input validation to prevent *brute-force* attacks.
6.  **Cleanup Procedures**: Sensitive data is automatically cleared from memory when the wallet is locked or a component is unmounted.

For more technical details on the security implementation, please see the [README in the `src/hooks` directory](https://www.google.com/search?q=%5Bhttps://github.com/ReRowet/Lima-Bean-Wallet-App/blob/main/src/hooks/README.md%5D\(https://github.com/ReRowet/Lima-Bean-Wallet-App/blob/main/src/hooks/README.md\)).

---

## How Security Works

The following diagram illustrates the flow of sensitive data within the application, from user input to storage.

```
┌────────────────────────────────────────────────────┐
│              APPLICATION                           │
│                                                    │
│ ┌─────────────┐  ┌─────────────┐  ┌───────────┐    │
│ │   React     │  │   Memory    │  │   UI      │    │
│ │   State     │  │  (useRef)   │  │ Components│    │
│ │  (Public)   │  │  (Private)  │  │           │    │
│ └─────────────┘  └─────────────┘  └───────────┘    │
│         │                  │              │        │
└─────────┼──────────────────┼──────────────┼────────┘
          │                  │              │
┌─────────▼──────────────────▼──────────────▼────────┐
│ ┌─────────────┐  ┌─────────────┐  ┌────────────┐   │
│ │ Session     │  │   Crypto    │  │  User      │   │
│ │ Storage     │  │   API       │  │  Input     │   │
│ │ (Temporary) │  │ (Encryption)│  │ Validation │   │
│ └─────────────┘  └─────────────┘  └────────────┘   │
│         │                  │                       │
└─────────┼──────────────────┼───────────────────────┘
          │                  │
          ▼                  ▼
┌─────────────────────────────────────────────────┐
│              LOCAL STORAGE                      │
│                                                 │
│ ┌─────────────────────────────────────────┐     │
│ │          Encrypted Vault                │     │
│ │                                         │     │
│ │  • AES-GCM encrypted data               │     │
│ │  • PBKDF2 derived key                   │     │
│ │  • Random salt + IV                     │     │
│ │  • 100,000 iterations                   │     │
│ └─────────────────────────────────────────┘     │
└─────────────────────────────────────────────────┘
```

### Security Notes

**What's Secure:**
* Private keys are never stored in plain text.
* Encryption uses modern and proven algorithms.
* Memory isolation from the React state.
* Auto-clearing upon lock or unmount.
* Brute-force protection with access attempt limits.

**Remaining Risks:**
* `Session storage` is vulnerable to **XSS (*Cross-Site Scripting*)** attacks.
* Malicious browser extensions can access storage.
* Physical access to the device can allow data export, even if encrypted.

We are committed to continuously improving our security measures and educating users on the best practices to protect themselves.

---

## How to Get Started

To run this application in your local environment:

    ```bash
    cd Lima-Bean-Wallet-App
    npm install
    npm run dev
    ```

The application will be running at `http://localhost:5173`.

---

## Contributions

We warmly welcome contributions from the community! If you find a bug or have an idea for a new feature, please open an issue or submit a pull request.

Let's build a secure and reliable wallet for the **BeanChain** ecosystem together!
