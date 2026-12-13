import { proposal } from './rehearsal.mjs'
if (process.argv.length !== 2) throw Error('Offline estimate only')
const { body, plan } = proposal()
console.log({ model: body.model, ...plan, sent: 0 })
