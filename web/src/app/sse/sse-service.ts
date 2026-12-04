import { Injectable, OnDestroy } from '@angular/core';
import { Subscription, Transmit } from '@adonisjs/transmit-client'
import { environment } from '../../environments/environment'

@Injectable({
  providedIn: 'root',
})
export class SseService implements OnDestroy  {
  private transmit: Transmit
  private subsription: Subscription | undefined = undefined
  private partyId: string | undefined = undefined
  constructor() {
    this.transmit = new Transmit({
      baseUrl: environment.sseUrl,
    })

    this.transmit.on('connected', () => {
      console.log('SSE connection established')
    })

    this.transmit.on('disconnected', () => {
      console.log('SSE connection lost')
    })

    this.transmit.on('reconnecting', () => {
      console.log('Attempting to reconnect...')
    })
  }

  async partySubscription(partyId: string, callback: (data: { status: string, message: string}) => void) {
    if (this.partyId === partyId && this.subsription) {
      return
    }

    if (this.subsription) {
      await this.clearSubscription()
    }
    console.log('subscribe')
    this.partyId = partyId
    const subscription = this.transmit.subscription(`party/${partyId}`)
    await subscription.create()
    this.subsription = subscription

    subscription.onMessage(callback)
  }

  async clearSubscription() {
    console.log('unsubsribe')
    await this.subsription?.delete()
    this.subsription = undefined
    this.partyId = undefined
  }


  ngOnDestroy() {
    this.transmit.close()
  }
}
