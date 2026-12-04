import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import type { ManyToMany } from '@adonisjs/lucid/types/relations'
import { column, computed, manyToMany } from '@adonisjs/lucid/orm'
import Party from '#models/party'
import Team from './team.ts'
import { Colors } from '#enums/colors'

export default class User extends compose(
  UserSchema,
  withAuthFinder(hash, {
    uids: ['username'],
    passwordColumnName: 'password',
  })
) {
  static $computed = ['initials']

  @column()
  declare username: string

  @column()
  declare color: Colors

  @manyToMany(() => Party, {
    pivotTable: 'party_members',
    localKey: 'id',
    relatedKey: 'uuid',
    pivotForeignKey: 'user_id',
    pivotRelatedForeignKey: 'party_uuid',
  })
  declare parties: ManyToMany<typeof Party>

  @manyToMany(() => Team, {
    pivotTable: 'team_members',
    localKey: 'id',
    relatedKey: 'uuid',
    pivotForeignKey: 'user_id',
    pivotRelatedForeignKey: 'team_uuid',
    onQuery: (query) => query.orderBy('name', 'desc'),
  })
  declare teams: ManyToMany<typeof Team>

  /**
   * Retourne l'équipe de l'utilisateur dans la partie donnée.
   * Retourne null si l'utilisateur n'est dans aucune équipe de cette partie
   * (il doit patienter son tour).
   */
  async teamInParty(partyUuid: string): Promise<Team | null> {
    return await Team.query()
      .where('partyUuid', partyUuid)
      .whereHas('users', (usersQuery) => {
        usersQuery.where('id', this.id)
      })
      .first()
  }

  // initials() {
  //   return this.username.slice(0, 2).toUpperCase()
  // }

  @computed()
  get initials() {
    return this.username.slice(0, 2).toUpperCase()
  }
}
