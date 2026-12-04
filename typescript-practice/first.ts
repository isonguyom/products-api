let username: string = "Martin";
let age = 30;
let isActive: boolean = true;

age = 35;

let productId: number | string;

productId = 101;
productId = "PROD-101";


function calculateTotal(price: number, quantity: number): number {
  return price * quantity;
}

console.log(username);
console.log(age);
console.log(isActive);
console.log(calculateTotal(500, 3));