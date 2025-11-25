# Data Model: D&D Session Design Guide Structure

**Feature**: 007-dnd-session-guide
**Date**: 2025-11-24
**Purpose**: Define the structure and organization of the session design guide

## Document Structure

Since this is a documentation feature (not software), the "data model" represents the guide's structure and content organization.

### Guide Outline

```
guides/session-design-guide.md
├── 1. Introduction
│   ├── Purpose of this guide
│   ├── Target audience (DMs with basic 5E knowledge)
│   └── How to use this guide
│
├── 2. What Makes a Good Session
│   ├── Core elements of engagement
│   ├── Balance of encounter types
│   ├── Player agency and meaningful choices
│   └── Pacing and flow
│
├── 3. The Adventuring Day Framework
│   ├── Official 5E design assumptions (6-8 encounters)
│   ├── Resource depletion as tension mechanism
│   ├── Short rest and long rest pacing
│   └── Adapting to real session constraints
│
├── 4. Encounter Types
│   ├── 4.1 Combat Encounters
│   │   ├── Challenge Rating basics
│   │   ├── Action economy
│   │   ├── Environmental factors
│   │   └── Example: Goblin Ambush
│   │
│   ├── 4.2 Skill Challenges
│   │   ├── Structure (X successes before Y failures)
│   │   ├── DC scaling
│   │   ├── Creative skill applications
│   │   └── Example: Infiltrating the Castle
│   │
│   ├── 4.3 Roleplay Encounters
│   │   ├── NPC motivation and goals
│   │   ├── Social dynamics
│   │   ├── Stakes and consequences
│   │   └── Example: Negotiating with the Baron
│   │
│   ├── 4.4 Traps and Hazards
│   │   ├── Detection and disarming
│   │   ├── Consequence scaling
│   │   ├── Trap as puzzle vs. trap as hazard
│   │   └── Example: The Pressure Plate Corridor
│   │
│   └── 4.5 Non-Combat Encounters
│       ├── Puzzles and logic challenges
│       ├── Exploration and discovery
│       ├── Resource acquisition
│       └── Example: The Ancient Riddle Door
│
├── 5. Resource Management
│   ├── Types of resources (HP, spell slots, abilities, consumables)
│   ├── Strategy 1: Encounter Quantity
│   ├── Strategy 2: Encounter Difficulty
│   ├── Strategy 3: Environmental Pressure
│   └── Troubleshooting resource-conservative parties
│
├── 6. Session Pacing
│   ├── Timing guidelines per encounter type
│   ├── Intensity curve (build to climax)
│   ├── Sample 4-hour session structure
│   └── Adjusting on the fly
│
├── 7. Special Considerations
│   ├── Party size adjustments (small/large groups)
│   ├── One-shots vs. campaign sessions
│   ├── Combat-focused vs. RP-focused sessions
│   └── Dungeon crawls
│
└── 8. Quick Reference Tables
    ├── Encounter type summary
    ├── DC guidelines
    ├── CR quick reference
    └── Pacing cheat sheet
```

### Content Entities

| Entity | Description | Attributes |
|--------|-------------|------------|
| Section | Major guide division | Number, Title, Content |
| Subsection | Detailed topic within section | Title, Content |
| Example | Practical illustration of concept | Name, Encounter Type, Description |
| Table | Quick reference data | Title, Columns, Rows |
| Tip | Highlighted practical advice | Content, Context |

### Cross-References

The guide will use internal markdown links for navigation:
- Table of Contents links to all sections
- Examples link back to relevant concepts
- Quick Reference tables link to detailed explanations

### Validation Criteria

Per Success Criteria from spec:

| Criterion | How Guide Addresses |
|-----------|---------------------|
| SC-001: Five encounter types with examples | Section 4 has dedicated subsection + example for each |
| SC-002: Three resource strategies | Section 5 covers quantity, difficulty, environmental pressure |
| SC-003: Usable for session planning | Section 6 provides practical timing; Section 8 has reference tables |
| SC-004: Adventuring day framework | Section 3 dedicated to this topic |
| SC-005: Self-contained sections | Each Section 4.x can be read independently |
| SC-006: Accurate 5E mechanics | CR, DC, rest rules referenced correctly throughout |
