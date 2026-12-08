import { PartySteps } from '#enums/party_steps'
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'parties'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.enum('step', Object.values(PartySteps)).defaultTo('draft').notNullable()
      table.integer('round_number').defaultTo(1).notNullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('step')
      table.dropColumn('round_number')
    })
  }
}
