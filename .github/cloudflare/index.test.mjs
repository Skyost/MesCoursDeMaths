import assert from 'node:assert/strict'
import { test } from 'node:test'
import worker, { isPreview } from './index.mjs'

const workflow = '/.github/workflows/preview.yml@refs/heads/refonte-v2'
const site = {
  repository: 'Skyost/MesCoursDeMaths',
  repository_id: '496801751',
  repository_owner_id: '3882599',
  ref: 'refs/heads/refonte-v2',
  event_name: 'push',
  workflow_ref: 'Skyost/MesCoursDeMaths' + workflow
}
const courses = {
  ...site,
  repository: 'Skyost/Cours-HD',
  repository_id: '498923167',
  workflow_ref: 'Skyost/Cours-HD' + workflow,
  job_workflow_ref: site.workflow_ref
}

test('only the two preview workflows on the redesign branch may deploy', () => {
  for (const payload of [site, courses]) {
    assert.ok(isPreview(payload))
    for (const claim of Object.keys(payload)) {
      assert.equal(isPreview({ ...payload, [claim]: 'other' }), false, claim)
    }
  }
  assert.equal(isPreview({ ...courses, job_workflow_ref: undefined }), false)
})

test('anonymous or invalid requests cannot trigger the deploy hook', async () => {
  const url = 'https://example.com/'
  assert.equal((await worker.fetch(new Request(url))).status, 404)
  for (const headers of [{}, { Authorization: 'Bearer invalid' }]) {
    assert.equal((await worker.fetch(new Request(url, { method: 'POST', headers }))).status, 401)
  }
})
