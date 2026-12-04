import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'parties'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.uuid('team_uuid').nullable().references('uuid').inTable('teams').onDelete('SET NULL')
      table.json('words').notNullable().defaultTo('[]')
      table.json('words_to_discover').notNullable().defaultTo('{}')
      table.json('words_selected').notNullable().defaultTo('[]')
      table.json('answers').notNullable().defaultTo('{}')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['team_uuid'])
      table.dropColumn('team_uuid')
      table.dropColumn('words')
      table.dropColumn('words_to_discover')
      table.dropColumn('words_selected')
      table.dropColumn('answers')
    })
  }
}
