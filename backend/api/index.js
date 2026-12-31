let cachedHandler = null;

module.exports = async function handler(req, res) {
  try {
    if (!cachedHandler) {
      cachedHandler = require('../dist/serverless').default;
    }
    return await cachedHandler(req, res);
  } catch (err) {
    console.error('Oshunno API fatal load error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: 'FUNCTION_LOAD_ERROR',
          node: process.version,
          message: err && err.message ? err.message : String(err),
          code: err && err.code ? err.code : undefined,
        })
      );
    }
  }
};
