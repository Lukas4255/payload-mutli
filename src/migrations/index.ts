import * as migration_20241125_222020_initial from './20241125_222020_initial';
import * as migration_20241214_124128 from './20241214_124128';
import * as migration_20260222_003500_payload_3_77_compat from './20260222_003500_payload_3_77_compat';
import * as migration_20260511_183129 from './20260511_183129';
import * as migration_20260512_181009 from './20260512_181009';
import * as migration_20261027_200513_mcp_api_keys from './20261027_200513_mcp_api_keys';
import * as migration_20261104_083849_contact_departments from './20261104_083849_contact_departments';
import * as migration_20261219_122708_activities from './20261219_122708_activities';
import * as migration_20261219_145337_link_activity_blocks from './20261219_145337_link_activity_blocks';
import * as migration_20261219_153337_remove_comments_and_forms from './20261219_153337_remove_comments_and_forms';

export const migrations = [
  {
    up: migration_20241125_222020_initial.up,
    down: migration_20241125_222020_initial.down,
    name: '20241125_222020_initial',
  },
  {
    up: migration_20241214_124128.up,
    down: migration_20241214_124128.down,
    name: '20241214_124128',
  },
  {
    up: migration_20260222_003500_payload_3_77_compat.up,
    down: migration_20260222_003500_payload_3_77_compat.down,
    name: '20260222_003500_payload_3_77_compat',
  },
  {
    up: migration_20260511_183129.up,
    down: migration_20260511_183129.down,
    name: '20260511_183129',
  },
  {
    up: migration_20260512_181009.up,
    down: migration_20260512_181009.down,
    name: '20260512_181009',
  },
  {
    up: migration_20261027_200513_mcp_api_keys.up,
    down: migration_20261027_200513_mcp_api_keys.down,
    name: '20261027_200513_mcp_api_keys',
  },
  {
    up: migration_20261104_083849_contact_departments.up,
    down: migration_20261104_083849_contact_departments.down,
    name: '20261104_083849_contact_departments',
  },
  {
    up: migration_20261219_122708_activities.up,
    down: migration_20261219_122708_activities.down,
    name: '20261219_122708_activities',
  },
  {
    up: migration_20261219_145337_link_activity_blocks.up,
    down: migration_20261219_145337_link_activity_blocks.down,
    name: '20261219_145337_link_activity_blocks',
  },
  {
    up: migration_20261219_153337_remove_comments_and_forms.up,
    down: migration_20261219_153337_remove_comments_and_forms.down,
    name: '20261219_153337_remove_comments_and_forms'
  },
];
