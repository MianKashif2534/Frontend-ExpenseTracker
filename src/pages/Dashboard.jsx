/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/immutability */
/* eslint-disable no-unused-vars */
import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../AuthContext";
import { expenseAPI, categoryAPI } from "../api";
import {
  Button,
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogBackdrop,
  DialogCloseTrigger,
} from "@chakra-ui/react";
import React from "react";
import { PieCharts } from "../components/PieCharts";

function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user && !loading) {
      navigate("/");
      return;
    }
    fetchData();
  }, [user]);


  const fetchData = async () => {
    try {
      const [expRes, catRes] = await Promise.all([
        expenseAPI.getAll(),
        categoryAPI.getAll(),
      ]);
      setExpenses(expRes.data.data);
      setCategories(catRes.data.data);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch data");
      setLoading(false);
    }
  };

  const pieData = expenses.map((exp) => {
    const category = categories.find((cat) => cat.id === exp.category_id);
    return {
      category: category ? category.name : "Unknown",
      amount: Number(exp.amount),
    };
  });

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await expenseAPI.create({
        title,
        amount: parseFloat(amount),
        category_id: parseInt(categoryId),
      });
      setTitle("");
      setAmount("");
      setCategoryId("");
      setShowForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add expense");
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;

    try {
      await categoryAPI.create({ name: newCategory });
      setNewCategory("");
      fetchData();
    } catch (err) {
      setError("Failed to add category");
    }
  };

  const handleSearchCategory = async () => {
    try {
      const res = await expenseAPI.search(searchCategory);
      setExpenses(res.data.data);
    } catch (err) {
      setError("Failed to search expenses");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      await expenseAPI.delete(id);
      fetchData();
    } catch (err) {
      setError("Failed to delete expense");
    }
  };

  const handleUpdate = (expense) => {
    setEditingExpense(expense);
    setEditTitle(expense.title);
    setEditAmount(expense.amount);
    setEditCategoryId(expense.category_id);
    setError("");
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const category = categories.find(
        (c) => c.id === parseInt(editCategoryId)
      );
      await expenseAPI.update(editingExpense.id, {
        title: editTitle,
        amount: parseFloat(editAmount),
        category: category?.name,
      });
      setEditingExpense(null);
      setEditTitle("");
      setEditAmount("");
      setEditCategoryId("");
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update expense");
    }
  };

  const handleCancelEdit = () => {
    setEditingExpense(null);
    setEditTitle("");
    setEditAmount("");
    setEditCategoryId("");
    setError("");
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Expense Tracker</h2>
          <p>Welcome, {user?.username}!</p>
        </div>
        <button onClick={handleLogout} className="btn-secondary">
          Logout
        </button>
      </div>

      <div className="actions">
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? "Cancel" : "Add Expense"}
        </button>
      </div>

      {showForm && (
        <div className="expense-form">
          <h3>Add New Expense</h3>
          <form onSubmit={handleAddExpense}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g., Groceries"
              />
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Add New Category</label>
              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New category name"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="btn-secondary"
                >
                  Add
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary">
              Save Expense
            </button>
          </form>
        </div>
      )}

      <div className="expenses-list">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by category"
            onChange={(e) => setSearchCategory(e.target.value)}
          />
          <button className="btn-primary" onClick={handleSearchCategory}>
            Search
          </button>
          {error && <p className="error">{error}</p>}
        </div>
        <h3>Your Expenses</h3>
        {expenses.length === 0 ? (
          <p className="empty">No expenses yet. Add your first expense!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => {
                const category = categories.find(
                  (c) => c.id === expense.category_id
                );
                return (
                  <tr key={expense.id}>
                    <td>{expense.title}</td>
                    <td>Rs. {parseFloat(expense.amount)}</td>
                    <td>{category?.name || "N/A"}</td>
                    <td>{new Date(expense.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="btn-delete"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => handleUpdate(expense)}
                        className="btn-update"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {editingExpense && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <DialogRoot
            open={true}
            onOpenChange={(e) => !e.open && handleCancelEdit()}
          >
            <DialogBackdrop
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0, 0, 0, 0.5)",
                zIndex: 1001,
              }}
            />
            <DialogContent style={{ position: "relative", zIndex: 1002 }}>
              <DialogHeader>Update Expense</DialogHeader>
              <DialogBody>
                <form onSubmit={handleUpdateSubmit} id="update-form">
                  <div className="form-group">
                    <label>Title</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      placeholder="e.g., Groceries"
                    />
                  </div>
                  <div className="form-group">
                    <label>Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      required
                      placeholder="0.00"
                    />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      value={editCategoryId}
                      onChange={(e) => setEditCategoryId(e.target.value)}
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {error && <p className="error">{error}</p>}
                </form>
              </DialogBody>
              <DialogFooter>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="update-form"
                  className="btn-primary"
                >
                  Update
                </button>
              </DialogFooter>
              <DialogCloseTrigger onClick={handleCancelEdit} />
            </DialogContent>
          </DialogRoot>
        </div>
      )}

      <div className="expenses-list" style={{ marginTop: "30px" }}>
        <PieCharts data={pieData} />
      </div>
    </div>
  );
}

export default Dashboard;
