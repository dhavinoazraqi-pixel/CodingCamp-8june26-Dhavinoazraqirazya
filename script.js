// @ts-nocheck
const form            = document.getElementById("expenseForm");
const transactionList = document.getElementById("transactionList");
const totalBalance    = document.getElementById("totalBalance");
const sortSelect      = document.getElementById("sortSelect");
const themeBtn        = document.getElementById("themeBtn");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let chart = null;

// ── Theme toggle ────────────────────────────────────────────────
themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeBtn.textContent = document.body.classList.contains("dark")
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
});

// ── Add transaction ─────────────────────────────────────────────
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const itemName       = document.getElementById("itemName").value.trim();
    const amount         = Number(document.getElementById("amount").value);
    const category       = document.getElementById("category").value;
    const customCategory = document.getElementById("customCategory").value.trim();
    const finalCategory  = customCategory || category;

    if (!itemName || !amount || amount <= 0 || !finalCategory) {
        alert("Please fill in all required fields.");
        return;
    }

    transactions.push({
        id: Date.now(),
        itemName,
        amount,
        category: finalCategory
    });

    saveData();
    renderTransactions();
    updateChart();
    form.reset();
});

// ── Render transaction list ─────────────────────────────────────
function renderTransactions() {
    transactionList.innerHTML = "";

    let data = [...transactions];

    if (sortSelect.value === "amount") {
        data.sort((a, b) => b.amount - a.amount);
    } else if (sortSelect.value === "category") {
        data.sort((a, b) => a.category.localeCompare(b.category));
    }

    data.forEach(item => {
        const div = document.createElement("div");
        div.classList.add("transaction");
        div.innerHTML = `
            <div class="transaction-info">
                <strong>${item.itemName}</strong>
                <span>${item.category}</span>
                <span>Rp ${item.amount.toLocaleString("id-ID")}</span>
            </div>
            <button class="delete-btn" onclick="deleteTransaction(${item.id})">
                Delete
            </button>
        `;
        transactionList.appendChild(div);
    });

    updateBalance();
}

// ── Delete transaction ──────────────────────────────────────────
function deleteTransaction(id) {
    transactions = transactions.filter(item => item.id !== id);
    saveData();
    renderTransactions();
    updateChart();
}

// ── Update total balance display ────────────────────────────────
function updateBalance() {
    const total = transactions.reduce((sum, item) => sum + item.amount, 0);
    totalBalance.textContent = `Rp ${total.toLocaleString("id-ID")}`;
}

// ── Save to localStorage ────────────────────────────────────────
function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// ── Update pie chart ────────────────────────────────────────────
function updateChart() {
    const canvas = document.getElementById("expenseChart");
    if (!canvas) return;

    const categoryTotals = {};
    transactions.forEach(item => {
        categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    });

    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    if (chart) {
        chart.destroy();
        chart = null;
    }

    chart = new Chart(canvas, {
        type: "pie",
        data: {
            labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    "#4CAF50",
                    "#2196F3",
                    "#FFC107",
                    "#E91E63",
                    "#9C27B0",
                    "#FF5722"
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: "bottom" }
            }
        }
    });
}

// ── Sort change ─────────────────────────────────────────────────
sortSelect.addEventListener("change", renderTransactions);

// ── Init ────────────────────────────────────────────────────────
renderTransactions();
updateChart();
