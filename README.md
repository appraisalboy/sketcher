# Appraisalboy

Draws a house outline from wall lengths that are tapped, spoken, or sent by a Bosch GLM400C laser over Bluetooth. Open it in Chrome.

Sketches and notes stay on the device that made them. They are never stored in this repository.

The checklist can open a job file (`takeJob` in index.html) that fills in an address and suggested answers to confirm. Job files hold details about real houses, so never commit them here. More than one chat edits this app: pull before you change it, and merge rather than force-push.

Order of a house's own items (`heads`): getting in, outside, once measured, inside. Give each one `at`: `out`, `size` or `in`; without it the app guesses from the words. A basement finished percentage in a job (`pre.bsmt.x.fin`) is only shown as a guess. The app works out the real one from the sketch, so never report the pre-filled number.

Sizes from records go in `sizes`, not in a checklist item: `[{"n":"Main level","src":{"MLS":1236,"County":1196}},{"n":"Basement finished","src":{...}},{"n":"Basement unfinished","src":{...}}]`. The app compares them with the sketch and flags any floor that is more than 5% off from every source.
