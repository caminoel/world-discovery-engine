import { estimate, compare } from './round-two.mjs'
import { pairedReview } from './paired-review.mjs'
import { holdout } from './holdout.mjs'

const action = process.argv[2]
if (process.argv.length !== 3 || !['plan', 'rehearse'].includes(action))
  throw Error('Use plan or rehearse only')
if (action === 'plan') console.log(JSON.stringify(estimate(), null, 2))
else {
  let calls = 0
  const run = await compare({
    store: { stopped: () => false, reserve() {}, record() {} },
    async respond({ model }) {
      // Exercise every slot with abstentions. Do not invent trial questions or preferences.
      const text =
        calls++ < 3 ? JSON.stringify({ choose: holdout.slice(0, 3).map((p) => p.detail.id) }) : 'SKIP'
      return {
        model,
        status: 'completed',
        usage: { input_tokens: 1, output_tokens: 1 },
        output: [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text }] }],
      }
    },
  })
  const { survey } = pairedReview(run)
  console.log(
    JSON.stringify({
      offline: true,
      simulated: calls,
      rounds: survey.rounds.length,
      requestsSent: 0,
      charged: 0,
    }),
  )
}
