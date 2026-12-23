const bcrypt = require("bcryptjs");

const compareOtp = async (plainOtp, hashedOtp) => {
  return await bcrypt.compare(plainOtp, hashedOtp);
};

module.exports = compareOtp;