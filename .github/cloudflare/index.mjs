import { createRemoteJWKSet, jwtVerify } from 'jose'

const issuer = 'https://token.actions.githubusercontent.com'
const keys = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks`))
const audience = 'https://mes-cours-de-maths-v2-deploy.skyost.workers.dev'
const site = 'Skyost/MesCoursDeMaths'
const courses = 'Skyost/Cours-HD'
const workflow = '/.github/workflows/preview.yml@refs/heads/refonte-v2'

// Both repositories call the same workflow. Only its final job requests an ID token.
export function isPreview(payload) {
  const repository = payload.repository
  const allowed = (repository === site && payload.repository_id === '496801751')
    || (repository === courses && payload.repository_id === '498923167')
  return allowed && payload.repository_owner_id === '3882599'
    && payload.event_name === 'push'
    && payload.ref === 'refs/heads/refonte-v2'
    && payload.workflow_ref === repository + workflow
    && (payload.job_workflow_ref ?? payload.workflow_ref) === site + workflow
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/') {
      return new Response(null, { status: 404 })
    }
    const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/)?.[1]
    if (!token) {
      return new Response(null, { status: 401 })
    }
    try {
      const { payload } = await jwtVerify(token, keys, {
        issuer, audience, algorithms: ['RS256'], maxTokenAge: '2m', requiredClaims: ['exp']
      })
      if (!isPreview(payload)) {
        return new Response(null, { status: 403 })
      }
    }
    catch {
      return new Response(null, { status: 401 })
    }

    // Only the branch configured in Pages can be deployed. Never forward the token.
    const response = await fetch(env.DEPLOY_HOOK, { method: 'POST' })
    return new Response(null, { status: response.ok ? 202 : 502 })
  }
}
