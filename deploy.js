const ethers = require("ethers")
const fs = require("fs-extra")
require("dotenv").config()

async function main() {
    //http://127.0.0.1:7545
    //this line gives us a connection to the blockchain
    //we use the Ganache local blockchain for testing
    const provider = new ethers.JsonRpcProvider(process.env.API_KEY)

    //we need a wallet to deploy the contract
    //we use a private key to create a wallet
    //this private key is from Ganache, you can find it in the Ganache UI
    // const wallet = new ethers.Wallet(
    //   process.env.PRIVATE_key,
    //   provider
    // );

    const encryptedJsonKey = fs.readFileSync("./.encryptedKey.json", "utf8")
    // We need to decrypt the key before using it
    let wallet = await ethers.Wallet.fromEncryptedJson(
        encryptedJsonKey,
        process.env.PRIVATE_key_Password,
    )
    // Connect the wallet to the provider
    wallet = wallet.connect(provider)

    const abi = fs.readFileSync("./SimpleStorage_sol_SimpleStorage.abi", "utf8")
    const binary = fs.readFileSync(
        "./SimpleStorage_sol_SimpleStorage.bin",
        "utf8",
    )

    //we are going to create a contract factory
    //a contract factory is used to deploy a contract
    const contractFactory = new ethers.ContractFactory(abi, binary, wallet)

    console.log("Deploying, please wait...")
    const contract = await contractFactory.deploy()
    await contract.waitForDeployment()
    console.log(`Contract Address: ${await contract.getAddress()}`)

    const currentFavoriteNumber = await contract.retrieve()
    console.log(`Current favorite number : ${currentFavoriteNumber.toString()}`)

    const transactionResponse = await contract.store("7")

    const transactionReceipt = await transactionResponse.wait(1)
    const updatedFavoriteNumber = await contract.retrieve()
    console.log(`Updated favorite number is : ${updatedFavoriteNumber}`)
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })
