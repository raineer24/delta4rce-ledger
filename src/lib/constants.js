export const STORAGE_KEY = 'df_raid_tracker_v2';
export const OLD_KEY = 'df_raid_tracker_v1';
export const DEFAULT_BALANCE = 15340000;
export const DEFAULT_GEAR = 328730;
export const SLEEP_GAP_HOURS = 6;

export const OPERATORS = {
  Assault: [
    { name: 'D-Wolf',  icon: '🐺', ability: 'Drone recon' },
    { name: 'Vyron',   icon: '🌀', ability: 'Mobility' },
    { name: 'Nox',     icon: '🐈‍⬛', ability: 'Companion scout' },
    { name: 'Tempest', icon: '⚡', ability: 'Aggressive push' },
    { name: 'Martelo', icon: '🔨', ability: 'Breach' },
  ],
  Support: [
    { name: 'Stinger', icon: '💉', ability: 'Self-heal + smoke' },
    { name: 'Toxik',   icon: '☠️', ability: 'Area denial' },
    { name: 'Vlinder', icon: '🦋', ability: 'Team heal' },
    { name: 'Rover',   icon: '🤖', ability: 'Supply' },
  ],
  Engineer: [
    { name: 'Shepherd', icon: '🛡', ability: 'Defense' },
    { name: 'Uluru',    icon: '🚀', ability: 'Anti-armor rocket' },
    { name: 'Sineva',   icon: '🌊', ability: 'Control' },
    { name: 'Gizmo',    icon: '🔧', ability: 'Deployables' },
    { name: 'N-Two',    icon: '🦾', ability: 'Utility' },
  ],
  Recon: [
    { name: 'Luna',     icon: '🌙', ability: 'Shock arrow + passive' },
    { name: 'Hackclaw', icon: '🦅', ability: 'Scan drone' },
    { name: 'Raptor',   icon: '🎯', ability: 'Tracking' },
    { name: 'Morse',    icon: '📡', ability: 'Intel' },
  ],
};

export const OPERATOR_LIST = Object.entries(OPERATORS)
  .flatMap(([cls, ops]) => ops.map((o) => ({ ...o, cls })));
export const OPERATOR_META = Object.fromEntries(OPERATOR_LIST.map((o) => [o.name, o]));

export const CHARACTERS = [...OPERATOR_LIST.map((o) => o.name), 'Other'];
export const MAPS = ['Zero Dam - Easy', 'Zero Dam - Normal', 'Zero Dam - Hard', 'Other'];
