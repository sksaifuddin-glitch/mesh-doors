
const OWNER_NUMBER = "917659978642";
const OWNER_PASSWORD = "123456";

const defaultDoors = [
    {
        id: 1,
        name: "Premium Hinged Mesh Door",
        price: 4500,
        description: "Strong aluminium frame with fine mosquito mesh.",
        image: "images/door1.jpg"
    },
    {
        id: 2,
        name: "Sliding Mesh Door",
        price: 5500,
        description: "Modern sliding design for your home.",
        image: "images/door2.jpg"
    },
    {
        id: 3,
        name: "Pleated Mesh Door",
        price: 6500,
        description: "Elegant folding design with quality mesh.",
        image: "images/door3.jpg"
    },
    {
        id: 4,
        name: "Magnetic Mesh Door",
        price: 2500,
        description: "Convenient magnetic mesh door design.",
        image: "images/door4.jpg"
    }
];

let doors = JSON.parse(localStorage.getItem("doors")) || defaultDoors;
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let selectedProduct = null;
let editId = null;
let currentLanguage = "en";

let ownerInfo = JSON.parse(localStorage.getItem("ownerInfo")) || {
    name: "MeshDoor Team",
    village: "Your Village, Guntur"
};

function saveDoors() {
    localStorage.setItem("doors", JSON.stringify(doors));
}

function saveOrders() {
    localStorage.setItem("orders", JSON.stringify(orders));
}

// LANGUAGE SELECTION

function selectLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem("language", lang);

    document.getElementById("language");
    document.getElementById("welcome").style.display = "none";

    applyLanguage();
    displayProducts();
}

function applyLanguage() {
    document.querySelectorAll("[data-en]").forEach(el => {
        el.innerText = el.getAttribute("data-" + currentLanguage);
    });
}

// CUSTOMER PRODUCTS

function displayProducts() {
    const list = document.getElementById("productList");
    const search = document.getElementById("search").value.toLowerCase();

    const filtered = doors.filter(d =>
        d.name.toLowerCase().includes(search)
    );

    list.innerHTML = filtered.map(d => `
        <div class="card">
            <img src="${d.image}" alt="${d.name}"
            onerror="this.src='https://placehold.co/500x350?text=Mesh+Door'">

            <div class="card-content">
                <h3>${d.name}</h3>
                <p>${d.description}</p>
                <div class="price">₹${Number(d.price).toLocaleString("en-IN")}</div>

                <button class="main-btn" onclick="openOrder(${d.id})">
                    ${currentLanguage === "en" ? "Place Order" : "ఆర్డర్ చేయండి"}
                </button>
            </div>
        </div>
    `).join("");

    if (filtered.length === 0) {
        list.innerHTML = "<p>No door models found.</p>";
    }
}

// CUSTOMER ORDER FORM

function openOrder(id) {
    selectedProduct = doors.find(d => d.id === id);

    document.getElementById("selectedDoor").innerText =
        selectedProduct.name;

    document.getElementById("selectedPrice").innerText =
        "Price: ₹" + Number(selectedProduct.price).toLocaleString("en-IN");

    document.getElementById("orderModal").style.display = "block";
}

function closeOrder() {
    document.getElementById("orderModal").style.display = "none";
}

document.getElementById("orderForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();
    const city = document.getElementById("customerCity").value.trim();

    if (!selectedProduct) return;

    const order = {
        id: Date.now(),
        customer: name,
        phone: phone,
        address: address,
        city: city,
        door: selectedProduct.name,
        price: selectedProduct.price,
        date: new Date().toLocaleString()
    };

    orders.push(order);
    saveOrders();

    const message =
        "NEW MESHDOOR ORDER\n\n" +
        "Customer Name: " + name + "\n" +
        "Phone: " + phone + "\n" +
        "Address: " + address + "\n" +
        "City/Village: " + city + "\n\n" +
        "Door Model: " + selectedProduct.name + "\n" +
        "Price: Rs. " + selectedProduct.price + "\n\n" +
        "Please contact the customer.";

    const encodedMessage = encodeURIComponent(message);

    document.getElementById("smsLink").href =
        "sms:+" + OWNER_NUMBER + "?body=" + encodedMessage;

    document.getElementById("whatsappLink").href =
        "https://wa.me/" + OWNER_NUMBER + "?text=" + encodedMessage;

    closeOrder();

    document.getElementById("orderForm").reset();

    document.getElementById("messageModal").style.display = "block";
});

function closeMessages() {
    document.getElementById("messageModal").style.display = "none";
}

// OWNER LOGIN

function showLogin() {
    document.getElementById("loginModal").style.display = "block";
}

function closeLogin() {
    document.getElementById("loginModal").style.display = "none";
    document.getElementById("ownerPassword").value = "";
    document.getElementById("loginError").innerText = "";
}

function ownerLogin() {
    const password = document.getElementById("ownerPassword").value;

    if (password === OWNER_PASSWORD) {
        closeLogin();

        document.getElementById("customerSide").style.display = "none";
        document.querySelector("header").style.display = "none";
        document.querySelector("footer").style.display = "none";
        document.getElementById("adminSide").style.display = "block";

        displayAdminProducts();
        displayOrders();
        updateStats();
        loadOwnerInfo();
    } else {
        document.getElementById("loginError").innerText =
            "Incorrect password. Please try again.";
    }
}

