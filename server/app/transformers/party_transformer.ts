import type Party from '#models/party'
import type User from '#models/user'
import { themesMap } from '#themes/themes'
import { BaseTransformer } from '@adonisjs/core/transformers'
import UserTransformer from '#transformers/user_transformer'
import TeamTransformer from './team_transformer.ts'
import type Team from '#models/team'
import encryption from '@adonisjs/core/services/encryption'

export default class PartyTransformer extends BaseTransformer<Party> {
  transformLight() {
    return {
      ...this.pick(this.resource, ['uuid', 'name']),
      themes: this.resource.themes?.map((theme: string) => themesMap[theme]),
    }
  }

  toObject(isLeader: boolean = false) {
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
        'words',
        'answers',
        'wordsSelected',
      ]),
      wordsToDiscover: isLeader ? this.resource.wordsToDiscover : {},
      password: '',
      themes: this.resource.themes?.map((theme: string) => themesMap[theme]),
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

  async toObjectAdmin(isLeader: boolean = false) {
    const data = this.toObject(isLeader)

    const decryptedPassword = (await encryption.decrypt(this.resource.password)) as string

    data.password = decryptedPassword

    return data
  }
}
