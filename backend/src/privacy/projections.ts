import type { PrivatePlayer, PublicPlayer } from '@shared/api/contract'
import { displayName, type Player } from '@shared/domain/types'

export const toPublicPlayer = (player: Player): PublicPlayer => ({
  playerId: player.playerId,
  name: player.name,
  alias: player.alias,
  displayName: displayName(player),
  avatarUrl: player.avatarUrl,
})

export const toPrivatePlayer = (player: Player): PrivatePlayer => ({
  ...toPublicPlayer(player),
  email: player.email,
  category: player.category,
})
