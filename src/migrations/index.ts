import * as migration_20261208_222108_initial from './20261208_222108_initial';
import * as migration_20261209_012605_podcast_spotify from './20261209_012605_podcast_spotify';
import * as migration_20261209_101803_videos_membres from './20261209_101803_videos_membres';
import * as migration_20261209_102523_lettres_interets from './20261209_102523_lettres_interets';

export const migrations = [
  {
    up: migration_20261208_222108_initial.up,
    down: migration_20261208_222108_initial.down,
    name: '20261208_222108_initial',
  },
  {
    up: migration_20261209_012605_podcast_spotify.up,
    down: migration_20261209_012605_podcast_spotify.down,
    name: '20261209_012605_podcast_spotify',
  },
  {
    up: migration_20261209_101803_videos_membres.up,
    down: migration_20261209_101803_videos_membres.down,
    name: '20261209_101803_videos_membres',
  },
  {
    up: migration_20261209_102523_lettres_interets.up,
    down: migration_20261209_102523_lettres_interets.down,
    name: '20261209_102523_lettres_interets'
  },
];
