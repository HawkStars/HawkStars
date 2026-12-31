import * as migration_20250528_remove_dropdown_version from './20250528_remove_dropdown_version';
import * as migration_20260718_000000_reset_activity_log from './20260718_000000_reset_activity_log';
import * as migration_20260718_152949_change_description_news_to_richtext from './20260718_152949_change_description_news_to_richtext';
import * as migration_20260719_000000_remove_content_status from './20260719_000000_remove_content_status';
import * as migration_20260921_120000_rename_curators_to_artists from './20260921_120000_rename_curators_to_artists';
import * as migration_20260923_120000_artwork_numeric_price from './20260923_120000_artwork_numeric_price';
import * as migration_20260925_120000_structured_dimensions from './20260925_120000_structured_dimensions';
import * as migration_20261105_120000_localize_link_labels from './20261105_120000_localize_link_labels';
import * as migration_20261111_120000_drop_image_showcase_grid_columns from './20261111_120000_drop_image_showcase_grid_columns';
import * as migration_20261202_120000_copy_village_story from './20261202_120000_copy_village_story';
import * as migration_20261231_120000_clean_slugs from './20261231_120000_clean_slugs';
import * as migration_20261230_120000_remove_instagram_feed from './20261230_120000_remove_instagram_feed';
import * as migration_20261231_120000_remove_main_page from './20261231_120000_remove_main_page';

// Payload runs these in array order, so this list must stay chronological by
// the migration name's timestamp — it previously ran 152949 before 000000 on
// the same day, which is out of order.
export const migrations = [
  {
    up: migration_20250528_remove_dropdown_version.up,
    down: migration_20250528_remove_dropdown_version.down,
    name: '20250528_remove_dropdown_version',
  },
  {
    up: migration_20260718_000000_reset_activity_log.up,
    down: migration_20260718_000000_reset_activity_log.down,
    name: '20260718_000000_reset_activity_log',
  },
  {
    up: migration_20260718_152949_change_description_news_to_richtext.up,
    down: migration_20260718_152949_change_description_news_to_richtext.down,
    name: '20260718_152949_change_description_news_to_richtext',
  },
  {
    up: migration_20260719_000000_remove_content_status.up,
    down: migration_20260719_000000_remove_content_status.down,
    name: '20260719_000000_remove_content_status',
  },
  {
    up: migration_20260921_120000_rename_curators_to_artists.up,
    down: migration_20260921_120000_rename_curators_to_artists.down,
    name: '20260921_120000_rename_curators_to_artists',
  },
  {
    up: migration_20260923_120000_artwork_numeric_price.up,
    down: migration_20260923_120000_artwork_numeric_price.down,
    name: '20260923_120000_artwork_numeric_price',
  },
  {
    up: migration_20260925_120000_structured_dimensions.up,
    down: migration_20260925_120000_structured_dimensions.down,
    name: '20260925_120000_structured_dimensions',
  },
  {
    up: migration_20261105_120000_localize_link_labels.up,
    down: migration_20261105_120000_localize_link_labels.down,
    name: '20261105_120000_localize_link_labels',
  },
  {
    up: migration_20261111_120000_drop_image_showcase_grid_columns.up,
    down: migration_20261111_120000_drop_image_showcase_grid_columns.down,
    name: '20261111_120000_drop_image_showcase_grid_columns',
  },
  {
    up: migration_20261202_120000_copy_village_story.up,
    down: migration_20261202_120000_copy_village_story.down,
    name: '20261202_120000_copy_village_story',
  },
  {
    up: migration_20261230_120000_remove_instagram_feed.up,
    down: migration_20261230_120000_remove_instagram_feed.down,
    name: '20261230_120000_remove_instagram_feed',
  },
  {
    up: migration_20261231_120000_remove_main_page.up,
    down: migration_20261231_120000_remove_main_page.down,
    name: '20261231_120000_remove_main_page',
  },
  {
    up: migration_20261231_120000_clean_slugs.up,
    down: migration_20261231_120000_clean_slugs.down,
    name: '20261231_120000_clean_slugs',
  },
];
