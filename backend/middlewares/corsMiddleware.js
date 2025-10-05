const cors = require("cors");
const coroptions={
  origin: "http://localhost:3000", 
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true, 
}

const coreMiddleware = cors(coroptions);


module.exports = coreMiddleware;