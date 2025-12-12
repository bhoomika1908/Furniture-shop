console.log("index.js loaded");


const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");

if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (loginError) loginError.style.display = "flex";
    });
}

const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");

    if (!question) return;

    question.addEventListener("click", () => {
        // Close other FAQ items
        faqItems.forEach((other) => {
            if (other !== item) {
                other.classList.remove("active");
                const sign = other.querySelector(".faq-question span");
                if (sign) sign.textContent = "+";
            }
        });

        // Toggle the clicked item
        const isActive = item.classList.contains("active");
        item.classList.toggle("active");
        const symbol = question.querySelector("span");
        if (symbol) symbol.textContent = isActive ? "+" : "−";
    });
});


const trackForm = document.getElementById("track-form");
const trackError = document.getElementById("track-error");

if (trackForm) {
    trackForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (trackError) trackError.style.display = "flex";
    });
}

(function () {
    const qs = (s) => document.querySelector(s);
    const qsa = (s) => Array.from(document.querySelectorAll(s));
    const format = (n) => "$" + Number(n || 0).toFixed(2);

    /* ---------- LOCAL STORAGE HELPERS ---------- */
    function readCart() {
        try {
            return JSON.parse(localStorage.getItem("cart")) || [];
        } catch (e) {
            return [];
        }
    }

    function writeCart(c) {
        localStorage.setItem("cart", JSON.stringify(c));
    }

    /* ---------- ELEMENTS ---------- */
    const badge = qs("#cartCount");
    const cartOverlay = qs("#cartOverlay");
    const cartBody = qs("#cartBody");
    const cartClose = qs("#cartClose");
    const checkoutBtn = qs("#checkoutBtn");
    const viewCartBtn = qs("#viewCartBtn");
    const cartToggles = qsa(".cart-toggle");

    /* ---------- UPDATE BADGE ---------- */
    function updateBadge() {
        if (!badge) return;

        const cart = readCart();
        const total = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);

        badge.textContent = total;

        badge.style.display = total > 0 ? "inline-block" : "inline-block";
    }

    /* ---------- RENDER CART ITEMS ---------- */
    function renderCart() {
        if (!cartBody) return;

        const cart = readCart();
        cartBody.innerHTML = "";

        if (!cart.length) {
            cartBody.innerHTML =
                '<div id="cartEmptyMsg">No products in the cart.</div>';
            const sub = qs("#cartSubtotal");
            if (sub) sub.textContent = format(0);
            return;
        }

        let subtotal = 0;

        cart.forEach((item, index) => {
            const line = Number(item.price) * Number(item.qty);
            subtotal += line;

            const row = document.createElement("div");
            row.className = "cart-item";
            row.innerHTML = `
                <img src="${item.img}" alt="${item.title}">
                <div class="meta">
                    <b>${item.title} - ${item.color}</b>
                    <div class="qtybox">
                        <button class="cart-minus" data-idx="${index}">-</button>
                        <input class="cart-qty" data-idx="${index}" value="${item.qty}">
                        <button class="cart-plus" data-idx="${index}">+</button>
                        <button class="cart-remove" data-idx="${index}">Remove</button>
                    </div>
                </div>
                <div style="min-width:80px;text-align:right;font-weight:600;">
                    ${format(line)}
                </div>
            `;

            cartBody.appendChild(row);
        });

        const sub = qs("#cartSubtotal");
        if (sub) sub.textContent = format(subtotal);

        /* --- Quantity Buttons --- */
        qsa(".cart-minus").forEach((btn) =>
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.idx);
                const c = readCart();
                c[idx].qty = Math.max(1, Number(c[idx].qty) - 1);
                writeCart(c);
                renderCart();
                updateBadge();
            })
        );

        qsa(".cart-plus").forEach((btn) =>
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.idx);
                const c = readCart();
                c[idx].qty = Number(c[idx].qty) + 1;
                writeCart(c);
                renderCart();
                updateBadge();
            })
        );

        qsa(".cart-qty").forEach((input) =>
            input.addEventListener("change", () => {
                const idx = Number(input.dataset.idx);
                const val = Math.max(1, Number(input.value) || 1);
                const c = readCart();
                c[idx].qty = val;
                writeCart(c);
                renderCart();
                updateBadge();
            })
        );

        qsa(".cart-remove").forEach((btn) =>
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.idx);
                const c = readCart();
                c.splice(idx, 1);
                writeCart(c);
                renderCart();
                updateBadge();
            })
        );
    }

    /* ---------- OPEN / CLOSE CART ---------- */
    function openCart() {
        if (!cartOverlay) return;
        renderCart();
        cartOverlay.classList.add("open");
        cartOverlay.style.display = "flex";
    }

    function closeCart() {
        if (!cartOverlay) return;
        cartOverlay.classList.remove("open");
        cartOverlay.style.display = "none";
    }

    cartToggles.forEach((toggle) =>
        toggle.addEventListener("click", (e) => {
            e.preventDefault();
            openCart();
        })
    );

    if (cartClose) cartClose.addEventListener("click", closeCart);

    if (cartOverlay) {
        cartOverlay.addEventListener("click", (e) => {
            if (e.target === cartOverlay) closeCart();
        });
    }

    /* ---------- CHECKOUT BUTTON ---------- */
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            closeCart();
            window.location.href = "checkout.html";
        });
    }

    if (viewCartBtn) {
        viewCartBtn.addEventListener("click", () => {
            closeCart();
            window.location.href = "checkout.html";
        });
    }

    /* ---------- INITIAL BADGE UPDATE ---------- */
    document.addEventListener("DOMContentLoaded", updateBadge);
    updateBadge();
})();
