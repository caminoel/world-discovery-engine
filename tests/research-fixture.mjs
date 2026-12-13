// Opaque test tokens only. Never ship these records in the application.
import { emptyCase, emptyReview, claimTemplate, sourceTemplate, evidenceTemplate } from '../src/research.ts'

export function fixture() {
  const draft = {
    ...emptyCase,
    question: 'TEST-Q',
    scope: 'TEST-SCOPE',
    real: true,
    summary: 'TEST-SUMMARY',
    sources: ['a', 'b'].map((id) => ({
      ...sourceTemplate,
      id,
      title: 'TEST-' + id,
      author: 'TEST-AUTHOR',
      publisher: 'TEST-PUBLISHER',
      issued: 'TEST-EDITION',
      language: 'th',
      reference: 'https://' + id + '.invalid/test',
      origin: 'TEST-ORIGIN-' + id,
      kind: 'original',
      accessed: '2020-01-01',
      rights: 'TEST-RIGHTS',
      credit: 'TEST-CREDIT',
    })),
    claims: [
      {
        ...claimTemplate,
        id: 'test',
        text: 'TEST-CLAIM',
        scope: 'TEST-SCOPE',
        evidence: ['a', 'b'].map((source) => ({
          ...evidenceTemplate,
          id: 'test-' + source,
          source,
          locator: 'TEST-LOCATOR',
          note: 'TEST-NOTE',
          relevance: 'TEST-RELEVANCE',
          stance: 'supports',
          rating: 'reliable',
          rationale: 'TEST-REASON',
        })),
      },
    ],
  }
  const review = {
    ...emptyReview,
    confirmed: ['test'],
    independent: true,
    reviewer: 'TEST-REVIEWER',
    method: 'TEST-METHOD',
    limits: 'TEST-LIMITS',
    rights: true,
    attribution: true,
  }
  return { draft, review }
}
