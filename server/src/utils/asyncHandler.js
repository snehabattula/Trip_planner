/** Express 5 forwards rejected async handlers to error middleware automatically; this wrapper just makes that explicit and keeps route files free of try/catch boilerplate. */
function asyncHandler(handler) {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

module.exports = { asyncHandler };
