import type { HttpContext } from '@adonisjs/core/http'
import { themes } from '#themes/themes'
import { type Theme } from '#themes/theme.model'

export default class ThemesController {
  async options({ response }: HttpContext) {
    const options = themes.map((theme: Theme) => ({ id: theme.id, label: theme.label }))
    return response.json({
      data: options,
    })
  }
}
