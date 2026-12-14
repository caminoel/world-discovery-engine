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

// Keep the original sequence numbers. Research decisions and editorial packages refer to them.
const { integer, index, check } = require('drizzle-orm/sqlite-core')
const { sql } = require('drizzle-orm')
const base = () => ({
  seq: integer('seq').primaryKey({ autoIncrement: true }),
  owner: text('owner').notNull(),
})
const clock = (name) =>
  text(name)
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`)
const runs = (kind) =>
  sqliteTable(
    kind + '_runs',
    {
      ...base(),
      created: clock('created'),
      snapshot: text('snapshot').notNull(),
    },
    (t) => [
      index(kind + '_by_owner').on(t.owner, t.seq),
      check(kind + '_snapshot', sql`json_valid(snapshot)`),
    ],
  )
Object.assign(module.exports, {
  curiosity: runs('curiosity'),
  experience: runs('experience'),
  events: sqliteTable(
    'notebook_events',
    {
      ...base(),
      lead: text('lead').notNull(),
      action: text('action').notNull(),
      active: integer('active').notNull(),
      saved: integer('saved').notNull(),
      actions: text('actions').notNull(),
      occurred: clock('occurred'),
    },
    (t) => [
      index('notebook_by_owner').on(t.owner, t.lead, t.seq),
      check(
        'event_state',
        sql`active IN (0,1) AND saved IN (0,1) AND json_valid(actions) AND json_type(actions)='array'`,
      ),
    ],
  ),
  research: sqliteTable(
    'research_revisions',
    {
      ...base(),
      lead: text('lead').notNull(),
      created: clock('created'),
      action: text('action').notNull(),
      reason: text('reason').notNull(),
      policy: integer('policy').notNull(),
      draft: text('draft').notNull(),
      review: text('review'),
    },
    (t) => [
      index('research_by_owner').on(t.owner, t.lead, t.seq),
      check(
        'research_state',
        sql`action IN ('draft','review','reopen','flag') AND json_valid(draft) AND (review IS NULL OR json_valid(review))`,
      ),
    ],
  ),
  editorial: sqliteTable(
    'editorial_revisions',
    {
      ...base(),
      lead: text('lead').notNull(),
      brand: text('brand').notNull(),
      story: text('story').notNull(),
      revision: integer('revision').notNull(),
      research: integer('research').notNull(),
      assignment: integer('assignment').notNull(),
      created: text('created').notNull(),
      draft: text('draft').notNull(),
      decision: text('decision'),
      previous: text('previous'),
      package_id: text('package_id'),
      snapshot: text('snapshot'),
      digest: text('digest'),
    },
    (t) => [
      index('editorial_by_owner').on(t.owner, t.lead, t.brand, t.seq),
      check('valid_draft', sql`json_valid(draft)`),
      check(
        'package_state',
        sql`(decision IS NULL AND package_id IS NULL AND snapshot IS NULL AND digest IS NULL)
 OR (decision IS NOT NULL AND json_valid(decision) AND package_id IS NOT NULL AND snapshot IS NOT NULL AND json_valid(snapshot) AND digest IS NOT NULL)`,
      ),
    ],
  ),
})

// Bind the approved copy to the verified Site visitor. No Cloudflare identity is stored.
module.exports.receipt = sqliteTable('discovery_copy', {
  slot: text('slot').primaryKey(),
  recipient: text('recipient').notNull(),
  visitor: text('visitor'),
})

// Separate explicit reader signals from private research and the public follow-up queue.
module.exports.study = sqliteTable(
  'reading_study',
  {
    ...scoped(),
    version: text('version').notNull(),
    question: text('question').notNull(),
    notes: text('notes').notNull(),
  },
  key,
)
module.exports.signals = sqliteTable(
  'reading_signals',
  {
    ...scoped(),
    kind: text('kind').notNull(),
    theme: text('theme').notNull(),
  },
  key,
)
module.exports.mode = sqliteTable('reading_mode', {
  owner: text('owner').primaryKey(),
  mode: text('mode').notNull(),
})
module.exports.queue = sqliteTable(
  'reading_queue',
  {
    ...scoped(),
    result: text('result'),
  },
  key,
)

// Monthly editorial ideas are independent of the publication calendar.
module.exports.outlines = sqliteTable(
  'editorial_outlines',
  {
    owner: text('owner').notNull(),
    month: text('month').notNull(),
    brand: text('brand').notNull(),
    channel: text('channel').notNull(),
    version: text('version').notNull(),
    picks: text('picks').notNull(),
  },
  (t) => [primaryKey({ columns: [t.owner, t.month, t.brand, t.channel] })],
)
module.exports.sourceVisits = sqliteTable(
  'source_visits',
  { ...scoped(), checked: text('checked').notNull(), fingerprint: text('fingerprint').notNull() },
  key,
)

// Only an explicit reader request allows the morning writer to read a public article.
module.exports.postRequests = sqliteTable(
  'post_requests',
  { ...scoped(), ticket: text('ticket').notNull().unique(), result: text('result') },
  key,
)
