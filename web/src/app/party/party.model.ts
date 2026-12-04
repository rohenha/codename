import { User } from "@/auth/auth.model"
import { Team } from "./team.model"

export enum PartySteps {
  JOIN = 'join',
  DRAFT = 'draft',
  TEAMS = 'teams',
  GUESSERS = 'guessers',
  SELECT_WORDS = 'select_words',
  ROUNDS = 'rounds',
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
  round: number
}
