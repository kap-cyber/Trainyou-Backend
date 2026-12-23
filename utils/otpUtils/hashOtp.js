const bcrypt = require("bcryptjs");

const hashOtp = async (otp) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(otp, salt);
};

module.exports = hashOtp;