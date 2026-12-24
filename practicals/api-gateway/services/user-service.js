
const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    service: "User Service",
    message: "Users retrieved successfully",
    users: [
      { id: 1, name: "Alice" },
      { id: 2, name: "Bob" },
    ],
  });
});

app.listen(3001, () => {
  console.log("User Service listening on port 3001");
});
