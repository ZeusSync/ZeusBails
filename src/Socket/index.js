/* Elaina Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { prepareModernMessageContent } from '../Utils/modern-messages.js';
import { makeNewsletterStatusFetcher, makeNewsletterStatusUpdatesFetcher, makeNewsletterStatusReactionSender, makeNewsletterStatusRevokeSender, makeNewsletterStatusSender } from '../Utils/newsletter-status.js';
import { bindVoiceRecognition } from '../Utils/voice-recognition.js';
import { sendRichMessage } from '../MessageBuilder/rich-message.js';
import { makeCommunitiesSocket } from './communities.js';

const makeWASocket = (config) => {
    const newConfig = {
        ...DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    const sock = makeCommunitiesSocket(newConfig);
    bindVoiceRecognition(sock, newConfig);
    const sendMessage = sock.sendMessage.bind(sock);
    sock.sendMessage = (jid, content, options = {}) => {
        // Rich message langsung (tanpa AIRich di sisi pemanggil):
        // conn.sendMessage(jid, { richMessage: { text, code, ... } })
        if (content && typeof content === 'object' && !Array.isArray(content) && content.richMessage !== undefined && content.richMessage !== null) {
            const { richMessage, contextInfo, ...rest } = content;
            const extraKeys = Object.keys(rest);
            if (extraKeys.length) {
                throw new TypeError(`richMessage cannot be combined with ${extraKeys.join(', ')}`);
            }
            const rich = contextInfo && richMessage.contextInfo === undefined
                ? { ...richMessage, contextInfo }
                : richMessage;
            return sendRichMessage(sock, jid, rich, options);
        }
        return sendMessage(jid, prepareModernMessageContent(content), options);
    };
    sock.sendNewsletterStatus = makeNewsletterStatusSender(sock, newConfig);
    sock.sendNewsletterStatusReaction = makeNewsletterStatusReactionSender(sock);
    sock.revokeNewsletterStatus = makeNewsletterStatusRevokeSender(sock);
    sock.getNewsletterStatuses = makeNewsletterStatusFetcher(sock);
    sock.getNewsletterStatusUpdates = makeNewsletterStatusUpdatesFetcher(sock);
    if (newConfig.AnchorGuard) {
        import('@zeusinvertos/anchorguard').then(({ createAntiBugGuard }) => {
            createAntiBugGuard(sock, newConfig.AnchorGuardConfig || {});
        }).catch(() => {
            sock.logger?.warn?.('AnchorGuard nonaktif: paket @zeusinvertos/anchorguard belum terpasang.');
        });
    }
    return sock;
};
export default makeWASocket;
