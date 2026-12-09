const API_BASE = "http://localhost:3000/api/products";

// DOM elements
const messageEl = document.getElementById("message");
const loaderEl = document.getElementById("loader");
const emptyStateEl = document.getElementById("emptyState");
const productsTableEl = document.getElementById("productsTable");
const productRowsEl = document.getElementById("productRows");
const countBadgeEl = document.getElementById("countBadge");

const addForm = document.getElementById("addForm");
const addBtn = document.getElementById("addBtn");

const editModal = document.getElementById("editModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const closeEditBtn = document.getElementById("closeEdit");
const cancelEditBtn = document.getElementById("cancelEdit");
const editForm = document.getElementById("editForm");
const editIdInput = document.getElementById("editId");
const editNameInput = document.getElementById("editName");
const editDescriptionInput = document.getElementById("editDescription");
const editPriceInput = document.getElementById("editPrice");
const editStockInput = document.getElementById("editStock");
const saveEditBtn = document.getElementById("saveEdit");

// Show a temporary success or error message
function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = "message " + type;
  messageEl.classList.remove("hidden");
  setTimeout(() => {
    messageEl.classList.add("hidden");
  }, 5000);
}

// Show or hide the loading indicator
function setLoading(loading) {
  if (loading) {
    loaderEl.style.display = "block";
    productsTableEl.classList.add("hidden");
    emptyStateEl.classList.add("hidden");
  } else {
    loaderEl.style.display = "none";
  }
}

// Fetch all products and render them
async function fetchProducts() {
  setLoading(true);
  try {
    const response = await fetch(API_BASE);
    if (!response.ok) {
      throw new Error("Failed to load products");
    }
    const data = await response.json();
    if (data.success && Array.isArray(data.data)) {
      renderProducts(data.data);
    } else {
      throw new Error(data.message || "Invalid response from server");
    }
  } catch (error) {
    console.error(error);
    showMessage(error.message, "error");
    productsTableEl.classList.add("hidden");
    emptyStateEl.classList.remove("hidden");
    emptyStateEl.querySelector("p").textContent =
      "Unable to load products. Please check the backend API.";
  } finally {
    setLoading(false);
  }
}

// Render product rows in the table
function renderProducts(products) {
  countBadgeEl.textContent = products.length + " product" + (products.length !== 1 ? "s" : "");

  if (products.length === 0) {
    productsTableEl.classList.add("hidden");
    emptyStateEl.classList.remove("hidden");
    return;
  }

  emptyStateEl.classList.add("hidden");
  productsTableEl.classList.remove("hidden");
  productRowsEl.innerHTML = "";

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.innerHTML =
      "<td>" + product.id + "</td>" +
      "<td><strong>" + escapeHtml(product.name) + "</strong></td>" +
      "<td>" + escapeHtml(product.description || "-") + "</td>" +
      "<td class='price-cell'>$" + Number(product.price).toFixed(2) + "</td>" +
      "<td class='" + (product.stock <= 5 ? "stock-low" : "") + "'>" + product.stock + "</td>" +
      "<td class='actions-cell'>" +
      "<button class='action-btn edit' data-id='" + product.id + "'>Edit</button>" +
      "<button class='action-btn delete' data-id='" + product.id + "'>Delete</button>" +
      "</td>";
    productRowsEl.appendChild(row);
  });

  // Attach action button listeners
  productRowsEl.querySelectorAll(".edit").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.currentTarget.getAttribute("data-id");
      openEditModal(id);
    });
  });

  productRowsEl.querySelectorAll(".delete").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.currentTarget.getAttribute("data-id");
      deleteProduct(id);
    });
  });
}

// Escape HTML to prevent XSS when displaying user content
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Open the edit modal and populate it with product data
async function openEditModal(id) {
  try {
    const response = await fetch(API_BASE + "/" + id);
    if (!response.ok) {
      throw new Error("Failed to load product");
    }
    const data = await response.json();
    if (!data.success || !data.data) {
      throw new Error(data.message || "Product not found");
    }

    const p = data.data;
    editIdInput.value = p.id;
    editNameInput.value = p.name || "";
    editDescriptionInput.value = p.description || "";
    editPriceInput.value = p.price !== undefined ? p.price : "";
    editStockInput.value = p.stock !== undefined ? p.stock : "";

    editModal.classList.remove("hidden");
  } catch (error) {
    console.error(error);
    showMessage(error.message, "error");
  }
}

// Close the edit modal
function closeEditModal() {
  editModal.classList.add("hidden");
  editForm.reset();
}

// Add a new product
addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  addBtn.disabled = true;
  addBtn.textContent = "Adding...";

  const product = {
    name: document.getElementById("name").value.trim(),
    description: document.getElementById("description").value.trim(),
    price: parseFloat(document.getElementById("price").value),
    stock: parseInt(document.getElementById("stock").value, 10),
  };

  try {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add product");
    }

    if (data.success) {
      showMessage("Product added successfully!", "success");
      addForm.reset();
      fetchProducts();
    } else {
      throw new Error(data.message || "Failed to add product");
    }
  } catch (error) {
    console.error(error);
    showMessage(error.message, "error");
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = "Add Product";
  }
});

// Save edited product
editForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  saveEditBtn.disabled = true;
  saveEditBtn.textContent = "Saving...";

  const id = editIdInput.value;
  const product = {
    name: editNameInput.value.trim(),
    description: editDescriptionInput.value.trim(),
    price: parseFloat(editPriceInput.value),
    stock: parseInt(editStockInput.value, 10),
  };

  try {
    const response = await fetch(API_BASE + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update product");
    }

    if (data.success) {
      showMessage("Product updated successfully!", "success");
      closeEditModal();
      fetchProducts();
    } else {
      throw new Error(data.message || "Failed to update product");
    }
  } catch (error) {
    console.error(error);
    showMessage(error.message, "error");
  } finally {
    saveEditBtn.disabled = false;
    saveEditBtn.textContent = "Save Changes";
  }
});

// Delete a product
async function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) {
    return;
  }

  try {
    const response = await fetch(API_BASE + "/" + id, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete product");
    }

    if (data.success) {
      showMessage("Product deleted successfully!", "success");
      fetchProducts();
    } else {
      throw new Error(data.message || "Failed to delete product");
    }
  } catch (error) {
    console.error(error);
    showMessage(error.message, "error");
  }
}

// Modal close handlers
closeEditBtn.addEventListener("click", closeEditModal);
cancelEditBtn.addEventListener("click", closeEditModal);
modalBackdrop.addEventListener("click", closeEditModal);

// Initialize
fetchProducts();
