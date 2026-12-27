let products = [
    { id: "1", title: "Mobile", price: 12345, quantity: 10, category: "Electronics" },
    { id: "2", title: "Headphone", price: 345, quantity: 15, category: "Electronics" },
    { id: "3", title: "T-Shirt", price: 945, quantity: 20, category: "Cloths" },
]
let cart = [
    // {prod_id:1, prod_title:'Mobile',prod_price:12345, prod_quantity:1}
]
const shipping_charges = 100
const discount = 5
let editID = null

const renderProductsElmt = document.querySelector("#renderProducts")
const titleElmt = document.querySelector("#title")
const categoryElmt = document.querySelector("#category")
const priceElmt = document.querySelector("#price")
const quantityElmt = document.querySelector("#quantity")
const addUpdateBTN = document.getElementById("add-and-update")
const cartRenderElmt = document.querySelector("#cartList")
const amtDetailsElmt = document.querySelector("#amtDetails")

function saveToLocal(prodList = products) {
    localStorage.setItem("B104-6", JSON.stringify(prodList))
}
function getFromLocal() {
    return JSON.parse(localStorage.getItem("B104-6"))
}
function saveCartToLocal(cartList = cart) {
    localStorage.setItem("cart_B104-6", JSON.stringify(cartList))
}
function getCArtFromLocal() {
    return JSON.parse(localStorage.getItem("cart_B104-6"))
}

function renderProducts() {
    const prods = getFromLocal() || []
    renderProductsElmt.innerHTML = prods.map((prod) => `
        <div class="col-sm-12 col-md-6 col-lg-3 mb-3">
            <div class="card text-light border border-secondary h-100" style="background-color: #2b323b;">
                <div class="card-body">
                    <h5 class="card-title">${prod.title}
                        <span>(${prod.quantity})</span>
                    </h5>
                    <span class="badge text-bg-warning mb-2">${prod.category}</span>
                    <p class="card-text">Price : &#8377; <i>${prod.price}</i></p>
                    <div class="d-flex gap-2 mb-2">
                        <button class="btn btn-success" onclick="EditProduct('${prod.id}')">Edit</button>
                        <button class="btn btn-danger" onclick="deleteProd('${prod.id}')">Delete</button>
                    </div>
                    <button class="btn btn-primary" onclick="addToCart('${prod.id}')">Add To Cart</button>
                </div>
            </div>
        </div>
    `).join("")
}

function EditProduct(ID) {
    const prods = getFromLocal() || []
    const prodForUpdate = prods.find((p) => p.id == ID)
    if (!prodForUpdate) return

    titleElmt.value = prodForUpdate.title
    categoryElmt.value = prodForUpdate.category
    priceElmt.value = prodForUpdate.price
    quantityElmt.value = prodForUpdate.quantity

    editID = ID
    addUpdateBTN.textContent = "Update Product"
}

function AddAndUpdate() {
    const prods = getFromLocal() || []
    if (editID !== null) {
        const index = prods.findIndex((p) => p.id == editID)
        if (index !== -1) {
            prods[index].title = titleElmt.value
            prods[index].category = categoryElmt.value
            prods[index].price = Number(priceElmt.value)
            prods[index].quantity = Number(quantityElmt.value)
            saveToLocal(prods)
            renderProducts()
        }
        editID = null
        addUpdateBTN.textContent = "Add Product"
    } else {
        const newProduct = {
            id: Date.now(),
            title: titleElmt.value,
            category: categoryElmt.value,
            price: Number(priceElmt.value),
            quantity: Number(quantityElmt.value)
        }
        prods.push(newProduct)
        saveToLocal(prods)
        renderProducts()
    }
}

if (addUpdateBTN) {
    addUpdateBTN.addEventListener("click", AddAndUpdate)
}

function deleteProd(ID) {
    const prods = getFromLocal() || []
    const index = prods.findIndex((p) => p.id == ID)
    if (index === -1) return
    prods.splice(index, 1)
    saveToLocal(prods)
    renderProducts()
}

function addToCart(ID) {
    const prodFromLocal = getFromLocal() || []
    const prodIndex = prodFromLocal.findIndex((p) => p.id == ID)
    if (prodIndex === -1) {
        alert("Product not found")
        return
    }
    if (Number(prodFromLocal[prodIndex].quantity) < 1) {
        alert("Product Not Available")
        return
    }

    const cartFrmLocal = getCArtFromLocal() || []
    const cartIndex = cartFrmLocal.findIndex((p) => p.prod_id == ID)
    if (cartIndex === -1) {
        cartFrmLocal.push({
            prod_id: prodFromLocal[prodIndex].id,
            prod_title: prodFromLocal[prodIndex].title,
            prod_price: Number(prodFromLocal[prodIndex].price),
            prod_quantity: 1
        })
    } else {
        cartFrmLocal[cartIndex].prod_quantity += 1
    }

    prodFromLocal[prodIndex].quantity = Number(prodFromLocal[prodIndex].quantity) - 1
    saveToLocal(prodFromLocal)
    saveCartToLocal(cartFrmLocal)
    renderProducts()
    document.querySelector("#cartLength").textContent = cartFrmLocal.length
}

