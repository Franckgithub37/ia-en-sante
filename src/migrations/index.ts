import * as migration_20261208_222108_initial from './20261208_222108_initial';
import * as migration_20261209_012605_podcast_spotify from './20261209_012605_podcast_spotify';

export const migrations = [
  {
    up: migration_20261208_222108_initial.up,
    down: migration_20261208_222108_initial.down,
    name: '20261208_222108_initial',
  },
  {
    up: migration_20261209_012605_podcast_spotify.up,
    down: migration_20261209_012605_podcast_spotify.down,
    name: '20261209_012605_podcast_spotify'
  },
];
