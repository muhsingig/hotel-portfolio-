#!/bin/sh
# scripts/see.sh <name> <size> <path> <selectors>: tour, then one contact sheet at .shots/<name>.jpg
export MSYS_NO_PATHCONV=1
rm -rf ".shots/$1"; timeout 110 node scripts/tour.mjs "${BASE:-http://127.0.0.1:5170}" ".shots/$1" "$2" "$3" "$4" || exit 1
python scripts/sheet.py ".shots/$1.jpg" "${H:-900}" $(ls -tr .shots/$1/*.jpg)
