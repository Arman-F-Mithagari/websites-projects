document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;

    fetch("http://localhost:8080/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(res => res.text())
    .then(data => {
        console.log("Response:", data);

        if (data === "success") {
            localStorage.setItem("loggedIn", true);
            window.location.href = "index.html";
        } else {
            document.getElementById("error").innerText = "Invalid login";
        }
    })
    .catch(err => {
        console.error("Error:", err);
        document.getElementById("error").innerText = "Server error occurred,try again later.";
    });
});