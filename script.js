class ExpenseTracker {
    constructor() {
        this.monthlyIncome = 0;
        this.expenses = [];
        this.totalExpenses = 0;
        this.categoryColors = {
            'Food': '#ff6b6b',
            'Travel': '#4ecdc4',
            'Bills': '#45b7d1',
            'Entertainment': '#96ceb4',
            'Shopping': '#feca57',
            'Healthcare': '#ff9ff3',
            'Education': '#54a0ff',
            'Rent': '#5f27cd',
            'Transportation': '#00d2d3',
            'Fitness': '#ff9f43'
        };
        this.categoryIcons = {
            'Food': '🍔',
            'Travel': '✈️',
            'Bills': '💡',
            'Entertainment': '🎬',
            'Shopping': '🛒',
            'Healthcare': '🏥',
            'Education': '📚',
            'Rent': '🏠',
            'Transportation': '🚗',
            'Fitness': '💪'
        };
        this.initializeEventListeners();
        this.loadData();
        this.updateDisplay();
    }

    initializeEventListeners() {
        const form = document.getElementById('expenseForm');
        const incomeInput = document.getElementById('monthlyIncome');
        const addButton = document.querySelector('button[type="submit"]');
        form.addEventListener('submit', (e) => {
            console.log('Form submitted');
            this.handleSubmit(e);
        });
        addButton.addEventListener('click', (e) => {
            console.log('Button clicked');
            if (e.target.type === 'submit') {
                return;
            }
            e.preventDefault();
            this.handleSubmit(e);
        });
        incomeInput.addEventListener('change', (e) => this.updateIncome(e.target.value));
        incomeInput.addEventListener('blur', (e) => this.updateIncome(e.target.value));
    }

    loadData() {
        const savedIncome = localStorage.getItem('monthlyIncome');
        const savedExpenses = localStorage.getItem('expenses');
        if (savedIncome) {
            this.monthlyIncome = parseFloat(savedIncome);
            document.getElementById('monthlyIncome').value = this.monthlyIncome;
        }
        if (savedExpenses) {
            this.expenses = JSON.parse(savedExpenses);
            this.calculateTotalExpenses();
        }
    }

    saveData() {
        localStorage.setItem('monthlyIncome', this.monthlyIncome.toString());
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }

    updateIncome(value) {
        this.monthlyIncome = parseFloat(value) || 0;
        this.saveData();
        this.updateDisplay();
    }

    handleSubmit(e) {
        e.preventDefault();
        const categoryElement = document.getElementById('expenseCategory');
        const customCategoryElement = document.getElementById('customCategory');
        const amountElement = document.getElementById('expenseAmount');
        let category = categoryElement.value.trim();
        if (category === 'Custom') {
            const customValue = customCategoryElement.value.trim();
            if (!customValue) {
                alert('Please enter a custom category name.');
                customCategoryElement.focus();
                return;
            }
            category = customValue;
            if (!this.categoryColors[category]) {
                this.categoryColors[category] = this.getRandomColor();
                this.categoryIcons[category] = '💰';
            }
        }
        const amount = parseFloat(amountElement.value);
        if (!category || category === '') {
            alert('Please select an expense category.');
            categoryElement.focus();
            return;
        }
        if (isNaN(amount) || amount <= 0) {
            alert('Please enter a valid expense amount greater than 0.');
            amountElement.focus();
            return;
        }
        this.addExpense(category, amount);
        this.clearForm();
        this.showNotification('Expense added successfully!', 'success');
    }

    addExpense(category, amount) {
        const expense = {
            id: Date.now(),
            category,
            amount,
            date: new Date().toLocaleDateString()
        };
        this.expenses.unshift(expense);
        this.calculateTotalExpenses();
        this.saveData();
        this.updateDisplay();
        this.renderExpenseList();
    }

    deleteExpense(id) {
        this.expenses = this.expenses.filter(expense => expense.id !== id);
        this.calculateTotalExpenses();
        this.saveData();
        this.updateDisplay();
        this.renderExpenseList();
    }

    calculateTotalExpenses() {
        this.totalExpenses = this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    }

    updateDisplay() {
        const incomeDisplay = document.getElementById('incomeDisplay');
        const expenseDisplay = document.getElementById('expenseDisplay');
        const balanceDisplay = document.getElementById('balanceDisplay');
        const balanceContainer = document.getElementById('balanceContainer');
        const balance = this.monthlyIncome - this.totalExpenses;
        const spentPercentage = this.monthlyIncome > 0 ? (this.totalExpenses / this.monthlyIncome) * 100 : 0;
        const remainingPercentage = Math.max(0, 100 - spentPercentage);
        incomeDisplay.textContent = `$${this.monthlyIncome.toFixed(2)}`;
        expenseDisplay.textContent = `$${this.totalExpenses.toFixed(2)}`;
        balanceDisplay.textContent = `$${balance.toFixed(2)}`;
        document.getElementById('spentPercentage').textContent = `${Math.round(spentPercentage)}%`;
        document.getElementById('remainingPercentage').textContent = `${Math.round(remainingPercentage)}%`;
        balanceContainer.className = 'balance-display';
        if (balance < 0) {
            balanceContainer.classList.add('negative');
        } else if (balance < this.monthlyIncome * 0.2) {
            balanceContainer.classList.add('warning');
        }
        this.updateCategoryBars();
    }

    updateCategoryBars() {
        const categoryBarsContainer = document.getElementById('categoryBars');
        const categoryTotals = this.getCategoryTotals();
        if (Object.keys(categoryTotals).length === 0) {
            categoryBarsContainer.innerHTML = `
                <div style="text-align: center; opacity: 0.7; padding: 2rem;">
                    <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">📝</div>
                    <div>No expenses yet</div>
                </div>
            `;
            return;
        }
        const sortedCategories = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
        const barsHTML = sortedCategories.map(([category, amount]) => {
            const percentage = (amount / this.totalExpenses) * 100;
            const icon = this.categoryIcons[category] || '💰';
            return `
                <div class="category-bar">
                    <div class="category-info">
                        <div class="category-icon" style="background-color: ${this.categoryColors[category] || this.getRandomColor()}">${icon}</div>
                        <div>
                            <div style="font-weight: 600;">${category}</div>
                            <div style="font-size: 0.85rem; opacity: 0.8;">${Math.round(percentage)}% of expenses</div>
                        </div>
                    </div>
                    <div class="category-amount">$${amount.toFixed(2)}</div>
                </div>
            `;
        }).join('');
        categoryBarsContainer.innerHTML = barsHTML;
    }

    clearForm() {
        document.getElementById('expenseCategory').selectedIndex = 0;
        document.getElementById('expenseAmount').value = '';
        document.getElementById('customCategory').style.display = 'none';
        document.getElementById('customCategory').value = '';
        document.getElementById('expenseAmount').focus();
    }

    getRandomColor() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3', '#ff9f43'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    getCategoryTotals() {
        const totals = {};
        this.expenses.forEach(expense => {
            totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
        });
        return totals;
    }

    renderExpenseList() {
        const expenseList = document.getElementById('expenseList');
        if (this.expenses.length === 0) {
            expenseList.innerHTML = `
                <div class="text-center text-muted">
                    <p>No expenses added yet. Start by adding your first expense!</p>
                </div>
            `;
            return;
        }
        const expensesHTML = this.expenses.map(expense => `
            <div class="expense-item">
                <div>
                    <div class="expense-category">${expense.category}</div>
                    <small class="text-muted">${expense.date}</small>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <div class="expense-amount">$${expense.amount.toFixed(2)}</div>
                    <button class="delete-btn" onclick="tracker.deleteExpense(${expense.id})" title="Delete expense">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `).join('');
        expenseList.innerHTML = expensesHTML;
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'success' ? 'success' : 'danger'} alert-dismissible fade show position-fixed`;
        notification.style.cssText = `
            top: 20px;
            right: 20px;
            z-index: 1050;
            min-width: 300px;
        `;
        notification.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        document.body.appendChild(notification);
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
}

const tracker = new ExpenseTracker();
tracker.renderExpenseList();

function toggleCustomCategory() {
    const categorySelect = document.getElementById('expenseCategory');
    const customInput = document.getElementById('customCategory');
    if (categorySelect.value === 'Custom') {
        customInput.style.display = 'block';
        customInput.focus();
    } else {
        customInput.style.display = 'none';
        customInput.value = '';
    }
}
