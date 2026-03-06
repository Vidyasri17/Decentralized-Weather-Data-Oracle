# Decentralized Weather Oracle

Build a robust, decentralized weather data oracle using Chainlink Any API, and create a Subgraph using The Graph Protocol to index and query historical on-chain weather reports.

## Architecture Overview

This project consists of 3 main layers:
1. **Smart Contracts (Solidity)**: `WeatherOracle.sol` runs on the blockchain and uses the Chainlink Any API to request off-chain weather data from an external API and stores it on-chain when Chainlink node fulfills the request. Wait, it also emits events containing the temperature and description.
2. **The Graph Subgraph**: Captures `WeatherRequested` and `WeatherReported` events emitted by the smart contract. It maps these events into GraphQL entities (e.g. `WeatherReport`) for efficient queries.
3. **React Frontend**: Allows the user to connect their Web3 wallet, request weather for a city, and view historical weather reports by querying the Subgraph using Apollo GraphQL Client.

## Setup Instructions

### Environment Setup
Create a `.env` file based on the provided `.env.example`:
```sh
cp .env.example .env
```
Ensure you have Node.js version >= 18.

### Running Local Nodes
You can use docker-compose to spin up local Hardhat nodes for testing:
```sh
docker-compose up -d
```
Alternatively, just use `npx hardhat node`.

### Smart Contracts
Install dependencies:
```sh
npm install
```
Compile contracts:
```sh
npx hardhat compile
```
Run tests:
```sh
npx hardhat test
```

### Deployment

**1. Deploy Contract**
Update `.env` with your `PRIVATE_KEY` and `SEPOLIA_RPC_URL` (or other network RPC). Also set `LINK_TOKEN_ADDRESS`, `ORACLE_ADDRESS`, and `JOB_ID` appropriate for the target network.
```sh
npx hardhat run scripts/deploy.js --network sepolia
```

**2. Subgraph Deployment**
Update the `subgraph/subgraph.yaml` with your newly deployed contract address and start block. Also run `graph auth` to provide your API key.
```sh
cd subgraph
npm install -g @graphprotocol/graph-cli
graph codegen
graph build
graph deploy --product hosted-service your-username/weather-oracle
```

**3. Frontend Running**
Update `frontend/.env` (or configure via Vite `import.meta.env`) with your newly deployed contract address and subgraph endpoint.
```sh
cd frontend
npm install
npm run dev
```

## Simplifications / Assumptions
- **Parsing Weather Data**: The `WeatherOracle.sol` acts as a basic custom parser. We assume the Chainlink External Adapter directly returns `int256 temperature` and `string description` comma-separated for simple on-chain extraction, or you would pipe it into bytes array parsing. Due to typical Any API constraints handling strings on-chain, our mockup splits a comma-separated string `_weatherData`. For full robustness, a custom Chainlink Bridge Adapter is required on real networks.

## Security Considerations
- Owner access is protected strictly using `Ownable` modifier.
- Smart contracts require LINK token balance for calling requests.
