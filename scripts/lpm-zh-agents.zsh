if [[ -n ${LPM_ZH_AGENT_HOME:-} && $HOME == ${LPM_DIR%/.lpm} ]]; then
  claude() {
    HOME="$LPM_ZH_AGENT_HOME" CFFIXED_USER_HOME="$LPM_ZH_AGENT_HOME" command claude "$@"
  }
  codex() {
    HOME="$LPM_ZH_AGENT_HOME" CFFIXED_USER_HOME="$LPM_ZH_AGENT_HOME" command codex "$@"
  }
fi
