const { readData, writeData } = require('../utils/fileStorage');

class ExpenseModel {
  static findAll() {
    return readData();
  }

  static findById(id) {
    const expenses = readData();
    return expenses.find((e) => e.id === id) || null;
  }

  static findByCategory(category) {
    const expenses = readData();
    return expenses.filter(
      (e) => e.category.toLowerCase() === category.toLowerCase()
    );
  }

  static search(keyword) {
    const expenses = readData();
    const lowerKeyword = keyword.toLowerCase();
    return expenses.filter(
      (e) =>
        e.title.toLowerCase().includes(lowerKeyword) ||
        (e.description && e.description.toLowerCase().includes(lowerKeyword))
    );
  }

  static getMonthlySummary(year, month) {
    const expenses = readData();
    const filtered = expenses.filter((e) => {
      const expenseDate = new Date(e.date);
      return (
        expenseDate.getFullYear() === year &&
        expenseDate.getMonth() + 1 === month
      );
    });
    return filtered;
  }

  static create(expenseData) {
    const expenses = readData();
    const newExpense = {
      id: Date.now().toString(),
      ...expenseData,
      createdAt: new Date().toISOString(),
    };
    expenses.push(newExpense);
    writeData(expenses);
    return newExpense;
  }

  static update(id, updateData) {
    const expenses = readData();
    const index = expenses.findIndex((e) => e.id === id);
    if (index === -1) return null;
    expenses[index] = { ...expenses[index], ...updateData, updatedAt: new Date().toISOString() };
    writeData(expenses);
    return expenses[index];
  }

  static delete(id) {
    const expenses = readData();
    const index = expenses.findIndex((e) => e.id === id);
    if (index === -1) return false;
    expenses.splice(index, 1);
    writeData(expenses);
    return true;
  }
}

module.exports = ExpenseModel;
