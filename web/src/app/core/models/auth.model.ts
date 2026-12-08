import { Party } from "@/features/party/party.model"

export interface User {
  id: number
  username: string
  initials: string
  parties?: Party[]
}
