        function atm() {
            let balance = 10; 
            return {
                checkBalance: function() {
                    return balance;
                },
                addBalance: function(amount) {
                    balance += amount;
                    return balance;
                },
                withdrawBalance: function(amount) {
                    if (amount > balance) {
                        return "Insufficient funds";
                    } else {
                        balance -= amount;
                        return balance;
                    }
                }
            };
        }

        const myAccount = atm();

        const display = document.getElementById('display');
        const amountInput = document.getElementById('amountInput');

        function handleCheckBalance() {
            display.innerText = "Balance: ₹" + myAccount.checkBalance();
        }

        function handleAddBalance() {
            let amount = parseFloat(amountInput.value);
            if (isNaN(amount) || amount <= 0) {
                display.innerText = "Please enter a valid amount.";
                return;
            }
            let newBalance = myAccount.addBalance(amount);
            display.innerText = "Deposited ₹" + amount + ". New Balance: ₹" + newBalance;
            amountInput.value = ""; // Clear input
        }

        function handleWithdraw() {
            let amount = parseFloat(amountInput.value);
            if (isNaN(amount) || amount <= 0) {
                display.innerText = "Please enter a valid amount.";
                return;
            }
            
            let result = myAccount.withdrawBalance(amount);
            if (result === "Insufficient funds") {
                display.innerText = result + "!";
            } else {
                display.innerText = "Withdrew ₹" + amount + ". New Balance: ₹" + result;
            }
            amountInput.value = ""; // Clear input
        }