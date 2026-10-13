const jwt = require("jsonwebtoken");
const token = jwt.sign(
  { id: "dummy", email: "ragilkurniawan174@gmail.com", role: "ADMIN" },
  "pega_s...prod",
  { expiresIn: "1d" }
);
console.log(token);
