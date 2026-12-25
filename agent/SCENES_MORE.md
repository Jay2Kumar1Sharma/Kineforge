# More scene types

Same rules as `STORYBOARD.md`: every scene also has `id`, `type`, `beats`, `tone` and usually `lines` (one or two headline lines). All of these work in 2D and in the 3D look, in English and Hindi. Beats are for 120 bpm. If a scene is too full, it is made a little smaller so nothing leaves the safe area, so keep texts short.

| Type | Beats | Fields (**bold** = required) | Use for |
|---|---|---|---|
| `offer` | 7-8 | **`now`**, `was` (old price), `item`, `save` (badge text; left out, it is worked out from the two prices, `""` hides it), `until` (end date), `note` (condition) | A price drop. The old price is struck out and the new one lands on beat 2 |
| `countdown` with `from` | `from` + 4 | `from` (3; up to 5), `end` (what lands after 1), `note` | 3-2-1. One number a beat inside a ring |
| `countdown` with `units` | 5-6 | **`units`** [[number, label]], 1-3, `note` | Days, hours or minutes to go on flip cards. The numbers are fixed text, so post it on the right day |
| `people` | 6-8 | **`items`**: 1-4 of {**`name`**, `role`, `image`, `focus` [x, y]} | Speakers, team, hosts. Without `image` the initials are shown |
| `messages` | items x 2 + 3 | **`items`**: 2-5 of ["me" or "them", text], **`with`** (name at the top), `status` | A chat. "them" types first, then answers. Long threads scroll |
| `notify` | 6-8 | **`items`**: 2-4 of [title, text, time] or {`title`, `text`, `time`, `icon` (one emoji)} | Notifications. The last item lands on top. Without `icon` the logo is shown |
| `timeline` | items x 1.5 + 3 | **`items`**: 3-5 of [time or date, title, optional detail], `current` (number of the item that is now) | Agenda, milestones, plan |
| `faq` | 7-9 | **`question`**, **`answer`** (under 120 characters), `more` (1-2 other questions, shown closed) | One worry answered. Opens on beat 2.5 |
| `race` with `kind: "bars"` | 7-8 | **`items`**: 2-6 of [label, number], `prefix`, `suffix`, `highlight` (a label; auto: the largest), `note` | Ranking. Bars start in the order given and overtake into rank |
| `race` with `kind: "line"` | 7-8 | **`items`**: 3-8 of [label, number] in time order, `prefix`, `suffix`, `base` (bottom of the scale), `note` | Growth over time. The last value is the big one. The scale need not start at 0; set `base: 0` if it should |
| `map` | 7-9 | `places`: 1-5 names, or {`name`, `x`, `y`} with x and y from 0 to 1, `address`, `note` | Where it is, or a route. The street plan is invented, never real map data, so give the `address` in words |
| `slider` | 7-8 | **`before`**, **`after`**: a photo file, or {`file`, `label`, `focus`}, `focus` for both, `note` | Before and after. Two photos from the same angle. For other languages set both labels |
| `code` | 7-10 | **`code`** (list of lines), `kind: "terminal"`, `window` (title), `mark` (number of the line to highlight), `note` | Code or commands. In a terminal, lines starting with `$ ` are typed and the rest are its answers. Up to 8 lines of 38 characters |
| `review` | 7-9 | **`stars`** (0-5, such as 4.7), **`source`**, `text` (under 100 characters), `who`, `image` | A real rating. It must also be in `claims` with its source. Never invent one |

One of `places` or `address` is needed for `map`; one of `from` or `units` for `countdown`. Put every price, rating, number and date in `claims`.

## Examples
    { "id": "deal", "type": "offer", "beats": 8, "tone": "brand", "lines": ["त्योहार की", "*बड़ी छूट*"], "item": "अदरक चाय, 250 ग्राम", "was": "₹1,299", "now": "₹649", "until": "31 जनवरी तक", "note": "केवल ऑनलाइन ऑर्डर पर" }
    { "id": "go", "type": "countdown", "beats": 7, "tone": "dark", "lines": ["Doors open in"], "from": 3, "end": "We're live" }
    { "id": "left", "type": "countdown", "beats": 6, "tone": "light", "lines": ["Launch in"], "units": [[12, "days"], [6, "hours"]] }
    { "id": "who", "type": "people", "beats": 7, "tone": "light", "lines": ["Meet the", "*speakers*"], "items": [{ "name": "Asha Menon", "role": "Head of Product", "image": "asha.jpg" }, { "name": "Leo Park", "role": "Design lead" }] }
    { "id": "talk", "type": "messages", "beats": 9, "tone": "dark", "with": "Nimbrel", "status": "online", "items": [["me", "Did rent go out?"], ["them", "Yes, on the 1st."], ["me", "Thanks!"]] }
    { "id": "pings", "type": "notify", "beats": 7, "tone": "brand", "lines": ["Your day,", "*sorted.*"], "items": [["Rent paid", "$1,200 left your account", "9:00"], ["Goal reached", "Trip fund is full", "now"]] }
    { "id": "plan", "type": "timeline", "beats": 9, "tone": "light", "lines": ["The evening"], "items": [["6:00 pm", "Doors open", "Tea and snacks"], ["6:30 pm", "Keynote"], ["8:15 pm", "Meet the team"]] }
    { "id": "ask", "type": "faq", "beats": 8, "tone": "bright", "lines": ["You asked."], "question": "Can I cancel any time?", "answer": "Yes. One tap in settings.", "more": ["Is my data safe?"] }
    { "id": "rank", "type": "race", "kind": "bars", "beats": 8, "tone": "dark", "lines": ["Where it goes"], "prefix": "$", "items": [["Coffee", 86], ["Eating out", 310], ["Taxis", 120]], "note": "Example month" }
    { "id": "grow", "type": "race", "kind": "line", "beats": 8, "tone": "light", "lines": ["Six months in"], "prefix": "$", "items": [["Jan", 200], ["Mar", 310], ["Jun", 1240]] }
    { "id": "where", "type": "map", "beats": 9, "tone": "brand", "lines": ["Three stops"], "places": ["Old Mill", "Canal Walk", "Studio 9"], "address": "Studio 9, Canal Street" }
    { "id": "wipe", "type": "slider", "beats": 8, "tone": "light", "lines": ["Same room."], "before": "old.jpg", "after": "new.jpg" }
    { "id": "cmd", "type": "code", "kind": "terminal", "beats": 8, "tone": "dark", "lines": ["One command"], "code": ["$ npx nimbrel start", "Ready in 1.2 s"] }
    { "id": "stars", "type": "review", "beats": 8, "tone": "brand", "stars": 4.7, "text": "It found a bill I had forgotten.", "who": "Priya S.", "source": "App store review" }
