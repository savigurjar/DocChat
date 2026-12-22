const { authenticate, sendAuthError } = require("./authCore");

const userMidd = async (req, res, next) => {
  let user;
  try {
    user = await authenticate(req);
  } catch (err) {
    return sendAuthError(res, err);
  }

  req.result = user;
  next();
};

module.exports = userMidd;
