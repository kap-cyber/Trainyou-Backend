const crypto = require("crypto");

const generateResetToken = () => {
  return crypto.randomBytes(32).toString("hex");
};
const generateHashedToken = (resetToken) => {
   return crypto.createHash("sha256").update(resetToken).digest("hex");
}
module.exports={generateResetToken,generateHashedToken};
