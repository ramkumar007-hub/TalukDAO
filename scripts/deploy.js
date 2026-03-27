import hre from "hardhat";

async function main() {
  const TalukDAO = await hre.ethers.getContractFactory("TalukDAO");
  const talukDao = await TalukDAO.deploy();
  await talukDao.waitForDeployment();
  console.log("TalukDAO deployed to:", await talukDao.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

