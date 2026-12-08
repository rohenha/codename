import type { HttpContext } from '@adonisjs/core/http'
import Party from '#models/party'
import {
  createPartyValidator,
  addUserPartyValidator,
  removeUserPartyValidator,
  updateWordValidator,
} from '#validators/party'
import PartyTransformer from '#transformers/party_transformer'
import encryption from '@adonisjs/core/services/encryption'
import transmit from '@adonisjs/transmit/services/main'
import { SseParty } from '#enums/sse'
import { shuffle } from 'shuffly'
import { PartySteps } from '#enums/party_steps'
import Team from '#models/team'
import TeamTransformer from '#transformers/team_transformer'
import UserTransformer from '#transformers/user_transformer'
import type User from '#models/user'

export default class PartyController {
  async store({ request, auth, serialize, response }: HttpContext) {
    const { name, themes: themesArray } = await request.validateUsing(createPartyValidator)
    const user = await auth.getUserOrFail()
    const party = await Party.create({ name, themes: themesArray, adminId: user.id })
    await party.related('users').attach([user.id])

    await party.load('users')

    const partyResponse = await serialize({
      party: new PartyTransformer(party).toObject(false),
    })

    const decryptedPassword = (await encryption.decrypt(party.password)) as string

    type SerializablePartyResponse = Awaited<ReturnType<typeof serialize>> & {
      data: {
        party: {
          password?: string
        }
      }
    }

    const adminResponse = partyResponse as SerializablePartyResponse
    adminResponse.data.party.password = decryptedPassword
    return response.json(adminResponse)
  }

  async delete({ response, serialize, party }: HttpContext) {
    try {
      await party.delete()

      return serialize({
        message: 'ok',
      })
    } catch (e) {
      return response.status(500).json({
        code: 'PARTY_ACCESS_DENIED',
        message: 'You are not allowed to remove user',
      })
    }
  }

  async show({ serialize, party, user }: HttpContext) {
    await party.load('teams', (teamQuery) => {
      teamQuery.preload('users')
    })

    const isLeader = party.isUserLeader(user.id)
    const userTurn = await party.userTurn(user.id)

    if (party.adminId === user.id) {
      const partyTransformed = await new PartyTransformer(party).toObjectAdmin(isLeader, userTurn)
      return serialize({
        isLeader,
        party: partyTransformed,
      })
    }

    return await serialize({
      isLeader,
      userId: user.id,
      party: new PartyTransformer(party).toObject(isLeader, userTurn),
    })
  }

  async join({ serialize, party }: HttpContext) {
    await party.load('admin')
    return serialize({
      party: new PartyTransformer(party).transformLight(),
    })
  }

  async addUser({ params, serialize, request, response, party, user }: HttpContext) {
    const { password } = await request.validateUsing(addUserPartyValidator)
    const partyId = params.partyId

    await party.load('users')

    const existsUserInParty = party.users.find((partyUser) => user.id === partyUser.id)
    const decryptedPassword = (await encryption.decrypt(party.password)) as string

    if (decryptedPassword !== password) {
      return response.status(403).json({
        code: 'PARTY_ACCESS_DENIED',
        message: 'incorrect password',
      })
    }

    if (existsUserInParty) {
      return response.status(403).json({
        code: 'PARTY_ACCESS_DENIED',
        message: 'User already exists in party',
      })
    }

    await party.related('users').attach([user.id])

    await party.load('users')

    transmit.broadcast(`party/${partyId}`, {
      status: SseParty.USER_ADDED,
      message: `User ${user.username} has been added`,
    })

    return serialize({
      party: new PartyTransformer(party).toObject(false),
    })
  }

  async removeUser({ response, serialize, request, party, user }: HttpContext) {
    const { userId } = await request.validateUsing(removeUserPartyValidator)
    if (party.adminId !== user.id && user.id !== userId) {
      return response.status(500).json({
        code: 'PARTY_ACCESS_DENIED',
        message: 'You are not allowed to remove user',
      })
    }
    try {
      await party.related('users').detach([userId])
      await party.load('users')
      transmit.broadcast(`party/${party.uuid}`, {
        status: SseParty.USER_REMOVED,
        message: `User ${userId} has been removed`,
      })

      return serialize({
        users: party.users.map((partyUser: User) =>
          new UserTransformer(partyUser).transformLight()
        ),
      })
    } catch (e) {
      return response.status(500).json({
        code: 'PARTY_ACCESS_DENIED',
        message: 'Error when trying to detach user',
      })
    }
  }

