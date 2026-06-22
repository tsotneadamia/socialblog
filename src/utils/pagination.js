/**
 * Parses page/limit from query string and returns Sequelize-compatible
 * offset/limit values plus pagination metadata.
 *
 * @param {object} query - Express req.query
 * @returns {{ limit: number, offset: number, page: number }}
 */
const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const offset = (page - 1) * limit;
  return { limit, offset, page };
};

/**
 * Builds pagination metadata to include in API responses.
 *
 * @param {number} total - Total number of records.
 * @param {number} page  - Current page.
 * @param {number} limit - Items per page.
 * @returns {object}
 */
const getPaginationMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

module.exports = { getPagination, getPaginationMeta };
