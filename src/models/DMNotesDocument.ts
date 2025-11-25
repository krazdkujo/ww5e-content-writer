/**
 * DM Notes Document Models
 * Data structures for DM-only session notes content
 */

/**
 * Character information for DM reference
 */
export interface CharacterNote {
  /** Character name */
  name: string;

  /** Role in session (boss, elite, standard, minion, leader) */
  role: string;

  /** Character motivation */
  motivation: string;

  /** Hidden agenda or secret */
  hiddenAgenda?: string;

  /** Faction affiliation */
  faction?: string;

  /** Encounter sequence number where character appears */
  appearsIn: number;
}

/**
 * Secret or discoverable information
 */
export interface Secret {
  /** What the secret is */
  content: string;

  /** How players might discover it */
  discoveryMethod: string;

  /** DC for investigation/perception if applicable */
  dc?: number;

  /** Location where secret can be found */
  location: string;
}

/**
 * Hook for future adventures
 */
export interface PlotHook {
  /** Brief description of the hook */
  description: string;

  /** How it connects to current session */
  connection: string;

  /** Suggested follow-up adventure type */
  adventureType?: string;
}

/**
 * Content structure for dm-notes.md
 */
export interface DMNotesDocument {
  /** Session title for header */
  sessionTitle: string;

  /** Setting background section */
  settingBackground: {
    /** Location history and context */
    locationHistory: string;
    /** Atmospheric description */
    atmosphere: string;
    /** World context relevant to session */
    worldContext: string;
  };

  /** Character notes section */
  characterNotes: CharacterNote[];

  /** Secrets and discoveries section */
  secrets: Secret[];

  /** Session management section */
  sessionManagement: {
    /** Pacing adjustments advice */
    pacingAdvice: string;
    /** Timing considerations */
    timingNotes: string;
  };

  /** Contingencies section */
  contingencies: {
    /** Alternative paths players might take */
    alternativePaths: string;
    /** Backup encounters if session runs short */
    backupEncounters: string;
    /** Failure states and recovery */
    failureRecovery: string;
  };

  /** Future connections section */
  futureConnections: PlotHook[];
}
