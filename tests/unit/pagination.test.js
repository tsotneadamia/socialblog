const { getPagination, getPaginationMeta } = require('../../src/utils/pagination');

describe('getPagination', () => {
  it('defaults to page 1 and limit 10', () => {
    expect(getPagination({})).toEqual({ page: 1, limit: 10, offset: 0 });
  });

  it('parses page and limit from query', () => {
    expect(getPagination({ page: '2', limit: '5' })).toEqual({ page: 2, limit: 5, offset: 5 });
  });

  it('clamps limit to a maximum of 100', () => {
    const result = getPagination({ limit: '999' });
    expect(result.limit).toBe(100);
  });

  it('treats negative page as page 1', () => {
    expect(getPagination({ page: '-3' }).page).toBe(1);
  });
});

describe('getPaginationMeta', () => {
  it('calculates totalPages correctly', () => {
    const meta = getPaginationMeta(25, 1, 10);
    expect(meta.totalPages).toBe(3);
    expect(meta.hasNextPage).toBe(true);
    expect(meta.hasPrevPage).toBe(false);
  });

  it('sets hasPrevPage when past first page', () => {
    const meta = getPaginationMeta(25, 2, 10);
    expect(meta.hasPrevPage).toBe(true);
  });

  it('sets hasNextPage false on last page', () => {
    const meta = getPaginationMeta(20, 2, 10);
    expect(meta.hasNextPage).toBe(false);
  });
});
