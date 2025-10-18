// Төлвийн хувьсагчид
let balance = 97000;
let canClick = true;
let withdrawalActive = false;
let selectedBank = null;
let history = [];

// DOM элементүүд
const balanceElement = document.getElementById('balance');
const balanceUpdateElement = document.getElementById('balance-update');
const incomeBtn = document.getElementById('income-btn');
const timerInfoElement = document.getElementById('timer-info');
const withdrawalStatusElement = document.getElementById('withdrawal-status');
const historyList = document.getElementById('history-list');
const bankItems = document.querySelectorAll('.bank-item');
const modal = document.getElementById('withdrawal-modal');
const modalBank = document.getElementById('modal-bank');
const accountNumber = document.getElementById('account-number');
const accountHolder = document.getElementById('account-holder');
const withdrawalAmount = document.getElementById('withdrawal-amount');
const btnCancel = document.getElementById('btn-cancel');
const btnSubmit = document.getElementById('btn-submit');

// Эхлэхэд хадгалсан өгөгдлийг ачаалах
function loadSavedData() {
    const savedBalance = localStorage.getItem('balance');
    const savedHistory = localStorage.getItem('history');
    const savedWithdrawalActive = localStorage.getItem('withdrawalActive');
    
    if (savedBalance !== null) {
        balance = parseInt(savedBalance);
    }
    
    if (savedHistory !== null) {
        history = JSON.parse(savedHistory);
    }
    
    if (savedWithdrawalActive !== null) {
        withdrawalActive = savedWithdrawalActive === 'true';
        if (withdrawalActive) {
            incomeBtn.disabled = true;
            withdrawalStatusElement.textContent = 'Татан авалт боловсруулж байна';
            withdrawalStatusElement.classList.add('withdrawal-active');
        }
    }
}

// Өгөгдөл хадгалах
function saveData() {
    localStorage.setItem('balance', balance.toString());
    localStorage.setItem('history', JSON.stringify(history));
    localStorage.setItem('withdrawalActive', withdrawalActive.toString());
}

// Тоог мянганы тусгаарлагчтайгаар форматлах
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Үлдэгдэл харуулалтыг шинэчлэх
function updateBalanceDisplay() {
    balanceElement.textContent = `${formatNumber(balance)} МNТ`;
}

// Орлого нэмэх
function addIncome() {
    if (!canClick || withdrawalActive) return;
    
    balance += 100000;
    updateBalanceDisplay();
    
    // Түүхэнд нэмэх
    const now = new Date();
    const historyItem = {
        date: now.toLocaleString('mn-MN'),
        amount: 100000,
        balance: balance,
        type: 'income'
    };
    history.unshift(historyItem);
    updateHistoryDisplay();
    
    // Өгөгдөл хадгалах
    saveData();
    
    // Хариу үйлдэл харуулах
    balanceUpdateElement.textContent = 'Орлого нэмэгдлээ!';
    setTimeout(() => {
        balanceUpdateElement.textContent = '';
    }, 2000);
    
    // Товчлуурыг түр хугацаагаар идэвхгүй болгох
    canClick = false;
    incomeBtn.disabled = true;
    
    // 3 секундын тоолуур
    let secondsLeft = 3;
    timerInfoElement.textContent = `Дараагийн товшилт ${secondsLeft} секундын дараа`;
    
    const countdown = setInterval(() => {
        secondsLeft--;
        timerInfoElement.textContent = `Дараагийн товшилт ${secondsLeft} секундын дараа`;
        
        if (secondsLeft <= 0) {
            clearInterval(countdown);
            canClick = true;
            incomeBtn.disabled = false;
            timerInfoElement.textContent = '';
        }
    }, 1000);
}

// Түүх харуулалтыг шинэчлэх
function updateHistoryDisplay() {
    historyList.innerHTML = '';
    
    history.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const amountClass = item.type === 'withdrawal' ? 'history-amount withdrawal' : 'history-amount';
        const amountText = item.type === 'withdrawal' ? `ТАТАН АВАЛТ` : `+${formatNumber(item.amount)} МNТ`;
        
        historyItem.innerHTML = `
            <div>
                <div class="history-date">${item.date}</div>
                <div class="${amountClass}">${amountText}</div>
            </div>
            <div class="history-balance">${formatNumber(item.balance)} МNТ</div>
        `;
        
        historyList.appendChild(historyItem);
    });
}

