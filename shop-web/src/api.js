let token = null
export const setToken = t => { token = t }

export async function api(url, options = {}) {
  const headers = { 'X-Requested-With': 'XMLHttpRequest', ...options.headers }
  if (token) headers.Authorization = 'Basic ' + token
  const res = await fetch(url, { ...options, headers })
  if (!res.ok) throw new Error('La demande a échoué (' + res.status + '). Vérifiez vos informations.')
  return res
}
export const get = async url => (await api(url)).json()
export const post = (url, data) =>
  api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
