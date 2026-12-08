import { PartySteps } from '#enums/party_steps'
import Team from '#models/team'
import type User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Auth middleware is used authenticate HTTP requests and deny
 * access to unauthenticated users.
 */
export default class PartyMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const party = ctx.party
    const user = ctx.user

    if (!party.teamUuid || party.step !== PartySteps.PLAY) {
      return ctx.response.status(403).json({
        code: 'TEAM_PARTY_NOT DEFINED',
        message: 'You are not allowed to use this method',
      })
    }

    const currentTeam = await Team.query()
      .where('uuid', party.teamUuid)
      .preload('users')
      .firstOrFail()

    const existsUserInTeam = currentTeam.users.find((u: User) => u.id === user.id)

    if (!existsUserInTeam) {
      return ctx.response.status(403).json({
        code: 'TEAM_PARTY_ACCESS_DENIED',
        message: "It's not your turn",
      })
    }

    return next()
  }
}
