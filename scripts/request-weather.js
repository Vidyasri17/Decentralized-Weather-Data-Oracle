import hre from "hardhat";

async function main() {
    const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS || "0xYourDeployedAddressHere";
    if (contractAddress === "0xYourDeployedAddressHere") {
        console.error("Please provide REACT_APP_CONTRACT_ADDRESS in your .env");
        return;
    }

    const WeatherOracle = await hre.ethers.getContractAt("WeatherOracle", contractAddress);

    console.log("Requesting weather data for 'London'...");
    const tx = await WeatherOracle.requestWeather("London", { value: 0 });
    console.log("Tx hash:", tx.hash);

    await tx.wait();
    console.log("WeatherRequested event emitted successfully!");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