function logout() {
    document.getElementById("adminSide").style.display = "none";
    document.getElementById("customerSide").style.display = "block";
    document.querySelector("header").style.display = "flex";
    document.querySelector("footer").style.display = "block";

    displayProducts();
    window.scrollTo(0, 0);
}

// ADD AND EDIT DOORS

document.getElementById("doorForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("doorName").value.trim();
    const price = Number(document.getElementById("doorPrice").value);
    const description = document.getElementById("doorDescription").value.trim();
    const file = document.getElementById("doorImage").files[0];

    if (!name || !description || price <= 0) {
        alert("Please enter valid door details.");
        return;
    }

    const existing = doors.find(d => d.id === editId);

    if (file) {
        const reader = new FileReader();

        reader.onload = function() {
            saveDoor(name, price, description, reader.result);
        };

        reader.readAsDataURL(file);
    } else if (existing && existing.image) {
        saveDoor(name, price, description, existing.image);
    } else {
        alert("Please upload a door image.");
    }
});

function saveDoor(name, price, description, image) {
    if (editId !== null) {
        doors = doors.map(d =>
            d.id === editId
                ? {...d, name, price, description, image}
                : d
        );
    } else {
        doors.push({
            id: Date.now(),
            name,
            price,
            description,
            image
        });
    }

    saveDoors();
    resetDoorForm();
    displayAdminProducts();
    displayProducts();
    updateStats();

    alert("Door details saved successfully!");
}

function editDoor(id) {
    const door = doors.find(d => d.id === id);

    if (!door) return;

    editId = id;

    document.getElementById("doorName").value = door.name;
    document.getElementById("doorPrice").value = door.price;
    document.getElementById("doorDescription").value = door.description;
    document.getElementById("formTitle").innerText = "Edit Door Details";

    window.scrollTo(0, 0);
}

function deleteDoor(id) {
    if (confirm("Are you sure you want to delete this door?")) {
        doors = doors.filter(d => d.id !== id);

        saveDoors();
        displayAdminProducts();
        displayProducts();
        updateStats();
    }
}

function resetDoorForm() {
    document.getElementById("doorForm").reset();
    document.getElementById("formTitle").innerText = "Add New Door";
    editId = null;
}

// OWNER PRODUCT MANAGEMENT

function displayAdminProducts() {
    const list = document.getElementById("adminProducts");

    list.innerHTML = doors.map(d => `
        <div class="admin-product">
            <img src="${d.image}" alt="${d.name}">
            <div>
                <strong>${d.name}</strong>
                <p>₹${Number(d.price).toLocaleString("en-IN")}</p>
            </div>
            <div>
                <button class="edit-btn" onclick="editDoor(${d.id})">Edit</button>
                <button class="delete-btn" onclick="deleteDoor(${d.id})">Delete</button>
            </div>
        </div>
    `).join("") || "<p>No doors added yet.</p>";
}

// CUSTOMER ORDERS FOR OWNER

function displayOrders() {
    const list = document.getElementById("ordersList");

    list.innerHTML = orders.map(o => `
        <div class="order-item">
            <div>
                <strong>${o.customer}</strong>
                <p>Phone: ${o.phone}</p>
                <p>Address: ${o.address}, ${o.city}</p>
                <p>Door: ${o.door}</p>
                <p>Price: ₹${Number(o.price).toLocaleString("en-IN")}</p>
                <p>Date: ${o.date}</p>
            </div>
            <a class="main-btn" href="tel:${o.phone}">Call Customer</a>
        </div>
    `).join("") || "<p>No customer orders yet.</p>";
}

function updateStats() {
    document.getElementById("totalDoors").innerText = doors.length;
    document.getElementById("totalOrders").innerText = orders.length;
}

// OWNER INFORMATION

function loadOwnerInfo() {
    document.getElementById("ownerName").innerText = ownerInfo.name;
    document.getElementById("ownerVillage").innerText = ownerInfo.village;

    document.getElementById("editOwnerName").value = ownerInfo.name;
    document.getElementById("editOwnerVillage").value = ownerInfo.village;
}

function saveOwnerInfo() {
    const name = document.getElementById("editOwnerName").value.trim();
    const village = document.getElementById("editOwnerVillage").value.trim();

    if (!name || !village) {
        alert("Please enter owner name and village.");
        return;
    }

    ownerInfo = {name, village};

    localStorage.setItem("ownerInfo", JSON.stringify(ownerInfo));

    loadOwnerInfo();
    alert("Owner information updated successfully!");
}

// INITIAL WEBSITE LOAD

function initializeWebsite() {
    const savedLanguage = localStorage.getItem("language");

    loadOwnerInfo();
    displayProducts();

    if (savedLanguage) {
        currentLanguage = savedLanguage;
        document.getElementById("welcome").style.display = "none";
        applyLanguage();
    }
}

initializeWebsite();
