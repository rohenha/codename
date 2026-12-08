import { TeamColor } from '#enums/colors'
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'teams'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.integer('points').notNullable().defaultTo(0)
      table.enum('color', Object.values(TeamColor)).notNullable()
      table
        .integer('leader_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['leader_id'])
      table.dropColumn('leader_id')
      table.dropColumn('points')
      table.dropColumn('color')
    })
  }
}
