const KICK_EMOTE_TAG_REGEX = /\[emote:(\d+):([^\]]+)\]/g;

export function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Escapes HTML safely first, then converts Kick [emote:id:name] tags into <img> elements.
 */
export function formatMessageHtml(rawText: string): string {
  const escaped = escapeHtml(rawText);
  return escaped.replace(KICK_EMOTE_TAG_REGEX, (_match, id, name) => {
    const safeId = String(id).replace(/[^0-9]/g, '');
    const safeName = String(name).replace(/[^a-zA-Z0-9_+-]/g, '');
    if (!safeId) return _match;
    return `<img class="chat-emote" src="https://files.kick.com/emotes/${safeId}/fullsize" alt="${safeName}" title="${safeName}" />`;
  });
}
