const o = {
  customerName: "Railway",
  customerPhone: "119",
  street: "St",
  number: "1",
  neighborhood: "C",
  paymentMethod: "cash",
  items: [{id: "1", name: "S", price: 30, quantity: 1}],
  subtotal: 30,
  deliveryFee: 5,
  total: 35
};

fetch("http://localhost:3001/api/orders/", {
  method: "POST",
  headers: {"Content-Type": "application/json"},
  body: JSON.stringify(o)
})
  .then(r => r.json())
  .then(d => console.log(d.id ? "✅ ORDER CREATED: " + d.id : "❌ ERROR: " + d.error))
  .catch(e => console.log("❌ FAILED:", e.message));
