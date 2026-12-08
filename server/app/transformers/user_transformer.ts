import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class UserTransformer extends BaseTransformer<User> {
  transformLight() {
    return {
      ...this.pick(this.resource, ['id', 'username', 'initials', 'color']),
    }
  }

  toObject() {
    return {
      ...this.pick(this.resource, [
        'id',
        'username',
        'createdAt',
        'updatedAt',
        'initials',
        'color',
      ]),
    }
  }
}
