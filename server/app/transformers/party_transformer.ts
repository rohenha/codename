import type Party from '#models/party'
import type User from '#models/user'
import { themesMap } from '#themes/themes'
import { BaseTransformer } from '@adonisjs/core/transformers'
import UserTransformer from '#transformers/user_transformer'
import TeamTransformer from './team_transformer.ts'
import type Team from '#models/team'

export default class PartyTransformer extends BaseTransformer<Party> {
  transformLight() {
    return {
      ...this.pick(this.resource, ['uuid', 'name']),
      themes: this.resource.themesList?.map((theme: string) => themesMap[theme]),
    }
    // return {
    //   uuid: party.uuid,
    //   name: party.name,
    //   themes: party.themesList?.map((theme: string) => themesMap[theme]),
    // }
  }

  toObject() {
    const preloadedAdmin = this.resource.$preloaded.admin
    const preloadedTeams = this.resource.$preloaded.teams

    return {
      ...this.pick(this.resource, [
        'uuid',
        'name',
        'adminId',
        'createdAt',
        'updatedAt',
        'users',
        'step',
        'roundNumber',
      ]),
      themes: this.resource.themesList?.map((theme: string) => themesMap[theme]),
      admin:
        preloadedAdmin && !Array.isArray(preloadedAdmin)
          ? new UserTransformer(preloadedAdmin as User).transformLight()
          : null,
      teams:
        preloadedTeams && Array.isArray(preloadedTeams)
          ? (preloadedTeams as Team[]).map((team) => new TeamTransformer(team).toObject())
          : [],
    }
  }
}
