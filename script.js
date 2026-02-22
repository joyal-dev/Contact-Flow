// ── Data ──────────────────────────────────────────────
let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || ["VIP Clients", "Suppliers", "New Leads"];

// ── Elements ──────────────────────────────────────────
const contactForm     = document.getElementById("contactForm");
const contactsList    = document.getElementById("contactsList");
const searchInput     = document.getElementById("searchInput");
const filterTag       = document.getElementById("filterTag");
const tagsSelect      = document.getElementById("tags");
const categoryList    = document.getElementById("categoryList");
const newCategoryInput= document.getElementById("newCategoryInput");
const confirmModal    = document.getElementById("confirmModal");
const confirmDeleteBtn= document.getElementById("confirmDeleteBtn");

let pendingDeleteIndex = null;  // tracks which contact is pending deletion

// ── Storage ───────────────────────────────────────────
function saveContacts() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
}

function saveCategories() {
    localStorage.setItem("categories", JSON.stringify(categories));
}

// ── Category Rendering ────────────────────────────────
function renderCategories() {
    // Populate filter dropdown
    filterTag.innerHTML = `<option value="all">All Categories</option>`;
    categories.forEach(cat => {
        filterTag.innerHTML += `<option value="${cat}">${cat}</option>`;
    });

    // Populate form dropdown
    tagsSelect.innerHTML = `<option value="">Select Category</option>`;
    categories.forEach(cat => {
        tagsSelect.innerHTML += `<option value="${cat}">${cat}</option>`;
    });

    // Render category chips
    categoryList.innerHTML = "";
    categories.forEach((cat, i) => {
        const chip = document.createElement("span");
        chip.className = "category-chip";
        chip.innerHTML = `
            ${cat}
            <button title="Remove category" onclick="removeCategory(${i})">&#x2715;</button>
        `;
        categoryList.appendChild(chip);
    });
}

function addCategory() {
    const val = newCategoryInput.value.trim();
    if (!val) return;
    if (categories.includes(val)) {
        newCategoryInput.value = "";
        return;
    }
    categories.push(val);
    saveCategories();
    renderCategories();
    newCategoryInput.value = "";
}

function removeCategory(index) {
    categories.splice(index, 1);
    saveCategories();
    renderCategories();
}

// Allow pressing Enter in the category input
newCategoryInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        e.preventDefault();
        addCategory();
    }
});

// ── Contacts Rendering ────────────────────────────────
function renderContacts() {
    contactsList.innerHTML = "";

    const searchText  = searchInput.value.toLowerCase();
    const selectedTag = filterTag.value;

    const filtered = contacts.filter(contact => {
        const matchesSearch = contact.name.toLowerCase().includes(searchText);
        const matchesTag    = selectedTag === "all" || contact.tags === selectedTag;
        return matchesSearch && matchesTag;
    });

    if (filtered.length === 0) {
        contactsList.innerHTML = `<p style="color:#94a3b8;text-align:center;padding:20px;">No contacts found.</p>`;
        return;
    }

    filtered.forEach((contact, index) => {
        // Find real index in main contacts array (filter may change order)
        const realIndex = contacts.indexOf(contact);

        const card = document.createElement("div");
        card.classList.add("contact-card");

        card.innerHTML = `
            <h3>${contact.name}</h3>
            <p><strong>Phone:</strong> ${contact.phone}</p>
            <p><strong>Email:</strong> ${contact.email}</p>
            <p><strong>Role:</strong> ${contact.role || "—"}</p>
            <p><strong>Category:</strong> <span class="tag">${contact.tags || "Uncategorized"}</span></p>
            <p><strong>Notes:</strong> ${contact.notes || "—"}</p>
            <h4>Interaction History</h4>
            <ul>
                ${contact.history.length
                    ? contact.history.map(h => `<li>${h}</li>`).join("")
                    : "<li style='color:#94a3b8'>No interactions yet.</li>"}
            </ul>
            <div class="card-interaction-row">
                <input type="text" placeholder="Add Interaction (Call / Email / Meeting)" id="interaction-${realIndex}" autocomplete="off">
                <button class="btn btn-secondary btn-sm" onclick="addInteraction(${realIndex})">Add</button>
            </div>
            <div class="card-actions">
                <button class="btn btn-danger btn-sm" onclick="requestDelete(${realIndex})">Delete Contact</button>
            </div>
        `;

        contactsList.appendChild(card);
    });
}

// ── Form Submit ───────────────────────────────────────
contactForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const newContact = {
        name   : document.getElementById("name").value.trim(),
        phone  : document.getElementById("phone").value.trim(),
        email  : document.getElementById("email").value.trim(),
        role   : document.getElementById("role").value.trim(),
        tags   : document.getElementById("tags").value,
        notes  : document.getElementById("notes").value.trim(),
        history: []
    };

    contacts.push(newContact);
    saveContacts();
    renderContacts();
    contactForm.reset();
});

// ── Interaction ───────────────────────────────────────
function addInteraction(index) {
    const input = document.getElementById(`interaction-${index}`);
    if (input && input.value.trim() !== "") {
        contacts[index].history.push(input.value.trim());
        saveContacts();
        renderContacts();
    }
}

// ── Delete with Confirmation ──────────────────────────
function requestDelete(index) {
    pendingDeleteIndex = index;
    confirmModal.style.display = "flex";
}

function closeModal() {
    pendingDeleteIndex = null;
    confirmModal.style.display = "none";
}

confirmDeleteBtn.addEventListener("click", function() {
    if (pendingDeleteIndex !== null) {
        contacts.splice(pendingDeleteIndex, 1);
        saveContacts();
        renderContacts();
    }
    closeModal();
});

// Close modal when clicking outside the box
confirmModal.addEventListener("click", function(e) {
    if (e.target === confirmModal) closeModal();
});

// ── Event Listeners ───────────────────────────────────
searchInput.addEventListener("input", renderContacts);
filterTag.addEventListener("change", renderContacts);

// ── Init ──────────────────────────────────────────────
renderCategories();
renderContacts();