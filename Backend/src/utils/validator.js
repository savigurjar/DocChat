const validator = require("validator");

const validateRegister = (data) => {
  const { firstName, emailId, password } = data;

  if (!firstName || !emailId || !password) throw new Error("Some field is missing");
  if (firstName.trim().length < 2) throw new Error("First name is too short");
  if (!validator.isEmail(emailId)) throw new Error("Invalid email");
  if (!validator.isStrongPassword(password)) throw new Error("Password is not strong enough");
};

module.exports = { validateRegister };
