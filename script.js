const incomeBtn = document.getElementById("income-btn");
const expenseBtn = document.getElementById("expense-btn");
const transactionModal = document.getElementById("transaction-modal");
const modalTitle = document.getElementById("modal-title");
const transactionForm = document.getElementById("transaction-form");
const amount = document.getElementById("amount");
const description = document.getElementById("description");
const balance = document.getElementById("balance");
const closeModal = document.getElementById("close-modal");
const cancelBtn = document.getElementById("cancel-btn");
const transactionList = document.getElementById("transaction-list");
const todayTotalIncomeJs = document.querySelector(".today-total-income");
const todayTotalExpenseJs = document.querySelector(".today-total-expense");
const todayRemainingJs = document.querySelector(".today-total-remain");
const searchBtn = document.querySelector(".search-btn");
const searchModal = document.getElementById("search-modal");
const closeSearchModal = document.getElementById("close-search-modal");
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.querySelector(".clear-search-btn");
const searchResultsList = document.getElementById("search-results-list");
const allFilterPill = document.querySelectorAll(".filter-pill");
const reportBtn = document.querySelector(".report-btn");
const reportsModal = document.getElementById("reports-modal");
const closeReportsModal = document.getElementById("close-reports-modal");
const reportYearSelect = document.getElementById("report-year-select");
const reportMonthSelect = document.getElementById("report-month-select");
const allReportTab = document.querySelectorAll(".report-tab");
const reportTotalIncome = document.getElementById("report-total-income");
const reportTotalExpense = document.getElementById("report-total-expense");
const reportNetBalance = document.getElementById("report-net-balance");
const reportBreakdownTitle = document.getElementById("report-breakdown-title");
const reportBreakdownList = document.getElementById("report-breakdown-list");

let transactionType = "";
let editingId = null;
let allTransactions = loadTransactions();
const AFGHAN_MONTHS = [
  "Hamal", "Sawr", "Jawza", "Saratan", "Asad", "Sonbola",
  "Mizan", "Aqrab", "Qaws", "Jadi", "Dalwa", "Hoot"
];

const AFGHAN_DAYS = [
  "Yakshanbe", "Doshanbe", "Seshanbe", "Chaharshanbe",
  "Panjshanbe", "Joma", "Shannbe"
];

let activeSearchFilter = "all";
let activeReportFilter = "monthly";

//////////////All Event Listenrs///////////////////

incomeBtn.addEventListener("click", ()=>{
    transactionType = "income";
    
    modalTitle.textContent = "Add Income";
    transactionModal.classList.remove("hidden");
    
    
})

expenseBtn.addEventListener("click", ()=>{
    transactionType = "expense";
    
    modalTitle.textContent = "Add Expense";
    transactionModal.classList.remove("hidden");
    
})

closeModal.addEventListener("click", ()=>{
    editingId = null;
    transactionModal.classList.add("hidden");
    
    transactionForm.reset();
})

cancelBtn.addEventListener("click", ()=>{
    editingId = null;
    transactionModal.classList.add("hidden");
    
    transactionForm.reset();
})


transactionForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    
    const amountValue = Number(amount.value.trim());
    const descriptionValue = description.value.trim();
    
    if(amountValue <= 0){
        alert("The amount must be greater the 0.")
        return
    }
    
    if(descriptionValue === ""){
        alert("Please enter description for the amount.")
        return;
    }
    
    if(editingId !== null){
        const itemToUpdate = allTransactions.find((item)=> item.id === editingId);
        
        if(itemToUpdate){
            itemToUpdate.amount = amountValue;
            itemToUpdate.description = descriptionValue;
            saveTransactions();
        }
        editingId = null;
    } else{
        const transaction ={
            id: Date.now(),
            type: transactionType,
            amount: amountValue,
            description: descriptionValue,
            date: new Date()
        }
        allTransactions.unshift(transaction);
        saveTransactions();
    }
    
    updateUI();
    if(!searchModal.classList.contains("hidden")){
        filterSearchResults();
    }
    transactionModal.classList.add("hidden");
    transactionForm.reset();
})

