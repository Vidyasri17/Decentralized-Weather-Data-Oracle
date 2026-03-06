import { expect } from "chai";
import hre from "hardhat";

describe("WeatherOracle", function () {
    let WeatherOracle, weatherOracle, linkTokenMock, user1, user2, oracleAddress;
    const jobId = hre.ethers.encodeBytes32String("testJobId12345678");
    const fee = hre.ethers.parseEther("0.1");

    before(async function () {
        [user1, user2, oracleAddress] = await hre.ethers.getSigners();

        const MockLink = await hre.ethers.getContractFactory("MockLink");
        linkTokenMock = await MockLink.deploy();
        await linkTokenMock.waitForDeployment();
        const linkAddress = await linkTokenMock.getAddress();

        const OracleFactory = await hre.ethers.getContractFactory("WeatherOracle");
        weatherOracle = await OracleFactory.deploy(linkAddress, oracleAddress.address, jobId, fee);
        await weatherOracle.waitForDeployment();

        await linkTokenMock.transfer(await weatherOracle.getAddress(), fee * 10n);
    });

    it("Should set the right properties on deployment", async function () {
        expect(await weatherOracle.oracle()).to.equal(oracleAddress.address);
        expect(await weatherOracle.jobId()).to.equal(jobId);
        expect(await weatherOracle.fee()).to.equal(fee);
    });

    it("Should emit WeatherRequested event", async function () {
        await expect(weatherOracle.connect(user1).requestWeather("Tokyo", { value: 0 }))
            .to.emit(weatherOracle, "WeatherRequested");
    });

    it("Should only allow owner to set configs", async function () {
        await expect(weatherOracle.connect(user2).setFee(fee * 2n)).to.be.revertedWithCustomError(weatherOracle, "OwnableUnauthorizedAccount");
    });
});
