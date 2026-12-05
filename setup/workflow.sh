# shellcheck shell=bash
# Step: the workflow and its schedule, from the templates of the version it uses.

section "Workflow"
template() { gh api "repos/$TOOL_REPO/contents/examples/$1?ref=$REF" -H "Accept: application/vnd.github.raw"; }
wanted="$(mktemp)"; schedule="$(mktemp)"
template profile-workflow.yml | sed "s#$TOOL_REPO@[A-Za-z0-9._-]*#$TOOL_REPO@$REF#" > "$wanted"
template profile-schedule.yml > "$schedule"
mkdir -p "$(dirname "$WORKFLOW")"
NEW_SETUP=false
OWN_SCHEDULE=false # a workflow of your own, kept, with a schedule in it: no second one
if [ ! -f "$WORKFLOW" ]; then
  NEW_SETUP=true
  cp "$wanted" "$WORKFLOW"
  report added "$WORKFLOW, on $REF"
elif cmp -s "$wanted" "$WORKFLOW"; then
  report ok "$WORKFLOW, on $REF"
else
  # One from before the schedule had a file of its own has its schedule in it.
  if grep -q '^  schedule:' "$WORKFLOW"; then report differs "$WORKFLOW: its schedule moves to $(basename "$SCHEDULE")"
  else report differs "$WORKFLOW differs from the template for $REF"; fi
  if yesno "Update it?" y; then cp "$wanted" "$WORKFLOW"; report updated "$WORKFLOW, on $REF"
  else report kept "your $WORKFLOW"; grep -q '^  schedule:' "$WORKFLOW" && OWN_SCHEDULE=true
  fi
fi

# The schedule, in a workflow of its own; with the cards off there's none, and the cards workflow
# runs only when you start it.
if $CARDS_OFF; then
  if [ -f "$SCHEDULE" ]; then rm "$SCHEDULE"; report removed "$SCHEDULE: the cards are off, so they run only when you start them"
  else report ok "no schedule: the cards are off, so they run only when you start them"; fi
elif $OWN_SCHEDULE; then
  report skipped "$SCHEDULE: your $WORKFLOW has a schedule of its own"
elif [ ! -f "$SCHEDULE" ]; then
  cp "$schedule" "$SCHEDULE"
  report added "$SCHEDULE: runs the cards every 2 hours"
elif cmp -s "$schedule" "$SCHEDULE"; then
  report ok "$SCHEDULE: every 2 hours"
else
  report differs "$SCHEDULE differs from the template for $REF"
  if yesno "Update it?" y; then cp "$schedule" "$SCHEDULE"; report updated "$SCHEDULE"; else report kept "your $SCHEDULE"; fi
fi
