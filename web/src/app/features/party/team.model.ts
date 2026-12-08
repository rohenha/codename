import { User } from "@/core/models/auth.model"

export interface Team {
  uuid: string
  name: string
  users: User[]
  createdAt: Date
  updatedAt: Date
  color: string
}