function decreaseQty(index) {
    const cartFrmLocal = getCArtFromLocal() || []
    const prods = getFromLocal() || []
    const item = cartFrmLocal[index]
    if (!item) return

    const prodIndex = prods.findIndex((p) => p.id == item.prod_id)
    if (prodIndex !== -1) {
        prods[prodIndex].quantity = Number(prods[prodIndex].quantity) + 1
    }

    item.prod_quantity -= 1
    if (item.prod_quantity <= 0) {
        cartFrmLocal.splice(index, 1)
    }

    saveToLocal(prods)
    saveCartToLocal(cartFrmLocal)
    document.querySelector("#cartLength").textContent = cartFrmLocal.length
    renderCart()
}

function increaseQty(index) {
    const cartFrmLocal = getCArtFromLocal() || []
    const prods = getFromLocal() || []
    const item = cartFrmLocal[index]
    if (!item) return

    const prodIndex = prods.findIndex((p) => p.id == item.prod_id)
    if (prodIndex === -1 || Number(prods[prodIndex].quantity) < 1) {
        alert("Product Not Available")
        return
    }

    item.prod_quantity += 1
    prods[prodIndex].quantity = Number(prods[prodIndex].quantity) - 1

    saveToLocal(prods)
    saveCartToLocal(cartFrmLocal)
    document.querySelector("#cartLength").textContent = cartFrmLocal.length
    renderCart()
}

function removeCartItem(index) {
    const cartFrmLocal = getCArtFromLocal() || []
    const prods = getFromLocal() || []
    const item = cartFrmLocal[index]
    if (!item) return

    const prodIndex = prods.findIndex((p) => p.id == item.prod_id)
    if (prodIndex !== -1) {
        prods[prodIndex].quantity = Number(prods[prodIndex].quantity) + Number(item.prod_quantity)
    }

    cartFrmLocal.splice(index, 1)
    saveToLocal(prods)
    saveCartToLocal(cartFrmLocal)
    document.querySelector("#cartLength").textContent = cartFrmLocal.length
    renderCart()
}

function renderCart() {
    const cartFrmLocal = getCArtFromLocal() || []
    cartRenderElmt.innerHTML = cartFrmLocal.map((p, i) => `
        <tr>
            <th scope="col">${i + 1}</th>
            <th scope="col">${p.prod_title}</th>
            <th scope="col">${p.prod_price}</th>
            <th scope="col">
                <button class="btn btn-sm btn-warning" onclick="decreaseQty(${i})">-</button>
                <span class="mx-1">${p.prod_quantity}</span>
                <button class="btn btn-sm btn-success" onclick="increaseQty(${i})">+</button>
            </th>
            <th scope="col">${Number(p.prod_quantity) * Number(p.prod_price)}</th>
            <th scope="col">
                <button class="btn btn-sm btn-danger" onclick="removeCartItem(${i})">Remove</button>
            </th>
        </tr>
    `).join("")

    const amtOfAllProducts = cartFrmLocal.reduce((s, p) => s + Number(p.prod_price) * Number(p.prod_quantity), 0)
    const discountedPrice = (amtOfAllProducts * discount) / 100
    const afterDiscount = amtOfAllProducts - discountedPrice
    const appliedShipping = cartFrmLocal.length > 0 ? shipping_charges : 0
    const TotalAmount = afterDiscount + appliedShipping

    amtDetailsElmt.className = "card p-3 text-light border border-secondary"
    amtDetailsElmt.style.backgroundColor = "#2b323b"
    amtDetailsElmt.innerHTML = `
        <div>
            <p class="mb-1">Amount Of All Products : &#8377; <strong>${amtOfAllProducts}</strong></p>
            <p class="mb-1" style="color: #ffe082;">Discount (${discount}%) : -&#8377; <strong>${discountedPrice}</strong></p>
            <p class="mb-1">After Discount : &#8377; <strong>${afterDiscount}</strong></p>
            <p class="mb-2">Shipping Charges : +&#8377; <strong>${appliedShipping}</strong></p>
            <hr class="border-secondary" />
            <p class="mb-0 fw-bold text-info">Total Amount : &#8377; <strong>${TotalAmount}</strong></p>
        </div>
    `
}

window.addEventListener("DOMContentLoaded", () => {
    let prods = getFromLocal()
    if (!prods) {
        saveToLocal()
    }
    if (renderProductsElmt) {
        renderProducts()
    }

    let cartFrmLocal = getCArtFromLocal()
    if (!cartFrmLocal) {
        saveCartToLocal()
        cartFrmLocal = []
    }
    document.querySelector("#cartLength").textContent = cartFrmLocal.length

    if (cartRenderElmt) {
        renderCart()
    }
})