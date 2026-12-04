// Create orders with customer references
db.orders.insertMany([
  {
    customerId: ObjectId("6b030b088e041b931f676294"),
    items: [
      { productName: "Wireless Mouse", quantity: 2, price: 45.99 }
    ],
    totalAmount: 91.98,
    status: "completed"
  },
  {
    customerId: ObjectId("6b030b088e041b931f676294"),
    items: [
      { productName: "Mechanical Keyboard", quantity: 1, price: 120 }
    ],
    totalAmount: 120,
    status: "pending"
  },
  {
    customerId: ObjectId("6b030b088e041b931f676295"),
    items: [
      { productName: "Office Chair", quantity: 1, price: 250 }
    ],
    totalAmount: 250,
    status: "completed"
  }
]);