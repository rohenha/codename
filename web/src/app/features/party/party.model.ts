import { User } from "@/core/models/auth.model"
import { Team } from "./team.model"

export enum PartySteps {
  JOIN = 'join',
  DRAFT = 'draft',
  TEAMS = 'teams',
  PLAY = 'play',
  END = 'end',
}

export interface Party {
  uuid: string
  name: string
  themes: { id: string, label: string }[]
  users?: User[]
  adminId: number
  createdAt: Date
  updatedAt: Date
  admin?: User
  password?: string
  teams?: Team[]
  step: PartySteps
  roundNumber: number
  words?: string[]
  userTurn: boolean
  wordsSelected?: string[]
  answers?: Record<string, string[]>
  wordsToDiscover?: {
    [teamUuid: string]: string[]
    exclude: string[]
  }
}
