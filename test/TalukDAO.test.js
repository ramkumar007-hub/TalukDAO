import { expect } from "chai";
import hre from "hardhat";

const { ethers } = hre;

describe("TalukDAO", function () {
  it("should support proposal creation, voting, duplicate-vote-protection and decay score", async function () {
    const [owner, voter1, voter2, voter3] = await ethers.getSigners();

    const TalukDAO = await ethers.getContractFactory("TalukDAO");
    const dao = await TalukDAO.deploy();
    await dao.waitForDeployment();

    await dao.createProposal("test-proposal", "Test Proposal", "Mysuru Taluk", "Test description");

    const count = await dao.getProposalCount();
    expect(count).to.equal(1);

    // Base decay score with zero votes should be 0
    const decay1 = await dao.getDecayedScore("test-proposal");
    expect(decay1).to.equal(0);

    // Vote from 3 different accounts
    await dao.connect(voter1).vote("test-proposal", 1);
    await dao.connect(voter2).vote("test-proposal", 1);
    await dao.connect(voter3).vote("test-proposal", 1);

    // Cannot vote twice from same account
    await expect(dao.connect(voter1).vote("test-proposal", 1)).to.be.revertedWith("Duplicate vote");

    // Raw score should reflect 3
    const proposalData = await dao.proposals(0);
    expect(proposalData.score).to.equal(3);

    const decay2 = await dao.getDecayedScore("test-proposal");
    expect(decay2).to.equal(3);

    // advance 1 day and check decay (linear 1% per day, raw 3 => 2 after 1 day at integer math expected)
    await ethers.provider.send("evm_increaseTime", [24 * 60 * 60]);
    await ethers.provider.send("evm_mine", []);

    const decayAfter1 = await dao.getDecayedScore("test-proposal");
    expect(decayAfter1).to.equal(2);

    // after 100 days, score should be 0
    await ethers.provider.send("evm_increaseTime", [101 * 24 * 60 * 60]);
    await ethers.provider.send("evm_mine", []);

    const decayAfterMax = await dao.getDecayedScore("test-proposal");
    expect(decayAfterMax).to.equal(0);
  });
});
