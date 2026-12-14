import hardhat from "hardhat";
import { expect } from "chai";

const { ethers, networkHelpers } = await hardhat.network.getOrCreate();

const fixture = async () => {
    const [owner, signer] = await ethers.getSigners();
    const contract = await ethers.deployContract("NFT", [owner.address]);
    return { contract, owner, signer };
};

describe("NFT", () => {
    it("verifies name and symbol", async () => {
        const { contract } = await networkHelpers.loadFixture(fixture);
        expect(await contract.name()).to.equal("NFT");
        expect(await contract.symbol()).to.equal("NFT");
    });

    it("verifies contract owner", async () => {
        const { contract, owner } = await networkHelpers.loadFixture(fixture);
        expect(await contract.owner()).to.equal(owner.address);
    });

    it("mints an NFT", async () => {
        const { contract, owner } = await networkHelpers.loadFixture(fixture);
        await contract.mint(owner.address, "uri");
        expect(await contract.ownerOf(1)).to.equal(owner.address);
    });

    it("checks token URI after minting", async () => {
        const { contract, owner } = await networkHelpers.loadFixture(fixture);
        await contract.mint(owner.address, "uri");
        expect(await contract.tokenURI(1)).to.equal("https://ipfs.io/ipfs/uri");
    });

    it("handles transfers", async () => {
        const { contract, owner, signer } = await networkHelpers.loadFixture(fixture);
        await contract.mint(owner.address, "uri");
        await contract.transferFrom(owner.address, signer.address, 1);
        expect(await contract.ownerOf(1)).to.equal(signer.address);
    });

    it("burns an NFT", async () => {
        const { contract, owner } = await networkHelpers.loadFixture(fixture);
        await contract.mint(owner.address, "uri");
        await contract.burn(1);
        await expect(contract.ownerOf(1)).to.revert(ethers);
    });

    it("reverts burning nonexistent identifier", async () => {
        const { contract } = await networkHelpers.loadFixture(fixture);
        await expect(contract.burn(999)).to.revert(ethers);
    });

    it("handles pause and unpause", async () => {
        const { contract } = await networkHelpers.loadFixture(fixture);
        await contract.pause();
        expect(await contract.paused()).to.equal(true);
        await contract.unpause();
        expect(await contract.paused()).to.equal(false);
    });

    it("reverts minting when paused", async () => {
        const { contract, owner } = await networkHelpers.loadFixture(fixture);
        await contract.pause();
        await expect(contract.mint(owner.address, "uri")).to.revert(ethers);
    });

    it("blocks transfers when paused", async () => {
        const { contract, owner, signer } = await networkHelpers.loadFixture(fixture);
        await contract.mint(owner.address, "uri");
        await contract.pause();
        await expect(contract.transferFrom(owner.address, signer.address, 1)).to.revert(ethers);
    });

    it("reverts pause/unpause from non-owner", async () => {
        const { contract, signer } = await networkHelpers.loadFixture(fixture);
        await expect(contract.connect(signer).pause()).to.revert(ethers);
        await contract.pause();
        await expect(contract.connect(signer).unpause()).to.revert(ethers);
    });
});
