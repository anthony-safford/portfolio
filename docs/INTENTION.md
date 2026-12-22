# Intention

The apex of the repo. Every area spec and every decision record answers to something written here. The words below are the ones agreed for each item; change them here first, then change whatever hangs from them.

Each item has a trace id (OpenFastTrace). A spec criterion lists the item it serves under `Covers:`, and an item here lists what must cover it under `Needs:`. Changing an item's wording raises its revision number (`~1` to `~2`), and the trace check then fails until whatever covers it has been looked at again.

## The site

`feat~site-purpose~1`

This site exists to show employers and clients that Anthony builds digital things with a craftsman's care: every object real, every choice deliberate, and the reasoning behind each one ready to explain.

Needs: feat, req

## Navigation

`feat~navigation~1`

Let visitors move between the portfolio's sheets as if handling a real map and its pages, beautiful and skeuomorphic, so getting around feels made rather than clicked, and the craft itself proves the point above.

Covers:

- `feat~site-purpose~1`

Needs: feat, req

### Explored, not processed

`feat~explored-not-processed~1`

The site is made to be explored, not processed: a little deliberate friction favours visitors who take their time over those looking for the shortest way through.

Covers:

- `feat~navigation~1`

Needs: req

## The sheets

### Crossroads

`feat~crossroads~1`

This sheet sets every visitor on their road. At a glance, an employer or client learns whose corner this is and which edge leads to what they came for. Anyone willing to look around finds their way easily. Anyone hunting for a contact button finds none.

Covers:

- `feat~site-purpose~1`

Needs: req

### Workshop

`feat~workshop~1`

This sheet shows what Anthony has built for the people who employed him. Each shop he worked in is set down in its own words: what was asked of him, what he made, and what he carried on to the next bench.

Covers:

- `feat~site-purpose~1`

Needs: req

### Guild Hall

`feat~guild-hall~1`

This sheet shows what Anthony has made for the clients who commissioned him. Each commission is set down as it was agreed and as it was delivered: what the client needed, what he made for it, and how it serves them now.

Covers:

- `feat~site-purpose~1`

Needs: req

### Exhibition

`feat~exhibition~1`

This sheet shows what Anthony builds unasked. Each exhibit is finished and working, set beside the problem it answers and the reasoning behind how it answers it.

Covers:

- `feat~site-purpose~1`

Needs: req

### Drawing Room

`feat~drawing-room~2`

This sheet turns interest into a conversation. A visitor who has seen what Anthony makes can write to him here about working together, and take away a record of his work.

Covers:

- `feat~site-purpose~1`

Needs: req

### Pumping Station

`feat~pumping-station~1`

This sheet opens the works beneath the site. A visitor who wants to see how it was made can go straight to its working records: the code that runs it, the research behind every choice, and the drawings of every sheet.

Covers:

- `feat~site-purpose~1`

Needs: req
