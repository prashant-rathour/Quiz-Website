export const WS_EVENTS = {
  // Client → Server
  ROOM_JOIN: 'room:join',
  HOST_JOIN: 'room:host_join',
  GAME_START: 'game:start',
  GAME_ANSWER: 'game:answer',
  GAME_NEXT: 'game:next_question',

  // Server → Client
  ROOM_JOINED: 'room:joined',
  HOST_JOINED: 'room:host_joined',
  PLAYER_JOINED: 'room:player_joined',
  GAME_STARTED: 'game:started',
  GAME_QUESTION: 'game:question',
  GAME_QUESTION_RESULT: 'game:question_result',
  GAME_ANSWER_COUNT: 'game:answer_count',
  GAME_ANSWER_ACK: 'game:answer_ack',
  GAME_ENDED: 'game:ended',
  ERROR: 'error',
}

export const SCREENS = {
  HOME: 'home',
  HOST_LOBBY: 'host-lobby',
  HOST_GAME: 'host-game',
  PLAYER_JOIN: 'player-join',
  PLAYER_LOBBY: 'player-lobby',
  PLAYER_GAME: 'player-game',
  LEADERBOARD: 'leaderboard',
}

export const MIN_PLAYERS = 2
export const AUTO_ADVANCE_BUFFER_MS = 1000
