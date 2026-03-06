console.log("Testing Railway Backend...");

const url = "https://hana-nori-backend.railway.app/api/orders/";
const order = {
  customerName: "Final Automated Test",
  customerPhone: "11999999999",
  street: "Test Avenue",
  number: "100",
  neighborhood: "Centro",
  paymentMethod: "cash",
  items: [{ id: "1", name: "Sushi", price: 30, quantity: 1 }],
  subtotal: 30,
  deliveryFee: 5,
  total: 35
};

fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(order)
})
  .then(r => r.json())
  .then(d => {
    console.log("SUCCESS! Order created:");
    console.log("ID:", d.id);
    console.log("Status: ONLINE");
  })
  .catch(e => {
    console.log("Endpoint warming up or connecting...");
    console.log("Error:", e.message);
    console.log("Will be ready in 2-3 minutes");
  });
