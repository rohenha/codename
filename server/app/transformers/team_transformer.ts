import type Team from '#models/team'
import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'
import UserTransformer from '#transformers/user_transformer'

export default class TeamTransformer extends BaseTransformer<Team> {
  toObject() {
    const preloadedUsers = this.resource.$preloaded.users

    return {
      ...this.pick(this.resource, ['uuid', 'name', 'points', 'color', 'leaderId']),
      users:
        preloadedUsers && !Array.isArray(preloadedUsers)
          ? new UserTransformer(preloadedUsers as User).transformLight()
          : (preloadedUsers as User[]).map((user) => new UserTransformer(user).transformLight()),
    }
  }
}
