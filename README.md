# TradeAttest

Live Application: https://tradeattest-six.vercel.app

TradeAttest lets crypto traders prove their exchange trading volume and asset tiers from platforms like Binance, OKX, and Bybit without sharing API keys, screenshots, or exact balances. Using Primus zkTLS with server side signing and privacy threshold conditions, traders generate verifiable credentials directly from their browser session. Counterparties like OTC desks, prop firms, and communities can check any proof independently through a shareable link or on chain with our Solidity verifier contract.

## Architecture

1. **Client Session Layer:** Connects via Web3 wallets (MetaMask, OKX Wallet, Rabby Wallet, Coinbase) or any EVM recipient address with zero gas required to generate an attestation.
2. **Production Backend Signing (`/api/primus/sign`):** Signs serialized Primus zkTLS request payloads on the server while keeping `PRIMUS_APP_SECRET` completely private inside encrypted environment variables.
3. **Cryptographic Verification and Replay Protection (`/api/primus/verify`):** Runs Primus SDK signature verification (`verifyAttestation`), validates timestamp freshness, blocks replay fingerprints, and mints a tamper proof HMAC signed Trader Passport.
4. **Shareable Trader Passports (`/passport/[id]`):** Displays verified exchange tiers, privacy guarantees, scannable QR codes, cryptographic fingerprints, and raw Primus Attestation JSON export.
5. **Independent Proof Checker (`/verify`):** Allows third parties, prop firms, and reviewers to paste any raw Primus Attestation JSON and audit schema, freshness, extracted claims, and signature validity.
6. **On Chain Settlement Studio (`/onchain`):** Includes `contracts/TradeAttestVerifier.sol` implementing `IPrimusZKTLS.verifyAttestation` alongside an interactive ethers v6 calldata generator for Base Sepolia and Base Mainnet.

## Project Structure

```text
TradeAttest/
├── contracts/
│   └── TradeAttestVerifier.sol
├── public/
│   └── images/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── passports/
│   │   │   └── primus/
│   │   ├── dashboard/
│   │   ├── login/
│   │   ├── onchain/
│   │   ├── passport/[id]/
│   │   ├── verify/
│   │   └── page.tsx
│   ├── components/
│   └── lib/
└── package.json
```

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/Afhannil/TradeAttest.git
   cd TradeAttest
   npm install
   ```
2. Copy `.env.example` to `.env.local` and add your Primus Developer Hub Application ID, Secret Key, and Template IDs.
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.
