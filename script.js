// DOM Elements
const form = document.getElementById('transaction-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeSelect = document.getElementById('type');
const incomeDisplay = document.getElementById('income');
const expensesDisplay = document.getElementById('expenses');
const balanceDisplay = document.getElementById('balance');
const transactionList = document.getElementById('transaction-list');
const darkModeToggle = document.getElementById('dark-mode-toggle');

const splitForm = document.getElementById('split-form');
const splitResult = document.getElementById('split-result');

const limitForm = document.getElementById('limit-form');
const limitInput = document.getElementById('limit-input');
const limitDisplay = document.getElementById('limit-display');

const ctx = document.getElementById('budgetChart').getContext('2d');
let budgetChart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['Income', 'Expenses'],
    datasets: [{
      label: '₹ Amount',
      data: [0, 0],
      backgroundColor: ['#4caf50', '#f44336']
    }]
  },
  options: {
    responsive: true,
    scales: {
      y: { beginAtZero: true }
    }
  }
});

let transactions = [];
let spendingLimit = 5000;

// Set custom spending limit
limitForm.addEventListener('submit', function (e) {
  e.preventDefault();
  const newLimit = parseFloat(limitInput.value);
  if (!isNaN(newLimit) && newLimit > 0) {
    spendingLimit = newLimit;
    limitDisplay.textContent = `Current Limit: ₹${spendingLimit}`;
    limitForm.reset();
  } else {
    alert('Please enter a valid limit.');
  }
});

// Add transaction
form.addEventListener('submit', function (e) {
  e.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeSelect.value;
  const timestamp = new Date().toLocaleString();

  if (!description || isNaN(amount)) {
    alert('Please enter valid description and amount.');
    return;
  }

  const transaction = {
    id: Date.now(),
    description,
    amount,
    type,
    timestamp
  };

  transactions.push(transaction);
  updateUI();
  form.reset();
});

// Update UI
function updateUI() {
  let income = 0;
  let expenses = 0;

  transactionList.innerHTML = '';

  transactions.forEach(tx => {
    const item = document.createElement('div');
    item.classList.add('transaction-item');
    item.innerHTML = `
      <div>
        <strong>${tx.description}</strong>
        <small>${tx.timestamp}</small>
      </div>
      <div>
        <span class="${tx.type}">${tx.type === 'income' ? '+' : '-'}₹${tx.amount.toFixed(2)}</span>
        <button onclick="deleteTransaction(${tx.id})">🗑</button>
      </div>
    `;
    transactionList.appendChild(item);

    if (tx.type === 'income') income += tx.amount;
    else expenses += tx.amount;
  });

  const balance = income - expenses;

  incomeDisplay.textContent = `₹${income.toFixed(2)}`;
  expensesDisplay.textContent = `₹${expenses.toFixed(2)}`;
  balanceDisplay.textContent = `₹${balance.toFixed(2)}`;

  updateChart(income, expenses);

  if (expenses > spendingLimit) {
    alert(`🚨 Warning: You've crossed your spending limit of ₹${spendingLimit}!`);
  }
}

// Update Chart
function updateChart(income, expenses) {
  budgetChart.data.datasets[0].data = [income, expenses];
  budgetChart.update();
}

// Delete Transaction
function deleteTransaction(id) {
  transactions = transactions.filter(tx => tx.id !== id);
  updateUI();
}

// Dark Mode Toggle
darkModeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
});

// Split Expense
splitForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const description = document.getElementById('split-description').value.trim();
  const amount = parseFloat(document.getElementById('split-amount').value);
  const people = parseInt(document.getElementById('split-people').value);

  if (!description || isNaN(amount) || isNaN(people) || people <= 0) {
    alert('Please enter valid split details.');
    return;
  }

  const perPerson = (amount / people).toFixed(2);

  splitResult.innerHTML = `
    <p><strong>${description}</strong> of ₹${amount} split among ${people} people.</p>
    <p>Each person owes: <strong>₹${perPerson}</strong></p>
  `;
});