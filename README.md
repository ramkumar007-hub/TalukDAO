# TalukDAO Web App

Modern React + Tailwind frontend for a decentralized taluk-based governance platform.

## Stack

- React + Vite
- Tailwind CSS
- React Router

## Run Locally

1. Install Node.js (includes npm).
2. Install packages:
   - `npm install`
3. Start development server:
   - `npm run dev`
4. Build for production:
   - `npm run build`

## Implemented Pages

- Home
- How It Works
- Communities
- Proposals
- Create Proposal
- Dashboard
- About
- Contact

## Next Integration Steps

- Wallet auth (MetaMask + WalletConnect)
- Smart contract interactions (Ethereum/Polygon)
- Proposal and vote data indexing via The Graph
- IPFS support for proposal attachments

## Web3 Scaffolds Included

- Solidity contract starter: `contracts/TalukDAO.sol`
- The Graph schema and subgraph config: `graph/schema.graphql`, `graph/subgraph.yaml`
- IPFS upload service abstraction: `src/services/ipfsService.js`
