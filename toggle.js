// CART LOGIC
const cartOverlay = document.getElementById("cartOverlay");
const cartClose = document.getElementById("cartClose");
const cartContinue = document.getElementById("cartContinue");
const cartToggles = document.querySelectorAll(".cart-toggle");

// open on cart icon click
cartToggles.forEach((btn) => {
    btn.addEventListener("click", function (e) {
        e.preventDefault();
        cartOverlay.classList.add("open");
    });
});

// close button
cartClose.addEventListener("click", () => {
    cartOverlay.classList.remove("open");
});

// click on dark background closes too
cartOverlay.addEventListener("click", (e) => {
    if (e.target === cartOverlay) {
        cartOverlay.classList.remove("open");
    }
});

// continue shopping → go to shopall.html
cartContinue.addEventListener("click", () => {
    cartOverlay.classList.remove("open");
    window.location.href = "shopall.html";
});