  async getUsers({ party, serialize }: HttpContext) {
    return serialize({
      users: party.users.map((partyUser: User) => new UserTransformer(partyUser).transformLight()),
    })
  }

  async getStep({ party, serialize }: HttpContext) {
    return serialize({
      step: party.step,
    })
  }

  async getTeams({ serialize, party }: HttpContext) {
    const teams = await Team.query().where('partyUuid', party.uuid).preload('users')
    return serialize({
      step: party.step,
      teams: teams.map((team: Team) => new TeamTransformer(team).toObject()),
    })
  }

  async initParty({ response, party, serialize }: HttpContext) {
    const { users, step } = party
    if (step !== 'draft') {
      return response.status(500).json({
        code: 'PARTY_ALREADY_INITIALIZED',
        message: 'Party already initialized',
      })
    }

    if (users.length < 4) {
      return response.status(500).json({
        code: 'NOT_ENOUGH_PLAYER',
        message: 'You need at least 4 players to start party',
      })
    }
    const teamRed = await Team.create({
      name: 'Team Red',
      partyUuid: party.uuid,
    })
    const teamBlue = await Team.create({
      name: 'Team Blue',
      partyUuid: party.uuid,
    })

    party.step = PartySteps.TEAMS

    await party.save()

    const team1 = Math.round(users.length / 2)

    const usersShuffled = shuffle(users)
    const actions: Promise<void>[] = []
    usersShuffled.forEach((user, index) => {
      if (index < team1) {
        actions.push(teamRed.related('users').attach([user.id]))
      } else {
        actions.push(teamBlue.related('users').attach([user.id]))
      }
    })

    await Promise.all(actions)

    await teamRed.load('users')
    await teamBlue.load('users')

    const teams = [teamRed, teamBlue]

    transmit.broadcast(`party/${party.uuid}`, {
      status: SseParty.TEAMS_READY,
      message: `Teams are ready`,
      step: party.step,
    })

    return serialize({
      status: SseParty.TEAMS_READY,
      message: `Teams are ready`,
      step: party.step,
      teams: teams.map((team: Team) => new TeamTransformer(team).toObject()),
    })
  }

  async startParty({ serialize, party, user }: HttpContext) {
    await party.load('teams')
    const { words, toDiscover, answers } = party.initRound()

    party.step = PartySteps.PLAY
    party.teamUuid = party.teams[0].uuid
    party.words = words
    party.wordsToDiscover = toDiscover
    party.wordsSelected = []
    party.answers = answers
    const promises: (() => Promise<Party | Team>)[] = [party.save]

    party.teams.forEach((team) => {
      const userId = Math.round(Math.random() * (team.users.length - 1))
      team.leaderId = team.users[userId].id
      promises.push(team.save)
    })

    await Promise.all(promises)
    // await party.save()

    const isLeader = party.isUserLeader(user.id)

    transmit.broadcast(`party/${party.uuid}`, {
      status: SseParty.TEAMS_READY,
      message: `Party is ready`,
      step: party.step,
    })

    return serialize({
      status: SseParty.PARTY_READY,
      message: `Party is ready`,
      step: party.step,
      words,
      wordsSelected: [],
      answers: answers,
      wordsToDiscover: isLeader ? toDiscover : {},
    })
  }

  async getRound({ serialize, party, user }: HttpContext) {
    await party.load('teams', (teamQuery) => {
      teamQuery.preload('users')
    })
    const isLeader = party.isUserLeader(user.id)
    return serialize({
      step: party.step,
      words: party.words,
      wordsSelected: party.wordsSelected,
      answers: party.answers,
      wordsToDiscover: isLeader ? party.wordsToDiscover : {},
      userTurn: party.userTurn(user.id),
    })
  }

  // async store({ request, auth, serialize, response }: HttpContext) {
  async updateWordsSelection({ serialize, party, request, response }: HttpContext) {
    const { word } = await request.validateUsing(updateWordValidator)
    if (!party.words.includes(word)) {
      return response.status(500).json({
        code: 'WORD_DOES_NOT_EXISTS',
        message: 'Word does not exists in party round',
      })
    }

    const wordsSelected = party.wordsSelected

    if (!wordsSelected.includes(word)) {
      wordsSelected.push(word)
    } else {
      const wordIndex = wordsSelected.indexOf(word)
      wordsSelected.splice(wordIndex, 1)
    }

    party.wordsSelected = wordsSelected
    await party.save()

    transmit.broadcast(`party/${party.uuid}`, {
      status: SseParty.WORDS_SELECTED_UPDATED,
      message: `Party is ready`,
      step: party.step,
    })

    return serialize({
      wordsSelected,
    })
  }
}
