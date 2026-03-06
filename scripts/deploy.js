import hre from "hardhat";

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    const linkAddress = process.env.LINK_TOKEN_ADDRESS || "0x779877A7B0D9E8603169DdbD7836e478b4624789";
    const oracleAddress = process.env.ORACLE_ADDRESS || "0x6090149792dAAeE9D1D568c9f9a6F6B46AA29eFD";

    const jobIdString = process.env.JOB_ID || "7d80a6386ef543a3abb52817f6707e3b";
    const jobId = hre.ethers.encodeBytes32String(jobIdString);
    const fee = process.env.FEE || "100000000000000000"; // 0.1 LINK

    const WeatherOracle = await hre.ethers.getContractFactory("WeatherOracle");
    const weatherOracle = await WeatherOracle.deploy(linkAddress, oracleAddress, jobId, fee);
    await weatherOracle.waitForDeployment();

    const address = await weatherOracle.getAddress();
    console.log("WeatherOracle deployed to:", address);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
