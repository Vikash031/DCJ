import { ethers } from "hardhat";

async function main() {
    const ComplaintRegistry = await ethers.getContractFactory("ComplaintRegistry");
    const registry = await ComplaintRegistry.deploy();

    await registry.waitForDeployment();

    console.log(`ComplaintRegistry deployed to ${registry.target}`);
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
