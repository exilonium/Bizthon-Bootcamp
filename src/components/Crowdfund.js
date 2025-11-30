import react from "react";
import { ethers } from "ethers";
import { useState } from "react";

function Crowdfund() {
  const [balance, setBalance] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [signer2, setSigner2] = useState(null);
  const [contract, setContract] = useState(null);
  const [contract2, setContract2] = useState(null);
  const [yourBalance, setYourBalance] = useState(null);
  const [primaccount, setPrimaccount] = useState(null);
  const [amount, setAmount] = useState();

  const contractAddress = "0x6168545f87dbf05dc2bd381c69d29b8ace36a7d7";

  async function main() {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    console.log(accounts);
    const provider1 = new ethers.BrowserProvider(window.ethereum);
    console.log(provider1);
    setProvider(provider);

    const abi = [
      {
        inputs: [],
        name: "endFunding",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
      },
      {
        inputs: [],
        name: "setFund",
        outputs: [],
        stateMutability: "payable",
        type: "function",
      },
      {
        inputs: [
          {
            internalType: "uint256",
            name: "_endTime",
            type: "uint256",
          },
          {
            internalType: "uint256",
            name: "_goalAmount",
            type: "uint256",
          },
        ],
        stateMutability: "nonpayable",
        type: "constructor",
      },
      {
        inputs: [
          {
            internalType: "uint256",
            name: "amount",
            type: "uint256",
          },
        ],
        name: "withdrawalSomeFunds",
        outputs: [
          {
            internalType: "bool",
            name: "",
            type: "bool",
          },
        ],
        stateMutability: "nonpayable",
        type: "function",
      },
      {
        inputs: [],
        name: "withdrawlAll",
        outputs: [
          {
            internalType: "bool",
            name: "",
            type: "bool",
          },
        ],
        stateMutability: "nonpayable",
        type: "function",
      },
      {
        inputs: [],
        name: "checkAllFunds",
        outputs: [
          {
            internalType: "uint256",
            name: "",
            type: "uint256",
          },
        ],
        stateMutability: "view",
        type: "function",
      },
      {
        inputs: [
          {
            internalType: "address",
            name: "myAddress",
            type: "address",
          },
        ],
        name: "checkYourFunds",
        outputs: [
          {
            internalType: "uint256",
            name: "",
            type: "uint256",
          },
        ],
        stateMutability: "view",
        type: "function",
      },
      {
        inputs: [],
        name: "endTime",
        outputs: [
          {
            internalType: "uint256",
            name: "",
            type: "uint256",
          },
        ],
        stateMutability: "view",
        type: "function",
      },
      {
        inputs: [],
        name: "goalAmount",
        outputs: [
          {
            internalType: "uint256",
            name: "",
            type: "uint256",
          },
        ],
        stateMutability: "view",
        type: "function",
      },
      {
        inputs: [],
        name: "isStarted",
        outputs: [
          {
            internalType: "bool",
            name: "",
            type: "bool",
          },
        ],
        stateMutability: "view",
        type: "function",
      },
    ];

    const signer1 = await provider1.getSigner(accounts[0]);
    const signer2 = await provider1.getSigner(accounts[1]);
    setPrimaccount(accounts[0]);
    setSigner2(signer2);
    console.log("sdsdsdsd", signer2);
    setSigner(signer1);
    const crowdFundContract = new ethers.Contract(
      contractAddress,
      abi,
      signer1,
    );
    const crowdFundContrac2 = new ethers.Contract(
      contractAddress,
      abi,
      signer2,
    );
    setContract2(crowdFundContrac2);
    setContract(crowdFundContract);
  }

  async function handleBalanceCheck() {
    const balanceAll = await contract.checkAllFunds();
    setBalance(balanceAll.toString());
    console.log(balanceAll.toString());
  }

  async function handleYourBalance() {
    const yourFunds = await contract.checkYourFunds(provider.getAddress());
    setYourBalance(yourFunds);
    console.log(yourFunds);
  }

  async function handleSetFund() {
    const txn = await contract2.setFund({
      value: ethers.parseUnits(amount),
    });
    await txn.wait();
    console.log(txn);
  }

  async function withdrawAll() {
    const txn = await contract2.withdrawlAll();
    await txn.wait();
    console.log(txn);
  }

  function shortAddress(addr) {
    if (!addr) return "";
    return addr.slice(0, 6) + "..." + addr.slice(-4);
  }
  return (
    <>
      <nav className="navbar bg-dark navbar-dark px-3">
        <span className="navbar-brand mx-auto fs-4">CrowdFund DApp</span>
      </nav>

      <div
        className="position-absolute top-50 start-50 translate-middle w-100 px-3"
        style={{ maxWidth: "420px" }}
      >
        <div className="card shadow-lg rounded-4 border-0">
          <div className="card-body p-4 d-flex flex-column gap-3">
            <h3 className="text-center mb-2">Wallet Dashboard</h3>

            <button className="btn btn-primary" onClick={main}>
              {primaccount ? shortAddress(primaccount) : "Connect Wallet"}
            </button>

            <div className="d-flex gap-2">
              <button
                className="btn btn-success w-50"
                onClick={handleBalanceCheck}
              >
                Get Balance
              </button>
              <button
                className="btn btn-success w-50"
                onClick={handleYourBalance}
              >
                Your Balance
              </button>
            </div>

            <div>
              <label className="form-label mb-1 fw-semibold">
                Donate Amount
              </label>
              <div className="input-group">
                <span className="input-group-text">INR</span>
                <input
                  className="form-control"
                  type="text"
                  placeholder="Enter amount"
                  onChange={(e) => setAmount(e.target.value)}
                />
                <span className="input-group-text">.00</span>
              </div>
            </div>

            <button className="btn btn-outline-danger" onClick={handleSetFund}>
              Donate to CrowdFund
            </button>

            <button className="btn btn-outline-danger" onClick={withdrawAll}>
              Withdraw All
            </button>

            <div className="bg-light rounded-3 p-3 mt-3 text-center">
              <h5 className="mb-1">Total Balance</h5>
              <h3 className="text-primary">{balance}</h3>
              <hr />
              <h5 className="mb-1">Your Balance</h5>
              <h3 className="text-success">{yourBalance}</h3>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Crowdfund;
