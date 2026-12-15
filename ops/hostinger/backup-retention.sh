#!/usr/bin/env bash
set -euo pipefail
umask 077

BACKUPS_DIR="${BACKUPS_DIR:-/opt/comercial-do-norte/backups}"
KEEP_DAILY="${KEEP_DAILY:-7}"
KEEP_WEEKLY="${KEEP_WEEKLY:-4}"
KEEP_PRE_DEPLOY="${KEEP_PRE_DEPLOY:-2}"
DRY_RUN=1

while [ "$#" -gt 0 ]; do
  case "$1" in
    --dry-run)
      DRY_RUN=1
      ;;
    --backups-dir)
      shift
      BACKUPS_DIR="${1:-}"
      ;;
    --backups-dir=*)
      BACKUPS_DIR="${1#--backups-dir=}"
      ;;
    --apply|--delete|--purge|--force)
      echo "ERROR: Destructive mode ($1) is disabled. This tool is strictly --dry-run and never deletes backups." >&2
      exit 2
      ;;
    *)
      echo "Usage: $0 [--dry-run] [--backups-dir <path>]" >&2
      exit 1
      ;;
  esac
  shift
done

if [ "$DRY_RUN" -ne 1 ]; then
  echo "ERROR: Strictly dry-run only." >&2
  exit 2
fi

if [ ! -d "$BACKUPS_DIR" ]; then
  echo "Backups directory not found: $BACKUPS_DIR" >&2
  exit 1
fi

declare -a valid_entries=()
declare -a invalid_entries=()

shopt -s nullglob
for dir in "$BACKUPS_DIR"/[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]T[0-9][0-9][0-9][0-9][0-9][0-9]Z; do
  [ -d "$dir" ] || continue
  stamp="$(basename "$dir")"

  if [ ! -f "$dir/SHA256SUMS" ]; then
    invalid_entries+=("${stamp}|MISSING_SHA256SUMS")
    continue
  fi

  if ! (cd "$dir" && sha256sum -c SHA256SUMS >/dev/null 2>&1); then
    invalid_entries+=("${stamp}|FAILED_SHA256SUMS")
    continue
  fi

  btype=""
  origin="meta"
  if [ -f "$dir/BACKUP_META" ]; then
    btype="$(awk -F= '$1=="BACKUP_TYPE" {print $2; exit}' "$dir/BACKUP_META" | tr -d '\r')"
  fi

  if [ -z "$btype" ]; then
    origin="legacy-fallback"
    hhmm="${stamp:9:4}"
    if [ "$((10#$hhmm))" -ge 320 ] && [ "$((10#$hhmm))" -le 345 ]; then
      btype="daily"
    else
      btype="pre-deploy"
    fi
  fi

  day="${stamp:0:4}-${stamp:4:2}-${stamp:6:2}"
  iso_week="$(date -u -d "${day} 12:00:00" +%G-W%V 2>/dev/null || printf '%s' "${day:0:7}")"
  valid_entries+=("${stamp}|${btype}|${origin}|${day}|${iso_week}")
done
shopt -u nullglob

echo "=== BACKUP RETENTION REPORT (STRICTLY --dry-run / NO DELETION) ==="
echo "Directory: ${BACKUPS_DIR}"
echo "Policy: ${KEEP_DAILY} daily + ${KEEP_WEEKLY} weekly + ${KEEP_PRE_DEPLOY} pre-deploy"
echo "Verified intact snapshots: ${#valid_entries[@]}"
echo "Invalid/unverified snapshots (protected from purge): ${#invalid_entries[@]}"

if [ "${#invalid_entries[@]}" -gt 0 ]; then
  echo ""
  echo "[PROTECTED - INTEGRITY CHECK FAILED]"
  for inv in "${invalid_entries[@]}"; do
    echo "  - ${inv}"
  done
fi

if [ "${#valid_entries[@]}" -eq 0 ]; then
  echo ""
  echo "No verified intact snapshots found. Dry-run candidates: 0"
  exit 0
fi

mapfile -t sorted_entries < <(printf '%s\n' "${valid_entries[@]}" | sort -r)

declare -A keep_reasons=()
declare -A seen_days=()
declare -A seen_weeks=()
kept_pre=0
kept_daily=0
kept_weekly=0

for entry in "${sorted_entries[@]}"; do
  IFS='|' read -r stamp btype origin day iso_week <<< "$entry"

  if [ "$btype" = "pre-deploy" ] && [ "$kept_pre" -lt "$KEEP_PRE_DEPLOY" ]; then
    keep_reasons["$stamp"]="${keep_reasons[$stamp]:+${keep_reasons[$stamp]},}pre-deploy($origin)"
    kept_pre=$((kept_pre + 1))
  fi

  if [ "$btype" = "daily" ] || [ "$btype" = "weekly" ]; then
    if [ -z "${seen_days[$day]:-}" ] && [ "$kept_daily" -lt "$KEEP_DAILY" ]; then
      seen_days["$day"]=1
      keep_reasons["$stamp"]="${keep_reasons[$stamp]:+${keep_reasons[$stamp]},}daily($origin)"
      kept_daily=$((kept_daily + 1))
    fi
    if [ -z "${seen_weeks[$iso_week]:-}" ] && [ "$kept_weekly" -lt "$KEEP_WEEKLY" ]; then
      seen_weeks["$iso_week"]=1
      keep_reasons["$stamp"]="${keep_reasons[$stamp]:+${keep_reasons[$stamp]},}weekly($origin)"
      kept_weekly=$((kept_weekly + 1))
    fi
  fi
done

kept_count=0
candidate_count=0

echo ""
echo "[KEEP]"
for entry in "${sorted_entries[@]}"; do
  IFS='|' read -r stamp btype origin day iso_week <<< "$entry"
  if [ -n "${keep_reasons[$stamp]:-}" ]; then
    echo "  - ${stamp} | type=${btype} | source=${origin} | reason=${keep_reasons[$stamp]}"
    kept_count=$((kept_count + 1))
  fi
done

echo ""
echo "[DRY-RUN PRUNE CANDIDATES - NOT DELETED]"
for entry in "${sorted_entries[@]}"; do
  IFS='|' read -r stamp btype origin day iso_week <<< "$entry"
  if [ -z "${keep_reasons[$stamp]:-}" ]; then
    echo "  - ${stamp} | type=${btype} | source=${origin} | day=${day} | week=${iso_week}"
    candidate_count=$((candidate_count + 1))
  fi
done

echo ""
echo "Summary: intact=${#sorted_entries[@]} kept=${kept_count} dry_run_candidates=${candidate_count} invalid_protected=${#invalid_entries[@]}"
