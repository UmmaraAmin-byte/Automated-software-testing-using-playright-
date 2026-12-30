import path from 'node:path'

import type { Role } from './api-client'

/** Where the saved signed-in browser state of each role is kept (git-ignored). */
export const authFile = (role: Role) => path.join(__dirname, '..', '.auth', `${role}.json`)
