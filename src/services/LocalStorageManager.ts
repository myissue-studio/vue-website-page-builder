export class LocalStorageManager {
  private static readonly HISTORY_KEY_SUFFIX = '-history'
  public static readonly MAX_HISTORY_SIZE = 20

  public static getHistory(baseKey: string): unknown[] {
    const historyKey = baseKey + this.HISTORY_KEY_SUFFIX
    const historyJson = localStorage.getItem(historyKey)
    return historyJson ? JSON.parse(historyJson) : []
  }

  private static stableStringify(value: unknown): string {
    return JSON.stringify(value, (_key, currentValue) => {
      if (currentValue && typeof currentValue === 'object' && !Array.isArray(currentValue)) {
        return Object.keys(currentValue as Record<string, unknown>)
          .sort()
          .reduce<Record<string, unknown>>((result, key) => {
            result[key] = (currentValue as Record<string, unknown>)[key]
            return result
          }, {})
      }

      return currentValue
    })
  }

  private static getUndoPayload(data: unknown): unknown {
    const snapshot = data as
      | {
          components?: unknown
          pageSettings?: unknown
        }
      | null
      | undefined

    return {
      components: snapshot?.components ?? [],
      pageSettings: this.normalizePageSettingsForUndo(snapshot?.pageSettings),
    }
  }

  private static normalizePageSettingsForUndo(pageSettings: unknown): unknown {
    if (!pageSettings || typeof pageSettings !== 'object') {
      return pageSettings ?? null
    }

    const settings = pageSettings as {
      classes?: unknown
      style?: unknown
      meta?: unknown
    }

    const classes =
      typeof settings.classes === 'string'
        ? Array.from(
            new Set(
              settings.classes
                .split(/\s+/)
                .map((token) => token.trim())
                .filter(Boolean),
            ),
          )
            .sort()
            .join(' ')
        : settings.classes

    const style =
      typeof settings.style === 'string' ? settings.style.trim() : (settings.style ?? '')

    const meta =
      settings.meta && typeof settings.meta === 'object'
        ? {
            title:
              typeof (settings.meta as { title?: unknown }).title === 'string'
                ? (settings.meta as { title: string }).title.trim()
                : '',
            description:
              typeof (settings.meta as { description?: unknown }).description === 'string'
                ? (settings.meta as { description: string }).description.trim()
                : '',
          }
        : { title: '', description: '' }

    // Treat missing/empty meta the same so older drafts without meta do not
    // create history entries when a save adds empty title/description fields.
    const normalizedMeta = meta.title || meta.description ? meta : { title: '', description: '' }

    return {
      classes: classes ?? '',
      style,
      meta: normalizedMeta,
    }
  }

  public static hasSameUndoPayload(left: unknown, right: unknown): boolean {
    return (
      this.stableStringify(this.getUndoPayload(left)) ===
      this.stableStringify(this.getUndoPayload(right))
    )
  }

  public static addToHistory(baseKey: string, data: unknown, currentIndex?: number): unknown[] {
    const historyKey = baseKey + this.HISTORY_KEY_SUFFIX
    let history = this.getHistory(baseKey)

    if (
      typeof currentIndex === 'number' &&
      currentIndex >= 0 &&
      currentIndex < history.length - 1
    ) {
      history = history.slice(0, currentIndex + 1)
    }

    const lastState = history[history.length - 1]
    if (lastState && this.hasSameUndoPayload(lastState, data)) {
      return history
    }

    history.push(data)
    if (history.length > this.MAX_HISTORY_SIZE) {
      history = history.slice(history.length - this.MAX_HISTORY_SIZE)
    }
    // Undo steps are a convenience: when the browser storage is full, keep the newest that fit.
    while (history.length > 0 && !this.setItemMakingRoom(historyKey, JSON.stringify(history))) {
      history = history.slice(Math.ceil(history.length / 2))
    }
    if (history.length === 0) this.clearHistory(baseKey)

    return history
  }

  private static isHistoryKey(key: string): boolean {
    return key.startsWith('page-builder-') && key.endsWith(this.HISTORY_KEY_SUFFIX)
  }

  private static getHistoryKeys(): string[] {
    return Object.keys(localStorage).filter((key) => this.isHistoryKey(key))
  }

  /** When a stored undo history was last written, or 0 when unknown. */
  private static getHistorySavedAt(historyKey: string): number {
    try {
      const history = JSON.parse(localStorage.getItem(historyKey) ?? '[]')
      return Date.parse(history[history.length - 1]?.pageBuilderContentSavedAt) || 0
    } catch {
      return 0
    }
  }

  /**
   * Writes to localStorage. When it is full, undo histories are removed until the value
   * fits: other pages first (oldest first), then the page's own.
   * @returns false when the value could not be stored.
   */
  public static setItemMakingRoom(key: string, value: string): boolean {
    const write = () => {
      try {
        localStorage.setItem(key, value)
        return true
      } catch {
        return false
      }
    }
    if (write()) return true

    const ownHistoryKey = key + this.HISTORY_KEY_SUFFIX
    const removable = this.getHistoryKeys()
      .filter((historyKey) => historyKey !== key && historyKey !== ownHistoryKey)
      .sort((a, b) => this.getHistorySavedAt(a) - this.getHistorySavedAt(b))
    if (localStorage.getItem(ownHistoryKey) !== null) removable.push(ownHistoryKey)

    for (const historyKey of removable) {
      localStorage.removeItem(historyKey)
      if (write()) return true
    }
    return false
  }

  /** Removes undo histories that are too old, or whose page draft no longer exists. */
  public static deleteStaleHistories(olderThan: Date, currentBaseKey: string | null): void {
    for (const historyKey of this.getHistoryKeys()) {
      const baseKey = historyKey.slice(0, -this.HISTORY_KEY_SUFFIX.length)
      if (baseKey === currentBaseKey) continue
      if (
        localStorage.getItem(baseKey) === null ||
        this.getHistorySavedAt(historyKey) < olderThan.getTime()
      ) {
        localStorage.removeItem(historyKey)
      }
    }
  }

  public static clearHistory(baseKey: string) {
    const historyKey = baseKey + this.HISTORY_KEY_SUFFIX
    localStorage.removeItem(historyKey)
  }
}
