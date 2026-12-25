# Many videos from one storyboard

Use this when the design stays the same and only some words, numbers or pictures change: one video for each customer, city, product, job or event.

    node kineforge.mjs batch <brand>/<video> list.csv

## 1. Finish one video first
Make the storyboard work as a normal video. Then replace the parts that change with column names in double braces:

    "lines": ["Hello", "*{{name|friend}}*"],
    "to": "{{price}}",
    "file": "{{photo}}"

- `{{name}}` takes the value from the column `name`. Capitals, spaces and hyphens in column names do not matter.
- `{{name|friend}}` uses `friend` when the cell is empty. `{{note|}}` leaves it out when empty.
- Fields that need a number (`to`, `from`, `beats`, chart bars and so on) are turned into numbers: `₹1,49,999` becomes 149999. In other fields text stays text. Write `{{price:number}}` or `{{price:text}}` to decide yourself.
- Words from the list are only ever words. They cannot add fields, other placeholders or highlights. To highlight a value, put the stars in the storyboard: `*{{city}}*`.
- Facts change with each row too, so use the same placeholders in `claims`.

## 2. Make the list
The first line holds the column names. Every line below is one video.

    name,city,price,photo
    Asha,Pune,"1,499",asha.jpg
    Ravi,Delhi,1299,ravi.jpg

- In Excel, save as "CSV UTF-8 (Comma delimited)". Other CSV types lose Hindi letters. Commas or semicolons both work. Text with a comma or a line break needs quotes, which Excel adds itself.
- JSON works too: `[{"name": "Asha", "price": 1499}]`.
- Videos are named after the column `name`, or the first column if there is none. Two with the same name become `asha` and `asha-2`.
- Put photos in the video's `media` folder and only their file names in the list.
- Use only details the people in the list agreed to have shown in a video.

## 3. Run it
1. Every row is checked first. If one has a problem, nothing is made and each problem is listed with its line in the list.
2. You see how many videos there will be.
3. The first video is made. Watch it, then answer `y`. The question says how long the rest will take, measured on this computer.
4. The rest are made and saved in `workspace/projects/<brand>/<video>/batch/<list name>/`, each with its cover and post text.

| Add | What it does |
|---|---|
| `--only 1-3` | Only these rows. Also `--only 2,5` or a name. Counting starts under the headings |
| `--stills` | Pictures only, no videos. Fast, so do this first and look at the longest and shortest names |
| `--skip` | Leave out rows with problems and make the others |
| `--yes` | Do not wait for approval |

## If it stops
Run the same command again. Finished videos are kept and it carries on with the rest. Nothing is ever overwritten: if a row or the storyboard changed, its video is made again as `asha_v2.mp4`. `batch.json` in that folder remembers what is done, so leave it there.

## For an AI running this
You cannot answer the question yourself. Run the command, show the person the first video and the time estimate, and run it again with `--yes` only after they agree. Before that, run `--stills` and look at the rows with the longest text.
