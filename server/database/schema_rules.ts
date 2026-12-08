import { type SchemaRules } from '@adonisjs/lucid/types/schema_generator'

const jsonColumn = (tsType: string, importName?: string) => ({
  tsType,
  decorator: `@column({
    prepare: (value) => JSON.stringify(value),
    consume: (value) => (typeof value === 'string' ? JSON.parse(value) : value),
  })`,
  imports: importName
    ? [{ source: '#types/models', namedImports: [importName], type: 'interface' }]
    : [],
})

export default {
  columns: {
    words: jsonColumn('string[]'),
    words_selected: jsonColumn('string[]'),
    words_to_discover: jsonColumn('WordsToDiscover', 'WordsToDiscover'),
    themes: jsonColumn('string[]'),
    answers: jsonColumn('Answers', 'Answers'),
  },
} satisfies SchemaRules
