
const doors = [
    {
        id: 1,
        name: "Premium Hinged Mesh Door",
        price: 4500,
        image: "images/door1.jpg",
        description: "Strong aluminium frame with fine mosquito mesh."
    },
    {
        id: 2,
        name: "Sliding Mesh Door",
        price: 5500,
        image: "images/door2.jpg",
        description: "Modern sliding design for your home."
    },
    {
        id: 3,
        name: "Pleated Mesh Door",
        price: 6500,
        image: "images/door3.jpg",
        description: "Elegant folding design with quality mesh."
    },
    {
        id: 4,
        name: "Magnetic Mesh Door",
        price: 2500,
        image: "images/door4.jpg",
        description: "Convenient magnetic mesh door design."
    }
];

let selectedProduct = null;

const ownerNumber = "917659978642";

function displayProducts() {
    const list = document.getElementById("productList");
    const search = document.getElementById("search").value.toLowerCase();
    const lang = document.getElementById("language").value;

    const filtered = doors.filter(d =>
        d.name.toLowerCase().includes(search)
    );

    list.innerHTML = filtered.map(d => `
        <div class="card">
            <img src="${d.image}" alt="${d.name}"
            onerror="this.src='https://placehold.co/500x350?text=Door+Image'">

            <div class="card-content">
                <h3>${d.name}</h3>
                <p>${d.description}</p>
                <div class="price">₹${d.price.toLocaleString("en-IN")}</div>

                <button class="btn" onclick="openForm(${d.id})">
                    ${lang === "en" ? "Order Now" : "ఇప్పుడే ఆర్డర్ చేయండి"}
                </button>
            </div>
        </div>
    `).join("");

    if (filtered.length === 0) {
        list.innerHTML = "<p>No doors found.</p>";
    }
}

function openForm(id) {
    selectedProduct = doors.find(d => d.id === id);

    document.getElementById("selectedDoor").innerText =
        selectedProduct.name;

    document.getElementById("selectedPrice").innerText =
        "Price: ₹" + selectedProduct.price.toLocaleString("en-IN");

    document.getElementById("orderModal").style.display = "block";
}

function closeForm() {
    document.getElementById("orderModal").style.display = "none";
}

function changeLanguage() {
    const lang = document.getElementById("language").value;

    document.querySelectorAll("[data-en]").forEach(el => {
        el.innerText = el.getAttribute("data-" + lang);
    });

    document.getElementById("search").placeholder =
        lang === "en" ? "Search door models..." : "తలుపుల కోసం వెతకండి...";

    displayProducts();
}

document.getElementById("orderForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("customerName").value;
    const phone = document.getElementById("phone").value;
    const address = document.getElementById("address").value;
    const city = document.getElementById("city").value;

    const message =
        "NEW DOOR ORDER\n" +
        "Customer: " + name + "\n" +
        "Phone: " + phone + "\n" +
        "Address: " + address + "\n" +
        "City/Village: " + city + "\n" +
        "Door: " + selectedProduct.name + "\n" +
        "Price: Rs." + selectedProduct.price;

    window.open(
        "https://wa.me/" + ownerNumber + "?text=" + encodeURIComponent(message),
        "_blank"
    );

    alert("Your order details are ready to send to the owner through WhatsApp.");

    this.reset();
    closeForm();
});

displayProducts();
