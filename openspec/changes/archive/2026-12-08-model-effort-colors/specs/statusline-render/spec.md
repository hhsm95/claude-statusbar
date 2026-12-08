## MODIFIED Requirements

### Requirement: Model and effort segments
The model segment SHALL print `model.display_name` in bold and orange (ANSI 256 code 173). The
effort segment SHALL print `effort.level` in the ANSI 256 color of its level: `low` 244,
`medium` 75, `high` 141, `xhigh` 171, `max` 201. Any other level SHALL be printed in dim color
(ANSI 256 code 244).

#### Scenario: Model shown in orange bold
- **WHEN** `model.display_name` is `Opus 5.5`
- **THEN** the model segment is `Opus 5.5` in ANSI 256 color 173, wrapped in bold and reset codes

#### Scenario: Effort colored by level
- **WHEN** `effort.level` is `medium`
- **THEN** the effort segment is `medium` in ANSI 256 color 75
- **WHEN** `effort.level` is `high`
- **THEN** the effort segment is `high` in ANSI 256 color 141

#### Scenario: Unknown effort level
- **WHEN** `effort.level` is a value outside `low`, `medium`, `high`, `xhigh`, `max`
- **THEN** the effort segment prints it in dim color 244