transactionList.addEventListener("click", handleTransactionAction);
searchResultsList.addEventListener("click", handleTransactionAction);

searchBtn.addEventListener("click", ()=>{
    searchModal.classList.remove("hidden")
    filterSearchResults();
    searchInput.focus();
    
})

searchInput.addEventListener("input", filterSearchResults);

closeSearchModal.addEventListener("click", ()=>{
    searchModal.classList.add("hidden");
})

clearSearchBtn.addEventListener("click", ()=>{
        searchInput.value = "";
        searchInput.focus();
        
        filterSearchResults();
})

allFilterPill.forEach((pills)=>{
    
    pills.addEventListener("click", ()=>{
        allFilterPill.forEach((item)=>{
            item.classList.remove("active");
        })
        pills.classList.add("active");
        activeSearchFilter = pills.dataset.filter;
        filterSearchResults();
    })
    
})

reportBtn.addEventListener("click", ()=>{
    reportsModal.classList.remove("hidden");
    reportMonthSelect.classList.remove("hidden");
    allReportTab.forEach((tab)=>{
        tab.classList.remove("active");
        if(tab.dataset.reportMode === "monthly"){
            tab.classList.add("active");
        }
    })
    activeReportFilter = "monthly";
    populateReportFilter();
    generateReport();
})

closeReportsModal.addEventListener("click", ()=>{
    reportsModal.classList.add("hidden");
})

allReportTab.forEach((tab)=>{
    tab.addEventListener("click", ()=>{
        allReportTab.forEach( (tab)=>{
            tab.classList.remove("active");
        })
        tab.classList.add("active");
        activeReportFilter = tab.dataset.reportMode;
        
        if(activeReportFilter === "monthly"){
            reportMonthSelect.classList.remove("hidden");
            generateReport();
        }
        
        if(activeReportFilter === "yearly"){
            reportMonthSelect.classList.add("hidden");
            generateReport();
        }
    })
})

reportMonthSelect.addEventListener("change", generateReport);
reportYearSelect.addEventListener("change", generateReport);

/////////////////Functions/////////////////////

function updateUI(){
    
    const today = new Date();
    
    
    const todayTransaction = allTransactions.filter((transaction)=>{
        const isSameDate = 
            transaction.date.getFullYear() === today.getFullYear() &&
            transaction.date.getMonth() === today.getMonth() &&
            transaction.date.getDate() === today.getDate()
        
        return isSameDate;
    })
    
    const todayIncome = todayTransaction.filter((transaction)=> transaction.type === "income");
    const todayExpense = todayTransaction.filter((transaction)=> transaction.type === "expense");

    const todayTotalIncome = calculateTotal(todayIncome);
    const todayTotalExpense = calculateTotal(todayExpense);
    
    const totalRemaining = todayTotalIncome - todayTotalExpense;
    
    todayTotalIncomeJs.textContent = todayTotalIncome;
    todayTotalExpenseJs.textContent = todayTotalExpense;
    todayRemainingJs.textContent = totalRemaining;

    const incomeTransaction = allTransactions.filter((transaction)=>{
        if(transaction.type === "income"){
            return true;
        }
    })
    
    const expenseTransaction = allTransactions.filter((transaction)=>{
        if(transaction.type === "expense"){
            return true;
        }
    })
    
    //console.log(incomeTransaction);
    
    const totalIncomeTransaction = calculateTotal(incomeTransaction);
    const totalExpenseTransaction = calculateTotal(expenseTransaction);
    
    //console.log(totalIncomeTransaction
    
    const totalBalance = totalIncomeTransaction - totalExpenseTransaction;
    
    //console.log(totalBalance);
    
    balance.textContent = `${totalBalance} AFG`;
    
    balance.style.color = "";
    if(totalBalance < 0){
        balance.classList.remove("income-type");
        balance.classList.add("expense-type");
    }else if(totalBalance > 0){
        balance.classList.remove("expense-type");
        balance.classList.add("income-type");
    }else{
        balance.classList.remove("income-type");
        balance.classList.remove("expense-type");
        balance.style.color = "white";
    }
    
    transactionList.innerHTML = "";
    
    let currentHeaderDate = "";
    
    allTransactions.forEach((transaction)=>{
        const formattedDate = formatAfghanFullDate(transaction.date);
        
        if(formattedDate !== currentHeaderDate){
            const transactionDateTitle = document.createElement("div");
            transactionDateTitle.classList.add("transaction-date-title");
            transactionDateTitle.textContent = formatAfghanFullDate(transaction.date)
            transactionList.appendChild(transactionDateTitle);
            currentHeaderDate = formattedDate;
        }
        
        transactionList.appendChild(createTransactionElement(transaction));
    })
    
}

