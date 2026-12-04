import { randomInt, randomUUID } from 'node:crypto'
import {
  beforeCreate,
  beforeSave,
  belongsTo,
  column,
  hasMany,
  manyToMany,
} from '@adonisjs/lucid/orm'
import type { BelongsTo, ManyToMany, HasMany } from '@adonisjs/lucid/types/relations'

import User from '#models/user'
import encryption from '@adonisjs/core/services/encryption'
import { PartySteps } from '#enums/party_steps'
import Team from '#models/team'
import { PartySchema } from '#database/schema'
import { themes } from '#themes/themes'
import { type Theme } from '#themes/theme.model'
import { WordsToDiscover } from '#types/models'

const PARTY_PASSWORD_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
const PARTY_PASSWORD_LENGTH = 8

export default class Party extends PartySchema {
  static generatePartyPassword(length = PARTY_PASSWORD_LENGTH) {
    let password = ''

    for (let i = 0; i < length; i++) {
      password += PARTY_PASSWORD_CHARSET[randomInt(PARTY_PASSWORD_CHARSET.length)]
    }

    return password
  }

  @beforeCreate()
  static assignUuid(party: Party) {
    party.uuid = randomUUID()
  }

  @beforeCreate()
  static assignPassword(party: Party) {
    party.password = Party.generatePartyPassword()
  }

  @beforeSave()
  static async encryptPassword(party: Party) {
    if (party.$dirty.password) {
      party.password = await encryption.encrypt(party.password)
    }
  }

  @manyToMany(() => User, {
    pivotTable: 'party_members',
    localKey: 'uuid',
    relatedKey: 'id',
    pivotForeignKey: 'party_uuid',
    pivotRelatedForeignKey: 'user_id',
    onQuery: (query) => query.orderBy('username', 'desc'),
  })
  declare users: ManyToMany<typeof User>

  @belongsTo(() => User, {
    foreignKey: 'adminId',
  })
  declare admin: BelongsTo<typeof User>

  @column()
  declare step: PartySteps

  // @column({ columnName: 'round_number' })
  // declare roundNumber: number

  @hasMany(() => Team, {
    foreignKey: 'partyUuid',
    localKey: 'uuid',
  })
  declare teams: HasMany<typeof Team>

  // @column({ columnName: 'team_uuid' })
  // declare teamUuid: string | null

  @belongsTo(() => Team, {
    foreignKey: 'teamUuid',
  })
  declare teamTurn: BelongsTo<typeof Team>

  getWordsSelection(): string[] {
    // const fromThemes = ['cinema', 'sport', 'history']
    const fromThemes = this.themes
    const wordsNbr = 25
    const themesWords = themes.reduce((acc: string[], theme: Theme) => {
      if (fromThemes.includes(theme.id)) {
        acc = [...acc, ...theme.words]
      }
      return acc
    }, [])
    const filteredWords = themesWords.sort(() => Math.random() - 0.5).slice(0, wordsNbr)
    return filteredWords
  }

  getWordsToDiscover() {}

  selectWords(words: string[], total: number) {
    const selection: string[] = []
    while (selection.length < total) {
      const wordIndex = Math.round(Math.random() * (words.length - 1))
      selection.push(words[wordIndex])
      words.splice(wordIndex, 1)
    }

    return {
      selection,
      words,
    }
  }

  getAnswersFormat() {
    const teams = this.teams

    const structure: Record<string, string[]> = {}

    teams.forEach((team) => {
      structure[team.uuid] = []
    })

    return structure
  }

  initRound() {
    const teams = this.teams
    const words = this.getWordsSelection()
    let wordsToSearch = [...words]
    const wordsNbr = 5
    const { selection: selectionToExclude } = this.selectWords(wordsToSearch, 2)
    const toDiscover: WordsToDiscover = {
      exclude: selectionToExclude,
    }

    teams.forEach((team) => {
      const { selection: selectionToInclude } = this.selectWords(wordsToSearch, wordsNbr)
      toDiscover[team.uuid] = selectionToInclude
    })

    const answers = this.getAnswersFormat()

    return {
      words,
      toDiscover,
      answers: answers,
    }
  }

  async userTurn(userId: number) {
    const teams = this.teams
    const teamUuid = this.teamUuid
    const currentTeam = teams.find((team) => team.uuid === teamUuid)
    if (!currentTeam) {
      return false
    }

    return currentTeam.users.find((u: User) => u.id === userId) !== undefined
  }

  isUserLeader(userId: number) {
    const leaders: number[] = []
    const teams = this.teams
    if (teams.length > 0) {
      teams.forEach((team) => {
        if (team.leaderId) {
          leaders.push(team.leaderId)
        }
      })
    }
    return leaders.includes(userId)
  }
}
