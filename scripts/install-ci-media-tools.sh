#!/usr/bin/env bash
# Ubuntu 24.04 GitHub-hosted runner only. Avoid unrelated vendor package repositories.
set -euo pipefail

packages=()
if ! command -v ffprobe >/dev/null || ! command -v ffmpeg >/dev/null; then
  packages+=(ffmpeg)
fi
if ! command -v espeak-ng >/dev/null; then
  packages+=(espeak-ng)
fi

if (( ${#packages[@]} )); then
  sources=/etc/apt/sources.list.d/ubuntu.sources
  if [[ ! -r "$sources" ]]; then
    echo "Expected Ubuntu 24.04 package source not found: $sources" >&2
    exit 1
  fi
  # Scope both update and install to the runner's signed Ubuntu sources.
  # Do not edit the system's repository configuration or bypass signature checks.
  apt_options=(-o "Dir::Etc::sourcelist=$sources" -o "Dir::Etc::sourceparts=-" -o Acquire::Retries=3 -o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30)
  sudo apt-get "${apt_options[@]}" update
  sudo apt-get "${apt_options[@]}" install -y --no-install-recommends "${packages[@]}"
fi

ffprobe -version
ffmpeg -version
espeak-ng --version
