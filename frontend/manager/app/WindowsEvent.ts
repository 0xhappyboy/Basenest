export const WINDOW_EVENTS = {
    SELECT_MENU: 'select-menu',
}
/**
 * Dispatches an event to reset all selection state (single-select, multi-select, main frame, overlay text/image). Equivalent to clicking an empty timeline area.
 */
export const dispatchSelectMenu = (sessionId: string) => {
    window.dispatchEvent(
        new CustomEvent(WINDOW_EVENTS.SELECT_MENU, {
            detail: { sessionId },
        })
    );
};
/**
 * Listens for reset-all-selections events.
 */
export const onResetSelectMenu = (
    callback: (event: CustomEvent<{ sessionId: string }>) => void
) => {
    window.addEventListener(WINDOW_EVENTS.SELECT_MENU, callback as EventListener);
    return () => window.removeEventListener(WINDOW_EVENTS.SELECT_MENU, callback as EventListener);
};