import { ethers } from "ethers";
// Note: Artifacts path depends on where Hardhat puts them. usually artifacts/contracts/...
// For now, we assume the build has run (which failed), but logic holds.
// You might need to adjust path after 'npx hardhat compile' works.
import ComplaintRegistry from "@/src/artifacts/contracts/ComplaintRegistry.sol/ComplaintRegistry.json";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // Localhost default deployment address

export const getEthereumObject = () => window.ethereum;

export const getContract = async () => {
    if (!window.ethereum) throw new Error("No crypto wallet found");
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, ComplaintRegistry.abi, signer);
};

export const generateMockDID = () => {
    const wallet = ethers.Wallet.createRandom();
    return {
        did: `did:ethr:${wallet.address}`,
        address: wallet.address,
        privateKey: wallet.privateKey
    };
};
