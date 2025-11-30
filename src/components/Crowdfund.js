import React, { useState } from "react";
import { ethers } from "ethers";

function Crowdfund() {
  const [balance, setBalance] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [signer2, setSigner2] = useState(null);
  const [contract, setContract] = useState(null);
  const [contract2, setContract2] = useState(null);
  const [yourBalance, setYourBalance] = useState(null);
  const [primaccount, setPrimaccount] = useState(null);
  const [amount, setAmount] = useState("");

  // Loading states
  const [isConnecting, setIsConnecting] = useState(false);
  const [isCheckingBalance, setIsCheckingBalance] = useState(false);
  const [isCheckingYourBalance, setIsCheckingYourBalance] = useState(false);
  const [isDonating, setIsDonating] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const contractAddress = "0x6168545f87dbf05dc2bd381c69d29b8ace36a7d7";

  const ABI = [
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

  // Toast notification function
  const showToast = (type, title, message) => {
    const id = Date.now();
    const newToast = { id, type, title, message };
    setToasts(prev => [...prev, newToast]);

    // Auto-remove toast after 5 seconds
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  async function connectWallet() {
    setIsConnecting(true);

    try {
      // Check if MetaMask is installed
      if (!window.ethereum) {
        showToast('error', 'Wallet Not Found', 'Please install MetaMask to use this DApp');
        setIsConnecting(false);
        return;
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (!accounts || accounts.length === 0) {
        showToast('error', 'Connection Failed', 'No accounts found');
        setIsConnecting(false);
        return;
      }

      const provider1 = new ethers.BrowserProvider(window.ethereum);
      setProvider(provider1);

      const signer1 = await provider1.getSigner(accounts[0]);
      setPrimaccount(accounts[0]);
      setSigner(signer1);

      // Setup second signer if available
      if (accounts.length > 1) {
        const signer2 = await provider1.getSigner(accounts[1]);
        setSigner2(signer2);

        const crowdFundContract2 = new ethers.Contract(
          contractAddress,
          ABI,
          signer2
        );
        setContract2(crowdFundContract2);
      } else {
        // Use first signer for contract2 as well if only one account
        const crowdFundContract2 = new ethers.Contract(
          contractAddress,
          ABI,
          signer1
        );
        setContract2(crowdFundContract2);
      }

      const crowdFundContract = new ethers.Contract(
        contractAddress,
        ABI,
        signer1
      );
      setContract(crowdFundContract);

      showToast('success', 'Connected', `Wallet connected successfully`);
    } catch (error) {
      console.error('Connection error:', error);

      if (error.code === 4001) {
        showToast('error', 'Connection Rejected', 'You rejected the connection request');
      } else if (error.code === -32002) {
        showToast('warning', 'Pending Request', 'Please check MetaMask for pending connection request');
      } else {
        showToast('error', 'Connection Failed', error.message || 'Failed to connect wallet');
      }
    } finally {
      setIsConnecting(false);
    }
  }

  async function handleBalanceCheck() {
    if (!contract) {
      showToast('warning', 'Wallet Not Connected', 'Please connect your wallet first');
      return;
    }

    setIsCheckingBalance(true);

    try {
      const balanceAll = await contract.checkAllFunds();
      setBalance(balanceAll.toString());
      showToast('success', 'Balance Retrieved', `Total funds updated`);
    } catch (error) {
      console.error('Balance check error:', error);
      showToast('error', 'Failed to Get Balance', error.message || 'Error checking contract balance');
    } finally {
      setIsCheckingBalance(false);
    }
  }

  async function handleYourBalance() {
    if (!contract || !primaccount) {
      showToast('warning', 'Wallet Not Connected', 'Please connect your wallet first');
      return;
    }

    setIsCheckingYourBalance(true);

    try {
      const yourFunds = await contract.checkYourFunds(primaccount);
      setYourBalance(yourFunds.toString());
      showToast('success', 'Your Balance Retrieved', `Your funds updated`);
    } catch (error) {
      console.error('Your balance check error:', error);
      showToast('error', 'Failed to Get Your Balance', error.message || 'Error checking your balance');
    } finally {
      setIsCheckingYourBalance(false);
    }
  }

  async function handleSetFund() {
    if (!contract2) {
      showToast('warning', 'Wallet Not Connected', 'Please connect your wallet first');
      return;
    }

    // Validate amount
    if (!amount || amount.trim() === '') {
      showToast('warning', 'Invalid Amount', 'Please enter a donation amount');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      showToast('warning', 'Invalid Amount', 'Please enter a valid positive number');
      return;
    }

    setIsDonating(true);

    try {
      const txn = await contract2.setFund({
        value: ethers.parseUnits(amount, "wei"),
      });

      showToast('success', 'Transaction Submitted', 'Waiting for confirmation...');

      await txn.wait();

      showToast('success', 'Donation Successful', `You donated ${amount} wei`);
      setAmount('');

      // Refresh balances
      if (contract) {
        handleBalanceCheck();
        handleYourBalance();
      }
    } catch (error) {
      console.error('Donation error:', error);

      if (error.code === 4001) {
        showToast('error', 'Transaction Rejected', 'You rejected the transaction');
      } else if (error.code === 'INSUFFICIENT_FUNDS') {
        showToast('error', 'Insufficient Funds', 'You don\'t have enough ETH for this transaction');
      } else if (error.message && error.message.includes('user rejected')) {
        showToast('error', 'Transaction Rejected', 'You rejected the transaction');
      } else {
        showToast('error', 'Transaction Failed', error.message || 'Failed to donate funds');
      }
    } finally {
      setIsDonating(false);
    }
  }

  async function withdrawAll() {
    if (!contract2) {
      showToast('warning', 'Wallet Not Connected', 'Please connect your wallet first');
      return;
    }

    setIsWithdrawing(true);

    try {
      const txn = await contract2.withdrawlAll();

      showToast('success', 'Transaction Submitted', 'Waiting for confirmation...');

      await txn.wait();

      showToast('success', 'Withdrawal Successful', 'All funds have been withdrawn');

      // Refresh balances
      if (contract) {
        handleBalanceCheck();
        handleYourBalance();
      }
    } catch (error) {
      console.error('Withdrawal error:', error);

      if (error.code === 4001) {
        showToast('error', 'Transaction Rejected', 'You rejected the transaction');
      } else if (error.message && error.message.includes('user rejected')) {
        showToast('error', 'Transaction Rejected', 'You rejected the transaction');
      } else {
        showToast('error', 'Withdrawal Failed', error.message || 'Failed to withdraw funds');
      }
    } finally {
      setIsWithdrawing(false);
    }
  }

  function shortAddress(addr) {
    if (!addr) return "";
    return addr.slice(0, 6) + "..." + addr.slice(-4);
  }

  return (
    <>
      {/* Navigation */}
      <nav className="navbar">
        <span className="navbar-brand">CrowdFund</span>
      </nav>

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span className="toast-icon">
              {toast.type === 'success' && '✓'}
              {toast.type === 'error' && '✕'}
              {toast.type === 'warning' && '!'}
            </span>
            <div className="toast-content">
              <div className="toast-title">{toast.title}</div>
              <p className="toast-message">{toast.message}</p>
            </div>
            <button className="toast-close" onClick={() => removeToast(toast.id)}>
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Main Container */}
      <div className="dapp-container">
        <div className="minimal-card">
          <h2 className="card-title">Dashboard</h2>

          {/* Connect Wallet Button */}
          <button
            className="btn btn-primary mb-2"
            onClick={connectWallet}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>
                <span className="spinner"></span>
                Connecting...
              </>
            ) : (
              primaccount ? `Connected: ${shortAddress(primaccount)}` : "Connect Wallet"
            )}
          </button>

          {/* Balance Check Buttons */}
          <div className="btn-grid">
            <button
              className="btn btn-outline"
              onClick={handleBalanceCheck}
              disabled={isCheckingBalance || !contract}
            >
              {isCheckingBalance ? (
                <>
                  <span className="spinner"></span>
                </>
              ) : (
                "Total Balance"
              )}
            </button>
            <button
              className="btn btn-outline"
              onClick={handleYourBalance}
              disabled={isCheckingYourBalance || !contract}
            >
              {isCheckingYourBalance ? (
                <>
                  <span className="spinner"></span>
                </>
              ) : (
                "Your Balance"
              )}
            </button>
          </div>

          {/* Donation Input */}
          <div className="input-section">
            <label className="input-label">Donation Amount</label>
            <div className="input-group">
              <span className="input-prefix">WEI</span>
              <input
                className="minimal-input"
                type="text"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isDonating || !contract}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <button
            className="btn btn-primary mb-1"
            onClick={handleSetFund}
            disabled={isDonating || !contract2}
          >
            {isDonating ? (
              <>
                <span className="spinner"></span>
                Processing...
              </>
            ) : (
              "Donate Funds"
            )}
          </button>

          <button
            className="btn btn-danger mb-2"
            onClick={withdrawAll}
            disabled={isWithdrawing || !contract2}
          >
            {isWithdrawing ? (
              <>
                <span className="spinner"></span>
                Processing...
              </>
            ) : (
              "Withdraw All"
            )}
          </button>

          {/* Balance Display */}
          <div className="balance-display">
            <div className="balance-item">
              <div className="balance-label">Total Raised</div>
              <div className="balance-value">{balance || '---'}</div>
            </div>

            <div className="balance-item">
              <div className="balance-label">Your Contribution</div>
              <div className="balance-value">{yourBalance || '---'}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Crowdfund;
