// product.js
// ========================
// product.js (FINAL VERSION)
// Works for ALL product pages
// ========================

console.log("product.js loaded");

document.addEventListener("DOMContentLoaded", () => {

    // Shortcuts
    const qs = s => document.querySelector(s);
    const qsa = s => Array.from(document.querySelectorAll(s));
    const format = n => "$" + Number(n || 0).toFixed(2);

    // ============================================================
    // ★ 1) DYNAMIC PRODUCT METADATA (YOUR UPDATED BLOCK)
    // ============================================================
    const mainEl = document.querySelector('.single-product-page') || document.getElementById('main') || document.body;

    // dynamic product id
    const pageProductId =
        mainEl?.dataset?.productId ||
        (() => {
            const t = (qs('.sp-title')?.textContent || 'product')
                .trim()
                .toLowerCase();
            return "product-" + t.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        })();

    // dynamic numeric price
    const pageProductPrice =
        Number((mainEl?.dataset?.productPrice || "").replace(/[^0-9.]/g, "")) ||
        (() => {
            const el = qs("#productPrice") || qs(".sp-price");
            if (!el) return 0;
            const txt = el.textContent || "";
            const m = txt.match(/[\d,.]+/);
            return m ? Number(m[0].replace(/,/g, "")) : 0;
        })();

    // dynamic title
    const pageProductTitle =
        mainEl?.dataset?.productTitle ||
        (qs(".sp-title")?.textContent.trim() || pageProductId);

    // dynamic images
    const imgs = {
        black: qs(".sp-color-circle.black")?.getAttribute("data-img") || qs("#spMainImage")?.src || "",
        brown: qs(".sp-color-circle.brown")?.getAttribute("data-img") || "",
        gold: qs(".sp-color-circle.gold")?.getAttribute("data-img") || ""
    };

    // final product object to add to cart
    const productData = {
        id: pageProductId,
        title: pageProductTitle,
        price: pageProductPrice,
        imgs
    };

    console.log("✔ Product loaded:", productData);

    // ============================================================
    // ★ 2) CART LOCALSTORAGE HELPERS
    // ============================================================
    function readCart() {
        try { return JSON.parse(localStorage.getItem("cart")) || []; }
        catch { return []; }
    }

    function writeCart(cart) {
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    function updateCartCount() {
        const badge = qs("#cartCount");
        if (!badge) return;
        const cart = readCart();
        const count = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
        badge.textContent = count;
    }

    // ============================================================
    // ★ 3) SELECT ELEMENTS
    // ============================================================
    const spThumbs = qsa(".sp-thumb");
    const spMainImage = qs("#spMainImage");
    const colorBtns = qsa(".sp-color-circle");

    const qtyInput = qs("#spQty");
    const minusBtn = qs("#spMinus");
    const plusBtn = qs("#spPlus");
    const addBtn = qs("#spAddCart");

    const cartOverlay = qs("#cartOverlay");
    const cartClose = qs("#cartClose");
    const cartContinue = qs("#cartContinue");
    const checkoutBtn = qs("#checkoutBtn");
    const openCartBtn = qs(".cart-toggle");

    let cartBody = qs(".cart-body");
    const subtotalEl = document.createElement("div");

    // ============================================================
    // ★ 4) FALLBACK: CREATE cart-body IF MISSING
    // ============================================================
    if (!cartBody && cartOverlay) {
        const panel = cartOverlay.querySelector(".cart-panel");
        const footer = panel.querySelector(".cart-footer");
        const bodyDiv = document.createElement("div");
        bodyDiv.className = "cart-body";
        panel.insertBefore(bodyDiv, footer);
        cartBody = bodyDiv;
    }

    // ============================================================
    // ★ 5) THUMBNAILS
    // ============================================================
    spThumbs.forEach(thumb => {
        thumb.addEventListener("click", () => {
            spThumbs.forEach(t => t.classList.remove("sp-thumb-active"));
            thumb.classList.add("sp-thumb-active");
            const img = thumb.dataset.img;
            if (img) spMainImage.src = img;
        });
    });

    // ============================================================
    // ★ 6) COLOR SWITCH
    // ============================================================
    let selectedColor = "black";

    function updateSelectedColor(el) {
        colorBtns.forEach(c => c.classList.remove("sp-color-active"));
        el.classList.add("sp-color-active");
        selectedColor = (el.dataset.color || "black").toLowerCase();
        const img = el.dataset.img;
        if (img) spMainImage.src = img;
    }

    colorBtns.forEach(btn => {
        btn.addEventListener("click", () => updateSelectedColor(btn));
    });

    // ============================================================
    // ★ 7) QUANTITY CONTROLS
    // ============================================================
    qtyInput.addEventListener("input", () => {
        qtyInput.value = qtyInput.value.replace(/[^\d]/g, "") || "1";
        if (Number(qtyInput.value) < 1) qtyInput.value = "1";
    });

    minusBtn.addEventListener("click", () => {
        qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
    });

    plusBtn.addEventListener("click", () => {
        qtyInput.value = Math.max(1, Number(qtyInput.value) + 1);
    });

    // ============================================================
    // ★ 8) RENDER CART OVERLAY
    // ============================================================
    function renderCart() {
        const cart = readCart();
        cartBody.innerHTML = "";

        if (!cart.length) {
            cartBody.innerHTML = `<div style="padding:40px;text-align:center;color:#777">No products in the cart.</div>`;
            qs(".cart-footer strong")?.remove;
            return;
        }

        let subtotal = 0;

        cart.forEach((item, index) => {
            const total = item.price * item.qty;
            subtotal += total;

            const row = document.createElement("div");
            row.className = "cart-item";

            row.innerHTML = `
                <img src="${item.img}" style="width:64px;height:64px;border-radius:6px;">
                <div style="flex:1">
                    <b>${item.title} - ${item.color}</b>
                    <div style="display:flex;align-items:center;gap:6px;margin-top:6px;">
                        <button class="cart-minus" data-idx="${index}">-</button>
                        <input class="cart-qty" data-idx="${index}" value="${item.qty}" style="width:40px;text-align:center;">
                        <button class="cart-plus" data-idx="${index}">+</button>
                    </div>
                </div>
                <div>
                    <div>${format(total)}</div>
                    <button class="cart-remove" data-idx="${index}" style="background:none;border:none;color:#444;">Remove</button>
                </div>
            `;

            cartBody.appendChild(row);
        });

        // update subtotal
        if (!qs("#cartSubtotal")) {
            const footer = qs(".cart-footer");
            const div = document.createElement("div");
            div.className = "cart-foot-sub";
            div.innerHTML = `<strong>Subtotal:</strong> <span id="cartSubtotal">${format(subtotal)}</span>`;
            footer.insertBefore(div, footer.firstChild);
        } else {
            qs("#cartSubtotal").textContent = format(subtotal);
        }

        // Attach events for + - remove
        cartBody.querySelectorAll(".cart-minus").forEach(btn => {
            btn.onclick = () => {
                const idx = Number(btn.dataset.idx);
                const c = readCart();
                c[idx].qty = Math.max(1, c[idx].qty - 1);
                writeCart(c);
                renderCart();
                updateCartCount();
            };
        });

        cartBody.querySelectorAll(".cart-plus").forEach(btn => {
            btn.onclick = () => {
                const idx = Number(btn.dataset.idx);
                const c = readCart();
                c[idx].qty++;
                writeCart(c);
                renderCart();
                updateCartCount();
            };
        });

        cartBody.querySelectorAll(".cart-qty").forEach(inp => {
            inp.onchange = () => {
                const idx = Number(inp.dataset.idx);
                const c = readCart();
                c[idx].qty = Math.max(1, Number(inp.value));
                writeCart(c);
                renderCart();
                updateCartCount();
            };
        });

        cartBody.querySelectorAll(".cart-remove").forEach(btn => {
            btn.onclick = () => {
                const idx = Number(btn.dataset.idx);
                const c = readCart();
                c.splice(idx, 1);
                writeCart(c);
                renderCart();
                updateCartCount();
            };
        });
    }

    // ============================================================
    // ★ 9) OPEN/CLOSE CART
    // ============================================================
    function openCart() {
        cartOverlay.classList.add("open");
        renderCart();
    }

    function closeCart() {
        cartOverlay.classList.remove("open");
    }

    openCartBtn.addEventListener("click", e => {
        e.preventDefault();
        openCart();
    });

    cartClose.addEventListener("click", closeCart);
    cartContinue.addEventListener("click", closeCart);

    // ============================================================
    // ★ 10) ADD TO CART
    // ============================================================
    addBtn.addEventListener("click", () => {
        const qty = Number(qtyInput.value) || 1;
        const color = selectedColor;
        const img = productData.imgs[color] || spMainImage.src;

        const cart = readCart();
        const existing = cart.find(i => i.id === productData.id && i.color === color);

        if (existing) {
            existing.qty += qty;
        } else {
            cart.push({
                id: productData.id,
                title: productData.title,
                price: productData.price,
                color,
                qty,
                img
            });
        }

        writeCart(cart);
        updateCartCount();
        openCart();
    });

    // ============================================================
    // ★ 11) CHECKOUT BUTTON
    // ============================================================
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            window.location.href = "checkout.html";
        });
    }

    // INITIAL LOAD
    updateCartCount();
});
