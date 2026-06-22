'use strict';

const now = new Date();

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('posts', [
      {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        title: 'Getting Started with Node.js',
        slug: 'getting-started-with-nodejs',
        body: 'Node.js is a JavaScript runtime built on Chrome\'s V8 engine...',
        summary: 'A beginner-friendly introduction to Node.js.',
        status: 'published',
        authorId: '22222222-2222-2222-2222-222222222222',
        likesCount: 0,
        commentsCount: 0,
        viewsCount: 0,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        title: 'PostgreSQL Tips and Tricks',
        slug: 'postgresql-tips-and-tricks',
        body: 'PostgreSQL is a powerful, open-source relational database...',
        summary: 'Practical tips for working with PostgreSQL.',
        status: 'published',
        authorId: '33333333-3333-3333-3333-333333333333',
        likesCount: 0,
        commentsCount: 0,
        viewsCount: 0,
        publishedAt: now,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('posts', {
      id: ['aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'],
    });
  },
};