// Банк сонгох
bankItems.forEach(item => {
    item.addEventListener('click', () => {
        if (withdrawalActive) return;
        
        if (balance < 9000000) {
            alert('Татан авалт хийхэд дүн хүрэлцэхгүй байна. Шаардлагатай доод хэмжээ: 9 000 000 МNТ');
            return;
        }
        
        // Бүх банкны сонголтыг арилгах
        bankItems.forEach(bank => bank.classList.remove('selected'));
        
        // Товшсон банкыг сонгох
        item.classList.add('selected');
        selectedBank = item.getAttribute('data-bank');
        
        // Цонх нээх
        modalBank.value = selectedBank;
        modal.classList.add('active');
    });
});

// Цонх хаах
btnCancel.addEventListener('click', () => {
    modal.classList.remove('active');
    bankItems.forEach(bank => bank.classList.remove('selected'));
    accountNumber.value = '';
    accountHolder.value = '';
    withdrawalAmount.value = '';
});

// Татан авалтын маягт илгээх
btnSubmit.addEventListener('click', () => {
    const account = accountNumber.value.trim();
    const holder = accountHolder.value.trim();
    const amount = parseInt(withdrawalAmount.value);
    
    if (!account || !holder || !amount) {
        alert('Бүх талбарыг бөглөнө үү');
        return;
    }
    
    if (amount < 9000000 || amount > 15000000) {
        alert('Дүн 9 000 000-аас 15 000 000 МNТ-ын хооронд байх ёстой');
        return;
    }
    
    if (amount > balance) {
        alert('Энэ дүнд үлдэгдэл хүрэлцэхгүй байна');
        return;
    }
    
    // Татан авалт хийх
    withdrawalActive = true;
    incomeBtn.disabled = true;
    
    // Үлдэгдлээс хасах
    balance -= amount;
    updateBalanceDisplay();
    
    // Төлөв харуулах
    withdrawalStatusElement.textContent = `${formatNumber(amount)} МNТ-ын татан авалт ${selectedBank} руу эхэллээ - Боловсруулж байна`;
    withdrawalStatusElement.classList.add('withdrawal-active');
    
    // Түүхэнд нэмэх
    const now = new Date();
    const historyItem = {
        date: now.toLocaleString('mn-MN'),
        amount: amount,
        balance: balance,
        type: 'withdrawal'
    };
    history.unshift(historyItem);
    updateHistoryDisplay();
    
    // Өгөгдөл хадгалах
    saveData();
    
    // Цонх хаах
    modal.classList.remove('active');
    bankItems.forEach(bank => bank.classList.remove('selected'));
    accountNumber.value = '';
    accountHolder.value = '';
    withdrawalAmount.value = '';
    
    // 3 секундын дараа дахин тохируулах
    setTimeout(() => {
        withdrawalStatusElement.textContent = 'Татан авалт амжилттай боллоо!';
        withdrawalActive = false;
        if (canClick) {
            incomeBtn.disabled = false;
        }
        withdrawalStatusElement.classList.remove('withdrawal-active');
        saveData();
        
        // Статусыг 2 секундын дараа арилгах
        setTimeout(() => {
            withdrawalStatusElement.textContent = '';
        }, 2000);
    }, 3000);
});

// Цонхны гаднах хэсэгт дарж хаах
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
        bankItems.forEach(bank => bank.classList.remove('selected'));
        accountNumber.value = '';
        accountHolder.value = '';
        withdrawalAmount.value = '';
    }
});

// Үйл явдлууд
incomeBtn.addEventListener('click', addIncome);

// Эхлүүлэлт
loadSavedData(); // Хадгалсан өгөгдлийг ачаалах
updateBalanceDisplay();
updateHistoryDisplay();

// Зөвхөн түүх хоосон бол анхны түүхийн элемент нэмэх
if (history.length === 0) {
    const initialHistoryItem = {
        date: new Date().toLocaleString('mn-MN'),
        amount: 0,
        balance: 97000,
        type: 'income'
    };
    history.push(initialHistoryItem);
    updateHistoryDisplay();
    saveData();
}