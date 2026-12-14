const { sqliteTable, text, primaryKey } = require('drizzle-orm/sqlite-core')
const scoped = () => ({ owner: text('owner').notNull(), topic: text('topic').notNull() })
const key = (t) => [primaryKey({ columns: [t.owner, t.topic] })]
module.exports = {
  issues: sqliteTable('issues', { day: text('day').primaryKey(), payload: text('payload').notNull() }),
  favorites: sqliteTable('favorites', scoped(), key),
  books: sqliteTable(
    'books',
    { ...scoped(), version: text('version').notNull(), history: text('history').notNull() },
    key,
  ),
  preferences: sqliteTable('preferences', {
    owner: text('owner').primaryKey(),
    lenses: text('lenses').notNull(),
  }),
  delivery: sqliteTable('delivery', { setting: text('setting').primaryKey(), mode: text('mode').notNull() }),
}
