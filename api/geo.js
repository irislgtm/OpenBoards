/* Returns only the visitor's country and region code (from Vercel's edge). No IP address is read or stored. */
module.exports = function (req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    c: req.headers["x-vercel-ip-country"] || "",
    r: req.headers["x-vercel-ip-country-region"] || ""
  });
};
