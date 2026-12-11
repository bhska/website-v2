import * as migration_20261210_094432_initial from './20261210_094432_initial';
import * as migration_20261210_104129_add_media_source_url_and_period_label from './20261210_104129_add_media_source_url_and_period_label';

export const migrations = [
  {
    up: migration_20261210_094432_initial.up,
    down: migration_20261210_094432_initial.down,
    name: '20261210_094432_initial',
  },
  {
    up: migration_20261210_104129_add_media_source_url_and_period_label.up,
    down: migration_20261210_104129_add_media_source_url_and_period_label.down,
    name: '20261210_104129_add_media_source_url_and_period_label',
  },
];
