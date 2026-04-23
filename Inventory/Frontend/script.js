if (!localStorage.getItem("loggedIn")) {
    window.location.href = "login.html";
}

function logout() {
    localStorage.removeItem("loggedIn");
    window.location.href = "login.html";
}

document.getElementById("productForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let name = document.getElementById("name").value;
    let quantity = document.getElementById("quantity").value;
    let price = document.getElementById("price").value;

    fetch("http://localhost:8080/add", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({name, quantity, price})
    }).then(() => loadProducts());
});

function loadProducts() {
    fetch("http://localhost:8080/products")
    .then(res => res.json())
    .then(data => {
        let table = document.getElementById("productTable");
        table.innerHTML = "";

        data.forEach(p => {
            table.innerHTML += `
                <tr>
                    <td>${p.name}</td>
                    <td>${p.quantity}</td>
                    <td>${p.price}</td>
                    <td>
                        <button onclick="deleteProduct(${p.id})">Delete</button>
                    </td>
                </tr>
            `;
        });
    });
}

function deleteProduct(id) {
    fetch("http://localhost:8080/delete/" + id, {
        method: "DELETE"
    }).then(() => loadProducts());
}

loadProducts();