function calculateTotal(transactionList){
    return transactionList.reduce((total, transaction)=>{
        return total + (Number(transaction.amount) || 0);
    }, 0)
}

function saveTransactions(){
    localStorage.setItem("allTransactions", JSON.stringify(allTransactions));
}

function loadTransactions(){
    const savedData = JSON.parse(localStorage.getItem("allTransactions")) || [];
    
    return savedData.map((transaction)=> ({
        ...transaction,
        date: new Date(transaction.date)
    }))
}

function formatAfghanFullDate(date) {
  const formatter = new Intl.DateTimeFormat("en-u-ca-persian", {
    timeZone: "Asia/Kabul",
    day: "numeric",
    month: "numeric",
    year: "numeric"
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(date).map(p => [p.type, p.value])
  );

  const kabulDate = new Date(
    date.toLocaleString("en-US", { timeZone: "Asia/Kabul" })
  );

  const dayName = AFGHAN_DAYS[kabulDate.getDay()];
  const monthName = AFGHAN_MONTHS[Number(parts.month) - 1];

  return `${dayName}, ${parts.day} ${monthName} ${parts.year}`;
}

function filterSearchResults(){
    const searchInputValue = searchInput.value.trim().toLowerCase();
    
    if(searchInputValue === ""){
        clearSearchBtn.classList.add("hidden");
    }else{
        clearSearchBtn.classList.remove("hidden");
    }
    
    const matchedTransactions = allTransactions.filter((transaction)=>{
        
        if(activeSearchFilter === "all" || transaction.type === activeSearchFilter){
            if(searchInputValue === "" || transaction.description.toLowerCase().includes(searchInputValue)
               || transaction.type.toLowerCase().includes(searchInputValue)
               || formatAfghanFullDate(transaction.date).toLowerCase().includes(searchInputValue)){
                   return true;
               }
        }
    });
    
    searchResultsList.innerHTML = "";
    
    if(matchedTransactions.length === 0){
        searchResultsList.innerHTML = "No matching transaction found."
    }else{
        matchedTransactions.forEach((transaction)=>{
            searchResultsList.appendChild(createTransactionElement(transaction));
        })
    }
    
    //console.log(matchedTransactions);
    
}

function createTransactionElement(transaction){
    
        const transactionItem = document.createElement("div");
        transactionItem.classList.add("transaction-item");
        
        
        const transactionDetails = document.createElement("div");
        transactionDetails.classList.add("transactions-details");
        transactionItem.appendChild(transactionDetails);
        
        const transactionDescription = document.createElement("div");
        transactionDescription.classList.add("transactions-description");
        transactionDescription.textContent = transaction.description;
        transactionDetails.appendChild(transactionDescription);
        
        const transactionAmount = document.createElement("div");
        transactionAmount.classList.add("transactions-amount");
        if(transaction.type === "income"){
            transactionAmount.classList.remove("expense-type");
            transactionAmount.classList.add("income-type");
            transactionAmount.textContent = `+ ${transaction.amount}`;
        }
        
        if(transaction.type === "expense"){
            transactionAmount.classList.remove("income-type");
            transactionAmount.classList.add("expense-type");
            transactionAmount.textContent = `- ${transaction.amount}`;
            
        }
        
        transactionDetails.appendChild(transactionAmount);
        
        const transactionActions = document.createElement("div");
        transactionActions.classList.add("transaction-actions");
        transactionItem.appendChild(transactionActions);
        
        const transactionsType = document.createElement("div");
        transactionsType.classList.add("transactions-type");
        transactionActions.appendChild(transactionsType)
        
        const transactionType = document.createElement("span");
        if(transaction.type === "income"){
            transactionType.classList.remove("expense-type");
            transactionType.classList.add("income-type");
            transactionType.textContent = "Income";
        }
        
        if(transaction.type === "expense"){
            transactionType.classList.remove("income-type");
            transactionType.classList.add("expense-type");
            transactionType.textContent = "Expense";
        }
        transactionsType.appendChild(transactionType);
        
        //const transactionTime = document.createElement("time");
        //transactionTime.classList.add("transaction-time");
        //transactionTime.datetime = "2026-12-06";
        //transactionTime.textContent = ` • ${transaction.date}`;
        //transactionsType.appendChild(transactionTime);
        
        const transactionEditDltBtns = document.createElement("div");
        transactionEditDltBtns.classList.add("edit-delete-btns");
        transactionActions.appendChild(transactionEditDltBtns);
        
        const editBtn = document.createElement("button");
        editBtn.classList.add("edit-btn");
        editBtn.dataset.id = transaction.id;
        editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
        transactionEditDltBtns.appendChild(editBtn);
        
        const dltBtn = document.createElement("button")
        dltBtn.classList.add("delete-btn");
        dltBtn.dataset.id = transaction.id;
        dltBtn.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
        transactionEditDltBtns.appendChild(dltBtn);
        return transactionItem;
}

function handleTransactionAction(e){
    console.log("Clicked inside list:", e.target);
    const deletedBtn = e.target.closest(".delete-btn");
    if(deletedBtn) {
        const idToDelete = Number(deletedBtn.dataset.id);
            
        allTransactions = allTransactions.filter((item)=> item.id !== idToDelete);
        saveTransactions();
        updateUI();
        if(!searchModal.classList.contains("hidden")){
            filterSearchResults();
        }
        return;
    };
    
    const editingBtn = e.target.closest(".edit-btn");
    if(editingBtn){
        const idToEdit = Number(editingBtn.dataset.id);
        const itemToEdit = allTransactions.find((item)=> item.id === idToEdit);
        
        if(!itemToEdit) return;
        
        editingId = idToEdit;
        transactionType = itemToEdit.type;
        amount.value = itemToEdit.amount;
        description.value = itemToEdit.description;
        
        modalTitle.textContent = itemToEdit.type === "income" ? "Edit income" : "Edit expense";
        transactionModal.classList.remove("hidden")
    }
    
    
}

function getAfghanDateParts(date){
    const formatter = new Intl.DateTimeFormat("en-u-ca-persian", {
        timeZone: "Asia/Kabul",
        day: "numeric",
        month: "numeric",
        year: "numeric"
    })
    
    const parts = Object.fromEntries(
        formatter.formatToParts(date).map(p => [p.type, p.value])
    );
    
    return {
        day: Number(parts.day),
        month: Number(parts.month),
        year: Number(parts.year)
    }
}

function populateReportFilter(){
    reportYearSelect.innerHTML = "";
    
    const currentAfghanDate = getAfghanDateParts(new Date());
    const currenYear = new Set([currentAfghanDate.year]);
    
    allTransactions.forEach((transaction)=>{
        const year = getAfghanDateParts(transaction.date).year;
        currenYear.add(year);
    })
    
    const sortedYear = [...currenYear].sort((a,b) => b-a);
    
    sortedYear.forEach((year)=>{
        const optionElement = document.createElement("option");
        optionElement.value = year;
        optionElement.textContent = year;
        reportYearSelect.appendChild(optionElement);
    })
    
    reportMonthSelect.value = currentAfghanDate.month;
    reportYearSelect.value = currentAfghanDate.year;
}


function generateReport(){
    const selectedMonth = Number(reportMonthSelect.value);
    const selectedYear = Number(reportYearSelect.value);
    
    const filteredReportsTransaction = allTransactions.filter((transaction)=>{
        const afghanDate = getAfghanDateParts(transaction.date);
    
        if(activeReportFilter === "monthly"){
            if(afghanDate.year === selectedYear && afghanDate.month === selectedMonth){
                return true;
            }
        }
        if(activeReportFilter === "yearly"){
            if(afghanDate.year === selectedYear){
                return true;
            }
        }
        
        
    })
    
    const totalIncome = calculateTotal(filteredReportsTransaction.filter((t)=> t.type === "income"));
    const totalExpense = calculateTotal(filteredReportsTransaction.filter((t)=> t.type === "expense"));
        
    const netBalance = totalIncome - totalExpense;
    
    reportTotalIncome.textContent = `${totalIncome} AFG`;
    reportTotalExpense.textContent = `${totalExpense} AFG`
    reportNetBalance.textContent = `${netBalance} AFG`;
    
    
    reportBreakdownList.textContent = "";
    if(activeReportFilter === "monthly"){
        reportBreakdownTitle.textContent = "Monthly Transactions";
        
        if(filteredReportsTransaction.length === 0){
            const emptyElement = document.createElement("div");
            emptyElement.classList.add("report-empty-state");
            emptyElement.textContent = "No transactios recorded for this month";
            reportBreakdownList.appendChild(emptyElement);
        }else{
            filteredReportsTransaction.forEach((transaction)=>{
                reportBreakdownList.appendChild(createTransactionElement(transaction));
            })
        }
    }
    
    if(activeReportFilter === "yearly"){
            reportBreakdownTitle.textContent = "Yearly Breakdown (All 12 months)";
            
            AFGHAN_MONTHS.forEach((monthName, index)=>{
                const monthNumber = index + 1;
                
                const monthFilterd = filteredReportsTransaction.filter((t)=> getAfghanDateParts(t.date).month === monthNumber);
                const singleMonthIncome = calculateTotal(monthFilterd.filter((t)=> t.type === "income"));
                const singleMonthExpense = calculateTotal(monthFilterd.filter((t)=> t.type === "expense"));
                
                const divReportElement = document.createElement("div");
                divReportElement.classList.add("month-report-row");
                const spanReportElement = document.createElement("span");
                spanReportElement.classList.add("month-report-name");
                spanReportElement.textContent = `${monthNumber}•${monthName}`;
                const divNumberElement = document.createElement("div");
                divNumberElement.classList.add("month-report-numbers");
                const divIncomeSpan = document.createElement("span");
                divIncomeSpan.classList.add("income-type");
                divIncomeSpan.textContent = `+${singleMonthIncome} AFG`;
                divNumberElement.appendChild(divIncomeSpan);
                const divExpenseSpan = document.createElement("span");
                divExpenseSpan.classList.add("expense-type");
                divExpenseSpan.textContent = `-${singleMonthExpense} AFG`;
                divNumberElement.appendChild(divExpenseSpan);
                
                divReportElement.appendChild(spanReportElement);
                divReportElement.appendChild(divNumberElement);
                
                
                reportBreakdownList.appendChild(divReportElement);
            })
        }
        
}

updateUI();

console.log(getAfghanDateParts(new Date()));






































