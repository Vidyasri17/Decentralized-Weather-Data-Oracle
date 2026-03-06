import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { ApolloClient, InMemoryCache, gql } from '@apollo/client';
import WeatherForm from './components/WeatherForm';
import WeatherReportsList from './components/WeatherReportsList';
// Assuming we have the ABI available here or copied from artifacts.
// We use a dummy array as we don't have the compiled json ready inside frontend.
const WeatherOracleABI = [
  "function requestWeather(string memory _city) public payable returns (bytes32)",
  "event WeatherRequested(bytes32 indexed requestId, string city, address indexed requester)",
  "event WeatherReported(bytes32 indexed requestId, string city, int256 temperature, string description, uint256 timestamp)"
];

const contractAddress = import.meta.env.VITE_REACT_APP_CONTRACT_ADDRESS || "0xYourDeployedAddressHere";
const subgraphUri = import.meta.env.VITE_REACT_APP_SUBGRAPH_URI || "https://api.thegraph.com/subgraphs/name/your-username/weather-oracle";

const client = new ApolloClient({
  uri: subgraphUri,
  cache: new InMemoryCache(),
});

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [network, setNetwork] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (window.ethereum) {
      const p = new ethers.providers.Web3Provider(window.ethereum);
      setProvider(p);
      p.listAccounts().then(accounts => {
        if (accounts.length > 0) {
          updateWalletInfo(accounts[0], p);
        }
      });
      // Handle chain and account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) updateWalletInfo(accounts[0], p);
        else setAccount(null);
      });
      window.ethereum.on('chainChanged', () => window.location.reload());
    }
  }, []);

  const updateWalletInfo = async (acc, prov) => {
    setAccount(acc);
    const currentSigner = prov.getSigner();
    setSigner(currentSigner);
    setContract(new ethers.Contract(contractAddress, WeatherOracleABI, currentSigner));
    const bal = await prov.getBalance(acc);
    setBalance(ethers.utils.formatEther(bal));
    const net = await prov.getNetwork();
    setNetwork(net.name);
  };

  const connectWallet = async () => {
    try {
      if (provider) {
        const accounts = await provider.send("eth_requestAccounts", []);
        updateWalletInfo(accounts[0], provider);
      } else {
        setErrorMsg("Please install MetaMask!");
      }
    } catch (e) {
      setErrorMsg("Failed to connect wallet: " + e.message);
    }
  };

  return (
    <div className="App" style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Decentralized Weather Oracle</h1>
      {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}

      {!account ? (
        <button onClick={connectWallet} style={{ padding: '10px', fontSize: '16px' }}>
          Connect Wallet
        </button>
      ) : (
        <div style={{ marginBottom: '20px' }}>
          <p><strong>Account:</strong> {account}</p>
          <p><strong>Balance:</strong> {balance} ETH</p>
          <p><strong>Network:</strong> {network}</p>
        </div>
      )}

      {contract && <WeatherForm contract={contract} account={account} />}
      <hr style={{ margin: '40px 0' }} />
      <WeatherReportsList client={client} />
    </div>
  );
}

export default App;
